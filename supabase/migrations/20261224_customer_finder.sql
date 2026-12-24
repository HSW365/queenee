-- QUEENEE Customer Finder: finds contractors, audits their site, builds the private demo, emails it, reads replies.
create extension if not exists pg_cron;
create extension if not exists pg_net;

create table if not exists public.qn_prospects(
 id uuid primary key default gen_random_uuid(),
 email text not null unique, business text not null, trade text, city text, state text, website text, phone text,
 status text not null default 'found' check (status in ('found','checking','skipped','drafted','approved','sending','sent','followed_up','replied','needs_owner','interested','unsubscribed','bounced','send_error','rejected')),
 score int not null default 0, findings jsonb not null default '[]', services text, why text, invite text,
 subject text, body text, followup text, sends int not null default 0, last_sent_at timestamptz, message_id text,
 reply_text text, reply_draft text, reply_message_id text, replied_at timestamptz, note text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists qn_prospects_status on public.qn_prospects(status, created_at);

create table if not exists public.qn_autopilot(
 id int primary key default 1 check (id=1),
 enabled boolean not null default false,
 daily_cap int not null default 15 check (daily_cap between 1 and 40),
 area_idx int not null default 0, paused_reason text,
 cron_key text not null default encode(extensions.gen_random_bytes(32),'hex'),
 last_find timestamptz, last_prepare timestamptz, last_send timestamptz, last_replies timestamptz);
insert into public.qn_autopilot(id) values(1) on conflict do nothing;

create table if not exists public.qn_finder_log(
 id bigint generated always as identity primary key, kind text not null, email text, detail text,
 created_at timestamptz not null default now());
create index if not exists qn_finder_log_kind on public.qn_finder_log(kind, created_at desc);
create unique index if not exists qn_finder_seen on public.qn_finder_log(detail) where kind='seen';

create table if not exists public.qn_candidates(
 osm text primary key, business text not null, trade text not null, city text, state text, website text, email text, phone text,
 miles int not null, done boolean not null default false);
create index if not exists qn_candidates_todo on public.qn_candidates(miles) where not done;
alter table public.qn_candidates enable row level security;
revoke all on public.qn_candidates from anon, authenticated;

alter table public.qn_prospects enable row level security;
alter table public.qn_autopilot enable row level security;
alter table public.qn_finder_log enable row level security;
revoke all on public.qn_prospects, public.qn_autopilot, public.qn_finder_log from anon, authenticated;

-- The schedule. The key is read from the table at run time, so it is never written into the job itself.
create or replace function public.qn_tick(job text) returns void language sql security definer set search_path to '' as $f$
 select net.http_post(
  url:='https://lsxdlmrjrcivxwgfkpop.supabase.co/functions/v1/queenee-finder',
  headers:=jsonb_build_object('Content-Type','application/json','x-qn-cron',(select cron_key from public.qn_autopilot where id=1)),
  body:=jsonb_build_object('action','tick','job',job), timeout_milliseconds:=140000);
$f$;
revoke all on function public.qn_tick(text) from public, anon, authenticated;

-- Map search runs from the database: the map service refuses requests that come from edge functions.
create or replace function public.qn_map_request(q text) returns bigint language sql security definer set search_path to '' as $f$
 select net.http_get('https://overpass-api.de/api/interpreter', jsonb_build_object('data',q), '{"User-Agent":"QUEENEE Customer Finder (hsw365media@gmail.com)"}'::jsonb, 100000);
$f$;
create or replace function public.qn_map_result(rid bigint) returns jsonb language sql security definer set search_path to '' as $f$
 select jsonb_build_object('status',status_code,'body',content) from net._http_response where id=rid;
$f$;

-- Mail. A scheduled task sends from hsw365media@gmail.com and only ever sends what qn_mail_next() hands it.
alter table public.qn_prospects drop constraint if exists qn_prospects_status_check;
alter table public.qn_prospects add constraint qn_prospects_status_check check (status in ('found','checking','skipped','drafted','approved','sending','sent','followed_up','replied','needs_owner','answer_queued','interested','unsubscribed','bounced','send_error','rejected'));
alter table public.qn_autopilot drop column if exists last_send, drop column if exists last_replies;
alter table public.qn_autopilot add column if not exists last_mail timestamptz, add column if not exists map_rid bigint;

-- Hands out the next emails and marks each one as being sent, so nothing can go out twice.
create or replace function public.qn_mail_next(lim int default 15)
returns table(kind text, id uuid, to_email text, subject text, body text, reply_to_message_id text) language plpgsql security definer set search_path to '' as $f$
declare a public.qn_autopilot; room int; s int; b int; r public.qn_prospects; k text;
begin
 select * into a from public.qn_autopilot where qn_autopilot.id=1 for update;
 update public.qn_autopilot set last_mail=now() where qn_autopilot.id=1;
 select count(*) filter (where l.kind='sent'), count(*) filter (where l.kind='bounced') into s,b from public.qn_finder_log l where l.created_at>now()-interval '7 days';
 if a.enabled and b>=3 and b::numeric/greatest(s,1)>0.08 then
  a.enabled:=false;
  update public.qn_autopilot set enabled=false, paused_reason=format('Paused itself: %s of %s emails bounced this week',b,s) where qn_autopilot.id=1;
 end if;
 select a.daily_cap-count(*) into room from public.qn_finder_log l where l.kind in ('claimed','followup') and (l.created_at at time zone 'America/New_York')::date=(now() at time zone 'America/New_York')::date;
 update public.qn_prospects p set status='unsubscribed', updated_at=now() where p.status in ('drafted','approved','sent','answer_queued') and exists(select 1 from public.irun_suppress x where x.email=p.email);
 for r in select * from public.qn_prospects p where p.status='answer_queued' order by p.updated_at loop
  update public.qn_prospects p set status='replied', reply_draft=null, updated_at=now() where p.id=r.id;
  insert into public.qn_finder_log(kind,email) values('answered',r.email);
  kind:='answer'; id:=r.id; to_email:=r.email; subject:='Re: '||r.subject; body:=r.reply_draft; reply_to_message_id:=r.reply_message_id; return next;
 end loop;
 for r in select p.* from public.qn_prospects p
  where p.status='approved' or (a.enabled and (p.status='drafted' or (p.status='sent' and p.sends=1 and p.last_sent_at<now()-interval '2 days')))
  order by (p.status='approved') desc, (p.status='sent') desc, p.score desc, p.created_at limit greatest(0,least(lim,room)) loop
  k:=case when r.status='sent' then 'followup' else 'first' end;
  update public.qn_prospects p set status='sending', updated_at=now() where p.id=r.id;
  insert into public.qn_finder_log(kind,email,detail) values(case when k='first' then 'claimed' else 'followup' end,r.email,r.business);
  kind:=k; id:=r.id; to_email:=r.email; subject:=case when k='first' then r.subject else 'Re: '||r.subject end;
  body:=case when k='first' then r.body else r.followup end; reply_to_message_id:=case when k='first' then null else r.message_id end; return next;
 end loop;
end $f$;

create or replace function public.qn_mail_sent(p_id uuid, p_ok boolean, p_message_id text default null, p_note text default null) returns text language plpgsql security definer set search_path to '' as $f$
declare r public.qn_prospects;
begin
 select * into r from public.qn_prospects where id=p_id and status='sending' for update;
 if not found then return 'not waiting'; end if;
 update public.qn_prospects set status=case when not p_ok then 'send_error' when r.sends=0 then 'sent' else 'followed_up' end,
  sends=r.sends+p_ok::int, last_sent_at=case when p_ok then now() else last_sent_at end, message_id=case when p_ok and r.sends=0 then p_message_id else message_id end, note=left(p_note,300), updated_at=now() where id=p_id;
 if p_ok and r.sends=0 then insert into public.qn_finder_log(kind,email,detail) values('sent',r.email,r.business); end if;
 if not p_ok then insert into public.qn_finder_log(kind,email,detail) values('error',r.email,left(p_note,300)); end if;
 return 'ok';
end $f$;

-- Records a reply. p_kind: stop | bounced | yes | question. Returns the answer to send now, or null when there is nothing to send.
create or replace function public.qn_mail_reply(p_email text, p_kind text, p_message_id text, p_text text, p_draft text default null) returns text language plpgsql security definer set search_path to '' as $f$
declare r public.qn_prospects; ans text; live boolean;
begin
 select * into r from public.qn_prospects where email=lower(p_email) and sends>0 for update;
 if not found or p_kind not in ('stop','bounced','yes','question') then return null; end if;
 begin insert into public.qn_finder_log(kind,email,detail) values('seen',r.email,p_message_id); exception when unique_violation then return null; end;
 if p_kind in ('stop','bounced') then
  insert into public.irun_suppress(email,reason) values(r.email,case when p_kind='stop' then 'unsubscribed by reply' else 'bounced' end) on conflict(email) do nothing;
  update public.qn_prospects set status=case when p_kind='stop' then 'unsubscribed' else 'bounced' end, reply_text=case when p_kind='stop' then left(p_text,3000) end, replied_at=case when p_kind='stop' then now() end, updated_at=now() where id=r.id;
  insert into public.qn_finder_log(kind,email) values(case when p_kind='stop' then 'unsubscribed' else 'bounced' end,r.email); return null;
 end if;
 insert into public.qn_finder_log(kind,email,detail) values('replied',r.email,left(p_text,300));
 select enabled into live from public.qn_autopilot where id=1;
 ans:=case when p_kind='yes' then 'Thanks for getting back to me.

Your preview for '||r.business||' is here:
https://hsw365.github.io/queenee/contractors.html#'||r.invite||'

Choose "Start my build", pick the website or the Full Bundle, and create your own PIN. You can pay the deposit by card, Cash App or Zelle, and I confirm it before the build starts. Never email your PIN.

If you''d rather talk first, reply with the best number and time to call.

Elvin Torres Sr.
HSW365 Media | hsw365.net' else left(p_draft,3000) end;
 update public.qn_prospects set status=case when p_kind='yes' then 'interested' else 'needs_owner' end, reply_text=left(p_text,3000), replied_at=now(), reply_message_id=p_message_id,
  reply_draft=case when p_kind='yes' and live then null else ans end, updated_at=now() where id=r.id;
 if p_kind='yes' and live then insert into public.qn_finder_log(kind,email) values('answered',r.email); return ans; end if;
 return null;
end $f$;
revoke all on function public.qn_map_request(text), public.qn_map_result(bigint), public.qn_mail_next(int), public.qn_mail_sent(uuid,boolean,text,text), public.qn_mail_reply(text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.qn_map_request(text), public.qn_map_result(bigint) to service_role;

select cron.schedule('queenee-find','7 * * * *',$$select public.qn_tick('find')$$);
select cron.schedule('queenee-prepare','3,18,33,48 * * * *',$$select public.qn_tick('prepare')$$);
