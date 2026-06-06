import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCourseStore } from '../store/useCourseStore';
import { isSupabaseConfigured } from '../supabaseClient';
import { Lock, Mail, AlertCircle, Sparkles, Key, Compass, User } from 'lucide-react';

export const AuthPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, signup, loading, error } = useCourseStore();

  const [isLoginTab, setIsLoginTab] = useState(true);

  useEffect(() => {
    const mode = searchParams.get('mode');
    if (mode === 'register') {
      setIsLoginTab(false);
    } else if (mode === 'login') {
      setIsLoginTab(true);
    }
  }, [searchParams]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showInviteField, setShowInviteField] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [validationError, setValidationError] = useState('');

  const TEACHER_CODE = 'TEACHER-2026';
  const ADMIN_CODE = 'ADMIN-SUPER-2026';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    const normalizedEmail = (email || '').trim().toLowerCase();
    const trimmedPassword = (password || '').trim();

    if (!normalizedEmail || !trimmedPassword) {
      setValidationError('Пожалуйста, заполните все поля.');
      return;
    }

    if (!isLoginTab) {
      if (!name.trim()) {
        setValidationError('Пожалуйста, введите ваше имя.');
        return;
      }
      if (trimmedPassword !== confirmPassword.trim()) {
        setValidationError('Пароли не совпадают!');
        return;
      }
    }

    // Force loading state in Zustand store
    useCourseStore.setState({ loading: true, error: null });

    try {
      let success = false;
      if (isLoginTab) {
        success = await login(normalizedEmail, trimmedPassword);
      } else {
        let targetRole = 'student';
        if (inviteCode) {
          if (inviteCode === TEACHER_CODE) {
            targetRole = 'teacher';
          } else if (inviteCode === ADMIN_CODE) {
            if (normalizedEmail !== 'dokturbekov.16@gmail.com') {
              setValidationError('Код администратора может быть использован только с email dokturbekov.16@gmail.com');
              useCourseStore.setState({ loading: false });
              return;
            }
            targetRole = 'admin';
          } else {
            setValidationError('Неверный секретный код доступа');
            useCourseStore.setState({ loading: false });
            return;
          }
        }
        success = await signup(normalizedEmail, trimmedPassword, targetRole, inviteCode, name.trim());
      }

      if (success) {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      console.error("Auth crash:", err);
      setValidationError(err.message || 'Ошибка входа в систему.');
    } finally {
      useCourseStore.setState({ loading: false });
    }
  };

  const handleTabChange = (loginTab) => {
    setIsLoginTab(loginTab);
    setValidationError('');
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowInviteField(false);
    setInviteCode('');
    useCourseStore.setState({ error: null });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 relative overflow-hidden">
      
      {/* Decorative dark-mode radial gradients */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-blue-600/5 dark:bg-blue-600/5 rounded-full filter blur-[120px] pointer-events-none select-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-600/5 dark:bg-purple-600/5 rounded-full filter blur-[120px] pointer-events-none select-none" />
      
      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      {/* Brand logo at the top */}
      <div className="flex items-center space-x-2 mb-8 select-none z-10">
        <Compass className="h-7 w-7 text-blue-600" />
        <span className="font-serif font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white">MathQuest</span>
      </div>

      {/* Main Glassmorphic Auth Form Container */}
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl shadow-xl overflow-hidden relative z-10">
        
        {/* Mock Mode notice badge */}
        {!isSupabaseConfigured && (
          <div className="bg-yellow-50 dark:bg-yellow-950/40 border-b border-yellow-100 dark:border-yellow-900/30 text-yellow-800 dark:text-yellow-250 text-center py-2 text-xs font-bold flex items-center justify-center space-x-1">
            <Sparkles className="h-3.5 w-3.5 text-yellow-500 animate-pulse" />
            <span>Локальный демонстрационный режим (Mock Mode)</span>
          </div>
        )}

        {/* Tab switcher headers */}
        <div className="flex border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
          <button
            type="button"
            onClick={() => handleTabChange(true)}
            className={`w-1/2 text-center py-4 font-extrabold text-sm transition-all border-b-2 ${
              isLoginTab 
                ? 'border-blue-600 text-blue-600 bg-white dark:bg-slate-900 dark:text-white' 
                : 'border-transparent text-slate-450 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Вход
          </button>
          <button
            type="button"
            onClick={() => handleTabChange(false)}
            className={`w-1/2 text-center py-4 font-extrabold text-sm transition-all border-b-2 ${
              !isLoginTab 
                ? 'border-blue-600 text-blue-600 bg-white dark:bg-slate-900 dark:text-white' 
                : 'border-transparent text-slate-450 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Регистрация
          </button>
        </div>

        {/* Form Body */}
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Display error messages */}
            {(error || validationError) && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 text-red-750 dark:text-red-300 p-3.5 rounded-xl flex items-start space-x-2 text-xs leading-relaxed text-left font-medium">
                <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0 mt-0.5" />
                <span>{validationError || error}</span>
              </div>
            )}

            {/* Name Field (Sign up tab only) */}
            {!isLoginTab && (
              <div className="text-left animate-fadeIn">
                <label htmlFor="name" className="block text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Имя
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Иван Иванов"
                    className="block w-full pl-9 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold transition-all"
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="text-left">
              <label htmlFor="email" className="block text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                Электронная почта
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="block w-full pl-9 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="text-left">
              <label htmlFor="password" className="block text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                Пароль
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-9 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold transition-all"
                />
              </div>
            </div>

            {/* Confirm Password Field (Sign up tab only) */}
            {!isLoginTab && (
              <div className="text-left animate-fadeIn">
                <label htmlFor="confirmPassword" className="block text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                  Подтверждение пароля
                </label>
                <div className="relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    id="confirmPassword"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full pl-9 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold transition-all"
                  />
                </div>
              </div>
            )}

            {/* Optional Invite Code spoiler (Sign up tab only) */}
            {!isLoginTab && (
              <div className="text-left pt-2 select-none">
                <div className="flex items-center space-x-2">
                  <input
                    id="hasInviteCode"
                    type="checkbox"
                    checked={showInviteField}
                    onChange={(e) => {
                      setShowInviteField(e.target.checked);
                      if (!e.target.checked) setInviteCode('');
                    }}
                    className="h-4 w-4 rounded border-slate-350 text-blue-600 focus:ring-blue-500 bg-white dark:bg-slate-950 dark:border-slate-800"
                  />
                  <label htmlFor="hasInviteCode" className="text-xs font-bold text-slate-550 dark:text-slate-400 cursor-pointer hover:text-slate-800 dark:hover:text-white transition-colors">
                    У меня есть секретный код доступа
                  </label>
                </div>

                {showInviteField && (
                  <div className="space-y-2 mt-3 animate-fadeIn">
                    <label htmlFor="inviteCode" className="block text-[10px] font-black uppercase tracking-wider text-indigo-550 dark:text-indigo-400 flex items-center space-x-1">
                      <Key className="h-3.5 w-3.5" />
                      <span>Секретный код (Invite Code)</span>
                    </label>
                    <input
                      id="inviteCode"
                      type="text"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="Например: TEACHER-..."
                      className="block w-full px-3.5 py-2 border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/10 dark:bg-indigo-950/20 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-mono font-bold transition-all"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-1 focus:ring-blue-500 active:scale-98 transition-all disabled:opacity-50 uppercase tracking-wider mt-5"
            >
              {loading ? '...' : isLoginTab ? 'Войти' : 'Зарегистрироваться'}
            </button>
          </form>

          {/* Toggle Tab link */}
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => handleTabChange(!isLoginTab)}
              className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              {isLoginTab ? 'Создать новый аккаунт' : 'Уже есть аккаунт? Войти'}
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};

export default AuthPage;
