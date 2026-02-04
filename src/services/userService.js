const USERS_KEY = 'compta_users';

export const userService = {
  // Obtenir tous les utilisateurs
  getAllUsers: () => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  },

  // Sauvegarder les utilisateurs
  saveUsers: (users) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  // Créer un utilisateur
  createUser: (userData) => {
    const users = userService.getAllUsers();

    // Vérifier l'unicité de l'ID si fourni
    if (userData.id && users.some(u => u.id === userData.id)) {
      throw new Error("Cet ID utilisateur est déjà utilisé");
    }

    const user = {
      id: userData.id || (Date.now().toString() + Math.random().toString(36).substr(2, 9)),
      username: userData.username,
      nom: userData.username, // Pour compatibilité avec l'ancien système
      email: userData.email || '',
      role: userData.role || 'user',
      password: userData.password, // En production, utiliser un hash
      agentNames: userData.agentNames || [],
      dateCreation: new Date().toISOString(),
      actif: userData.actif !== undefined ? userData.actif : true,
    };
    users.push(user);
    userService.saveUsers(users);
    return user;
  },

  // Mettre à jour un utilisateur
  updateUser: (id, updatedData) => {
    const users = userService.getAllUsers();
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
      users[index] = { ...users[index], ...updatedData };
      userService.saveUsers(users);
      return users[index];
    }
    return null;
  },

  // Supprimer un utilisateur
  deleteUser: (id) => {
    const users = userService.getAllUsers();
    const filtered = users.filter(u => u.id !== id);
    userService.saveUsers(filtered);
  },

  // Obtenir un utilisateur par ID
  getUserById: (id) => {
    const users = userService.getAllUsers();
    return users.find(u => u.id === id);
  },

  // Obtenir un utilisateur par email
  getUserByEmail: (email) => {
    const users = userService.getAllUsers();
    return users.find(u => u.email === email);
  },

  // Vérifier si un email existe déjà
  emailExists: (email, excludeId = null) => {
    const users = userService.getAllUsers();
    return users.some(u => u.email === email && u.id !== excludeId);
  },

  // Authentifier un utilisateur
  authenticateUser: (username, password) => {
    const users = userService.getAllUsers();
    return users.find(
      u => u.username === username && 
           u.password === password && 
           u.actif === true
    );
  },
};
