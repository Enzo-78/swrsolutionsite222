const express = require('express');
const db = require('../db/database');

const router = express.Router();

// Get all products with their plans
router.get('/', (req, res) => {
  const { category } = req.query;
  
  let query = 'SELECT * FROM products';
  let params = [];
  
  if (category && category !== 'all') {
    query += ' WHERE category = ?';
    params.push(category);
  }
  
  query += ' ORDER BY created_at DESC';

  db.all(query, params, (err, products) => {
    if (err) {
      return res.status(500).json({ error: 'Server error' });
    }

    // Get plans for each product
    const productIds = products.map(p => p.id);
    
    if (productIds.length === 0) {
      return res.json([]);
    }

    db.all(
      `SELECT * FROM plans WHERE product_id IN (${productIds.map(() => '?').join(',')})`,
      productIds,
      (err, plans) => {
        if (err) {
          return res.status(500).json({ error: 'Server error' });
        }

        // Group plans by product_id
        const plansMap = {};
        plans.forEach(plan => {
          if (!plansMap[plan.product_id]) {
            plansMap[plan.product_id] = [];
          }
          plansMap[plan.product_id].push(plan);
        });

        // Attach plans to products
        const result = products.map(product => ({
          ...product,
          plans: plansMap[product.id] || [],
          price: plansMap[product.id] ? Math.min(...plansMap[product.id].map(p => p.price)) : 0
        }));

        res.json(result);
      }
    );
  });
});

// Get single product with plans
router.get('/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM products WHERE id = ?', [id], (err, product) => {
    if (err) {
      return res.status(500).json({ error: 'Server error' });
    }
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    db.all('SELECT * FROM plans WHERE product_id = ?', [id], (err, plans) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }

      res.json({ ...product, plans });
    });
  });
});

// Get all categories
router.get('/categories', (req, res) => {
  db.all('SELECT DISTINCT category FROM products', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Server error' });
    }
    
    const categories = ['all', ...rows.map(r => r.category)];
    res.json(categories);
  });
});

module.exports = router;
