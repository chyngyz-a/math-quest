import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useCourseStore } from './store/useCourseStore';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './views/LandingPage';
import AuthPage from './views/AuthPage';
import Dashboard from './views/Dashboard';
import TeacherDashboard from './views/TeacherDashboard';
import AdminDashboard from './views/AdminDashboard';
import CourseInterface from './views/CourseInterface';
import AccessDeniedPage from './views/AccessDeniedPage';

export const App = () => {
  const initAuth = useCourseStore((state) => state.initAuth);

  useEffect(() => {
    initAuth(); // Initialize auth listener on mount
  }, [initAuth]);

  // ─── DEMO SEED DATA ──────────────────────────────────────────────
  // Runs once per browser session. Resets users DB and creates demo accounts.
  useEffect(() => {
    const SEED_KEY = 'mathquest_seed_v4';
    if (localStorage.getItem(SEED_KEY)) return; // Already seeded this session

    // 1. Clear old users & active session
    localStorage.removeItem('mathquest_users');
    localStorage.removeItem('mathquest_active_user');

    // 2. Define demo accounts - ONLY Admin account
    const demoUsers = [
      { id: 'demo-admin-1',   email: 'admin@mathquest.kg', password: '123', name: 'Админ',   role: 'admin'   },
    ];

    // 3. Write users list
    localStorage.setItem('mathquest_users', JSON.stringify(demoUsers));

    // 4. Write profiles (total_points drive the leaderboard)
    localStorage.setItem('mock_profile_demo-admin-1', JSON.stringify({
      total_points: 0, role: 'admin', name: 'Админ'
    }));

    // 5. Write empty progress for each demo user
    localStorage.setItem('mock_progress_demo-admin-1',   JSON.stringify({}));

    // 6. Mark as seeded so this block doesn't run again until browser data is cleared
    localStorage.setItem(SEED_KEY, '1');
  }, []);
  // ─────────────────────────────────────────────────────────────────


  return (
    <>
      <Toaster 
        position="top-center" 
        toastOptions={{
          className: 'dark:bg-slate-800 dark:text-white dark:border dark:border-slate-700 font-sans text-xs font-bold rounded-xl shadow-lg',
          duration: 3500,
        }} 
      />
      <Router basename="/math-quest">
      <Routes>
        {/* Wrap all application views with the global Layout */}
        <Route element={<Layout />}>
          
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/auth/teacher-invite" element={<AuthPage />} />
          <Route path="/403" element={<AccessDeniedPage />} />

          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['student', 'teacher', 'admin']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher"
            element={
              <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                <TeacherDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/course/module/:moduleId"
            element={
              <ProtectedRoute allowedRoles={['student', 'teacher', 'admin']}>
                <CourseInterface />
              </ProtectedRoute>
            }
          />
          
        </Route>
      </Routes>
    </Router>
    </>
  );
};

export default App;
