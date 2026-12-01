-- backend/src/database/schema.sql
-- Project ZENITH database schema
-- NOTE: no X/Y/Z coordinates here. The Arduino keeps the coordinate map.

-- Permanent physical storage locations
-- Permanent physical storage locations
-- quantity = how many units of the index's one product type are stacked there
CREATE TABLE IF NOT EXISTS storage_zones (
  zone_index INTEGER PRIMARY KEY,
  zone_name  TEXT NOT NULL UNIQUE,
  enabled    INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
  quantity   INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0)
);

-- Products and their fixed storage index
CREATE TABLE IF NOT EXISTS products (
  product_id   INTEGER PRIMARY KEY AUTOINCREMENT,
  product_name TEXT NOT NULL CHECK (length(trim(product_name)) > 0),
  category     TEXT,
  zone_index   INTEGER NOT NULL REFERENCES storage_zones (zone_index),
  active       INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- No two ACTIVE products may share the same storage index
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_active_zone
  ON products (zone_index) WHERE active = 1;

-- Retrieval requests sent to the robot
CREATE TABLE IF NOT EXISTS commands (
  command_id TEXT PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products (product_id),
  zone_index INTEGER NOT NULL REFERENCES storage_zones (zone_index),
  status     TEXT NOT NULL DEFAULT 'QUEUED'
             CHECK (status IN ('QUEUED', 'ACCEPTED', 'MOVING', 'PICKING',
                               'DELIVERING', 'COMPLETED', 'ERROR', 'CANCELLED')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Final result of each robot operation
CREATE TABLE IF NOT EXISTS operation_history (
  history_id   INTEGER PRIMARY KEY AUTOINCREMENT,
  command_id   TEXT NOT NULL REFERENCES commands (command_id),
  result       TEXT NOT NULL CHECK (result IN ('COMPLETED', 'ERROR', 'CANCELLED')),
  details      TEXT,
  completed_at TEXT NOT NULL DEFAULT (datetime('now'))
);