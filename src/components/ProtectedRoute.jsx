import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const isAdminLogin = localStorage.getItem('basdika_admin');

  if (!isAdminLogin) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;