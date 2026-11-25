// backend/src/database/db.js
// Project ZENITH - SQLite database connection

const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

// The database file lives in backend/data/ (ignored by Git)
const dataFolder = path.join(__dirname, '..', '..', 'data');
fs.mkdirSync(dataFolder, { recursive: true });

const dbPath = path.join(dataFolder, 'zenith.db');
const db = new Database(dbPath);

// SQLite does NOT enforce foreign keys unless we turn them ON
db.pragma('foreign_keys = ON');

module.exports = db;