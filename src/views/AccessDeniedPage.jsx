import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useCourseStore } from '../store/useCourseStore';

export const AccessDeniedPage = () => {
  const { profile } = useCourseStore();

  const getDashboardPath = () => {
    if (profile?.role === 'teacher') return '/teacher';
    if (profile?.role === 'admin') return '/admin';
    return '/dashboard';
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-brand-sand dark:bg-brand-charcoal text-gray-900 dark:text-gray-100 p-6 transition-colors duration-300">
      <div className="max-w-md w-full text-center space-y-6 bg-white dark:bg-brand-slate border border-gray-205 dark:border-gray-700 p-8 rounded-3xl shadow-lg transition-colors">
        
        <div className="h-16 w-16 bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 rounded-full flex items-center justify-center mx-auto success-glow">
          <ShieldAlert className="h-9 w-9" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-serif font-bold text-gray-900 dark:text-white">
            403 - Доступ запрещен
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-405 leading-relaxed">
            У вас нет прав для просмотра этого раздела. Ваш уровень доступа не соответствует необходимым привилегиям.
          </p>
        </div>

        <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
          <Link
            to={getDashboardPath()}
            className="w-full inline-flex items-center justify-center space-x-2 bg-brand-forest text-white font-bold py-3 px-6 rounded-xl shadow-md hover:bg-emerald-900 transition-colors"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
            <span>Вернуться в мой кабинет</span>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default AccessDeniedPage;
