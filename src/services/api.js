const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://192.168.10.19:3000/api';

// Helper pour obtenir le token
const getToken = () => {
  return sessionStorage.getItem('authToken');
};

// Helper pour faire des requêtes
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const url = `${API_BASE_URL}${endpoint}`;

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Une erreur est survenue');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Auth API
export const authAPI = {
  adminLogin: async (password) => {
    const response = await apiRequest('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
    if (response.token) {
      sessionStorage.setItem('authToken', response.token);
      sessionStorage.setItem('adminAuthenticated', 'true');
    }
    return response;
  },

  userLogin: async (username, password) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (response.token) {
      sessionStorage.setItem('authToken', response.token);
      sessionStorage.setItem('userAuthenticated', 'true');
      sessionStorage.setItem('userId', response.user.idusername);
    }
    return response;
  },

  logout: async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      sessionStorage.removeItem('authToken');
      sessionStorage.removeItem('adminAuthenticated');
      sessionStorage.removeItem('userAuthenticated');
      sessionStorage.removeItem('userId');
      sessionStorage.removeItem('userName');
    }
  },
};

// Transactions API
export const transactionsAPI = {
  getAll: () => apiRequest('/transactions'),
  create: (transaction) => apiRequest('/transactions', {
    method: 'POST',
    body: JSON.stringify(transaction),
  }),
  update: (id, transaction) => apiRequest(`/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(transaction),
  }),
  delete: (id) => apiRequest(`/transactions/${id}`, {
    method: 'DELETE',
  }),
};

// Categories API
export const categoriesAPI = {
  getAll: () => apiRequest('/categories'),
  create: (category) => apiRequest('/categories', {
    method: 'POST',
    body: JSON.stringify(category),
  }),
  update: (id, category) => apiRequest(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(category),
  }),
  delete: (id) => apiRequest(`/categories/${id}`, {
    method: 'DELETE',
  }),
};

// Users API
export const usersAPI = {
  getAll: () => apiRequest('/users'),
  create: (user) => apiRequest('/users', {
    method: 'POST',
    body: JSON.stringify(user),
  }),
  update: (id, user) => apiRequest(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(user),
  }),
  delete: (id) => apiRequest(`/users/${id}`, {
    method: 'DELETE',
  }),
  emptyDatabase: () => apiRequest('/users/empty-database', {
    method: 'POST',
  }),
};

// Activity Logs API
export const logsAPI = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.action) params.append('action', filters.action);
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    if (filters.limit) params.append('limit', filters.limit);
    
    const query = params.toString();
    return apiRequest(`/logs${query ? `?${query}` : ''}`);
  },
  clear: () => apiRequest('/logs', { method: 'DELETE' }),
};

// Pieces Justificatives API
export const piecesAPI = {
  getAll: (transactionId = null) => {
    const params = transactionId ? `?transactionId=${transactionId}` : '';
    return apiRequest(`/pieces${params}`);
  },
  create: (piece) => apiRequest('/pieces', {
    method: 'POST',
    body: JSON.stringify(piece),
  }),
  delete: (id) => apiRequest(`/pieces/${id}`, {
    method: 'DELETE',
  }),
  markSansPiece: (transactionId) => apiRequest('/pieces/sans-piece', {
    method: 'POST',
    body: JSON.stringify({ transactionId }),
  }),
};

export default {
  auth: authAPI,
  transactions: transactionsAPI,
  categories: categoriesAPI,
  users: usersAPI,
  logs: logsAPI,
  pieces: piecesAPI,
};
