# 🚀 SWR Solution - Installation & Utilisation

## 📦 Contenu du projet

Voici TOUS les fichiers du projet complet :

```
swrsolution/
├── server.js              # Serveur Express Node.js
├── package.json           # Dépendances npm
├── .env                   # Configuration (JWT secret, port)
├── README.md             # Documentation complète
├── INSTRUCTIONS.md       # Ce fichier
│
├── db/
│   ├── database.js       # Configuration SQLite + init DB
│   └── swrsolution.db    # (créé auto au 1er lancement)
│
├── routes/
│   ├── auth.js           # Routes authentification (register, login, me)
│   ├── products.js       # Routes produits publiques (GET)
│   ├── users.js          # Routes utilisateur (purchase, orders, keys)
│   └── admin.js          # Routes admin (CRUD produits, analytics)
│
├── middleware/
│   ├── auth.js           # Middleware JWT
│   └── admin.js          # Middleware admin
│
├── utils/
│   └── helpers.js        # Fonctions utilitaires
│
├── public/
│   └── index.html        # Site complet (home + dashboards)
│
└── uploads/              # Dossier pour images produits
```

## 🔧 Installation

### 1. Installer Node.js
Télécharge et installe Node.js depuis https://nodejs.org/ (version 18+)

### 2. Installer les dépendances
```bash
cd swrsolution
npm install
```

### 3. Lancer le serveur
```bash
npm start
```

Le serveur démarre sur http://localhost:3000

## 🎯 Comptes de test

**Utilisateur normal :**
- Email: `user@swr.com`
- Password: `password`

**Administrateur :**
- Email: `admin@swr.com`
- Password: `admin123`

## 📡 API Endpoints

### Authentification
- `POST /api/auth/register` - Créer un compte
- `POST /api/auth/login` - Se connecter
- `GET /api/auth/me` - Info utilisateur actuel
- `POST /api/auth/logout` - Se déconnecter

### Produits (Public)
- `GET /api/products` - Liste tous les produits
- `GET /api/products?category=valorant` - Filtrer par catégorie
- `GET /api/products/:id` - Détails d'un produit

### Utilisateur (Auth requise)
- `POST /api/user/purchase` - Acheter un produit
- `GET /api/user/orders` - Mes commandes
- `GET /api/user/keys` - Mes clés de licence

### Admin (Auth + Admin requis)
- `POST /api/admin/products` - Créer un produit
- `PUT /api/admin/products/:id` - Modifier un produit
- `DELETE /api/admin/products/:id` - Supprimer un produit
- `GET /api/admin/analytics` - Statistiques financières
- `GET /api/admin/users` - Liste utilisateurs
- `GET /api/admin/orders` - Toutes les commandes
- `GET /api/admin/keys` - Toutes les clés
- `POST /api/admin/keys/generate` - Générer une clé

## 🎨 Frontend actuel

Le fichier `public/index.html` contient **TOUT** :
- Page d'accueil
- Dashboard utilisateur
- Dashboard admin
- Système de navigation interne

**⚠️ IMPORTANT** : Ce fichier utilise **localStorage** pour la démo !

Pour l'utiliser avec le backend :
1. Il faut remplacer les appels localStorage par des fetch() vers l'API
2. Ou créer 3 fichiers séparés (index.html, dashboard.html, admin.html)

## 🔄 Pour connecter le frontend au backend

Dans le JavaScript du fichier HTML, remplace :
```javascript
// ❌ Ancien (localStorage)
const products = JSON.parse(localStorage.getItem('products'));

// ✅ Nouveau (API)
const response = await fetch('/api/products');
const products = await response.json();
```

Pareil pour login :
```javascript
// ✅ Login avec API
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
const data = await response.json();
localStorage.setItem('token', data.token);
```

## 🚀 Déploiement

### Option 1 : VPS (Recommandé)
```bash
# Sur ton VPS
git clone ton-repo
cd swrsolution
npm install
npm start
```

Utilise PM2 pour garder le serveur actif :
```bash
npm install -g pm2
pm2 start server.js --name swr
pm2 save
pm2 startup
```

### Option 2 : Heroku
1. Crée un compte sur Heroku
2. Installe Heroku CLI
3. Déploie :
```bash
heroku create ton-app
git push heroku main
```

### Option 3 : Railway / Render
Connecte ton repo GitHub et déploie en 1 clic !

## 📝 Notes importantes

1. **Base de données** : SQLite est parfait pour débuter. Pour la prod, migre vers PostgreSQL/MySQL.

2. **Images produits** : Les images sont stockées dans `/uploads`. Pour la prod, utilise un CDN (Cloudinary, AWS S3).

3. **JWT Secret** : Change le `JWT_SECRET` dans `.env` en production !

4. **HTTPS** : En prod, utilise un reverse proxy (Nginx) avec Let's Encrypt.

5. **Frontend-Backend** : L'index.html actuel est standalone. Pour utiliser le backend, adapte les appels API (voir section ci-dessus).

## 🎯 Fonctionnalités complètes

✅ Authentification JWT
✅ CRUD complet produits (admin)
✅ Système de plans/pricing multiples
✅ Tracking coûts/bénéfices automatique
✅ Génération clés de licence
✅ Dashboard analytics financiers
✅ Gestion utilisateurs
✅ Historique commandes
✅ Design premium avec ton style exact

## 💡 Prochaines étapes

1. Adapte le frontend pour utiliser l'API backend
2. Ajoute un système de paiement (Stripe, PayPal)
3. Ajoute l'upload d'images produits
4. Ajoute des emails (confirmation commande, clé)
5. Ajoute des graphiques dans l'admin
6. Migre vers PostgreSQL/MySQL

Voilà, t'as TOUT ! 🔥

Si t'as des questions, demande !
