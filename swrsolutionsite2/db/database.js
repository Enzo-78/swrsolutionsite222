const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'swrsolution.db');
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('❌ Database connection error:', err);
  } else {
    console.log('✅ Connected to SQLite database');
    initDatabase();
  }
});

function initDatabase() {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Products table
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      game TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      icon TEXT,
      badge TEXT,
      status TEXT DEFAULT 'undetected',
      image TEXT,
      cost REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Plans table
    db.run(`CREATE TABLE IF NOT EXISTS plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      period TEXT NOT NULL,
      price REAL NOT NULL,
      old_price REAL,
      cost REAL DEFAULT 0,
      is_best BOOLEAN DEFAULT 0,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    )`);

    // Orders table  
    db.run(`CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      plan_id INTEGER NOT NULL,
      price REAL NOT NULL,
      cost REAL DEFAULT 0,
      profit REAL DEFAULT 0,
      status TEXT DEFAULT 'completed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (plan_id) REFERENCES plans(id)
    )`);

    // Keys table
    db.run(`CREATE TABLE IF NOT EXISTS license_keys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE NOT NULL,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      plan_id INTEGER NOT NULL,
      expires_at TEXT,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (plan_id) REFERENCES plans(id)
    )`);

    // Create default users
    const passwordHash = bcrypt.hashSync('password', 10);
    const adminHash = bcrypt.hashSync('admin123', 10);

    db.run(`INSERT OR IGNORE INTO users (username, email, password, role) VALUES (?, ?, ?, ?)`,
      ['user', 'user@swr.com', passwordHash, 'user']);
    
    db.run(`INSERT OR IGNORE INTO users (username, email, password, role) VALUES (?, ?, ?, ?)`,
      ['admin', 'admin@swr.com', adminHash, 'admin'], (err) => {
        if (!err) console.log('✅ Default users created');
      });

    // Create default products
    insertDefaultProducts();
  });
}

function insertDefaultProducts() {
  const products = [
    {
      name: 'Val Full',
      game: 'Valorant',
      category: 'valorant',
      description: 'Pack complet Valorant avec Aimbot, ESP, Triggerbot et Unlock All. Mise à jour automatique.',
      icon: '🎯',
      badge: '-33%',
      status: 'undetected',
      image: '',
      cost: 3.50,
      plans: [
        { name: '1 Jour', period: 'day', price: 7.99, old_price: 11.99, cost: 1.00, is_best: 0 },
        { name: '1 Semaine', period: 'week', price: 19.99, old_price: 29.99, cost: 3.00, is_best: 1 },
        { name: '1 Mois', period: 'month', price: 49.99, old_price: 74.99, cost: 8.00, is_best: 0 }
      ]
    },
    {
      name: 'CS2 Predator',
      game: 'CS2',
      category: 'cs2',
      description: 'Le cheat CS2 le plus utilisé. Aimbot précis, ESP complet, Wallhack et Triggerbot avancé.',
      icon: '💀',
      badge: '-25%',
      status: 'undetected',
      image: '',
      cost: 1.00,
      plans: [
        { name: '1 Jour', period: 'day', price: 1.50, old_price: 2.99, cost: 0.30, is_best: 0 },
        { name: '1 Semaine', period: 'week', price: 5.99, old_price: 7.99, cost: 1.00, is_best: 1 },
        { name: '1 Mois', period: 'month', price: 14.99, old_price: 19.99, cost: 2.50, is_best: 0 }
      ]
    },
    {
      name: 'Perm Spoofer',
      game: 'Tous jeux',
      category: 'spoofer',
      description: 'Spoofer HWID permanent qui modifie définitivement ton identifiant matériel. Bypass bans hardware.',
      icon: '🔧',
      badge: '-20%',
      status: 'undetected',
      image: '',
      cost: 5.00,
      plans: [
        { name: 'Lifetime', period: 'lifetime', price: 19.99, old_price: 24.99, cost: 5.00, is_best: 1 }
      ]
    }
  ];

  products.forEach(product => {
    db.get('SELECT id FROM products WHERE name = ?', [product.name], (err, row) => {
      if (!row) {
        db.run(`INSERT INTO products (name, game, category, description, icon, badge, status, image, cost) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [product.name, product.game, product.category, product.description, 
           product.icon, product.badge, product.status, product.image, product.cost],
          function(err) {
            if (err) {
              console.error('Error inserting product:', err);
              return;
            }
            const productId = this.lastID;
            
            // Insert plans
            product.plans.forEach(plan => {
              db.run(`INSERT INTO plans (product_id, name, period, price, old_price, cost, is_best)
                      VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [productId, plan.name, plan.period, plan.price, plan.old_price, plan.cost, plan.is_best]);
            });
          }
        );
      }
    });
  });
  
  console.log('✅ Default products initialized');
}

module.exports = db;
