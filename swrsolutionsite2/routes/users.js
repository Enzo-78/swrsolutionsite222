const express = require('express');
const db = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all user routes
router.use(authenticateToken);

// Purchase product
router.post('/purchase', (req, res) => {
  const { product_id, plan_id } = req.body;
  const userId = req.user.id;

  if (!product_id || !plan_id) {
    return res.status(400).json({ error: 'Product and plan required' });
  }

  // Get plan details
  db.get('SELECT * FROM plans WHERE id = ? AND product_id = ?', [plan_id, product_id], (err, plan) => {
    if (err || !plan) {
      return res.status(400).json({ error: 'Invalid plan' });
    }

    // Get product details
    db.get('SELECT * FROM products WHERE id = ?', [product_id], (err, product) => {
      if (err || !product) {
        return res.status(400).json({ error: 'Invalid product' });
      }

      const profit = plan.price - (plan.cost || 0);

      // Create order
      db.run(
        `INSERT INTO orders (user_id, product_id, plan_id, price, cost, profit, status) 
         VALUES (?, ?, ?, ?, ?, ?, 'completed')`,
        [userId, product_id, plan_id, plan.price, plan.cost || 0, profit],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Error creating order' });
          }

          // Generate license key
          const prefix = product.name.replace(/[^A-Z]/gi, '').substring(0, 3).toUpperCase();
          const random1 = Math.random().toString(36).substring(2, 6).toUpperCase();
          const random2 = Math.random().toString(36).substring(2, 6).toUpperCase();
          const random3 = Math.floor(Math.random() * 9000 + 1000);
          const key = `SWR-${prefix}-${random1}-${random2}-${random3}`;

          // Calculate expiration
          let expires_at = null;
          if (plan.period !== 'lifetime') {
            const exp = new Date();
            if (plan.period === 'day') exp.setDate(exp.getDate() + 1);
            else if (plan.period === 'week') exp.setDate(exp.getDate() + 7);
            else if (plan.period === 'month') exp.setMonth(exp.getMonth() + 1);
            expires_at = exp.toISOString();
          }

          // Store key
          db.run(
            `INSERT INTO license_keys (key, user_id, product_id, plan_id, expires_at, status) 
             VALUES (?, ?, ?, ?, ?, 'active')`,
            [key, userId, product_id, plan_id, expires_at],
            function(err) {
              if (err) {
                return res.status(500).json({ error: 'Error generating key' });
              }

              res.json({ 
                success: true, 
                license_key: key,
                expires_at,
                order_id: this.lastID
              });
            }
          );
        }
      );
    });
  });
});

// Get user's orders
router.get('/orders', (req, res) => {
  db.all(
    `SELECT 
      o.id, o.price, o.status, o.created_at,
      p.name as product_name,
      pl.name as plan_name
     FROM orders o
     JOIN products p ON o.product_id = p.id
     JOIN plans pl ON o.plan_id = pl.id
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC`,
    [req.user.id],
    (err, orders) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }
      res.json(orders);
    }
  );
});

// Get user's license keys
router.get('/keys', (req, res) => {
  db.all(
    `SELECT 
      k.id, k.key, k.expires_at, k.status, k.created_at,
      p.name as product_name,
      pl.name as plan_name
     FROM license_keys k
     JOIN products p ON k.product_id = p.id
     JOIN plans pl ON k.plan_id = pl.id
     WHERE k.user_id = ?
     ORDER BY k.created_at DESC`,
    [req.user.id],
    (err, keys) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }
      res.json(keys);
    }
  );
});

module.exports = router;
