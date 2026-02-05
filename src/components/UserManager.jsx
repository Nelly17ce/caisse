import React, { useState, useEffect } from 'react';
import { usersAPI } from '../services/api';
import { activityLogService } from '../services/activityLogService';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiUser, FiLock, FiShield, FiUserCheck, FiTrash } from 'react-icons/fi';

export const UserManager = () => {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'user',
    actif: true,
  });
  const [agentName, setAgentName] = useState('');
  const [agentNames, setAgentNames] = useState([]);
  const [nextAgentId, setNextAgentId] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const allUsers = await usersAPI.getAll();
      // Filtrage défensif pour s'assurer que chaque utilisateur a un ID
      const validUsers = Array.isArray(allUsers) ? allUsers.filter(u => u && (u._id || u.id)) : [];
      setUsers(validUsers);
    } catch (err) {
      console.error("Failed to load users:", err);
      setError("Impossible de charger les utilisateurs.");
    }
  };

  const resetForm = () => {
    setFormData({
      id: '',
      username: '',
      password: '',
      role: 'user',
      actif: true,
    });
    setAgentName('');
    setAgentNames([]);
    setNextAgentId(1);
    setEditingUser(null);
    setShowForm(false);
    setError('');
  };

  const handleAddAgentName = () => {
    if (agentName.trim() && !agentNames.some(agent => agent.name === agentName.trim())) {
      const newAgent = {
        id: nextAgentId.toString().padStart(3, '0'),
        name: agentName.trim()
      };
      setAgentNames([...agentNames, newAgent]);
      setNextAgentId(nextAgentId + 1);
      setAgentName('');
    }
  };

  const handleRemoveAgentName = (agentToRemove) => {
    setAgentNames(agentNames.filter(agent => agent.id !== agentToRemove.id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.username.trim()) {
      setError('Le nom d\'utilisateur est requis');
      return;
    }
    if (!editingUser && !formData.password) {
      setError('Le mot de passe est requis');
      return;
    }
    if (formData.password && formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    if (agentNames.length === 0) {
      setError('Au moins un nom d\'agent est requis');
      return;
    }

    try {
      if (editingUser) {
        // Mise à jour
        const updateData = {
          username: formData.username,
          role: formData.role,
          actif: formData.actif,
          agentNames: agentNames,
        };
        if (formData.password) {
          updateData.password = formData.password;
        }
        await usersAPI.update(editingUser.id || editingUser._id, updateData);
        activityLogService.addLog('USER_UPDATED', {
          role: formData.role,
          username: formData.username,
        });
      } else {
        // Création
        const userData = {
          ...formData,
          agentNames: agentNames,
        };
        await usersAPI.create(userData);
        activityLogService.addLog('USER_CREATED', {
          role: formData.role,
          username: formData.username,
        });
      }
      resetForm();
      loadUsers();
    } catch (err) {
      setError(err?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      username: user.username || user.nom || '',
      password: '',
      role: user.role,
      actif: user.actif,
    });
    // Handle both old string array and new object array formats
    const agents = user.agentNames || [];
    const formattedAgents = agents.map((agent, index) => {
      if (typeof agent === 'string') {
        return { id: (index + 1).toString().padStart(3, '0'), name: agent };
      }
      return agent;
    });
    setAgentNames(formattedAgents);
    setNextAgentId(formattedAgents.length + 1);
    setAgentName('');
    setShowForm(true);
    setError('');
  };

  const handleDelete = async (id) => {
    const user = users.find(u => (u.id || u._id) === id);
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur "${user?.username || user?.nom}" ?`)) {
      try {
        await usersAPI.delete(id);
        activityLogService.addLog('USER_DELETED', {
          username: user?.username || user?.nom,
        });
        loadUsers();
      } catch (err) {
        setError(err?.message || "Erreur lors de la suppression.");
      }
    }
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end items-center">
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
        >
          <FiPlus className="text-base" />
          Nouvel utilisateur
        </button>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {editingUser ? 'Modifier l\'utilisateur' : 'Créer un nouvel utilisateur'}
            </h3>
            <button
              onClick={resetForm}
              className="text-gray-500 hover:text-gray-700"
            >
              <FiX className="text-xl" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom d'utilisateur 
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                  placeholder="Compta"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mot de passe 
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required={!editingUser}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rôle
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="user">Utilisateur</option>
                </select>
              </div>

              {/* Section Noms des agents */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Noms des Comptables
                </label>
                <p className="text-xs text-gray-600 mb-3">
                  Les comptables utiliseront ce compte unique et sélectionneront leur nom lors de la connexion
                </p>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddAgentName();
                      }
                    }}
                    placeholder="Ex: Jean"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddAgentName}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
                  >
                    Ajouter
                  </button>
                </div>
                {agentNames.length > 0 && (
                  <div className="space-y-2">
                    {agentNames.map((agent, index) => (
                      <div
                        key={agent.id}
                        className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-gray-200"
                      >
                        <span className="text-sm text-gray-700">
                          <span className="font-mono text-xs bg-gray-100 px-1 py-0.5 rounded mr-2">{agent.id}</span>
                          {agent.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveAgentName(agent)}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          <FiTrash className="text-base" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium"
              >
                {editingUser ? 'Modifier l\'utilisateur' : 'Créer l\'utilisateur'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Liste des utilisateurs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Utilisateurs ({users.length})
          </h3>
        </div>
        <div className="divide-y divide-gray-200">
          {users.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <FiUser className="text-4xl mx-auto mb-2 text-gray-300" />
              <p>Aucun utilisateur créé</p>
            </div>
          ) : (
            users.map((user) => (
              <div
                key={user.id || user._id}
                className="p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`p-3 rounded-full ${
                      user.role === 'admin' ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      {user.role === 'admin' ? (
                        <FiShield className={`text-xl ${
                          user.actif ? 'text-blue-600' : 'text-gray-400'
                        }`} />
                      ) : (
                        <FiUser className={`text-xl ${
                          user.actif ? 'text-gray-600' : 'text-gray-400'
                        }`} />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900">{user.username || user.nom}</span>
                        {!user.actif && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                            Inactif
                          </span>
                        )}
                        {user.role === 'admin' && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-600 text-xs rounded-full">
                            Admin
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        Créé le {formatDate(user.dateCreation)}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(user)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Modifier"
                    >
                      <FiEdit2 className="text-lg" />
                    </button>
                    <button
                      onClick={() => handleDelete(user.id || user._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Supprimer"
                    >
                      <FiTrash2 className="text-lg" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
