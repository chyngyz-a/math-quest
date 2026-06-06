import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCourseStore } from '../store/useCourseStore';
import { LogOut, Sun, Moon, GraduationCap, User, Menu, X, Globe, Settings, Map, Award, BookOpen, Compass, Mail, Home } from 'lucide-react';

export const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    user, 
    profile, 
    logout, 
    darkMode, 
    toggleDarkMode, 
    viewAsStudent, 
    setViewAsStudent 
  } = useCourseStore();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Handle click outside to close the profile dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const role = profile?.role || 'student';

  const handleLogout = async () => {
    await logout();
    setIsDrawerOpen(false);
    navigate('/');
  };

  const getCabinetPath = () => {
    if (viewAsStudent) return '/dashboard';
    if (role === 'teacher') return '/teacher';
    if (role === 'admin') return '/admin';
    return '/dashboard';
  };

  // Helper to determine if link is active
  const isLinkActive = (path, tab) => {
    const isCurrentPath = location.pathname.startsWith(path);
    const queryParams = new URLSearchParams(location.search);
    const isCurrentTab = tab ? queryParams.get('tab') === tab : !queryParams.get('tab');
    return isCurrentPath && isCurrentTab;
  };

  // Renders navigation items in the side drawer with role hierarchy
  const renderDrawerLinks = () => {
    const linkClass = (active) => 
      `flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
        active 
          ? "bg-brand-primary/10 text-brand-primary dark:text-blue-400" 
          : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50"
      }`;

    if (!user) {
      // Guest Links
      return (
        <div className="space-y-1.5">
          <Link 
            to="/" 
            onClick={() => setIsDrawerOpen(false)} 
            className={linkClass(location.pathname === '/' && !location.hash)}
          >
            <BookOpen className="h-5 w-5" />
            <span>Главная</span>
          </Link>
          <a
            href={location.pathname === '/' ? '#about' : '/#about'}
            onClick={(e) => {
              setIsDrawerOpen(false);
              if (location.pathname === '/') {
                e.preventDefault();
                document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className={linkClass(false)}
          >
            <Compass className="h-5 w-5" />
            <span>О нас</span>
          </a>
          <a
            href={location.pathname === '/' ? '#contact' : '/#contact'}
            onClick={(e) => {
              setIsDrawerOpen(false);
              if (location.pathname === '/') {
                e.preventDefault();
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className={linkClass(false)}
          >
            <Mail className="h-5 w-5" />
            <span>Контакты</span>
          </a>
        </div>
      );
    }

    // Role Hierarchy Checks for Logged-In Users
    const showStudentLinks = role === 'student' || role === 'teacher' || role === 'admin';
    const showTeacherLinks = role === 'teacher' || role === 'admin';
    const showAdminLinks = role === 'admin';

    return (
      <div className="space-y-1.5">
        {/* Unified Home Link inside drawer */}
        <Link 
          to="/" 
          onClick={() => setIsDrawerOpen(false)} 
          className={linkClass(location.pathname === '/')}
        >
          <Home className="h-5 w-5" />
          <span>На главную</span>
        </Link>

        {/* Student Section */}
        {showStudentLinks && (
          <>
            <Link 
              to="/dashboard?tab=courses" 
              onClick={() => setIsDrawerOpen(false)} 
              className={linkClass(isLinkActive('/dashboard', 'courses'))}
            >
              <BookOpen className="h-5 w-5" />
              <span>Моё обучение</span>
            </Link>
            {(role === 'admin' || role === 'teacher') && (
              <Link 
                to="/dashboard?tab=achievements" 
                onClick={() => setIsDrawerOpen(false)} 
                className={linkClass(isLinkActive('/dashboard', 'achievements'))}
              >
                <Award className="h-5 w-5" />
                <span>Рейтинг</span>
              </Link>
            )}
            <Link 
              to="/dashboard?tab=map" 
              onClick={() => setIsDrawerOpen(false)} 
              className={linkClass(isLinkActive('/dashboard', 'map'))}
            >
              <Map className="h-5 w-5" />
              <span>Карта квеста</span>
            </Link>
          </>
        )}

        {/* Teacher Section (Hierarchical access) */}
        {showTeacherLinks && (
          <>
            <Link 
              to="/teacher?tab=builder" 
              onClick={() => setIsDrawerOpen(false)} 
              className={linkClass(isLinkActive('/teacher', 'builder'))}
            >
              <Settings className="h-5 w-5" />
              <span>Конструктор уроков</span>
            </Link>
            <Link 
              to="/teacher?tab=stats" 
              onClick={() => setIsDrawerOpen(false)} 
              className={linkClass(isLinkActive('/teacher', 'stats'))}
            >
              <Award className="h-5 w-5" />
              <span>Статистика классов</span>
            </Link>
          </>
        )}

        {/* Admin Section (Hierarchical access) */}
        {showAdminLinks && (
          <>
            <Link 
              to="/admin?tab=users" 
              onClick={() => setIsDrawerOpen(false)} 
              className={linkClass(isLinkActive('/admin', 'users'))}
            >
              <User className="h-5 w-5" />
              <span>Управление пользователями</span>
            </Link>
            <Link 
              to="/admin?tab=stats" 
              onClick={() => setIsDrawerOpen(false)} 
              className={linkClass(isLinkActive('/admin', 'stats'))}
            >
              <Settings className="h-5 w-5" />
              <span>Системные настройки</span>
            </Link>
          </>
        )}
      </div>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 transition-colors duration-300 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Left: Branding Logo - clickable to / */}
          <Link to="/" className="flex items-center space-x-2 shrink-0 select-none">
            <GraduationCap className="h-6 w-6 text-brand-primary dark:text-blue-400" />
            <span className="font-extrabold text-xl tracking-tight text-gray-950 dark:text-white font-serif">
              MathQuest
            </span>
          </Link>

          {/* Right: Controls Panel */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Explicit "На главную" Link */}
            <Link
              to="/"
              className="text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-brand-primary dark:hover:text-blue-400 px-2.5 py-1.5 transition-colors select-none flex items-center space-x-1"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden sm:inline font-sans">На главную</span>
            </Link>

            {/* Theme Switcher Button */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="Toggle Theme"
            >
              {darkMode ? (
                <Sun className="h-5 w-5 text-yellow-500 fill-yellow-400" />
              ) : (
                <Moon className="h-5 w-5 text-gray-650" />
              )}
            </button>

            {/* View as Student Toggle Button (Visible to Teachers and Admins only) */}
            {user && (role === 'teacher' || role === 'admin') && (
              <button
                type="button"
                onClick={() => {
                  const nextVal = !viewAsStudent;
                  setViewAsStudent(nextVal);
                  if (nextVal) {
                    navigate('/dashboard', { replace: true });
                  } else {
                    navigate(role === 'teacher' ? '/teacher' : '/admin', { replace: true });
                  }
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all border flex items-center space-x-1 select-none ${
                  viewAsStudent
                    ? 'bg-amber-500/10 text-amber-600 border-amber-500/30 hover:bg-amber-500/20 dark:text-amber-400'
                    : 'bg-blue-600 text-white border-transparent hover:bg-blue-700 shadow-sm'
                }`}
                title={viewAsStudent ? 'Выйти из режима ученика' : 'Режим: Взгляд ученика'}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{viewAsStudent ? 'Кабинет управления' : 'Взгляд ученика'}</span>
              </button>
            )}

            {/* User Profile Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className={`p-2 rounded-full transition-all flex items-center justify-center focus:outline-none ${
                  isProfileDropdownOpen
                    ? 'bg-brand-primary/15 text-brand-primary dark:text-blue-400 ring-2 ring-brand-primary/20'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-655 dark:text-gray-200 hover:bg-brand-primary/10 hover:text-brand-primary dark:hover:text-blue-400'
                }`}
                title={user ? (profile?.name || user.email) : "Личный кабинет"}
              >
                <User className="h-4.5 w-4.5" />
              </button>

              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-64 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-xl z-50 p-4 text-left space-y-4 animate-fadeIn">
                  {!user ? (
                    // Guest Menu
                    <div className="space-y-2">
                      <p className="text-[11px] font-black text-gray-400 dark:text-gray-550 uppercase tracking-widest px-1">
                        Вход в систему
                      </p>
                      <Link
                        to="/auth?mode=login"
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="flex items-center justify-center w-full py-2.5 bg-gray-50 hover:bg-gray-100 dark:bg-gray-700/50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs font-bold rounded-xl transition-all border border-gray-200/50 dark:border-gray-600/50"
                      >
                        Войти
                      </Link>
                      <Link
                        to="/auth?mode=register"
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="flex items-center justify-center w-full py-2.5 bg-brand-primary hover:bg-brand-primary/95 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
                      >
                        Регистрация
                      </Link>
                    </div>
                  ) : (
                    // Authenticated Menu
                    <div className="space-y-4">
                      {/* User Info Header */}
                      <div className="flex items-center space-x-3 pb-3 border-b border-gray-100 dark:border-gray-700">
                        <div className="h-9 w-9 bg-brand-primary text-white rounded-full flex items-center justify-center text-xs font-bold uppercase shadow-sm shrink-0 font-sans">
                          {user.email.charAt(0)}
                        </div>
                        <div className="truncate min-w-0 font-sans">
                          <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                            {profile?.name || user.email.split('@')[0]}
                          </p>
                          <p className="text-[10px] text-gray-400 dark:text-gray-500 truncate mt-0.5">
                            {user.email}
                          </p>
                          <span className="inline-block text-[9px] font-black uppercase text-brand-primary dark:text-blue-400 tracking-wider mt-1">
                            {role}
                          </span>
                        </div>
                      </div>

                      {/* Admin-only "Управление интерфейсом" block */}
                      {role === 'admin' && (
                        <div className="space-y-2">
                          <p className="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-wider px-1 font-sans">
                            Управление интерфейсом
                          </p>
                          <div className="grid grid-cols-1 gap-1">
                            <Link
                              to="/dashboard"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="px-3 py-2 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center justify-between font-sans"
                            >
                              <span>Режим Ученика</span>
                              <span className="text-[9px] text-gray-400 bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded font-normal">Student</span>
                            </Link>
                            <Link
                              to="/teacher"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="px-3 py-2 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center justify-between font-sans"
                            >
                              <span>Режим Учителя</span>
                              <span className="text-[9px] text-purple-650 bg-purple-50 dark:bg-purple-950/30 px-1.5 py-0.5 rounded font-normal">Teacher</span>
                            </Link>
                            <Link
                              to="/admin"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="px-3 py-2 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center justify-between font-sans"
                            >
                              <span>Режим Админа</span>
                              <span className="text-[9px] text-red-650 bg-red-50 dark:bg-red-950/30 px-1.5 py-0.5 rounded font-normal">Admin</span>
                            </Link>
                          </div>
                          <div className="border-b border-gray-100 dark:border-gray-750 pt-1" />
                        </div>
                      )}

                      {/* Logout Action */}
                      <button
                        onClick={() => {
                          setIsProfileDropdownOpen(false);
                          handleLogout();
                        }}
                        className="w-full py-2 bg-red-50 hover:bg-red-100/50 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-650 dark:text-red-400 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-2 border border-red-200/40 dark:border-red-900/30 font-sans"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Выйти</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Burger Menu Button */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="p-2 rounded-lg text-gray-655 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="Меню"
            >
              <Menu className="h-6 w-6" />
            </button>

          </div>
        </div>
      </header>

      {/* SIDE DRAWER NAVIGATION PANEL */}
      <div 
        className={`fixed inset-0 z-50 overflow-hidden transition-all duration-300 ${
          isDrawerOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        {/* Drawer Backdrop Overlay */}
        <div 
          onClick={() => setIsDrawerOpen(false)}
          className={`absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ${
            isDrawerOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Sliding Panel */}
        <div 
          className={`absolute top-0 right-0 h-full w-80 max-w-[85vw] bg-white dark:bg-slate-800 shadow-2xl z-50 flex flex-col justify-between transform transition-transform duration-300 ease-in-out ${
            isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Drawer Header */}
          <div className="p-5 border-b border-gray-150 dark:border-gray-700 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <GraduationCap className="h-6 w-6 text-brand-primary dark:text-blue-400" />
              <span className="font-extrabold text-lg text-gray-900 dark:text-white">MathQuest</span>
            </div>
            <button 
              onClick={() => setIsDrawerOpen(false)}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 transition-colors"
            >
              <X className="h-5.5 w-5.5" />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-grow p-6 overflow-y-auto">
            <div className="space-y-6">
              <div>
                <span className="block text-xxs font-black text-gray-450 dark:text-gray-550 uppercase tracking-widest mb-3">
                  Навигация
                </span>
                {renderDrawerLinks()}
              </div>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="p-6 border-t border-gray-150 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/40">
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 px-1">
                  <div className="h-9 w-9 bg-brand-primary text-white rounded-full flex items-center justify-center text-xs font-bold uppercase shadow-sm">
                    {user.email.charAt(0)}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{user.email}</p>
                    <span className="text-[10px] font-black uppercase text-brand-accent tracking-wider font-mono">
                      {role}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 bg-red-50 hover:bg-red-100/50 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-650 dark:text-red-400 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-2 border border-red-200/40 dark:border-red-900/30"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Выйти</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/auth?mode=login"
                  onClick={() => setIsDrawerOpen(false)}
                  className="text-center py-2.5 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-100/50 transition-colors"
                >
                  Войти
                </Link>
                <Link
                  to="/auth?mode=register"
                  onClick={() => setIsDrawerOpen(false)}
                  className="text-center py-2.5 rounded-xl text-xs font-bold text-white bg-brand-primary hover:bg-brand-primary/90 shadow transition-all"
                >
                  Регистрация
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
};

export default Header;
