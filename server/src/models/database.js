import sqlite3 from 'sqlite3';
import { promises as fs } from 'fs';

const DB_PATH = './database/trading_game.db';

const createTables = async () => {
  const schema = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      balance REAL DEFAULT 100000.00,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS positions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      x_coordinate REAL NOT NULL,
      y_coordinate REAL NOT NULL,
      cost REAL NOT NULL,
      status TEXT DEFAULT 'OPEN',
      closed_at DATETIME,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      position_id INTEGER,
      tick_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS game_state (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tick_id INTEGER UNIQUE,
      price REAL NOT NULL,
      day INTEGER,
      day_offset REAL,
      is_downtime BOOLEAN DEFAULT FALSE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE INDEX IF NOT EXISTS idx_positions_user ON positions(user_id);
    CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);
    CREATE INDEX IF NOT EXISTS idx_chat_user ON chat_messages(user_id);
  `;

  await fs.writeFile(DB_PATH, schema);
  const db = new sqlite3.Database(DB_PATH);
  db.serialize(() => {
    db.all('SELECT name FROM sqlite_master WHERE type="table"', (err, rows) => {
      if (err) console.error('DB Error:', err);
    });
  });
  return db;
};

export const initializeDatabase = async () => {
  const db = await createTables();
  console.log('Database initialized');
  return db;
};

export const getDatabase = () => {
  try {
    const db = new sqlite3.Database(DB_PATH);
    return db;
  } catch (err) {
    console.error('DB Error:', err);
    return null;
  }
};

export default { initializeDatabase, getDatabase };
