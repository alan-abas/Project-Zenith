// backend/src/database/seedTestData.js
// Adds clearly labelled SAMPLE data for development and testing.
// This is NOT the real storage plan and NOT real inventory.

const db = require('./db');
const initDatabase = require('./initDb');

// Make sure the tables exist first
initDatabase();

const sampleZones = [
  [1, 'TEST-A1'],
  [2, 'TEST-A2'],
  [3, 'TEST-A3'],
  [4, 'TEST-B1'],
  [5, 'TEST-B2'],
  [6, 'TEST-B3'],
];

const sampleProducts = [
  ['SAMPLE Screwdriver', 'Tools', 1],
  ['SAMPLE Resistor Pack', 'Electronics', 2],
  ['SAMPLE Battery', 'Electronics', 3],
];

// A transaction means: everything succeeds together, or nothing is saved
const seed = db.transaction(() => {
  const insertZone = db.prepare(
    'INSERT OR IGNORE INTO storage_zones (zone_index, zone_name) VALUES (?, ?)'
  );
  for (const [index, name] of sampleZones) {
    insertZone.run(index, name);
  }

  const existing = db
    .prepare("SELECT COUNT(*) AS n FROM products WHERE product_name LIKE 'SAMPLE %'")
    .get().n;

  if (existing > 0) {
    console.log('Sample products already exist. Nothing added.');
    return;
  }

  const insertProduct = db.prepare(
    'INSERT INTO products (product_name, category, zone_index) VALUES (?, ?, ?)'
  );
  for (const [name, category, index] of sampleProducts) {
    insertProduct.run(name, category, index);
  }
  console.log('Sample data added: 6 test indexes and 3 sample products.');
});

seed();