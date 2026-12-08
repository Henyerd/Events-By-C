-- Vendor partner enquiries, submitted from the form on the contact page.
-- Run in the Supabase SQL Editor AFTER admin-access.sql (it relies on the
-- public.admins table that file creates).
--
-- Access mirrors intake_requests: anyone can submit, only admins can read.

create table public.vendor_inquiries (
  id            uuid primary key default gen_random_uuid(),
  business_name text not null check (char_length(business_name) between 1 and 150),
  contact_name  text not null check (char_length(contact_name)  between 1 and 120),
  email         text not null check (char_length(email)         between 3 and 200),
  phone         text not null check (char_length(phone)         between 5 and 40),
  category      text not null check (category in (
                  'venue',
                  'catering',
                  'decor_florals',
                  'photography_video',
                  'entertainment_av',
                  'other'
                )),
  service_area  text not null check (char_length(service_area)  between 1 and 200),
  website       text          check (char_length(website)       <= 300),
  message       text not null check (char_length(message)       between 1 and 3000),
  created_at    timestamptz not null default now()
);

alter table public.vendor_inquiries enable row level security;

-- Anyone (logged out or in) can submit the form. The length limits above stop
-- someone posting huge rows straight to the API, which this policy allows.
create policy "submit vendor inquiry" on public.vendor_inquiries
  for insert to anon, authenticated
  with check (true);

-- Only admins can read enquiries. There are no update or delete policies, so
-- nobody can change or remove a row through the API.
create policy "admins read vendor inquiries" on public.vendor_inquiries
  for select to authenticated
  using (exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  ));
