import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardAdmin } from '../components/DashboardAdmin';

export const AdminPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Vérifier l'authentification
    const isAuthenticated = sessionStorage.getItem('adminAuthenticated') === 'true';
    if (!isAuthenticated) {
      navigate('/admin/login', { replace: true });
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardAdmin />
    </div>
  );
};
