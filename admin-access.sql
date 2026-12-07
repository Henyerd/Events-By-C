-- Admin-only access to client data.
-- Run AFTER setup.sql. This replaces the "read intakes" and "read reports"
-- policies from setup.sql, which let ANY logged-in user read client data.

-- 1. Who is an admin: one row per admin user.
create table public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- A logged-in user can read only their own row (so they can find out whether
-- they are an admin, but can't see who else is). There is deliberately no
-- insert/update/delete policy: nobody can make themselves an admin through the
-- API. Admins are added from the Supabase SQL Editor, which bypasses RLS.
create policy "admins read own row" on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()));

-- 2. Only admins can read intakes and reports.
drop policy if exists "read intakes" on public.intake_requests;
drop policy if exists "read reports" on public.reports;

create policy "admins read intakes" on public.intake_requests
  for select to authenticated
  using (exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  ));

create policy "admins read reports" on public.reports
  for select to authenticated
  using (exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  ));

-- Unchanged: anyone can still submit the contact form ("submit intake"), and
-- the server writes reports with the secret key.
