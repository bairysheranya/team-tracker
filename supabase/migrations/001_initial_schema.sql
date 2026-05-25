-- ============================================================
-- TeamPulse — Supabase Database Migration
-- Run this in Supabase SQL Editor: https://app.supabase.com
-- ============================================================

-- ============================================================
-- 1. EXTENSIONS
-- ============================================================
create extension if not exists "uuid-ossp";

-- ============================================================
-- 2. CUSTOM TYPES
-- ============================================================
do $$ begin
  create type user_role as enum ('admin', 'member', 'viewer');
exception
  when duplicate_object then null;
end $$;

-- ============================================================
-- 3. PROFILES TABLE
-- One row per user, linked to auth.users via id
-- ============================================================
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text not null,
  full_name     text not null default '',
  avatar_url    text,
  role          user_role not null default 'member',
  is_available  boolean not null default true,
  status_message text,
  department    text,
  timezone      text default 'UTC',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Index for fast availability queries
create index if not exists idx_profiles_is_available on public.profiles(is_available);
create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_department on public.profiles(department);

-- ============================================================
-- 4. ACTIVITY LOGS TABLE
-- Append-only audit log of status changes and events
-- ============================================================
create table if not exists public.activity_logs (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  action      text not null,  -- e.g. 'set_available', 'set_busy', 'change_role'
  metadata    jsonb,
  created_at  timestamptz not null default now()
);

create index if not exists idx_activity_logs_user_id on public.activity_logs(user_id);
create index if not exists idx_activity_logs_created_at on public.activity_logs(created_at desc);

-- ============================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on both tables
alter table public.profiles enable row level security;
alter table public.activity_logs enable row level security;

-- ---- PROFILES POLICIES ----

-- Anyone authenticated can view all profiles
create policy "Authenticated users can view all profiles"
  on public.profiles for select
  to authenticated
  using (true);

-- Users can update their own profile
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Users can insert their own profile (on signup)
create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

-- Admins can update any profile (for role management)
create policy "Admins can update any profile"
  on public.profiles for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ---- ACTIVITY LOG POLICIES ----

-- All authenticated users can view activity logs
create policy "Authenticated users can view activity logs"
  on public.activity_logs for select
  to authenticated
  using (true);

-- Users can insert their own activity logs
create policy "Users can insert own activity logs"
  on public.activity_logs for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Admins can insert logs on behalf of users
create policy "Admins can insert any activity log"
  on public.activity_logs for insert
  to authenticated
  with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- ============================================================
-- 6. FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-create profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url',
    'member'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, profiles.full_name);

  -- Log the signup event
  insert into public.activity_logs (user_id, action, metadata)
  values (new.id, 'signup', jsonb_build_object('email', new.email));

  return new;
end;
$$;

-- Attach trigger to auth.users
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Auto-update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

-- ============================================================
-- 7. REALTIME CONFIGURATION
-- Enable realtime for profiles and activity_logs tables
-- ============================================================
begin;
  -- Enable realtime publication for tables
  drop publication if exists supabase_realtime;
  create publication supabase_realtime;
commit;

alter publication supabase_realtime add table public.profiles;
alter publication supabase_realtime add table public.activity_logs;

-- ============================================================
-- 8. SEED DATA (Optional — for development/testing)
-- Uncomment to seed test data after running the migration
-- ============================================================

-- -- First create some test users in Supabase Auth dashboard, then:
-- insert into public.profiles (id, email, full_name, role, is_available, department, timezone)
-- values
--   ('00000000-0000-0000-0000-000000000001', 'alice@example.com', 'Alice Chen', 'admin', true, 'Engineering', 'America/New_York'),
--   ('00000000-0000-0000-0000-000000000002', 'bob@example.com', 'Bob Martinez', 'member', false, 'Design', 'America/Los_Angeles'),
--   ('00000000-0000-0000-0000-000000000003', 'carol@example.com', 'Carol Kim', 'member', true, 'Engineering', 'Asia/Seoul'),
--   ('00000000-0000-0000-0000-000000000004', 'david@example.com', 'David Osei', 'member', true, 'Marketing', 'Europe/London'),
--   ('00000000-0000-0000-0000-000000000005', 'eve@example.com', 'Eve Patel', 'viewer', false, 'Design', 'Asia/Kolkata')
-- on conflict (id) do nothing;
