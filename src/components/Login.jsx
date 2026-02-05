import React, { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import { activityLogService } from '../services/activityLogService';
import { FiUser, FiLock, FiLogIn } from 'react-icons/fi';

export const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedAgentName, setSelectedAgentName] = useState('');
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (user && user.agentNames && user.agentNames.length > 0 && !selectedAgentName) {
      // Sélectionner automatiquement le premier agent par défaut
      const firstAgent = user.agentNames[0];
      const firstAgentName = typeof firstAgent === 'string' ? firstAgent : firstAgent.name;
      setSelectedAgentName(firstAgentName);
    }
  }, [user, selectedAgentName]);

  const handleUsernameSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Le nom d\'utilisateur est requis');
      return;
    }
    if (!password.trim()) {
      setError('Le mot de passe est requis');
      return;
    }

    try {
      const response = await authAPI.userLogin(username, password);
      const foundUser = response.user;

      if (foundUser.agentNames && foundUser.agentNames.length > 0) {
        setUser(foundUser);
        setError('');
      } else {
        handleLogin(foundUser, foundUser.username);
      }
    } catch (err) {
      setError(err.message || 'Nom d\'utilisateur ou mot de passe incorrect');
    }
  };

  const handleAgentNameSubmit = (e) => {
    e.preventDefault();
    if (!selectedAgentName) {
      setError('Veuillez sélectionner votre nom');
      return;
    }
    handleLogin(user, selectedAgentName);
  };

  const handleLogin = (userData, displayName) => {
    let userCode = '001'; // Default
    if (userData.agentNames && Array.isArray(userData.agentNames)) {
      const foundIndex = userData.agentNames.findIndex(agent => {
        const agentName = typeof agent === 'string' ? agent : agent.name;
        return agentName === displayName;
      });
      if (foundIndex !== -1) {
        userCode = String(foundIndex + 1).padStart(3, '0');
      }
    }

    sessionStorage.setItem('userAuthenticated', 'true');
    sessionStorage.setItem('userId', userData.id || userData._id);
    sessionStorage.setItem('userName', displayName);
    sessionStorage.setItem('userCode', userCode);

    activityLogService.setCurrentUser(displayName);

    activityLogService.addLog('USER_LOGIN', {
      username: userData.username,
      displayName: displayName,
    });

    onLogin(displayName);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full">
        <div className="flex flex-col items-center mb-6">
          <div className="">
            <img src="/images/logo.png" alt="Logo" className="w-40 h-40 object-contain" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Connexion</h2>
          <p className="text-sm text-gray-500 text-center">
            {user ? 'Sélectionnez votre nom' : 'Veuillez vous connecter pour accéder à l\'application'}
          </p>
        </div>

        {!user ? (
          <form onSubmit={handleUsernameSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FiUser className="inline mr-2" />
                Nom d'utilisateur
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError('');
                }}
                placeholder="Entrez votre nom d'utilisateur"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FiLock className="inline mr-2" />
                Mot de passe
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Entrez votre mot de passe"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-500 text-white py-3 rounded-lg font-medium hover:bg-blue-600 transition-colors"
            >
              Se connecter
            </button>
          </form>
        ) : (
          <form onSubmit={handleAgentNameSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sélectionnez votre nom
              </label>
              <select
                value={selectedAgentName}
                onChange={(e) => {
                  setSelectedAgentName(e.target.value);
                  setError('');
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              >
                <option value="">-- Sélectionnez votre nom --</option>
                {user.agentNames.map((agent, index) => {
                  const agentName = typeof agent === 'string' ? agent : agent.name;
                  const agentId = typeof agent === 'string' ? (index + 1).toString().padStart(3, '0') : agent.id;
                  return (
                    <option key={agentId} value={agentName}>
                      {agentId} - {agentName}
                    </option>
                  );
                })}
              </select>
              <p className="text-xs text-gray-500 mt-2">
                Les comptables utiliseront ce compte unique et sélectionneront leur nom lors de la connexion
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setUser(null);
                  setSelectedAgentName('');
                  setError('');
                }}
                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Retour
              </button>
              <button
                type="submit"
                className="flex-1 bg-blue-500 text-white py-3 rounded-lg font-medium hover:bg-blue-600 transition-colors"
              >
                Continuer
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
