import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';
import jwt from 'jsonwebtoken';

// Admin login
export const adminLogin = async (req, res) => {
  try {
    const { password } = req.body;
    const ADMIN_PASSWORD = 'admin123'; // En production, utiliser une variable d'environnement

    if (password === ADMIN_PASSWORD) {
      const token = jwt.sign(
        { role: 'admin', username: 'admin' },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '24h' }
      );

      await ActivityLog.create({
        action: 'ADMIN_LOGIN',
        details: { username: 'admin' },
        user: 'admin',
      });

      res.json({ token, user: { role: 'admin', username: 'admin' } });
    } else {
      res.status(401).json({ error: 'Mot de passe incorrect' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// User login
export const userLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username, actif: true });
    if (!user) {
      return res.status(401).json({ error: 'Nom d\'utilisateur ou mot de passe incorrect' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Nom d\'utilisateur ou mot de passe incorrect' });
    }

    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    await ActivityLog.create({
      action: 'USER_LOGIN',
      details: { username: user.username },
      user: user.username,
    });

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
        agentNames: user.agentNames,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Logout
export const logout = async (req, res) => {
  try {
    await ActivityLog.create({
      action: 'USER_LOGOUT',
      details: { username: req.user?.username || 'unknown' },
      user: req.user?.username || 'unknown',
    });

    res.json({ message: 'Déconnexion réussie' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
