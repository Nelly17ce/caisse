import React, { useState, useEffect } from 'react';
import { storageService as q } from '../services/storageService';
import { pieceService as B } from '../services/pieceService';
import { activityLogService as z } from '../services/activityLogService';
import { formatFCFA as K } from '../utils/currency';
import {
  FiFilter, FiCalendar, FiUpload, FiFile, FiTrash2, FiEye, FiDownload, FiX, FiCheck, FiImage, FiChevronLeft, FiChevronRight
} from 'react-icons/fi';
import {
  startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval, setYear, setMonth, getYear, getMonth, format
} from 'date-fns';
import { fr } from 'date-fns/locale';

export const PiecesJustificatives = ({ initialTransactionId }) => {
  const [allExpenses, setAllExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [pieces, setPieces] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [imageToPreview, setImageToPreview] = useState(null);
  const [periodFilter, setPeriodFilter] = useState('mois');
  const [isSansPiece, setIsSansPiece] = useState(false);
  const [viewDate, setViewDate] = useState(new Date());
  const [categories, setCategories] = useState([]);

  const getTransactionId = (t) => t ? (t.id || t._id) : null;

  useEffect(() => {
    loadAllExpenses();
    loadCategories();
  }, []);

  useEffect(() => {
    if (initialTransactionId) {
      setPeriodFilter('tous');
    }
  }, [initialTransactionId]);

  useEffect(() => {
    if (initialTransactionId && allExpenses.length > 0) {
      const t = allExpenses.find(tx => getTransactionId(tx) === initialTransactionId);
      if (t) {
        setSelectedTransaction(t);
      }
    }
  }, [initialTransactionId, allExpenses]);

  useEffect(() => {
    filterExpenses();
  }, [allExpenses, periodFilter, viewDate]);

  useEffect(() => {
    if (selectedTransaction && !filteredExpenses.find((t) => getTransactionId(t) === getTransactionId(selectedTransaction))) {
      setSelectedTransaction(null);
    }
  }, [filteredExpenses, selectedTransaction]);

  useEffect(() => {
    if (selectedTransaction) {
      loadPiecesForTransaction();
      setIsSansPiece(B.isSansPiece(getTransactionId(selectedTransaction)));
    } else {
      setPieces([]);
      setIsSansPiece(false);
    }
  }, [selectedTransaction]);

  const loadCategories = async () => {
    setCategories(await q.getCategories());
  };

  const loadAllExpenses = async () => {
    const expenses = await q.getTransactions();
    setAllExpenses(expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

  const filterExpenses = () => {
    let expenses = [...allExpenses];
    const now = new Date();
    if (periodFilter === 'tous') {
      setFilteredExpenses(expenses);
      return;
    }
    let start; let
      end;
    switch (periodFilter) {
      case 'semaine':
        start = startOfWeek(now, { weekStartsOn: 1 });
        end = endOfWeek(now, { weekStartsOn: 1 });
        break;
      case 'mois':
        start = startOfMonth(viewDate);
        end = endOfMonth(viewDate);
        break;
      case 'annee':
        start = startOfYear(viewDate);
        end = endOfYear(viewDate);
        break;
      default:
        setFilteredExpenses(expenses);
        return;
    }
    expenses = expenses.filter((t) => {
      const transactionDate = new Date(t.date);
      return isWithinInterval(transactionDate, { start, end });
    });
    setFilteredExpenses(expenses);
  };

  const loadPiecesForTransaction = () => {
    if (!selectedTransaction) return;
    const transactionPieces = B.getPiecesByTransaction(getTransactionId(selectedTransaction));
    setPieces(transactionPieces);
  };

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0 || !selectedTransaction) return;
    
    setIsUploading(true);
    const txId = getTransactionId(selectedTransaction);
    try {
      for (const file of files) {
        if (file.size > 5 * 1024 * 1024) {
          alert(`Le fichier ${file.name} est trop volumineux (max 5MB)`);
          continue;
        }
        const piece = B.createPiece(file, txId);
        piece.data = await B.fileToBase64(file);
        B.addPiece(txId, piece);
      }
      loadPiecesForTransaction();
    } catch (error) {
      console.error("Erreur lors de l'upload:", error);
      alert("Erreur lors de l'upload du fichier");
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  };

  const handleDeletePiece = (pieceId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette pièce justificative ?')) {
      B.deletePiece(getTransactionId(selectedTransaction), pieceId);
      loadPiecesForTransaction();
    }
  };

  const handleDownloadPiece = (piece) => {
    if (!piece.data) return;
    const link = document.createElement('a');
    link.href = piece.data;
    link.download = piece.nom;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatTimestamp = (timestamp) => new Date(timestamp).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const formatSize = (bytes) => (bytes < 1024) ? `${bytes} B` : (bytes < 1024 * 1024) ? `${(bytes / 1024).toFixed(2)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  const isImage = (type) => type?.startsWith('image/');
  const getCategoryForTransaction = (transaction) => categories.find((c) => c.id === transaction.categorie);

  const handleToggleSansPiece = () => {
    if (!selectedTransaction) return;
    const txId = getTransactionId(selectedTransaction);
    if (isSansPiece) {
      B.unmarkAsSansPiece(txId);
      setIsSansPiece(false);
    } else {
      if (pieces.length > 0 && !window.confirm('Marquer cette transaction comme "sans pièce justificative" supprimera toutes les pièces existantes. Continuer ?')) {
        return;
      }
      B.markAsSansPiece(txId);
      setIsSansPiece(true);
      setPieces([]);
    }
  };

  const getPeriodLabel = () => {
    if (periodFilter === 'semaine') return 'Cette semaine';
    if (periodFilter === 'mois') return format(viewDate, 'MMMM yyyy', { locale: fr });
    if (periodFilter === 'annee') return format(viewDate, 'yyyy', { locale: fr });
    return 'Toutes les périodes';
  };

  const periodStats = {
    totalMontant: filteredExpenses.filter(t => t.type === 'recette').reduce((sum, t) => sum + t.montant, 0),
    totalPieces: filteredExpenses.reduce((sum, t) => sum + B.getPiecesByTransaction(getTransactionId(t)).length, 0),
    count: filteredExpenses.length,
  };

  const renderDetailsModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4" onClick={() => setSelectedTransaction(null)}>
      <div className="bg-white p-6 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => setSelectedTransaction(null)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800" title="Fermer"><FiX className="text-2xl" /></button>
        <div className="mb-6">
          <div className="flex items-start justify-between mb-2"><h3 className="text-lg font-bold text-gray-900">{selectedTransaction.libelle}</h3><button onClick={handleToggleSansPiece} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${isSansPiece ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-700'}`}>{isSansPiece ? <><FiCheck /> Marquée sans pièce</> : <><FiX /> Marquer sans pièce</>}</button></div>
          <div className="flex gap-4 text-sm text-gray-600 flex-wrap">
            <span><strong>ID:</strong> <span className="font-mono">{selectedTransaction.reference || selectedTransaction.id || selectedTransaction._id}</span></span>
            <span><strong>Date:</strong> {new Date(selectedTransaction.date).toLocaleDateString('fr-FR')}</span>
            <span><strong>Montant:</strong> <span className={`font-semibold ${selectedTransaction.type === 'recette' ? 'text-green-500' : 'text-red-500'}`}>{K(selectedTransaction.montant)}</span></span>
          </div>
        </div>
        {isSansPiece ? <div className="mb-6 p-4 bg-orange-50 border-2 border-orange-200 rounded-lg flex items-center gap-2 text-orange-700"><FiX className="text-xl" /><div><p className="font-semibold">Cette transaction est marquée comme "sans pièce justificative"</p><p className="text-sm mt-1">Retirez ce marquage pour ajouter des pièces.</p></div></div> : <div className="mb-6 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400"><label className="flex flex-col items-center justify-center cursor-pointer"><FiUpload className="text-3xl text-gray-400 mb-2" /><span className="text-sm font-medium">Cliquez pour téléverser</span><span className="text-xs text-gray-500">Images, PDF (max 5MB)</span><input type="file" multiple accept="image/*,.pdf" onChange={handleFileUpload} disabled={isUploading} className="hidden" /></label>{isUploading && <div className="mt-2 text-sm text-blue-600 text-center">Upload en cours...</div>}</div>}
        {!isSansPiece && <div><h4 className="text-sm font-semibold mb-3">Pièces ({pieces.length})</h4>{pieces.length === 0 ? <p className="text-sm text-center py-8">Aucune pièce justificative.</p> : <div className="grid md:grid-cols-2 gap-4">{pieces.map((p) => <div key={p.id} className="border p-4 rounded-lg"><div className="flex items-start gap-3"><div className="flex-shrink-0">{isImage(p.type) ? <FiImage className="text-2xl text-blue-500" /> : <FiFile className="text-2xl text-gray-500" />}</div><div className="flex-1 min-w-0"><div className="font-medium truncate mb-1">{p.nom}</div><div className="text-xs text-gray-500 mb-2">{formatSize(p.taille)} • {formatTimestamp(p.dateUpload)}</div>{isImage(p.type) && p.data && <img src={p.data} alt={p.nom} className="w-full h-32 object-cover rounded mt-2" />}</div></div><div className="flex gap-2 mt-3 pt-3 border-t">{isImage(p.type) && p.data && <button onClick={() => setImageToPreview(p)} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 rounded text-sm"><FiEye />Voir</button>}<button onClick={() => handleDownloadPiece(p)} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-100 text-blue-700 rounded text-sm"><FiDownload />Télécharger</button><button onClick={() => handleDeletePiece(p.id)} className="px-3 py-2 bg-red-100 text-red-700 rounded" title="Supprimer"><FiTrash2 /></button></div></div>)}</div>}</div>}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center"><h2 className="text-xl font-bold text-gray-900">Pièces justificatives</h2></div>
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center gap-2 mb-4"><FiFilter className="text-xl" /><h3 className="text-lg font-semibold">Filtrage par période</h3></div>
        <div className="flex flex-wrap gap-2 mb-4">
          <button onClick={() => setPeriodFilter('semaine')} className={`px-4 py-2 rounded-lg text-sm ${periodFilter === 'semaine' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}>Cette semaine</button>
          <button onClick={() => setPeriodFilter('mois')} className={`px-4 py-2 rounded-lg text-sm ${periodFilter === 'mois' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}>Mois</button>
          <button onClick={() => setPeriodFilter('annee')} className={`px-4 py-2 rounded-lg text-sm ${periodFilter === 'annee' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}>Année</button>
          <button onClick={() => setPeriodFilter('tous')} className={`px-4 py-2 rounded-lg text-sm ${periodFilter === 'tous' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}>Toutes</button>
        </div>
        {(periodFilter === 'mois' || periodFilter === 'annee') && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-center gap-4 mb-4">
              <button onClick={() => setViewDate(d => setYear(d, getYear(d) - 1))} className="p-1 hover:bg-gray-200 rounded"><FiChevronLeft /></button>
              <span className="font-bold text-lg">{getYear(viewDate)}</span>
              <button onClick={() => setViewDate(d => setYear(d, getYear(d) + 1))} className="p-1 hover:bg-gray-200 rounded"><FiChevronRight /></button>
            </div>
            {periodFilter === 'mois' && (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {Array.from({ length: 12 }).map((_, i) => (<button key={i} onClick={() => setViewDate(d => setMonth(d, i))} className={`px-2 py-1 text-sm rounded capitalize ${getMonth(viewDate) === i ? 'bg-blue-500 text-white' : 'bg-white border border-gray-200 hover:bg-gray-100'}`}>{format(new Date(2000, i, 1), 'MMMM', { locale: fr })}</button>))}
              </div>
            )}
          </div>
        )}
        <div className="mt-4 pt-4 border-t"><div className="flex items-center gap-2 mb-3"><FiCalendar /><span className="text-sm">Période: <strong>{getPeriodLabel()}</strong></span></div><div className="grid md:grid-cols-3 gap-4"><div className="bg-blue-50 p-3 rounded-lg border"><div className="text-xs font-medium mb-1">Nombre de transactions</div><div className="text-2xl font-bold">{periodStats.count}</div></div><div className="bg-green-50 p-3 rounded-lg border"><div className="text-xs font-medium mb-1">Total des montants</div><div className="text-xl font-bold">{K(periodStats.totalMontant)}</div></div><div className="bg-purple-50 p-3 rounded-lg border"><div className="text-xs font-medium mb-1">Pièces justificatives</div><div className="text-2xl font-bold">{periodStats.totalPieces}</div></div></div></div></div>
      <div className="bg-white p-4 rounded-lg shadow-sm border">
        <h3 className="text-sm font-semibold mb-4">Transactions</h3>
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {filteredExpenses.length === 0 ? (
            <p className="text-sm text-center py-4">Aucune transaction trouvée</p>
          ) : (
            filteredExpenses.map((t) => {
              const category = getCategoryForTransaction(t);
              const txId = getTransactionId(t);
              const piecesCount = B.getPiecesByTransaction(txId).length;
              return (
                <div key={txId} className={`w-full text-left p-3 rounded-lg border transition-colors ${getTransactionId(selectedTransaction) === txId ? 'bg-blue-50 border-blue-500' : 'bg-gray-50 hover:bg-gray-100'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setSelectedTransaction(t)}>
                      <div className="flex items-center gap-2 mb-1">
                        {category && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: category.couleur }} />}
                        <span className="text-sm font-medium truncate">{t.libelle}</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        <span className="font-mono mr-1">{t.reference}</span>
                        • {new Date(t.date).toLocaleDateString('fr-FR')}
                      </div>
                      <div className={`text-sm font-semibold mt-1 ${t.type === 'recette' ? 'text-green-500' : 'text-red-500'}`}>{K(t.montant)}</div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex-shrink-0">
                        {B.isSansPiece(txId) ? (
                          <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full flex items-center gap-1"><FiX />Sans pièce</span>
                        ) : piecesCount > 0 && (
                          <span className="bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full">{piecesCount}</span>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTransaction(t);
                        }}
                        className="px-3 py-1.5 bg-white border border-gray-300 text-gray-700 text-xs font-medium rounded hover:bg-gray-50 hover:text-blue-600 transition-colors shadow-sm flex items-center gap-1"
                      >
                        <FiFile /> Gérer les pièces
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
      {selectedTransaction && renderDetailsModal()}
      {imageToPreview && <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={() => setImageToPreview(null)}><div className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}><div className="flex justify-between items-center p-4 border-b"><h3 className="text-lg font-semibold">{imageToPreview.nom}</h3><button onClick={() => setImageToPreview(null)} className="text-gray-500 text-2xl">×</button></div><div className="p-4">{imageToPreview.data && <img src={imageToPreview.data} alt={imageToPreview.nom} className="max-w-full h-auto rounded" />}</div></div></div>}
    </div>
  );
};