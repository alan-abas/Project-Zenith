// backend/src/database/migrateQuantity.js
// Project ZENITH - Phase 6: add the quantity column to storage_zones.
// Safe to run more than once.

const db = require('./db');

const columns = db.prepare('PRAGMA table_info(storage_zones)').all();
const hasQuantity = columns.some((column) => column.name === 'quantity');

if (hasQuantity) {
  console.log('quantity column already exists. Nothing to do.');
} else {
  db.exec(`
    ALTER TABLE storage_zones
    ADD COLUMN quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0)
  `);
  console.log('quantity column added to storage_zones.');
}