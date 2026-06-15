-- Signal database schema
-- Run this in the Supabase SQL editor (or via `supabase db push`)

create table profiles (
  id uuid references auth.users on delete cascade primary key,
  name text,
  challenge text,
  stress text,
  sleep text,
  goal text,
  body_type text,
  created_at timestamp with time zone default now()
);

create table checkins (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  user_message text,
  energy text,
  sleep_quality text,
  stress_level text,
  contextual_answer text,
  context text,
  step1 text,
  step2 text,
  step3 text,
  avoid text,
  predict text,
  created_at timestamp with time zone default now()
);

create table patterns (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  pattern_text text not null,
  dimension text,
  count integer default 1,
  first_seen timestamp with time zone default now(),
  last_seen timestamp with time zone default now()
);

create table reports (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  report_text text not null,
  created_at timestamp with time zone default now()
);

-- Row level security: users can only read and write their own data.

alter table profiles enable row level security;
alter table checkins enable row level security;
alter table patterns enable row level security;
alter table reports enable row level security;

create policy "profiles_select_own" on profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on profiles
  for update using (auth.uid() = id);
create policy "profiles_delete_own" on profiles
  for delete using (auth.uid() = id);

create policy "checkins_select_own" on checkins
  for select using (auth.uid() = user_id);
create policy "checkins_insert_own" on checkins
  for insert with check (auth.uid() = user_id);
create policy "checkins_update_own" on checkins
  for update using (auth.uid() = user_id);
create policy "checkins_delete_own" on checkins
  for delete using (auth.uid() = user_id);

create policy "patterns_select_own" on patterns
  for select using (auth.uid() = user_id);
create policy "patterns_insert_own" on patterns
  for insert with check (auth.uid() = user_id);
create policy "patterns_update_own" on patterns
  for update using (auth.uid() = user_id);
create policy "patterns_delete_own" on patterns
  for delete using (auth.uid() = user_id);

create policy "reports_select_own" on reports
  for select using (auth.uid() = user_id);
create policy "reports_insert_own" on reports
  for insert with check (auth.uid() = user_id);
create policy "reports_update_own" on reports
  for update using (auth.uid() = user_id);
create policy "reports_delete_own" on reports
  for delete using (auth.uid() = user_id);

-- Indexes for common queries
create index checkins_user_id_created_at_idx on checkins (user_id, created_at desc);
create index patterns_user_id_idx on patterns (user_id);
create index reports_user_id_created_at_idx on reports (user_id, created_at desc);
