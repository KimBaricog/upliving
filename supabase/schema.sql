-- Upliving bookings schema.
-- Run this once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- Safe to re-run.

-- ---------- Tables ----------
create table if not exists public.bookings (
  id            uuid primary key default gen_random_uuid(),
  reference     text not null unique,
  name          text not null check (char_length(name) between 2 and 100),
  phone         text not null check (phone ~ '^[+()0-9 -]{8,30}$'),
  email         text check (email is null or (char_length(email) <= 120 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  contact_method text not null check (contact_method in ('Phone', 'Email', 'SMS')),
  booking_for   text not null check (booking_for in ('Myself', 'Someone else')),
  -- service: only set when the customer pressed "Book" on a particular service.
  -- date, time, suburb, funding: no longer asked for (the form was shortened); kept for older bookings.
  service       text check (char_length(service) between 2 and 120),
  date          date,
  time          text check (char_length(time) <= 40),
  suburb        text check (char_length(suburb) between 2 and 80),
  funding       text check (char_length(funding) <= 40),
  notes         text check (char_length(notes) <= 1000),
  status        text not null default 'new' check (status in ('new', 'contacted', 'confirmed', 'completed', 'cancelled')),
  admin_notes   text not null default '' check (char_length(admin_notes) <= 4000),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Shortened booking form (Dec 2026): these are now optional. Safe to re-run.
alter table public.bookings alter column service drop not null;
alter table public.bookings alter column date    drop not null;
alter table public.bookings alter column time    drop not null;
alter table public.bookings alter column suburb  drop not null;
alter table public.bookings alter column funding drop not null;

create index if not exists bookings_created_at_idx on public.bookings (created_at desc);
create index if not exists bookings_phone_idx on public.bookings (phone, created_at);

-- Who counts as an admin. Add staff with:
--   insert into public.admin_users (user_id)
--   select id from auth.users where email = 'staff@example.com';
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists bookings_touch on public.bookings;
create trigger bookings_touch before update on public.bookings
  for each row execute function public.touch_updated_at();

-- ---------- Row level security ----------
-- The public can NOT read, insert or change rows directly; they can only call submit_booking() below.
alter table public.bookings enable row level security;
alter table public.admin_users enable row level security;

drop policy if exists "admins read bookings" on public.bookings;
drop policy if exists "admins update bookings" on public.bookings;
drop policy if exists "admins delete bookings" on public.bookings;
create policy "admins read bookings"   on public.bookings for select to authenticated using (public.is_admin());
create policy "admins update bookings" on public.bookings for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins delete bookings" on public.bookings for delete to authenticated using (public.is_admin());

drop policy if exists "admins see own admin row" on public.admin_users;
create policy "admins see own admin row" on public.admin_users for select to authenticated using (user_id = auth.uid());

-- Table privileges. Signed-in users get these, but the RLS policies above still limit them to admins.
-- Visitors (anon) get nothing: they can only call submit_booking().
revoke all on public.bookings from anon;
revoke all on public.admin_users from anon;
grant select, delete on public.bookings to authenticated;
grant select on public.admin_users to authenticated;
-- Admins may only edit the status and internal notes, not what the customer submitted.
revoke update on public.bookings from authenticated;
grant update (status, admin_notes) on public.bookings to authenticated;

-- ---------- Public booking submission ----------
create or replace function public.submit_booking(payload jsonb)
returns text
language plpgsql security definer set search_path = public as $$
declare
  ref text;
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_phone text := trim(payload->>'phone');
begin
  if char_length(trim(coalesce(payload->>'name', ''))) < 2 then
    raise exception 'Please enter your name.' using errcode = '22000';
  end if;
  if v_phone is null or v_phone !~ '^[+()0-9 -]{8,30}$' then
    raise exception 'Please enter a valid phone number.' using errcode = '22000';
  end if;
  if char_length(coalesce(payload->>'notes', '')) > 1000 then
    raise exception 'Please keep your message under 1000 characters.' using errcode = '22000';
  end if;
  if coalesce((payload->>'consent')::boolean, false) is not true then
    raise exception 'Consent is required.' using errcode = '22000';
  end if;

  -- Basic abuse protection: at most 5 requests per phone number per hour.
  if (select count(*) from bookings where phone = v_phone and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Too many requests. Please call or email us instead.' using errcode = '22000';
  end if;

  ref := 'UPL-' || (
    select string_agg(substr(alphabet, 1 + floor(random() * 32)::int, 1), '')
    from generate_series(1, 6)
  );

  insert into bookings (reference, name, phone, email, contact_method, booking_for, service, notes)
  values (
    ref,
    trim(payload->>'name'),
    v_phone,
    nullif(trim(payload->>'email'), ''),
    payload->>'contactMethod',
    payload->>'bookingFor',
    nullif(trim(payload->>'service'), ''),
    nullif(trim(payload->>'notes'), '')
  );
  return ref;
end $$;

revoke all on function public.submit_booking(jsonb) from public;
grant execute on function public.submit_booking(jsonb) to anon, authenticated;

-- ---------- Callback requests (from the website chat) ----------
create table if not exists public.callback_requests (
  id         uuid primary key default gen_random_uuid(),
  reference  text not null unique,
  name       text not null check (char_length(name) between 2 and 100),
  phone      text not null check (phone ~ '^[+()0-9 -]{8,30}$'),
  best_time  text check (char_length(best_time) <= 40),
  topic      text check (char_length(topic) <= 200),
  message    text check (char_length(message) <= 500),
  source     text not null default 'chat' check (char_length(source) <= 20),
  status     text not null default 'new' check (status in ('new', 'called', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists callback_requests_created_at_idx on public.callback_requests (created_at desc);

drop trigger if exists callback_requests_touch on public.callback_requests;
create trigger callback_requests_touch before update on public.callback_requests
  for each row execute function public.touch_updated_at();

alter table public.callback_requests enable row level security;
drop policy if exists "admins read callbacks" on public.callback_requests;
drop policy if exists "admins update callbacks" on public.callback_requests;
drop policy if exists "admins delete callbacks" on public.callback_requests;
create policy "admins read callbacks"   on public.callback_requests for select to authenticated using (public.is_admin());
create policy "admins update callbacks" on public.callback_requests for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins delete callbacks" on public.callback_requests for delete to authenticated using (public.is_admin());

revoke all on public.callback_requests from anon;
grant select, delete on public.callback_requests to authenticated;
revoke update on public.callback_requests from authenticated;
grant update (status) on public.callback_requests to authenticated;

create or replace function public.request_callback(payload jsonb)
returns text
language plpgsql security definer set search_path = public as $$
declare
  ref text;
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_phone text := trim(payload->>'phone');
begin
  if coalesce((payload->>'consent')::boolean, false) is not true then
    raise exception 'Please agree so we can call you.' using errcode = '22000';
  end if;
  if char_length(trim(coalesce(payload->>'name', ''))) < 2 then
    raise exception 'Please enter your name.' using errcode = '22000';
  end if;
  if v_phone !~ '^[+()0-9 -]{8,30}$' then
    raise exception 'Please enter a valid phone number.' using errcode = '22000';
  end if;
  if (select count(*) from callback_requests where phone = v_phone and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'We already have your request – we''ll call you soon.' using errcode = '22000';
  end if;

  ref := 'CB-' || (
    select string_agg(substr(alphabet, 1 + floor(random() * 32)::int, 1), '')
    from generate_series(1, 6)
  );

  insert into callback_requests (reference, name, phone, best_time, topic, message, source)
  values (
    ref,
    trim(payload->>'name'),
    v_phone,
    left(nullif(trim(payload->>'bestTime'), ''), 40),
    left(nullif(trim(payload->>'topic'), ''), 200),
    left(nullif(trim(payload->>'message'), ''), 500),
    'chat'
  );
  return ref;
end $$;

revoke all on function public.request_callback(jsonb) from public;
grant execute on function public.request_callback(jsonb) to anon, authenticated;

-- ---------- Realtime (live admin dashboard) ----------
-- Realtime respects the RLS policies above, so only admins receive events.
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'bookings') then
    alter publication supabase_realtime add table public.bookings;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'callback_requests') then
    alter publication supabase_realtime add table public.callback_requests;
  end if;
end $$;
