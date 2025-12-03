const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all users
router.get('/', (req, res) => {
  db.all('SELECT * FROM users ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ users: rows || [] });
  });
});

// Get user by wallet address - case insensitive using LIKE
router.get('/wallet/:address', (req, res) => {
  const { address } = req.params;
  // Use LOWER() for case-insensitive matching
  db.get(
    'SELECT * FROM users WHERE LOWER(wallet_address) = LOWER(?)',
    [address],
    (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!row) {
        res.status(404).json({ error: 'User not found' });
        return;
      }
      res.json({ user: row });
    }
  );
});

// Get user by ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ user: row });
  });
});

// Create new user
router.post('/', (req, res) => {
  const { name, wallet_address, user_type, email } = req.body;

  if (!name || !wallet_address) {
    res.status(400).json({ error: 'Name and wallet address are required' });
    return;
  }

  // Default to 'both' if no user_type specified
  const finalUserType = user_type || 'both';

  db.run(
    'INSERT INTO users (name, wallet_address, user_type, email) VALUES (?, ?, ?, ?)',
    [name, wallet_address, finalUserType, email || null],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          res.status(409).json({ error: 'Wallet address already registered' });
        } else {
          res.status(500).json({ error: err.message });
        }
        return;
      }
      res.status(201).json({
        message: 'User created successfully',
        user: { id: this.lastID, name, wallet_address, user_type: finalUserType, email }
      });
    }
  );
});

// Update user
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, user_type, email } = req.body;

  db.run(
    'UPDATE users SET name = ?, user_type = ?, email = ? WHERE id = ?',
    [name, user_type || 'both', email, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'User not found' });
        return;
      }
      res.json({ message: 'User updated successfully' });
    }
  );
});

module.exports = router;
