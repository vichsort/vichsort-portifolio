-- Analytics (docs/analytics.md, section 4). Ids only: titles, categories and techs stay in
-- the content graph and are joined when reading.

CREATE TABLE sessions (
  id            TEXT PRIMARY KEY,
  started_at    INTEGER NOT NULL,          -- unix seconds, set by the server
  source        TEXT NOT NULL,             -- utm_source, referrer host or 'direct'
  referrer      TEXT,                      -- host only
  utm_source    TEXT,
  utm_medium    TEXT,
  utm_campaign  TEXT,
  utm_term      TEXT,
  utm_content   TEXT,
  country       TEXT,
  region        TEXT,
  city          TEXT,
  device        TEXT NOT NULL,             -- desktop, mobile, tablet
  browser       TEXT,
  os            TEXT,
  viewport      TEXT,
  lang          TEXT NOT NULL,
  lang_chosen   INTEGER NOT NULL,          -- 1: chosen on the site; 0: came from the browser
  browser_lang  TEXT,
  theme         TEXT
) WITHOUT ROWID;

CREATE TABLE views (
  id          TEXT PRIMARY KEY,
  session_id  TEXT NOT NULL REFERENCES sessions (id) ON DELETE CASCADE,
  at          INTEGER NOT NULL,
  route       TEXT NOT NULL,
  node_id     TEXT,
  ref_id      TEXT,
  path        TEXT,                        -- only for not-found
  lang        TEXT NOT NULL,
  text_lang   TEXT,                        -- only when the text fell back
  seconds     INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;

CREATE TABLE events (
  id          INTEGER PRIMARY KEY,
  session_id  TEXT NOT NULL REFERENCES sessions (id) ON DELETE CASCADE,
  view_id     TEXT,
  at          INTEGER NOT NULL,
  name        TEXT NOT NULL,
  node_id     TEXT,
  target      TEXT,
  props       TEXT                         -- JSON, flat
);

CREATE INDEX sessions_started_at ON sessions (started_at);
CREATE INDEX views_at ON views (at);
CREATE INDEX views_session ON views (session_id);
CREATE INDEX events_at ON events (at);
CREATE INDEX events_session ON events (session_id);
