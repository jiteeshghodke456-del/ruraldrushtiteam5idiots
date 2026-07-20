-- Drishti backend schema (run in your dedicated Supabase project).
-- Demo-grade RLS: anon can read/write. Tighten to per-officer/per-owner auth
-- before any real deployment (see docs/backlog.md).

create table if not exists public.enterprises (
  id                text primary key,
  name              text not null,
  owner             text,
  type              text,
  sector            text,
  district          text,
  state             text,
  members           int,
  established_year  int,
  loan_outstanding  numeric,
  monthly_emi       numeric,
  savings           numeric,
  history           jsonb,
  user_added        boolean default true,
  created_at        timestamptz default now()
);

create table if not exists public.kyc (
  enterprise_id text primary key references public.enterprises(id) on delete cascade,
  age           text,
  gender        text,
  family        int,
  mobile        text,
  years         int,
  assets        jsonb,
  created_at    timestamptz default now()
);

alter table public.enterprises enable row level security;
alter table public.kyc         enable row level security;

drop policy if exists "anon read enterprises"  on public.enterprises;
drop policy if exists "anon write enterprises" on public.enterprises;
drop policy if exists "anon update enterprises" on public.enterprises;
create policy "anon read enterprises"   on public.enterprises for select using (true);
create policy "anon write enterprises"  on public.enterprises for insert with check (true);
create policy "anon update enterprises" on public.enterprises for update using (true) with check (true);

drop policy if exists "anon read kyc"  on public.kyc;
drop policy if exists "anon write kyc" on public.kyc;
create policy "anon read kyc"  on public.kyc for select using (true);
create policy "anon write kyc" on public.kyc for insert with check (true);
