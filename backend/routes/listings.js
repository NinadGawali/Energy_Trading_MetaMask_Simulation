const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all active listings with optional search filter using LIKE
router.get('/', (req, res) => {
  const { search, source } = req.query;
  
  let query = `
    SELECT l.*, u.name as provider_name, u.email as provider_email
    FROM listings l
    JOIN users u ON l.provider_id = u.id
    WHERE l.status LIKE 'active'
  `;
  
  const params = [];
  
  // Filter by energy source using LIKE
  if (source && source !== 'all') {
    query += ` AND l.energy_source LIKE ?`;
    params.push(`%${source}%`);
  }
  
  // Search by provider name or energy source using LIKE
  if (search) {
    query += ` AND (u.name LIKE ? OR l.energy_source LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }
  
  query += ` ORDER BY l.created_at DESC`;
  
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ listings: rows || [] });
  });
});

// Get all listings (including expired/sold) for price prediction
router.get('/all', (req, res) => {
  const query = `
    SELECT l.*, u.name as provider_name
    FROM listings l
    JOIN users u ON l.provider_id = u.id
    ORDER BY l.created_at DESC
  `;
  
  db.all(query, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ listings: rows || [] });
  });
});

// Get listings by provider wallet using LIKE for case-insensitive match
router.get('/provider/:wallet', (req, res) => {
  const { wallet } = req.params;
  const query = `
    SELECT l.*, u.name as provider_name
    FROM listings l
    JOIN users u ON l.provider_id = u.id
    WHERE l.provider_wallet LIKE ?
    ORDER BY l.created_at DESC
  `;
  
  db.all(query, [wallet], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ listings: rows || [] });
  });
});

// Get listing by ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const query = `
    SELECT l.*, u.name as provider_name, u.email as provider_email
    FROM listings l
    JOIN users u ON l.provider_id = u.id
    WHERE l.id = ?
  `;
  
  db.get(query, [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Listing not found' });
      return;
    }
    res.json({ listing: row });
  });
});

// Create new listing
router.post('/', (req, res) => {
  const {
    provider_wallet,
    energy_amount,
    price_per_kwh,
    duration_hours,
    energy_source
  } = req.body;

  if (!provider_wallet || !energy_amount || !price_per_kwh || !duration_hours || !energy_source) {
    res.status(400).json({ error: 'Missing required fields' });
    return;
  }

  // Get provider_id from wallet
  db.get(
    'SELECT id FROM users WHERE wallet_address = ?',
    [provider_wallet],
    (err, user) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!user) {
        res.status(404).json({ error: 'Provider not found. Please register first.' });
        return;
      }

      const total_price = energy_amount * price_per_kwh;
      const expires_at = new Date(Date.now() + duration_hours * 60 * 60 * 1000).toISOString();

      db.run(
        `INSERT INTO listings (provider_id, provider_wallet, energy_amount, price_per_kwh, 
         total_price, duration_hours, energy_source, status, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?)`,
        [user.id, provider_wallet, energy_amount, price_per_kwh, total_price, 
         duration_hours, energy_source, expires_at],
        function(err) {
          if (err) {
            res.status(500).json({ error: err.message });
            return;
          }
          res.status(201).json({
            message: 'Listing created successfully',
            listing: {
              id: this.lastID,
              provider_wallet,
              energy_amount,
              price_per_kwh,
              total_price,
              duration_hours,
              energy_source,
              expires_at
            }
          });
        }
      );
    }
  );
});

// Update listing status
router.put('/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['active', 'sold', 'expired', 'cancelled'].includes(status)) {
    res.status(400).json({ error: 'Invalid status' });
    return;
  }

  db.run(
    'UPDATE listings SET status = ? WHERE id = ?',
    [status, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Listing not found' });
        return;
      }
      res.json({ message: 'Listing status updated successfully' });
    }
  );
});

// Delete listing
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM listings WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Listing not found' });
      return;
    }
    res.json({ message: 'Listing deleted successfully' });
  });
});

module.exports = router;
