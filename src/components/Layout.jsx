import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';

export const Layout = () => {
  return (
    <div className="min-h-screen bg-brand-sand dark:bg-slate-900 text-gray-900 dark:text-gray-100 transition-colors duration-300 flex flex-col">
      <Header />
      <main className="flex-grow">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
