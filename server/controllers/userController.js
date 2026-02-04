import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';

export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ dateCreation: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createUser = async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();

    await ActivityLog.create({
      action: 'USER_CREATED',
      details: {
        username: user.username,
        role: user.role,
      },
      user: req.user?.username || 'admin',
    });

    const userResponse = user.toObject();
    delete userResponse.password;
    res.status(201).json(userResponse);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    await ActivityLog.create({
      action: 'USER_UPDATED',
      details: {
        username: user.username,
        role: user.role,
      },
      user: req.user?.username || 'admin',
    });

    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    await User.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      action: 'USER_DELETED',
      details: {
        username: user.username,
      },
      user: req.user?.username || 'admin',
    });

    res.json({ message: 'Utilisateur supprimé' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
