import React from 'react';
import { Navigate } from 'react-router-dom';
import { useCourseStore } from '../store/useCourseStore';
import StudentDashboard from './StudentDashboard';

export const Dashboard = () => {
  const { profile, viewAsStudent } = useCourseStore();
  const role = profile?.role || 'student';

  // If "View as Student" mode is enabled, do not redirect, but render the Student Dashboard
  if (!viewAsStudent) {
    if (role === 'teacher') {
      return <Navigate to="/teacher" replace />;
    }

    if (role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
  }

  return (
    <div className="bg-brand-sand dark:bg-slate-900 min-h-[calc(100vh-4rem)] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fadeIn">
        <StudentDashboard />
      </div>
    </div>
  );
};

export default Dashboard;
