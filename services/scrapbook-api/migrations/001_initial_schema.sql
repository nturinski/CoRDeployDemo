-- Migration: 001_initial_schema
-- Creates all tables for the scrapbook application

-- Drop legacy tables from previous scaffold
DROP TABLE IF EXISTS stickers CASCADE;
DROP TABLE IF EXISTS scrapbook_pages CASCADE;
DROP TABLE IF EXISTS photos CASCADE;
DROP TABLE IF EXISTS couple_invites CASCADE;
DROP TABLE IF EXISTS couples CASCADE;
DROP TABLE IF EXISTS pairings CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS knex_migrations CASCADE;
DROP TABLE IF EXISTS knex_migrations_lock CASCADE;

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE couples (
  id UUID PRIMARY KEY,
  user1_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user2_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT couples_unique_pair UNIQUE (user1_id, user2_id)
);

CREATE TABLE couple_invites (
  id UUID PRIMARY KEY,
  inviter_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  partner_email VARCHAR(255) NOT NULL,
  invite_code VARCHAR(20) NOT NULL UNIQUE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE photos (
  id UUID PRIMARY KEY,
  couple_id UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  uploaded_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blob_url TEXT NOT NULL,
  caption TEXT,
  file_name VARCHAR(255) NOT NULL,
  file_size BIGINT NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE scrapbook_pages (
  id UUID PRIMARY KEY,
  couple_id UUID NOT NULL REFERENCES couples(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  layout TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'decorated', 'complete')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE stickers (
  id UUID PRIMARY KEY,
  page_id UUID NOT NULL REFERENCES scrapbook_pages(id) ON DELETE CASCADE,
  photo_id UUID NOT NULL REFERENCES photos(id) ON DELETE CASCADE,
  emoji VARCHAR(10) NOT NULL,
  x DOUBLE PRECISION NOT NULL CHECK (x >= 0 AND x <= 1),
  y DOUBLE PRECISION NOT NULL CHECK (y >= 0 AND y <= 1),
  scale DOUBLE PRECISION NOT NULL DEFAULT 1.0 CHECK (scale >= 0.1 AND scale <= 5),
  rotation DOUBLE PRECISION NOT NULL DEFAULT 0 CHECK (rotation >= -360 AND rotation <= 360),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_couples_user1 ON couples(user1_id);
CREATE INDEX IF NOT EXISTS idx_couples_user2 ON couples(user2_id);
CREATE INDEX IF NOT EXISTS idx_couple_invites_inviter ON couple_invites(inviter_user_id);
CREATE INDEX IF NOT EXISTS idx_couple_invites_code ON couple_invites(invite_code);
CREATE INDEX IF NOT EXISTS idx_photos_couple ON photos(couple_id);
CREATE INDEX IF NOT EXISTS idx_photos_uploader ON photos(uploaded_by_user_id);
CREATE INDEX IF NOT EXISTS idx_photos_created ON photos(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scrapbook_pages_couple ON scrapbook_pages(couple_id);
CREATE INDEX IF NOT EXISTS idx_stickers_page ON stickers(page_id);
