import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    console.log('No user found, redirecting to login');
    return <Navigate to="/" replace />;
  }

  console.log('User role:', user.role);
  console.log('Required role:', requiredRole);

  // If a specific role is required and the user doesn't have that role
  // (Note: Admins can access all roles, so we don't redirect them)
  if (requiredRole && user.role !== requiredRole && user.role !== 'admin') {
    console.log(`User with role ${user.role} cannot access ${requiredRole}, redirecting to /${user.role}`);
    // Redirect to the user's own dashboard
    return <Navigate to={`/${user.role}`} replace />;
  }

  console.log('Access granted');
  // If the user is an admin and trying to access admin routes, allow it
  // If the user has the required role, allow access
  // If no specific role is required, allow access
  return children;
};

export default ProtectedRoute;