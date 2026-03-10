import { Router } from 'express';
import { getDatabase } from '../models/database.js';

const db = getDatabase();

// Auth routes
export const authRoutes = Router();

authRoutes.post('/login', (req, res) => {
  const { username } = req.body;
  if (!username) {
    return res.status(400).json({ error: 'Username required' });
  }
  db.get('SELECT * FROM users WHERE username = ?', [username], (err, row) => {
    if (err || !row) {
      // Create new user
      db.run('INSERT INTO users (username, balance) VALUES (?, ?)', [username, 100000], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, user: { id: this.lastID, username, balance: 100000 } });
      });
    } else {
      res.json({ success: true, user: { id: row.id, username: row.username, balance: row.balance } });
    }
  });
});

// Position routes
export const positionRoutes = Router();

positionRoutes.get('/', (req, res) => {
  const { userId } = req.query;
  db.all('SELECT * FROM positions WHERE user_id = ?', [userId], (err, rows) => {
    res.json(rows);
  });
});

positionRoutes.post('/', (req, res) => {
  const { userId, x, y, cost } = req.body;
  db.run(
    'INSERT INTO positions (user_id, x_coordinate, y_coordinate, cost, status) VALUES (?, ?, ?, ?, ?)',
    [userId, x, y, cost, 'OPEN'],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, x, y, cost, status: 'OPEN' });
    }
  );
});

positionRoutes.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run('UPDATE positions SET status = ?, closed_at = ? WHERE id = ?', ['CLOSED', new Date(), id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Game routes
export const gameRoutes = Router();

gameRoutes.get('/tick', (req, res) => {
  const { tickId } = req.query;
  db.get('SELECT * FROM game_state WHERE tick_id = ?', [tickId], (err, row) => {
    if (err || !row) {
      return res.json({ tickId: 0, price: 50, x: 50, y: 50, isDowntime: false });
    }
    res.json(row);
  });
});

gameRoutes.get('/history', (req, res) => {
  const { limit } = req.query;
  db.all('SELECT * FROM game_state ORDER BY tick_id DESC LIMIT ?', [limit], (err, rows) => {
    res.json(rows.reverse());
  });
});

// Transaction routes
export const transactionRoutes = Router();

transactionRoutes.get('/', (req, res) => {
  const { userId } = req.query;
  db.all('SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 50', [userId], (err, rows) => {
    res.json(rows);
  });
});

// Chat routes
export const chatRoutes = Router();

chatRoutes.post('/message', (req, res) => {
  const { userId, message } = req.body;
  db.run('INSERT INTO chat_messages (user_id, message) VALUES (?, ?)', [userId, message], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, message });
  });
});

chatRoutes.get('/messages', (req, res) => {
  const { limit } = req.query;
  db.all('SELECT * FROM chat_messages ORDER BY created_at DESC LIMIT ?', [limit], (err, rows) => {
    res.json(rows.reverse());
  });
});
