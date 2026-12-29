-- Site check and lost-money estimate for each Customer Finder prospect. The same check is copied into the private preview (qn_contracts.demo.audit).
alter table public.qn_prospects add column if not exists audit jsonb;
