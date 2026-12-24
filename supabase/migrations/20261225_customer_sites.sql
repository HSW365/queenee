-- Customer websites: built at sign-up, edited by the business owner, live once the order is delivered.
create table if not exists public.qn_sites(
 slug text primary key check (slug ~ '^[a-z0-9-]{3,70}$'), invite text not null unique references public.qn_contracts(invite), order_id text not null unique,
 data jsonb not null, private jsonb not null default '{}', approved_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.qn_site_leads(
 id uuid primary key default gen_random_uuid(), slug text not null references public.qn_sites(slug) on delete cascade,
 name text not null, phone text not null, email text, town text, service text, soon text, day text, details text,
 status text not null default 'new' check (status in ('new','called','booked','done','closed')), ip_hash text, created_at timestamptz not null default now());
create index if not exists qn_site_leads_slug on public.qn_site_leads(slug, created_at desc);
create table if not exists public.qn_site_sessions(
 token_hash text primary key, slug text not null references public.qn_sites(slug) on delete cascade, expires timestamptz not null default now()+interval '60 days');
create table if not exists public.qn_outbox(
 id uuid primary key default gen_random_uuid(), to_email text not null, subject text not null, body text not null,
 status text not null default 'waiting' check (status in ('waiting','sending','sent','error')), note text, created_at timestamptz not null default now(), sent_at timestamptz);
alter table public.qn_sites enable row level security;
alter table public.qn_site_leads enable row level security;
alter table public.qn_site_sessions enable row level security;
alter table public.qn_outbox enable row level security;
revoke all on public.qn_sites, public.qn_site_leads, public.qn_site_sessions, public.qn_outbox from anon, authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('qn-sites','qn-sites',true,6291456,array['image/jpeg','image/png','image/webp']) on conflict(id) do nothing;

-- Emails to customers about their own order, handed to the scheduled mail run one time each.
create or replace function public.qn_outbox_next(lim int default 10) returns table(id uuid, to_email text, subject text, body text) language sql security definer set search_path to '' as $f$
 update public.qn_outbox o set status='sending' where o.id in (select x.id from public.qn_outbox x where x.status='waiting' order by x.created_at limit lim for update skip locked)
 returning o.id, o.to_email, o.subject, o.body;
$f$;
create or replace function public.qn_outbox_done(p_id uuid, p_ok boolean, p_note text default null) returns void language sql security definer set search_path to '' as $f$
 update public.qn_outbox set status=case when p_ok then 'sent' else 'error' end, note=left(p_note,300), sent_at=case when p_ok then now() end where id=p_id and status='sending';
$f$;

create or replace function public.qn_site_mail() returns trigger language plpgsql security definer set search_path to '' as $f$
declare s public.qn_sites; link text; sign text:=E'\n\nElvin Torres Sr.\nHSW365 Media | hsw365.net\n377 Valley Rd, Unit #2747, Clifton, NJ 07013';
begin
 select * into s from public.qn_sites where order_id=new.id;
 if not found then return new; end if;
 link:='https://hsw365.github.io/queenee/site.html?s='||s.slug;
 if new.status='paid' then
  insert into public.qn_outbox(to_email,subject,body) values(new.email,new.project_name||': deposit received',
   'Hi '||new.name||E',\n\nYour deposit of $'||new.amount_due||E' is confirmed. Thank you.\n\nYour website:\n'||link||E'\n\nTap Owner Login at the top and use your PIN. Add your own photos, check the wording, then tap "Approve my website". The balance is due before it goes live.\n\nQuestions? Reply to this email.'||sign);
 elsif new.status='delivered' then
  insert into public.qn_outbox(to_email,subject,body) values(new.email,new.project_name||': your website is live',
   'Hi '||new.name||E',\n\nYour website is live:\n'||link||E'\n\nEvery request from the site lands behind Owner Login at the top, and comes to your email too. Your PIN opens it.\n\n'||
   case when new.plan='full' then E'Your Full Bundle also includes CallTwin, Estimates365 and SECURED365 early access. Reply with the best time to set them up.'
   else E'When you''re ready for more, these are in your dashboard under Add-ons:\n- CallTwin: a caller you miss leaves a message and you get it right away. $500 setup, 14 days free, then $99 a month.\n- SECURED365: cyber protection for your business. Plans from $9.99. Protection starts when the service launches.\n- Estimates365, sold on its own: itemized estimates and proposals on your letterhead. First 3 free, then from $49 a month.' end
   ||sign||E'\nTo stop receiving offers, reply "stop."');
 end if;
 return new;
end $f$;
create or replace trigger qn_site_mail after update of status on public.queenee_orders for each row when (new.status is distinct from old.status and new.status in ('paid','delivered')) execute function public.qn_site_mail();
revoke all on function public.qn_outbox_next(int), public.qn_outbox_done(uuid,boolean,text), public.qn_site_mail() from public, anon, authenticated;
