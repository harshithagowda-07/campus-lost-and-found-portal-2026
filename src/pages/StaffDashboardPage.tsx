import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { RoleDashboardContent } from './StudentDashboardPage';

export const StaffDashboardPage: React.FC = () => {
  const { profile, isAdmin, isStudent, loading } = useAuth();

  if (!loading && profile) {
    if (isAdmin) return <Navigate to="/admin" replace />;
    if (isStudent) return <Navigate to="/student/dashboard" replace />;
  }

  return (
    <RoleDashboardContent
      portalTitle="Welcome"
      portalSubtitle="Submit lost or found item reports for campus review. Only you and Campus Administration can view your submitted reports."
      roleLabel="Staff"
    />
  );
};
