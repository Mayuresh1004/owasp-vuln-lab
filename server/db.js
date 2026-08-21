// db.js
// SQLite layer using Node's built-in `node:sqlite` module (no native build
// step, avoids prebuilt-binary / Node-version compatibility issues).
// NOTE: This lab stores passwords in PLAINTEXT and keeps sensitive PII
// (SSN, credit card) unencrypted in the database on purpose (OWASP A02 -
// Cryptographic Failures). Do not use this pattern in real applications.

const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const DB_PATH = path.join(__dirname, 'lab.db');
const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL');

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      email TEXT,
      ssn TEXT,
      credit_card TEXT
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

function seedIfEmpty() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (count > 0) return;

  const insertUser = db.prepare(
    'INSERT INTO users (username, password, role, email, ssn, credit_card) VALUES (?, ?, ?, ?, ?, ?)'
  );
  // Passwords stored in plaintext (A02). Default admin creds (A05).
  const users = [
    ['admin', 'admin123', 'admin', 'admin@lab.local', '123-45-6789', '4111-1111-1111-1111'],
    ['bob', 'password', 'user', 'bob@lab.local', '987-65-4321', '5500-0000-0000-0004'],
    ['alice', 'secret', 'user', 'alice@lab.local', '111-22-3333', '3400-0000-0000-0099'],
  ];
  for (const r of users) insertUser.run(...r);

  const insertProduct = db.prepare('INSERT INTO products (name, description, price) VALUES (?, ?, ?)');
  const products = [
    ['Widget', 'A useful widget', 9.99],
    ['Gadget', 'A fancy gadget', 19.99],
    ['Gizmo', 'A small gizmo', 4.5],
  ];
  for (const r of products) insertProduct.run(...r);

  const insertComment = db.prepare('INSERT INTO comments (author, body, created_at) VALUES (?, ?, ?)');
  insertComment.run('alice', 'Welcome to the lab! Try the challenges.', new Date().toISOString());
}

initSchema();
seedIfEmpty();

module.exports = { db, DB_PATH };
