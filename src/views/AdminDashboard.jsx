import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCourseStore } from '../store/useCourseStore';
import { Users, Trash2, Settings, BarChart2 } from 'lucide-react';

export const AdminDashboard = () => {
  const { 
    user, 
    profile, 
    allProfiles, 
    fetchAllProfiles, 
    adminUpdateUserRole, 
    adminDeleteUser 
  } = useCourseStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'users';
  const setActiveTab = (tab) => setSearchParams({ tab });

  useEffect(() => {
    fetchAllProfiles();
  }, []);

  // Compute Platform Metrics
  const totalUsers = allProfiles.length;
  const studentCount = allProfiles.filter(u => u.role === 'student').length;
  const teacherCount = allProfiles.filter(u => u.role === 'teacher').length;
  const adminCount = allProfiles.filter(u => u.role === 'admin').length;
  
  const avgPoints = totalUsers > 0 
    ? Math.round(allProfiles.reduce((acc, curr) => acc + (curr.total_points || 0), 0) / totalUsers)
    : 0;

  const totalCompletions = allProfiles.reduce((acc, curr) => acc + (curr.completedCount || 0), 0);

  return (
    <div className="space-y-6">
      
      {/* Admin Welcome Header */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative overflow-hidden transition-colors duration-300">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Панель Администратора
            </h2>
            <span className="bg-red-105 dark:bg-red-950/40 text-red-800 dark:text-red-300 text-xs font-bold px-2 py-0.5 rounded">
              Системный Администратор
            </span>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Контроль привилегий пользователей, изменение прав доступа и аудит глобальной статистики платформы.
          </p>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-2 rounded-xl border transition-colors duration-300">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex-1 sm:flex-none text-center px-6 py-2.5 rounded-lg font-bold text-sm transition-all flex items-center justify-center space-x-2 ${
            activeTab === 'users'
              ? 'bg-brand-primary text-white shadow'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <Settings className="h-4.5 w-4.5" />
          <span>Управление пользователями</span>
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`flex-1 sm:flex-none text-center px-6 py-2.5 rounded-lg font-bold text-sm transition-all flex items-center justify-center space-x-2 ${
            activeTab === 'stats'
              ? 'bg-brand-primary text-white shadow'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          <BarChart2 className="h-4.5 w-4.5" />
          <span>Глобальная статистика</span>
        </button>
      </div>

      {/* Tab contents */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 rounded-2xl p-6 sm:p-8 shadow-sm transition-colors duration-300 space-y-6">
          <h3 className="text-xl font-bold text-gray-950 dark:text-white flex items-center space-x-2">
            <Users className="h-5.5 w-5.5 text-brand-primary" />
            <span>Глобальный список учетных записей</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-500 font-bold uppercase text-xs tracking-wider">
                  <th className="py-3 px-4">Электронная почта</th>
                  <th className="py-3 px-4">Баллы</th>
                  <th className="py-3 px-4">Привилегии (Роль)</th>
                  <th className="py-3 px-4 text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
                {allProfiles.map((p) => {
                  const isSelf = p.email === user?.email;
                  return (
                    <tr key={p.id} className="text-gray-700 dark:text-gray-300 hover:bg-gray-50/50 dark:hover:bg-gray-850">
                      <td className="py-3.5 px-4 font-semibold text-gray-900 dark:text-white">
                        <span>{p.email}</span>
                        {isSelf && (
                          <span className="ml-2 text-xxs font-bold text-gray-400 dark:text-gray-500 uppercase">(Вы)</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-yellow-600">{p.total_points || 0}</td>
                      <td className="py-3.5 px-4">
                        <select
                          value={p.role}
                          disabled={isSelf}
                          onChange={(e) => adminUpdateUserRole(p.id, e.target.value)}
                          className="px-2.5 py-1 border border-gray-250 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-750 dark:text-gray-350 text-xs font-bold rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-primary disabled:opacity-50"
                        >
                          <option value="student">student (Ученик)</option>
                          <option value="teacher">teacher (Преподаватель)</option>
                          <option value="admin">admin (Администратор)</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            if (window.confirm(`Вы уверены, что хотите удалить пользователя ${p.email}?`)) {
                              adminDeleteUser(p.id);
                            }
                          }}
                          disabled={isSelf}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors disabled:opacity-30 disabled:pointer-events-none"
                          title="Удалить пользователя"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="space-y-6">
          {/* Metrics Grid Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Metric 1 */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 p-6 rounded-2xl shadow-sm">
              <span className="text-xs font-bold text-gray-450 dark:text-gray-500 uppercase tracking-widest">Всего пользователей</span>
              <div className="text-3xl font-black text-gray-900 dark:text-white mt-2">{totalUsers}</div>
              <div className="text-xs text-gray-400 dark:text-gray-500 mt-2 flex justify-between">
                <span>Студентов: {studentCount}</span>
                <span>Учителей: {teacherCount}</span>
                <span>Админов: {adminCount}</span>
              </div>
            </div>

            {/* Metric 2 */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 p-6 rounded-2xl shadow-sm">
              <span className="text-xs font-bold text-gray-450 dark:text-gray-500 uppercase tracking-widest">Средний балл учеников</span>
              <div className="text-3xl font-black text-yellow-600 mt-2">{avgPoints}</div>
              <div className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                Суммарная успеваемость по всем математическим квестам.
              </div>
            </div>

            {/* Metric 3 */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 p-6 rounded-2xl shadow-sm">
              <span className="text-xs font-bold text-gray-450 dark:text-gray-500 uppercase tracking-widest">Всего пройдено шагов</span>
              <div className="text-3xl font-black text-brand-primary dark:text-blue-400 mt-2">{totalCompletions}</div>
              <div className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                Сумма пройденных лекций, просмотров видео и решенных квестов.
              </div>
            </div>

          </div>
        </div>
      )}


    </div>
  );
};

export default AdminDashboard;
