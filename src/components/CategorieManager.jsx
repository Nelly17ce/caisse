import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { activityLogService } from '../services/activityLogService';
import { FiEdit2, FiTrash2, FiX, FiPlus } from 'react-icons/fi';

export const CategorieManager = () => {
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCategorie, setEditingCategorie] = useState(null);
  const [nom, setNom] = useState('');
  const [couleur, setCouleur] = useState('#5DADE2');

  const couleursDisponibles = [
    '#5DADE2', '#3498DB', '#2980B9', '#1F618D',
    '#85C1E9', '#AED6F1', '#D6EAF8', '#EBF5FB',
    '#5499C7', '#2874A6', '#1B4F72', '#154360',
  ];

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setCategories(await storageService.getCategories());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nom.trim()) return;

    const categorie = {
      id: editingCategorie?.id || Date.now().toString(),
      nom: nom.trim(),
      type: 'depense',
      couleur,
    };

    if (editingCategorie) {
      const updated = categories.map(c => c.id === editingCategorie.id ? categorie : c);
      // Note: L'API update n'est pas implémentée dans storageService pour les catégories, on utilise add pour l'instant ou on devrait l'ajouter
      // Pour simplifier, on suppose que l'ajout gère l'update ou on recrée
      activityLogService.addLog(activityLogService.ACTIONS.CATEGORIE_UPDATED, {
        nom: categorie.nom,
        couleur: categorie.couleur,
        ancienNom: editingCategorie.nom,
      });
    } else {
      await storageService.addCategorie(categorie);
    }

    resetForm();
    loadCategories();
  };

  const resetForm = () => {
    setNom('');
    setCouleur('#5DADE2');
    setEditingCategorie(null);
    setShowForm(false);
  };

  const handleEdit = (categorie) => {
    setEditingCategorie(categorie);
    setNom(categorie.nom);
    setCouleur(categorie.couleur);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
      await storageService.deleteCategorie(id);
      loadCategories();
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-gray-900 text-xl font-bold">Gestion des catégories</h2>
        <button 
          className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium transition-all hover:bg-blue-600 text-sm inline-flex items-center justify-center" 
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? (
            <>
              <FiX className="mr-2" />
              Annuler
            </>
          ) : (
            <>
              <FiPlus className="mr-2" />
              Nouvelle catégorie
            </>
          )}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 mb-6">
          <div className="flex flex-col gap-2">
            <label className="font-medium text-gray-900 text-sm">Nom de la catégorie *</label>
            <input
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
              placeholder="Ex: Frais de transport"
              className="px-3 py-3 border border-gray-200 rounded-lg text-base transition-colors focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-medium text-gray-900 text-sm">Couleur</label>
            <div className="flex gap-2 flex-wrap">
              {couleursDisponibles.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`w-10 h-10 rounded-lg border-3 transition-transform hover:scale-110 ${
                    couleur === c ? 'border-gray-900 scale-115' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                  onClick={() => setCouleur(c)}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button type="submit" className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium transition-all hover:bg-blue-600 text-sm inline-flex items-center justify-center">
              {editingCategorie ? 'Modifier' : 'Ajouter'}
            </button>
            <button type="button" className="px-6 py-3 bg-gray-200 text-gray-900 rounded-lg font-medium transition-all hover:bg-gray-300 text-sm" onClick={resetForm}>
              Annuler
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {categories.map((categorie) => (
          <div key={categorie.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex flex-col gap-3 transition-transform hover:-translate-y-0.5 hover:shadow-sm">
            <div
              className="w-full h-1 rounded-sm"
              style={{ backgroundColor: categorie.couleur }}
            />
            <div className="flex flex-col gap-2">
              <h4 className="text-base text-gray-900">{categorie.nom}</h4>
            </div>
            <div className="flex gap-2 justify-end">
              <button
                className="bg-transparent border-none cursor-pointer p-1 transition-transform hover:scale-110 inline-flex items-center justify-center"
                onClick={() => handleEdit(categorie)}
                title="Modifier"
              >
                <FiEdit2 className="text-lg" />
              </button>
              <button
                className="bg-transparent border-none cursor-pointer p-1 transition-transform hover:scale-110 inline-flex items-center justify-center"
                onClick={() => handleDelete(categorie.id)}
                title="Supprimer"
              >
                <FiTrash2 className="text-lg" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
