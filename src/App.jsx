import React, { useState, useEffect } from 'react';
import { storageService } from './services/storageService';
import { comptabiliteService } from './services/comptabiliteService';
import { activityLogService } from './services/activityLogService';
import { Dashboard } from './components/Dashboard';
import { TransactionForm } from './components/TransactionForm';
import { Journal } from './components/Journal';
import { PiecesJustificatives } from './components/PiecesJustificatives';
import { Login } from './components/Login';
import { 
  FiBarChart2, 
  FiBook,
  FiPlus, 
  FiTrendingUp,
  FiFileText,
  FiLogOut
} from 'react-icons/fi';

function App() {
  // Rediriger les admins vers leur dashboard
  if (sessionStorage.getItem('adminAuthenticated') === 'true') {
    window.location.href = '/admin';
    return null;
  }

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUserName, setCurrentUserName] = useState('');
  const [currentUserCode, setCurrentUserCode] = useState('');
  const [currentView, setCurrentView] = useState('dashboard');
  const [transactions, setTransactions] = useState([]);
  const [editingTransaction, setEditingTransaction] = useState(undefined);
  const [selectedTransactionForPieces, setSelectedTransactionForPieces] = useState(null);

  useEffect(() => {
    // Vérifier l'authentification au chargement
    const authStatus = sessionStorage.getItem('userAuthenticated') === 'true';
    const userName = sessionStorage.getItem('userName') || '';
    const userCode = sessionStorage.getItem('userCode') || '';
    
    if (authStatus && userName) {
      setIsAuthenticated(true);
      setCurrentUserName(userName);
      setCurrentUserCode(userCode);
      activityLogService.setCurrentUser(userName);
      loadTransactions();
    }
  }, []);

  const handleLogin = (userName) => {
    setIsAuthenticated(true);
    setCurrentUserName(userName);
    const userCode = sessionStorage.getItem('userCode') || '';
    setCurrentUserCode(userCode);
    loadTransactions();
  };

  const handleLogout = () => {
    if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      activityLogService.addLog('USER_LOGOUT', {
        username: currentUserName,
      });
      sessionStorage.removeItem('userAuthenticated');
      sessionStorage.removeItem('userId');
      sessionStorage.removeItem('userName');
      activityLogService.setCurrentUser(null);
      setIsAuthenticated(false);
      setCurrentUserName('');
    }
  };

  const loadTransactions = async () => {
    const allTransactions = await storageService.getTransactions();
    setTransactions(Array.isArray(allTransactions) ? allTransactions : []);
  };

  const handleSaveTransaction = () => {
    loadTransactions();
    setEditingTransaction(undefined);
    setCurrentView('journal');
  };

  const handleEditTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setCurrentView('add');
  };

  const handleShowPiecesForTransaction = (transaction) => {
    setSelectedTransactionForPieces(transaction);
    setCurrentView('pieces');
  };

  const handleDeleteTransaction = async (id) => {
    await storageService.deleteTransaction(id);
    loadTransactions();
  };

  const solde = comptabiliteService.calculerSolde(transactions);
  const statistiques = comptabiliteService.getStatistiquesMois(transactions);
  const recentTransactions = transactions
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-white text-gray-900 flex flex-col shadow-lg fixed h-screen overflow-y-auto border-r border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col items-center gap-4">
            <img src="/images/logo.png" alt="Logo" className="w-full h-auto object-contain rounded-lg" />
            <h1 className="text-lg font-bold text-center leading-tight tracking-tight text-gray-900">ASI Caisse</h1>
          </div>
        </div>
        <nav className="flex flex-col p-3 gap-2 flex-1">
          <button
            className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-sm transition-all text-left w-full ${
              currentView === 'dashboard' 
                ? 'bg-blue-500 text-white font-semibold shadow' 
                : 'bg-transparent text-gray-700 hover:bg-gray-100'
            }`}
            onClick={() => setCurrentView('dashboard')}
          >
            <FiBarChart2 className="text-xl flex-shrink-0 w-6" />
            <span>Tableau de bord</span>
          </button>


           <button
            className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-sm transition-all text-left w-full ${
              currentView === 'add' 
                ? 'bg-blue-500 text-white font-semibold shadow' 
                : 'bg-transparent text-gray-700 hover:bg-gray-100'
            }`}
            onClick={() => {
              setEditingTransaction(undefined);
              setCurrentView('add');
            }}
          >
            <FiPlus className="text-xl flex-shrink-0 w-6" />
            <span>Nouvelle transaction</span>
          </button>


          <button
            className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-sm transition-all text-left w-full ${
              currentView === 'journal' 
                ? 'bg-blue-500 text-white font-semibold shadow' 
                : 'bg-transparent text-gray-700 hover:bg-gray-100'
            }`}
            onClick={() => setCurrentView('journal')}
          >
            <FiBook className="text-xl flex-shrink-0 w-6" />
            <span>Journal</span>
          </button>
         

          <button
            className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-sm transition-all text-left w-full ${
              currentView === 'pieces' 
                ? 'bg-blue-500 text-white font-semibold shadow' 
                : 'bg-transparent text-gray-700 hover:bg-gray-100'
            }`}
            onClick={() => {
              setSelectedTransactionForPieces(null);
              setCurrentView('pieces');
            }}
          >
            <FiFileText className="text-xl flex-shrink-0 w-6" />
            <span>Pièces justificatives</span>
          </button>
        </nav>
        
        <div className="mt-auto p-3 border-t border-gray-200">
          <div className="px-4 py-2 text-xs text-gray-500 mb-2">
            Connecté en tant que: <span className="font-semibold text-gray-700">{currentUserName}</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3.5 rounded-lg text-sm transition-all text-left w-full bg-transparent text-red-600 hover:bg-red-50"
          >
            <FiLogOut className="text-xl flex-shrink-0 w-6" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <main className="flex-1 p-8 w-full">
          {currentView === 'dashboard' && (
            <Dashboard
              solde={solde}
              statistiques={statistiques}
              recentTransactions={recentTransactions}
            />
          )}

          {currentView === 'journal' && (
            <Journal
              transactions={transactions}
              onEdit={handleEditTransaction}
              onDelete={handleDeleteTransaction}
              onRefresh={loadTransactions}
              onShowPieces={handleShowPiecesForTransaction}
            />
          )}

          {currentView === 'add' && (
            <div className="bg-white p-8 rounded-xl shadow max-w-2xl mx-auto">
              <h2 className="mb-6 text-gray-900 text-xl font-bold">
                {editingTransaction ? 'Modifier la transaction' : 'Nouvelle transaction'}
              </h2>
              <TransactionForm
                transaction={editingTransaction}
                onSave={handleSaveTransaction}
                onCancel={() => {
                  setEditingTransaction(undefined);
                  setCurrentView('journal');
                }}
                userCode={currentUserCode}
                userName={currentUserName}
              />
            </div>
          )}

          {currentView === 'pieces' && (
            <PiecesJustificatives initialTransactionId={selectedTransactionForPieces?.id || selectedTransactionForPieces?._id} />
          )}
        </main>

       
      </div>
    </div>
  );
}

export default App;
