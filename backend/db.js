// backend/db.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbFile = path.resolve(__dirname, 'memory.db');
const db = new sqlite3.Database(dbFile);

// Create table with all columns we need (idempotent)
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS memories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      summary TEXT,
      text TEXT,
      tags TEXT,
      mood TEXT,
      image TEXT,
      favorite INTEGER DEFAULT 0,
      signature TEXT,
      sealed_until TEXT,
      created_at TEXT
    );
  `);
});

module.exports = db;
