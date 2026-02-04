import Category from '../models/Category.js';
import ActivityLog from '../models/ActivityLog.js';

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ nom: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createCategory = async (req, res) => {
  try {
    const category = new Category(req.body);
    await category.save();

    await ActivityLog.create({
      action: 'CATEGORIE_CREATED',
      details: { nom: category.nom, type: category.type },
      user: req.user?.username || 'Compta',
    });

    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({ error: 'Catégorie non trouvée' });
    }

    await ActivityLog.create({
      action: 'CATEGORIE_UPDATED',
      details: { nom: category.nom, type: category.type },
      user: req.user?.username || 'Compta',
    });

    res.json(category);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Catégorie non trouvée' });
    }

    await Category.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      action: 'CATEGORIE_DELETED',
      details: { nom: category.nom },
      user: req.user?.username || 'Compta',
    });

    res.json({ message: 'Catégorie supprimée' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
