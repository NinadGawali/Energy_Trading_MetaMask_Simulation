const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all transactions
router.get('/', (req, res) => {
  const query = `
    SELECT t.*, 
           l.energy_source,
           u1.name as buyer_name,
           u2.name as provider_name
    FROM transactions t
    JOIN listings l ON t.listing_id = l.id
    JOIN users u1 ON t.buyer_id = u1.id
    JOIN users u2 ON l.provider_id = u2.id
    ORDER BY t.created_at DESC
  `;
  
  db.all(query, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ transactions: rows });
  });
});

// Get transactions by buyer wallet
router.get('/buyer/:wallet', (req, res) => {
  const { wallet } = req.params;
  const query = `
    SELECT t.*, 
           l.energy_source,
           u1.name as buyer_name,
           u2.name as provider_name
    FROM transactions t
    JOIN listings l ON t.listing_id = l.id
    JOIN users u1 ON t.buyer_id = u1.id
    JOIN users u2 ON l.provider_id = u2.id
    WHERE t.buyer_wallet = ?
    ORDER BY t.created_at DESC
  `;
  
  db.all(query, [wallet], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ transactions: rows });
  });
});

// Get transactions by provider wallet
router.get('/provider/:wallet', (req, res) => {
  const { wallet } = req.params;
  const query = `
    SELECT t.*, 
           l.energy_source,
           u1.name as buyer_name,
           u2.name as provider_name
    FROM transactions t
    JOIN listings l ON t.listing_id = l.id
    JOIN users u1 ON t.buyer_id = u1.id
    JOIN users u2 ON l.provider_id = u2.id
    WHERE t.provider_wallet = ?
    ORDER BY t.created_at DESC
  `;
  
  db.all(query, [wallet], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ transactions: rows });
  });
});

// Create new transaction
router.post('/', (req, res) => {
  const {
    listing_id,
    buyer_wallet,
    tx_hash
  } = req.body;

  if (!listing_id || !buyer_wallet || !tx_hash) {
    res.status(400).json({ error: 'Missing required fields' });
    return;
  }

  // Get listing details
  db.get('SELECT * FROM listings WHERE id = ? AND status = "active"', [listing_id], (err, listing) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!listing) {
      res.status(404).json({ error: 'Active listing not found' });
      return;
    }

    // Get buyer_id from wallet
    db.get('SELECT id FROM users WHERE wallet_address = ?', [buyer_wallet], (err, buyer) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!buyer) {
        res.status(404).json({ error: 'Buyer not found. Please register first.' });
        return;
      }

      // Insert transaction
      db.run(
        `INSERT INTO transactions (listing_id, buyer_id, buyer_wallet, provider_wallet, 
         energy_amount, price_paid, tx_hash, status, confirmed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed', datetime('now'))`,
        [listing_id, buyer.id, buyer_wallet, listing.provider_wallet, 
         listing.energy_amount, listing.total_price, tx_hash],
        function(err) {
          if (err) {
            if (err.message.includes('UNIQUE')) {
              res.status(409).json({ error: 'Transaction hash already exists' });
            } else {
              res.status(500).json({ error: err.message });
            }
            return;
          }

          // Update listing status to sold
          db.run('UPDATE listings SET status = "sold" WHERE id = ?', [listing_id], (err) => {
            if (err) {
              console.error('Error updating listing status:', err.message);
            }
          });

          res.status(201).json({
            message: 'Transaction recorded successfully',
            transaction: {
              id: this.lastID,
              listing_id,
              buyer_wallet,
              provider_wallet: listing.provider_wallet,
              energy_amount: listing.energy_amount,
              price_paid: listing.total_price,
              tx_hash
            }
          });
        }
      );
    });
  });
});

// Update transaction status
router.put('/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['pending', 'confirmed', 'failed'].includes(status)) {
    res.status(400).json({ error: 'Invalid status' });
    return;
  }

  const updateFields = status === 'confirmed' 
    ? 'status = ?, confirmed_at = datetime("now")'
    : 'status = ?';

  db.run(
    `UPDATE transactions SET ${updateFields} WHERE id = ?`,
    status === 'confirmed' ? [status, id] : [status, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Transaction not found' });
        return;
      }
      res.json({ message: 'Transaction status updated successfully' });
    }
  );
});

module.exports = router;
