const express = require('express');
const db = require('../db/database');
const { authenticateToken } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');

const router = express.Router();

// Apply auth + admin middleware to all admin routes
router.use(authenticateToken);
router.use(requireAdmin);

// ========== PRODUCTS CRUD ==========

// Create product with plans
router.post('/products', (req, res) => {
  const { name, game, category, description, icon, badge, status, image, cost, plans } = req.body;

  if (!name || !game || !category || !plans || plans.length === 0) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    `INSERT INTO products (name, game, category, description, icon, badge, status, image, cost) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [name, game, category, description || '', icon || '', badge || '', status || 'undetected', image || '', cost || 0],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error creating product' });
      }

      const productId = this.lastID;

      // Insert plans
      const planInserts = plans.map(plan => {
        return new Promise((resolve, reject) => {
          db.run(
            `INSERT INTO plans (product_id, name, period, price, old_price, cost, is_best) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [productId, plan.name, plan.period, plan.price, plan.old || null, plan.cost || 0, plan.best ? 1 : 0],
            (err) => {
              if (err) reject(err);
              else resolve();
            }
          );
        });
      });

      Promise.all(planInserts)
        .then(() => {
          res.json({ success: true, id: productId, message: 'Product created successfully' });
        })
        .catch(() => {
          res.status(500).json({ error: 'Error creating plans' });
        });
    }
  );
});

// Update product with plans
router.put('/products/:id', (req, res) => {
  const { id } = req.params;
  const { name, game, category, description, icon, badge, status, image, cost, plans } = req.body;

  if (!name || !game || !category) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    `UPDATE products SET name = ?, game = ?, category = ?, description = ?, icon = ?, 
     badge = ?, status = ?, image = ?, cost = ?, updated_at = CURRENT_TIMESTAMP 
     WHERE id = ?`,
    [name, game, category, description || '', icon || '', badge || '', status || 'undetected', image || '', cost || 0, id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error updating product' });
      }

      // Delete existing plans
      db.run('DELETE FROM plans WHERE product_id = ?', [id], (err) => {
        if (err) {
          return res.status(500).json({ error: 'Error deleting old plans' });
        }

        // Insert new plans
        if (!plans || plans.length === 0) {
          return res.json({ success: true, message: 'Product updated successfully' });
        }

        const planInserts = plans.map(plan => {
          return new Promise((resolve, reject) => {
            db.run(
              `INSERT INTO plans (product_id, name, period, price, old_price, cost, is_best) 
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [id, plan.name, plan.period, plan.price, plan.old || null, plan.cost || 0, plan.best ? 1 : 0],
              (err) => {
                if (err) reject(err);
                else resolve();
              }
            );
          });
        });

        Promise.all(planInserts)
          .then(() => {
            res.json({ success: true, message: 'Product updated successfully' });
          })
          .catch(() => {
            res.status(500).json({ error: 'Error updating plans' });
          });
      });
    }
  );
});

// Delete product
router.delete('/products/:id', (req, res) => {
  const { id } = req.params;

  // Delete plans first (foreign key)
  db.run('DELETE FROM plans WHERE product_id = ?', [id], (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error deleting plans' });
    }

    // Delete product
    db.run('DELETE FROM products WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error deleting product' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Product not found' });
      }

      res.json({ success: true, message: 'Product deleted successfully' });
    });
  });
});

// ========== ANALYTICS ==========

// Get financial analytics
router.get('/analytics', (req, res) => {
  // Get total revenue, costs, profit
  db.get(
    `SELECT 
      COUNT(*) as total_orders,
      SUM(price) as total_revenue,
      SUM(cost) as total_costs,
      SUM(profit) as total_profit
     FROM orders`,
    (err, financial) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }

      // Get user count
      db.get('SELECT COUNT(*) as user_count FROM users', (err, userStats) => {
        if (err) {
          return res.status(500).json({ error: 'Server error' });
        }

        // Get product sales breakdown
        db.all(
          `SELECT 
            p.id, p.name, p.game, p.category,
            COUNT(o.id) as units_sold,
            SUM(o.price) as revenue,
            SUM(o.cost) as costs,
            SUM(o.profit) as profit
           FROM products p
           LEFT JOIN orders o ON p.id = o.product_id
           GROUP BY p.id
           ORDER BY revenue DESC`,
          (err, productStats) => {
            if (err) {
              return res.status(500).json({ error: 'Server error' });
            }

            const margin = financial.total_revenue > 0 
              ? ((financial.total_profit / financial.total_revenue) * 100).toFixed(1)
              : 0;

            res.json({
              financial: {
                ...financial,
                margin: parseFloat(margin)
              },
              users: userStats.user_count,
              products: productStats
            });
          }
        );
      });
    }
  );
});

// Get all users
router.get('/users', (req, res) => {
  db.all(
    `SELECT 
      u.id, u.username, u.email, u.role, u.created_at,
      COUNT(DISTINCT o.id) as order_count,
      COALESCE(SUM(o.price), 0) as total_spent
     FROM users u
     LEFT JOIN orders o ON u.id = o.user_id
     GROUP BY u.id
     ORDER BY u.created_at DESC`,
    (err, users) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }
      res.json(users);
    }
  );
});

// Get all orders
router.get('/orders', (req, res) => {
  db.all(
    `SELECT 
      o.id, o.price, o.cost, o.profit, o.status, o.created_at,
      u.username, u.email,
      p.name as product_name,
      pl.name as plan_name
     FROM orders o
     JOIN users u ON o.user_id = u.id
     JOIN products p ON o.product_id = p.id
     JOIN plans pl ON o.plan_id = pl.id
     ORDER BY o.created_at DESC`,
    (err, orders) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }
      res.json(orders);
    }
  );
});

// Get all keys
router.get('/keys', (req, res) => {
  db.all(
    `SELECT 
      k.id, k.key, k.expires_at, k.status, k.created_at,
      u.email as user_email,
      p.name as product_name,
      pl.name as plan_name
     FROM license_keys k
     JOIN users u ON k.user_id = u.id
     JOIN products p ON k.product_id = p.id
     JOIN plans pl ON k.plan_id = pl.id
     ORDER BY k.created_at DESC`,
    (err, keys) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }
      res.json(keys);
    }
  );
});

// Generate key
router.post('/keys/generate', (req, res) => {
  const { product_id, plan_id, user_email } = req.body;

  if (!product_id || !plan_id) {
    return res.status(400).json({ error: 'Product and plan required' });
  }

  // Get product name for key generation
  db.get('SELECT name FROM products WHERE id = ?', [product_id], (err, product) => {
    if (err || !product) {
      return res.status(400).json({ error: 'Invalid product' });
    }

    // Get plan details
    db.get('SELECT period FROM plans WHERE id = ?', [plan_id], (err, plan) => {
      if (err || !plan) {
        return res.status(400).json({ error: 'Invalid plan' });
      }

      // Generate key
      const prefix = product.name.replace(/[^A-Z]/gi, '').substring(0, 3).toUpperCase();
      const random1 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const random2 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const random3 = Math.floor(Math.random() * 9000 + 1000);
      const key = \`SWR-\${prefix}-\${random1}-\${random2}-\${random3}\`;

      // Calculate expiration
      let expires_at = null;
      if (plan.period !== 'lifetime') {
        const exp = new Date();
        if (plan.period === 'day') exp.setDate(exp.getDate() + 1);
        else if (plan.period === 'week') exp.setDate(exp.getDate() + 7);
        else if (plan.period === 'month') exp.setMonth(exp.getMonth() + 1);
        expires_at = exp.toISOString();
      }

      // Find or create user
      if (user_email) {
        db.get('SELECT id FROM users WHERE email = ?', [user_email], (err, user) => {
          const userId = user ? user.id : 1; // Default to admin if user not found

          db.run(
            `INSERT INTO license_keys (key, user_id, product_id, plan_id, expires_at, status) 
             VALUES (?, ?, ?, ?, ?, 'active')`,
            [key, userId, product_id, plan_id, expires_at],
            function(err) {
              if (err) {
                return res.status(500).json({ error: 'Error generating key' });
              }
              res.json({ success: true, key, expires_at });
            }
          );
        });
      } else {
        db.run(
          `INSERT INTO license_keys (key, user_id, product_id, plan_id, expires_at, status) 
           VALUES (?, 1, ?, ?, ?, 'active')`,
          [key, product_id, plan_id, expires_at],
          function(err) {
            if (err) {
              return res.status(500).json({ error: 'Error generating key' });
            }
            res.json({ success: true, key, expires_at });
          }
        );
      }
    });
  });
});

module.exports = router;
