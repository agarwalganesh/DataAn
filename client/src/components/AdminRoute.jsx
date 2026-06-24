import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import Loader from './Loader';

const AdminRoute = ({ children }) => {
  const { isAuthenticated, token, loading, user } = useSelector((state) => state.auth);

  if (token && !user && loading) {
    return <Loader fullScreen msg="Checking administrative clearance..." />;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (user && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default AdminRoute;
