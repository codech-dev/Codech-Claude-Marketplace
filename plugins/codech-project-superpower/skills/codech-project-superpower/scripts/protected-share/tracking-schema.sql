CREATE TABLE IF NOT EXISTS links (
  token   TEXT PRIMARY KEY,
  label   TEXT NOT NULL,
  site    TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS visits (
  id       TEXT PRIMARY KEY,
  ts       INTEGER NOT NULL,
  site     TEXT NOT NULL,
  path     TEXT NOT NULL,
  token    TEXT NOT NULL DEFAULT '',
  vid      TEXT NOT NULL DEFAULT '',
  ip       TEXT,
  country  TEXT,
  city     TEXT,
  org      TEXT,
  ua       TEXT,
  device   TEXT,
  referer  TEXT,
  expired  INTEGER NOT NULL DEFAULT 0,
  seconds  INTEGER NOT NULL DEFAULT 0,
  scroll   INTEGER NOT NULL DEFAULT 0,
  sections TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS visits_ts ON visits (ts DESC);
CREATE INDEX IF NOT EXISTS visits_token ON visits (token);
-- Runtime expiry per site (written by n8n on send; read by the middleware).
CREATE TABLE IF NOT EXISTS share_settings (
  site    TEXT PRIMARY KEY,
  expires INTEGER NOT NULL,
  updated INTEGER NOT NULL DEFAULT 0
);
-- Clicks: tracked email links (/go/<name>, source 'email') and clicks on tracked pages (source 'page').
-- Added 2026-12-14; run this file again on an existing database (IF NOT EXISTS).
CREATE TABLE IF NOT EXISTS events (
  id       TEXT PRIMARY KEY,
  ts       INTEGER NOT NULL,
  site     TEXT NOT NULL,
  token    TEXT NOT NULL DEFAULT '',
  vid      TEXT NOT NULL DEFAULT '',
  visit    TEXT NOT NULL DEFAULT '',
  source   TEXT NOT NULL,
  name     TEXT NOT NULL,
  path     TEXT NOT NULL DEFAULT '',
  expired  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS events_token ON events (token);
CREATE INDEX IF NOT EXISTS events_visit ON events (visit);
