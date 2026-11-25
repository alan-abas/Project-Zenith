// backend/src/database/initDb.js
// Creates the database tables from schema.sql

const fs = require('fs');
const path = require('path');
const db = require('./db');

function initDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schema);
}

module.exports = initDatabase;

// If this file is run directly (npm run db:init), create the tables now
if (require.main === module) {
  initDatabase();

  const tables = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
    )
    .all()
    .map((row) => row.name);

  console.log('Database ready. Tables:', tables.join(', '));
}