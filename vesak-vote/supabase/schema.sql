-- ============================================================
-- Badulla Central College Vesak Lantern Competition 2026
-- Supabase Database Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- LANTERNS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS lanterns (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  number      INTEGER NOT NULL UNIQUE CHECK (number BETWEEN 1 AND 12),
  title       TEXT NOT NULL,
  team_name   TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url   TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- VOTES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS votes (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lantern_id     UUID NOT NULL REFERENCES lanterns(id) ON DELETE CASCADE,
  device_id      TEXT NOT NULL,
  fingerprint    TEXT NOT NULL,
  ip_hash        TEXT NOT NULL,
  session_token  TEXT NOT NULL DEFAULT uuid_generate_v4()::TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS votes_lantern_id_idx   ON votes(lantern_id);
CREATE INDEX IF NOT EXISTS votes_device_id_idx    ON votes(device_id);
CREATE INDEX IF NOT EXISTS votes_fingerprint_idx  ON votes(fingerprint);
CREATE INDEX IF NOT EXISTS votes_ip_hash_idx      ON votes(ip_hash);
CREATE INDEX IF NOT EXISTS votes_created_at_idx   ON votes(created_at);

-- ============================================================
-- DEVICE TRACKING TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS device_tracking (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id      TEXT NOT NULL UNIQUE,
  fingerprint    TEXT NOT NULL,
  ip_hash        TEXT NOT NULL,
  total_votes    INTEGER NOT NULL DEFAULT 0 CHECK (total_votes >= 0),
  last_voted_at  TIMESTAMPTZ,
  is_blocked     BOOLEAN NOT NULL DEFAULT FALSE,
  block_reason   TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS device_tracking_device_id_idx     ON device_tracking(device_id);
CREATE INDEX IF NOT EXISTS device_tracking_fingerprint_idx   ON device_tracking(fingerprint);
CREATE INDEX IF NOT EXISTS device_tracking_ip_hash_idx       ON device_tracking(ip_hash);

-- ============================================================
-- APP CONFIG TABLE (for admin overrides)
-- ============================================================
CREATE TABLE IF NOT EXISTS app_config (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Insert default config
INSERT INTO app_config (key, value) VALUES
  ('voting_force_closed', 'false'),
  ('voting_force_open',   'false'),
  ('max_votes_per_device', '5'),
  ('vote_cooldown_seconds', '10')
ON CONFLICT (key) DO NOTHING;

-- ============================================================
-- ADMIN USERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS admin_users (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username     TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login   TIMESTAMPTZ
);

-- ============================================================
-- VOTE COUNTS VIEW (for leaderboard)
-- ============================================================
CREATE OR REPLACE VIEW vote_counts AS
SELECT
  l.id,
  l.number,
  l.title,
  l.team_name,
  l.description,
  l.image_url,
  l.is_active,
  COUNT(v.id)::INTEGER AS vote_count,
  RANK() OVER (ORDER BY COUNT(v.id) DESC)::INTEGER AS rank
FROM lanterns l
LEFT JOIN votes v ON l.id = v.lantern_id
WHERE l.is_active = TRUE
GROUP BY l.id
ORDER BY vote_count DESC, l.number ASC;

-- ============================================================
-- UPDATED_AT TRIGGERS
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER lanterns_updated_at
  BEFORE UPDATE ON lanterns
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER device_tracking_updated_at
  BEFORE UPDATE ON device_tracking
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Lanterns: public read, service-role write
ALTER TABLE lanterns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "lanterns_public_read"  ON lanterns FOR SELECT USING (TRUE);
CREATE POLICY "lanterns_service_write" ON lanterns FOR ALL USING (auth.role() = 'service_role');

-- Votes: insert via API only, service-role full access
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "votes_insert_anon"    ON votes FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "votes_service_all"    ON votes FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "votes_public_select"  ON votes FOR SELECT USING (TRUE);

-- Device tracking: managed by API
ALTER TABLE device_tracking ENABLE ROW LEVEL SECURITY;
CREATE POLICY "device_service_all"    ON device_tracking FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "device_anon_select"    ON device_tracking FOR SELECT USING (TRUE);

-- App config: public read
ALTER TABLE app_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "config_public_read"    ON app_config FOR SELECT USING (TRUE);
CREATE POLICY "config_service_write"  ON app_config FOR ALL USING (auth.role() = 'service_role');

-- Admin users: service only
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin_service_only"    ON admin_users FOR ALL USING (auth.role() = 'service_role');

-- ============================================================
-- REALTIME
-- ============================================================
-- Enable realtime for leaderboard updates
ALTER PUBLICATION supabase_realtime ADD TABLE votes;
ALTER PUBLICATION supabase_realtime ADD TABLE lanterns;
