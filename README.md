# Application de Comptabilité

## Structure du projet

Ce projet est composé de deux parties :
- **Frontend** : Application React (dans `/src`)
- **Backend** : API Node.js/Express avec MongoDB (dans `/server`)

## Installation

### Backend

1. Naviguez vers le dossier server :
```bash
cd server
```

2. Installez les dépendances :
```bash
npm install
```

3. Créez un fichier `.env` à partir de `.env.example` :
```bash
cp .env.example .env
```

4. Configurez MongoDB :
   - Installez MongoDB sur votre machine
   - Ou utilisez MongoDB Atlas (cloud)
   - Mettez à jour `MONGODB_URI` dans le fichier `.env`

5. Démarrez le serveur :
```bash
npm run dev
```

Le serveur sera accessible sur `http://localhost:3000`

### Frontend

1. À la racine du projet, installez les dépendances :
```bash
npm install
```

2. Démarrez le serveur de développement :
```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

## API Endpoints

### Authentification
- `POST /api/auth/admin/login` - Connexion admin
- `POST /api/auth/login` - Connexion utilisateur
- `POST /api/auth/logout` - Déconnexion

### Transactions
- `GET /api/transactions` - Liste des transactions
- `POST /api/transactions` - Créer une transaction
- `PUT /api/transactions/:id` - Modifier une transaction
- `DELETE /api/transactions/:id` - Supprimer une transaction

### Catégories
- `GET /api/categories` - Liste des catégories
- `POST /api/categories` - Créer une catégorie
- `PUT /api/categories/:id` - Modifier une catégorie
- `DELETE /api/categories/:id` - Supprimer une catégorie

### Utilisateurs (Admin uniquement)
- `GET /api/users` - Liste des utilisateurs
- `POST /api/users` - Créer un utilisateur
- `PUT /api/users/:id` - Modifier un utilisateur
- `DELETE /api/users/:id` - Supprimer un utilisateur

### Logs d'activité (Admin uniquement)
- `GET /api/logs` - Liste des logs
- `DELETE /api/logs` - Supprimer tous les logs

### Pièces justificatives
- `GET /api/pieces` - Liste des pièces
- `POST /api/pieces` - Uploader une pièce
- `DELETE /api/pieces/:id` - Supprimer une pièce
- `POST /api/pieces/sans-piece` - Marquer comme sans pièce

## Authentification

Les requêtes API nécessitent un token JWT dans le header :
```
Authorization: Bearer <token>
```

Le token est obtenu lors de la connexion et est valide pendant 24 heures.

Une application complète de gestion comptable avec gestion des recettes, dépenses, libellés, catégories et calcul automatique du solde.

## Fonctionnalités

- 📊 **Tableau de bord** : Vue d'ensemble avec solde total, statistiques du mois et de l'année
- 💰 **Gestion des recettes** : Ajout, modification et suppression des recettes
- 💸 **Gestion des dépenses** : Suivi complet des dépenses
- 🏷️ **Libellés et catégories** : Organisation des transactions par catégories personnalisables
- 📈 **Calcul automatique du solde** : Calcul en temps réel du solde comptable
- 🔍 **Filtres et recherche** : Recherche et filtrage avancé des transactions
- 📱 **Interface responsive** : Design moderne et adaptatif pour tous les écrans

## Installation

1. Installer les dépendances :
```bash
npm install
```

2. Lancer l'application en mode développement :
```bash
npm run dev
```

3. Construire pour la production :
```bash
npm run build
```

## Utilisation

L'application utilise le stockage local du navigateur (localStorage) pour sauvegarder toutes les données. Aucune configuration supplémentaire n'est nécessaire.

### Navigation

- **Tableau de bord** : Vue d'ensemble avec statistiques
- **Transactions** : Liste complète avec filtres et recherche
- **Nouvelle transaction** : Formulaire d'ajout/modification
- **Catégories** : Gestion des catégories personnalisées

### Logique comptable

- Les recettes augmentent le solde
- Les dépenses diminuent le solde
- Le solde = Total recettes - Total dépenses
- Calculs automatiques pour le mois et l'année en cours

## Technologies utilisées

- React 18
- TypeScript
- Vite
- date-fns pour la gestion des dates
- CSS moderne avec variables CSS
