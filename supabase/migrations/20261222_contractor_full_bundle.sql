-- Contractor demo signup: add the $3,500 Full Bundle ($1,750 deposit) next to the $1,500 website ($750 deposit),
-- accept "paid by card" reports (Stripe payment links), and return plan + amount to the page.
-- Apply only after Elvin approves the new pricing going live.

create or replace function public.qn_portal(p jsonb)
 returns jsonb language plpgsql security definer set search_path to ''
as $function$
declare c public.qn_contracts; o public.queenee_orders; a text:=p->>'action'; pin text:=p->>'pin'; m text:=p->>'method';
 pl text:=case when p->>'plan'='full' then 'full' else 'website' end;
 bad jsonb:='{"error":"Check your invitation and credentials or try again later."}'; pay jsonb;
begin
 select * into c from public.qn_contracts where invite=p->>'invite' for update;
 if not found or (c.order_id is null and c.expires<now()) then return bad; end if;
 if a='demo' then return jsonb_build_object('demo',c.demo,'registered',c.order_id is not null); end if;
 if pin is null or pin !~ '^[0-9]{8,12}$' or lower(trim(p->>'email')) is distinct from lower(c.demo->>'email') then return bad; end if;
 if a='join' and c.order_id is null then
  if exists(select 1 from unnest(array['owner','business','address','area','services','phone','headline']) k where coalesce(length(trim(p->>k)),0) not between 2 and 160) or length(regexp_replace(p->>'phone','[^0-9]','','g')) not between 10 and 15 or p->>'terms' is distinct from 'yes' then return '{"error":"Complete all fields and confirm the price."}'; end if;
  insert into public.queenee_orders(id,token,status,client_type,site_type,plan,amount_due,comp,name,email,phone,project_name,category,location,links,current_url,goal,notes)
  values('Q-'||upper(encode(extensions.gen_random_bytes(6),'hex')),encode(extensions.gen_random_bytes(16),'hex'),'new','business','rebuild',pl,case when pl='full' then 1750 else 750 end,false,p->>'owner',c.demo->>'email',p->>'phone',p->>'business','Contractor',p->>'area',p->>'services',c.demo->>'url',p->>'headline',
   case when pl='full' then 'Contractor Full Bundle $3500 / $1750 deposit (QUEENEE + CallTwin + Estimates365 + SECURED365 early access). ' else 'Contractor rebuild $1500 / $750 deposit. ' end||'Business address: '||(p->>'address')) returning * into o;
  update public.qn_contracts set order_id=o.id,pin_hash=extensions.crypt(pin,extensions.gen_salt('bf',11)) where invite=c.invite;
 else
  if c.order_id is null or c.locked_until>now() then return bad; end if;
  if extensions.crypt(pin,c.pin_hash) is distinct from c.pin_hash then
   update public.qn_contracts set failures=(failures+1)%5,locked_until=case when failures>=4 then now()+interval '15 minutes' else null end where invite=c.invite;
   return bad; end if;
  update public.qn_contracts set failures=0,locked_until=null where invite=c.invite;
  select * into o from public.queenee_orders where id=c.order_id;
  if a='report' and m in ('cashapp','zelle','card') and o.status='new' then
   update public.queenee_orders set status='payment_reported', pay_method=m, updated_at=now() where id=o.id and status='new' returning * into o;
  end if;
 end if;
 if o.status in ('new','checkout_started','payment_reported') then select jsonb_build_object('cash',cashapp_tag,'zelle',zelle_handle) into pay from public.queenee_settings where id=1; end if;
 return jsonb_build_object('id',o.id,'status',o.status,'plan',o.plan,'amount',o.amount_due,'pay',pay,'draft',case when o.status in ('paid','in_progress','delivered') then c.draft end);
end $function$;

create or replace function public.qn_generate()
 returns trigger language plpgsql security definer set search_path to ''
as $function$
begin
 if new.status='paid' and new.comp=false and ((new.plan='website' and new.amount_due=750) or (new.plan='full' and new.amount_due=1750)) then
  update public.qn_contracts set draft=demo || jsonb_build_object('business',new.project_name,'phone',new.phone,'email',new.email,'services',new.links,'area',new.location,'headline',coalesce(nullif(new.goal,''),demo->>'headline')),built_at=now()
  where order_id=new.id and draft is null;
 end if;
 return new;
end $function$;
