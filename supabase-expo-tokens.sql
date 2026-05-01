-- ============================================================
-- FLOCK — EXPO PUSH TOKENS
-- Run in Supabase SQL Editor (after push-notifications.sql)
-- Stores Expo push tokens for React Native mobile app
-- ============================================================

create table if not exists expo_push_tokens (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  family_id uuid not null references families(id) on delete cascade,
  token text not null,
  platform text not null default 'ios' check (platform in ('ios','android')),
  device_name text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, token)
);

alter table expo_push_tokens enable row level security;

create policy "user manages own expo tokens" on expo_push_tokens
  for all using (user_id = auth.uid());

create trigger expo_tokens_updated_at before update on expo_push_tokens
  for each row execute procedure update_updated_at();
