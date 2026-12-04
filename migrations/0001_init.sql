-- The Good Wire database (Cloudflare D1 / SQLite).

-- Stories: only headline, snippet, image link, outlet, time and link are kept.
CREATE TABLE IF NOT EXISTS stories (
  id         TEXT PRIMARY KEY,
  url        TEXT NOT NULL,
  title      TEXT NOT NULL,
  snippet    TEXT NOT NULL DEFAULT '',
  image      TEXT,
  outlet     TEXT NOT NULL,
  published  INTEGER NOT NULL,          -- ms since 1970 UTC
  section    TEXT NOT NULL,
  topic      TEXT,
  regions    TEXT NOT NULL DEFAULT '',  -- comma separated
  categories TEXT NOT NULL DEFAULT '',  -- comma separated
  paywall    TEXT NOT NULL DEFAULT 'free',
  good       REAL NOT NULL DEFAULT 0.3,
  distress   REAL NOT NULL DEFAULT 0,
  celeb      INTEGER NOT NULL DEFAULT 0,
  added      INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS stories_section_time ON stories (section, published DESC);
CREATE INDEX IF NOT EXISTS stories_time ON stories (published DESC);

-- One row per story per region, so "Local" can find stories quickly.
CREATE TABLE IF NOT EXISTS story_regions (
  story_id  TEXT NOT NULL,
  region    TEXT NOT NULL,
  published INTEGER NOT NULL,
  PRIMARY KEY (region, story_id)
);
CREATE INDEX IF NOT EXISTS story_regions_time ON story_regions (region, published DESC);

-- Full-text search over headlines and snippets.
CREATE VIRTUAL TABLE IF NOT EXISTS stories_fts USING fts5(title, snippet, content='stories', content_rowid='rowid');
CREATE TRIGGER IF NOT EXISTS stories_ai AFTER INSERT ON stories BEGIN
  INSERT INTO stories_fts (rowid, title, snippet) VALUES (new.rowid, new.title, new.snippet);
END;
CREATE TRIGGER IF NOT EXISTS stories_ad AFTER DELETE ON stories BEGIN
  INSERT INTO stories_fts (stories_fts, rowid, title, snippet) VALUES ('delete', old.rowid, old.title, old.snippet);
END;

-- Current official alerts (weather warnings, civil defence, roads, quakes).
CREATE TABLE IF NOT EXISTS alerts (
  id      TEXT PRIMARY KEY,
  source  TEXT NOT NULL,                -- metservice | nema | nzta | geonet
  data    TEXT NOT NULL,                -- JSON Alert
  expires INTEGER,
  updated INTEGER NOT NULL
);

-- Small settings: last update time, feed health, refresh limiter.
CREATE TABLE IF NOT EXISTS meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
