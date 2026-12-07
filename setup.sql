-- 1. vendors
create table public.vendors (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  category        text not null check (category in ('venue','catering','decor','photography')),
  description     text,
  price_from      numeric(10,2),
  price_to        numeric(10,2),
  capacity        integer,
  package_details text,
  is_partner      boolean not null default false,
  created_at      timestamptz not null default now()
);

-- 2. intake_requests
create table public.intake_requests (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references auth.users(id) on delete set null,
  client_name  text not null,
  email        text not null,
  phone        text,
  event_type   text not null,
  event_date   date,
  guest_count  integer,
  budget       numeric(10,2),
  has_venue    boolean not null default false,
  venue_name   text,
  notes        text,
  created_at   timestamptz not null default now()
);

-- 3. reports
create table public.reports (
  id                 uuid primary key default gen_random_uuid(),
  intake_request_id  uuid not null references public.intake_requests(id) on delete cascade,
  report_json        jsonb not null,
  created_at         timestamptz not null default now()
);
create index on public.reports (intake_request_id);

-- Row Level Security
alter table public.vendors         enable row level security;
alter table public.intake_requests enable row level security;
alter table public.reports         enable row level security;

create policy "read vendors"  on public.vendors         for select to anon, authenticated using (true);
create policy "submit intake" on public.intake_requests  for insert to anon, authenticated with check (true);
create policy "read intakes"  on public.intake_requests  for select to authenticated using (true);
create policy "read reports"  on public.reports          for select to authenticated using (true);

-- Seed: 4 placeholder partner golf venues (replace with real ones)
insert into public.vendors (name, category, description, price_from, price_to, capacity, package_details, is_partner) values
 ('PLACEHOLDER Golf Club A', 'venue', 'Placeholder clubhouse venue', 5000,  9000,  80,  'PLACEHOLDER: ballroom, 6h rental, basic AV',                true),
 ('PLACEHOLDER Golf Club B', 'venue', 'Placeholder clubhouse venue', 8000,  14000, 150, 'PLACEHOLDER: ballroom + patio, 8h rental, catering on site', true),
 ('PLACEHOLDER Golf Club C', 'venue', 'Placeholder clubhouse venue', 12000, 20000, 220, 'PLACEHOLDER: full-course access, tent, 10h rental',         true),
 ('PLACEHOLDER Golf Club D', 'venue', 'Placeholder clubhouse venue', 3000,  6000,  50,  'PLACEHOLDER: private dining room, 5h rental',               true);
