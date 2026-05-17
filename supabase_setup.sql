-- ============================================================
-- JOEY SMALLERZ STAFF PORTAL — SUPABASE DATABASE SETUP
-- Run this entire script in your Supabase SQL Editor
-- ============================================================

-- 1. Staff Profiles (linked to Supabase Auth users)
create table if not exists staff_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  email text,
  role text not null default 'moderator'
    check (role in ('moderator', 'lead_moderator', 'admin', 'super_admin')),
  is_active boolean not null default true,
  created_at timestamptz default now()
);

-- 2. Announcements
create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  author_name text not null,
  priority text not null default 'normal'
    check (priority in ('normal', 'important', 'urgent')),
  pinned boolean not null default false,
  created_at timestamptz default now()
);

-- 3. LOA Requests
create table if not exists loa_requests (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid references staff_profiles(id) on delete cascade,
  staff_name text not null,
  staff_role text not null,
  start_date date not null,
  end_date date not null,
  reason text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'denied')),
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz default now()
);

-- 4. Ban + Watch List Trackers
create table if not exists trackers (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('ban', 'watch')),
  username text not null,
  platform text not null default 'Twitch',
  reason text not null,
  notes text,
  added_by text not null,
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) — IMPORTANT FOR SECURITY
-- ============================================================

-- Enable RLS on all tables
alter table staff_profiles enable row level security;
alter table announcements enable row level security;
alter table loa_requests enable row level security;
alter table trackers enable row level security;

-- Helper function: get current user's role
create or replace function get_my_role()
returns text as $$
  select role from staff_profiles where id = auth.uid()
$$ language sql security definer stable;

-- Helper function: check if user has minimum role
create or replace function has_role(minimum_role text)
returns boolean as $$
  select case get_my_role()
    when 'super_admin' then true
    when 'admin' then minimum_role in ('moderator', 'lead_moderator', 'admin')
    when 'lead_moderator' then minimum_role in ('moderator', 'lead_moderator')
    when 'moderator' then minimum_role = 'moderator'
    else false
  end
$$ language sql security definer stable;

-- Helper: check if user is active
create or replace function is_active_staff()
returns boolean as $$
  select is_active from staff_profiles where id = auth.uid()
$$ language sql security definer stable;

-- STAFF PROFILES policies
create policy "Staff can read own profile"
  on staff_profiles for select using (auth.uid() = id and is_active = true);

create policy "Admins can read all profiles"
  on staff_profiles for select using (has_role('admin') and is_active_staff());

create policy "Admins can update profiles"
  on staff_profiles for update using (has_role('admin') and is_active_staff());

create policy "Admins can insert profiles"
  on staff_profiles for insert with check (has_role('admin') and is_active_staff());

-- ANNOUNCEMENTS policies
create policy "Active staff can read announcements"
  on announcements for select using (is_active_staff());

create policy "Admins can insert announcements"
  on announcements for insert with check (has_role('admin') and is_active_staff());

create policy "Admins can update announcements"
  on announcements for update using (has_role('admin') and is_active_staff());

create policy "Admins can delete announcements"
  on announcements for delete using (has_role('admin') and is_active_staff());

-- LOA REQUESTS policies
create policy "Staff can read own LOA requests"
  on loa_requests for select using (staff_id = auth.uid() and is_active_staff());

create policy "Admins can read all LOA requests"
  on loa_requests for select using (has_role('admin') and is_active_staff());

create policy "Active staff can submit LOA"
  on loa_requests for insert with check (staff_id = auth.uid() and is_active_staff());

create policy "Admins can update LOA status"
  on loa_requests for update using (has_role('admin') and is_active_staff());

-- TRACKERS policies
create policy "Active staff can read trackers"
  on trackers for select using (is_active_staff());

create policy "Active staff can add tracker entries"
  on trackers for insert with check (is_active_staff());

create policy "Admins can delete tracker entries"
  on trackers for delete using (has_role('admin') and is_active_staff());

-- ============================================================
-- TRIGGER: Auto-create staff_profile when auth user is created
-- ============================================================
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.staff_profiles (id, display_name, email, role, is_active)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    new.email,
    'moderator',
    true
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================
-- SEED: Create first announcement
-- ============================================================
-- (Optional — run after your first admin user is set up)
-- insert into announcements (title, body, author_name, priority, pinned)
-- values ('Welcome to the Staff Portal!', 
--   'This is your new home for all staff resources, the roster, trackers, and more. Explore using the menu on the left.',
--   'Administrator', 'important', true);
