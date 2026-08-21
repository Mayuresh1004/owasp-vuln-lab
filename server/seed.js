// seed.js
// Force-reseed the database. Deletes lab.db and recreates sample data.
const fs = require('fs');
const path = require('path');
const { DB_PATH } = require('./db');

// Close is handled by requiring db; just remove the file for a clean reseed.
if (fs.existsSync(DB_PATH)) {
  fs.rmSync(DB_PATH, { force: true });
  if (fs.existsSync(DB_PATH + '-wal')) fs.rmSync(DB_PATH + '-wal', { force: true });
  if (fs.existsSync(DB_PATH + '-shm')) fs.rmSync(DB_PATH + '-shm', { force: true });
  console.log('Removed existing database.');
}
// Re-require to recreate with fresh seed.
delete require.cache[require.resolve('./db')];
require('./db');
console.log('Database seeded with sample users, products, and comments.');
