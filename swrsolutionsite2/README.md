# SWR Solution - Gaming Software Marketplace

## 🚀 Full-Stack E-commerce Platform avec Gestion Complète

### Features
- ✅ Site vitrine avec design premium (grain texture, accent jaune-vert #d4ff00)
- ✅ Système d'authentification complet (JWT)
- ✅ Dashboard utilisateur (produits, clés, historique)
- ✅ **Dashboard Admin avec gestion COMPLÈTE type SellHub** :
  - Édition totale des produits (nom, prix, coûts, images, plans)
  - Calcul automatique CA / Coûts / Bénéfices / Marges
  - Gestion utilisateurs
  - Génération de clés
  - Analytics financiers détaillés
- ✅ Base de données SQLite
- ✅ API REST complète
- ✅ Upload d'images produits
- ✅ Système de plans tarifaires multiples par produit

### Installation

```bash
# Installer les dépendances
npm install

# Lancer le serveur
npm start

# Mode développement (avec auto-reload)
npm run dev
```

### Comptes de démo
- **User** : user@swr.com / password
- **Admin** : admin@swr.com / admin123

### Structure du projet
```
swrsolution/
├── server.js              # Serveur Express principal
├── package.json          
├── .env                   # Variables d'environnement
├── db/
│   └── database.js        # SQLite database & init
├── routes/
│   ├── auth.js            # Routes authentification
│   ├── products.js        # Routes produits (CRUD complet)
│   ├── users.js           # Routes utilisateurs
│   └── admin.js           # Routes admin (analytics, gestion)
├── middleware/
│   ├── auth.js            # JWT authentication
│   └── admin.js           # Admin authorization
├── utils/
│   └── helpers.js         # Fonctions utilitaires
├── public/
│   ├── index.html         # Page d'accueil
│   ├── dashboard.html     # Dashboard user
│   └── admin.html         # Dashboard admin complet
└── uploads/               # Images produits uploadées
```

### API Endpoints

#### Auth
- POST /api/auth/register
- POST /api/auth/login  
- POST /api/auth/logout
- GET /api/auth/me

#### Products (Public)
- GET /api/products
- GET /api/products/:id
- GET /api/categories

#### Admin (Protected)
- POST /api/admin/products          # Créer produit
- PUT /api/admin/products/:id       # Modifier produit (TOUT éditable)
- DELETE /api/admin/products/:id    # Supprimer produit
- POST /api/admin/keys/generate     # Générer clé
- GET /api/admin/analytics          # Stats financières
- GET /api/admin/users              # Liste utilisateurs
- GET /api/admin/orders             # Toutes les commandes

### Technologies
- **Backend**: Node.js + Express
- **Database**: SQLite3
- **Auth**: JWT + bcrypt
- **Frontend**: Vanilla JS + Fetch API
- **Design**: CSS Variables + Google Fonts (Syne + DM Sans)

### Port
Par défaut : `http://localhost:3000`

### License
MIT
