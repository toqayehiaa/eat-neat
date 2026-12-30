-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- One row per person holds their whole Eat Neat data. Nobody can read or change anyone else's row.

create table if not exists public.eatneat_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.eatneat_state enable row level security;

create policy "read own data" on public.eatneat_state
  for select using (auth.uid() = user_id);

create policy "add own data" on public.eatneat_state
  for insert with check (auth.uid() = user_id);

create policy "change own data" on public.eatneat_state
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
