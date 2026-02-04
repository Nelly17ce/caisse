# Backend API - Application de Comptabilité

## Installation

1. Installez les dépendances :
```bash
npm install
```

2. Créez un fichier `.env` :
```bash
PORT=3000
MONGODB_URI=mongodb://localhost:27017/compta
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
```

3. Assurez-vous que MongoDB est installé et en cours d'exécution

4. Démarrez le serveur :
```bash
npm run dev
```

Le serveur sera accessible sur `http://localhost:3000`

## API Endpoints

Toutes les routes nécessitent une authentification JWT (sauf les routes de login).

### Authentification
- `POST /api/auth/admin/login` - Connexion admin (password: admin123)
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
- `GET /api/logs` - Liste des logs (query: action, startDate, endDate, limit)
- `DELETE /api/logs` - Supprimer tous les logs

### Pièces justificatives
- `GET /api/pieces` - Liste des pièces (query: transactionId)
- `POST /api/pieces` - Uploader une pièce
- `DELETE /api/pieces/:id` - Supprimer une pièce
- `POST /api/pieces/sans-piece` - Marquer comme sans pièce

## Format des réponses

Toutes les réponses sont au format JSON.

En cas d'erreur :
```json
{
  "error": "Message d'erreur"
}
```

En cas de succès :
```json
{
  "data": "..."
}
```

## Authentification

Les requêtes nécessitent un header :
```
Authorization: Bearer <token>
```

Le token est obtenu lors de la connexion et est valide 24h.
