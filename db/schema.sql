-- PeerFok PostgreSQL schema (Neon Postgres 18)

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id BIGINT NOT NULL UNIQUE,
  telegram_username TEXT,
  telegram_photo_url TEXT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL DEFAULT '',
  display_name TEXT NOT NULL,
  university TEXT NOT NULL DEFAULT '',
  degree_level TEXT NOT NULL DEFAULT 'undergrad' CHECK (degree_level IN ('high_school','undergrad','masters','phd','gap_year','recent_grad')),
  major TEXT NOT NULL DEFAULT '',
  graduation_year INTEGER CHECK (graduation_year IS NULL OR (graduation_year BETWEEN 2020 AND 2036)),
  city TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  timezone TEXT NOT NULL DEFAULT '',
  work_mode TEXT NOT NULL DEFAULT 'hybrid' CHECK (work_mode IN ('in_person','remote','hybrid')),
  open_to_other_campuses BOOLEAN NOT NULL DEFAULT TRUE,
  is_technical BOOLEAN NOT NULL DEFAULT FALSE,
  primary_role TEXT NOT NULL DEFAULT 'engineering' CHECK (primary_role IN ('engineering','design','product','research_ml','growth_business','hardware','other')),
  skills TEXT[] NOT NULL DEFAULT '{}',
  elevator_pitch TEXT NOT NULL DEFAULT '',
  impressive_accomplishment TEXT NOT NULL DEFAULT '',
  experiences JSONB NOT NULL DEFAULT '[]'::jsonb,
  github_url TEXT NOT NULL DEFAULT '',
  linkedin_url TEXT NOT NULL DEFAULT '',
  portfolio_url TEXT NOT NULL DEFAULT '',
  x_url TEXT NOT NULL DEFAULT '',
  intro_video_url TEXT NOT NULL DEFAULT '',
  idea_status TEXT NOT NULL DEFAULT 'exploring' CHECK (idea_status IN ('have_idea','exploring','open_to_join')),
  project_title TEXT NOT NULL DEFAULT '',
  project_pitch TEXT NOT NULL DEFAULT '',
  project_stage TEXT NOT NULL DEFAULT 'idea' CHECK (project_stage IN ('idea','prototype','mvp','users','hackathon')),
  project_domains TEXT[] NOT NULL DEFAULT '{}',
  looking_for_roles TEXT[] NOT NULL DEFAULT '{}',
  looking_for_summary TEXT NOT NULL DEFAULT '',
  commitment_level TEXT NOT NULL DEFAULT 'part_time_10_20' CHECK (commitment_level IN ('hackathon_weekend','part_time_5_10','part_time_10_20','full_time_summer','full_time_startup')),
  hours_per_week INTEGER NOT NULL DEFAULT 10 CHECK (hours_per_week BETWEEN 1 AND 80),
  compensation_expectation TEXT NOT NULL DEFAULT 'learning_portfolio' CHECK (compensation_expectation IN ('learning_portfolio','course_credit','equal_equity','equity_discuss','hackathon_prize')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  profile_completed BOOLEAN NOT NULL DEFAULT FALSE,
  profile_views INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_active_completed ON users (is_active, profile_completed, is_demo, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_role_idea ON users (primary_role, idea_status, commitment_level);

CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions (expires_at);

CREATE TABLE IF NOT EXISTS invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined','withdrawn')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  responded_at TIMESTAMPTZ,
  CHECK (sender_id <> receiver_id),
  UNIQUE (sender_id, receiver_id)
);

CREATE INDEX IF NOT EXISTS idx_invites_receiver_status ON invites (receiver_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invites_sender_status ON invites (sender_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invite_id UUID NOT NULL REFERENCES invites(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_invite_created ON messages (invite_id, created_at ASC);

CREATE TABLE IF NOT EXISTS saved_profiles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, target_user_id),
  CHECK (user_id <> target_user_id)
);

CREATE TABLE IF NOT EXISTS skipped_profiles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, target_user_id),
  CHECK (user_id <> target_user_id)
);

CREATE TABLE IF NOT EXISTS telegram_auth_replays (
  hash TEXT PRIMARY KEY,
  auth_date BIGINT NOT NULL,
  used_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
