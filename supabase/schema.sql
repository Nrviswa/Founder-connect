-- Founder Connect — Supabase PostgreSQL Schema & Row Level Security
-- Run this in your Supabase SQL Editor to provision the production database.

create extension if not exists "pgcrypto";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  qr_token text unique not null default encode(gen_random_bytes(12), 'hex'),
  full_name text not null,
  avatar_url text,
  headline text not null default '',
  designation text not null default '',
  company_name text not null default '',
  industry text not null default 'SaaS & Cloud',
  city text not null default '',
  bio text not null default '',
  building_what text not null default '',
  company_website text,
  linkedin_url text,
  company_stage text not null default 'MVP' check (company_stage in ('Idea', 'MVP', 'Early Stage', 'Growth', 'Established')),
  networking_intentions text[] not null default '{}',
  email text not null,
  phone text,
  show_email boolean not null default false,
  show_phone boolean not null default false,
  event_discoverable boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. EVENTS
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  location text not null,
  category text not null,
  date text not null,
  join_code text unique not null,
  organizer_id uuid not null references public.profiles(id) on delete cascade,
  organizer_name text not null,
  created_at timestamptz not null default now()
);

alter table public.events enable row level security;

create policy "Events are viewable by authenticated users"
  on public.events for select
  to authenticated
  using (true);

create policy "Authenticated users can create events"
  on public.events for insert
  to authenticated
  with check (auth.uid() = organizer_id);

-- 3. EVENT MEMBERS
create table if not exists public.event_members (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique(event_id, profile_id)
);

alter table public.event_members enable row level security;

create policy "Event members are viewable by authenticated users"
  on public.event_members for select
  to authenticated
  using (true);

create policy "Users can join events as themselves"
  on public.event_members for insert
  to authenticated
  with check (auth.uid() = profile_id);

-- 4. CONNECTION REQUESTS
create table if not exists public.connection_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid references public.events(id) on delete set null,
  message text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint no_self_request check (sender_id <> receiver_id),
  unique(sender_id, receiver_id)
);

alter table public.connection_requests enable row level security;

create policy "Users can view requests they sent or received"
  on public.connection_requests for select
  to authenticated
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "Users can send connection requests as themselves"
  on public.connection_requests for insert
  to authenticated
  with check (auth.uid() = sender_id);

create policy "Receivers can update request status"
  on public.connection_requests for update
  to authenticated
  using (auth.uid() = receiver_id);

-- 5. CONNECTIONS (Mutual, created only when a request is accepted)
create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  user_a_id uuid not null references public.profiles(id) on delete cascade,
  user_b_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid references public.events(id) on delete set null,
  connected_at timestamptz not null default now(),
  constraint no_self_connection check (user_a_id <> user_b_id),
  unique(user_a_id, user_b_id)
);

alter table public.connections enable row level security;

create policy "Users can view their own connections"
  on public.connections for select
  to authenticated
  using (auth.uid() = user_a_id or auth.uid() = user_b_id);

create policy "Users can create connections they are part of"
  on public.connections for insert
  to authenticated
  with check (auth.uid() = user_a_id or auth.uid() = user_b_id);

create policy "Users can remove their own connections"
  on public.connections for delete
  to authenticated
  using (auth.uid() = user_a_id or auth.uid() = user_b_id);

-- 6. PRIVATE NOTES
create table if not exists public.private_notes (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  target_profile_id uuid not null references public.profiles(id) on delete cascade,
  content text not null default '',
  updated_at timestamptz not null default now(),
  unique(author_id, target_profile_id)
);

alter table public.private_notes enable row level security;

create policy "Users can only access their own private notes"
  on public.private_notes for all
  to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

-- 7. NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('connection_request', 'connection_accepted', 'event_invite', 'event_announcement')),
  title text not null,
  body text not null,
  link_to text not null,
  related_profile_id uuid references public.profiles(id) on delete set null,
  related_event_id uuid references public.events(id) on delete set null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;

create policy "Users can view and update their own notifications"
  on public.notifications for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
