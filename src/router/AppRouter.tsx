import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import MainLayout from '../layouts/MainLayout';
import LoginForm from '../features/auth/components/LoginForm';
import RegisterForm from '../features/auth/components/RegisterForm';
import ProductDashboard from '../features/products/components/ProductDashboard';
import ProductDetail from '../features/tracking/components/ProductDetail';
import useAuth from '../features/auth/hooks/useAuth';

// Layout pour encapsuler les routes privées avec la mise en page générale
const PrivateLayout = () => {
  return (
    <PrivateRoute>
      <MainLayout>
        <Outlet />
      </MainLayout>
    </PrivateRoute>
  );
};

// Redirection intelligente sur la racine selon le statut de connexion
const RootRedirect = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: 'hsl(var(--background))'
      }}>
        <div className="loader"></div>
      </div>
    );
  }

  return isAuthenticated ? <Navigate to="/products" replace /> : <Navigate to="/login" replace />;
};

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Routes publiques */}
        <Route path="/login" element={<LoginForm />} />
        <Route path="/register" element={<RegisterForm />} />

        {/* Routes privées protégées par le layout */}
        <Route element={<PrivateLayout />}>
          <Route path="/products" element={<ProductDashboard />} />
          <Route path="/products/:id" element={<ProductDetail />} />
        </Route>

        {/* Gestion de la racine et redirections */}
        <Route path="/" element={<RootRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
