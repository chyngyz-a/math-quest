import React from 'react';
import { Navigate } from 'react-router-dom';
import { useCourseStore } from '../store/useCourseStore';

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const user = useCourseStore((state) => state.user);
  const profile = useCourseStore((state) => state.profile);
  const profileLoaded = useCourseStore((state) => state.profileLoaded);

  // 1. If not authenticated -> redirect to auth login page
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // 2. If authenticated but profile has not loaded yet -> show loading screen
  // This prevents pre-mature redirection to 403 due to asynchronous load delays.
  if (!profileLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // 3. Hierarchical RBAC verification
  const roleHierarchy = {
    student: 1,
    teacher: 2,
    admin: 3,
  };

  const role = profile?.role || user?.role || 'student';

  // Admin has absolute access to all pages
  if (role === 'admin') {
    return children;
  }

  const userLevel = roleHierarchy[role] || 1;

  if (allowedRoles.length > 0) {
    const minRequiredLevel = Math.min(...allowedRoles.map(r => roleHierarchy[r] || 1));
    if (userLevel < minRequiredLevel) {
      return <Navigate to="/403" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
