import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCourseStore } from '../store/useCourseStore';
import { 
  ArrowRight, Award, Zap, Compass, CheckCircle2, 
  Phone, Mail, MapPin, Users, BookOpen, Brain, 
  BarChart3, MessageSquare, Send, ShieldCheck, Play, Sparkles, Star, Trophy
} from 'lucide-react';

// Inline YouTube SVG icon (not available in current lucide-react version)
const YoutubeIcon = ({ className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

// Premium Scroll Animation Wrapper
const ScrollAnimate = ({ children, className = "" }) => {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      });
    }, { threshold: 0.1 });
    
    const currentRef = domRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }
    
    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, []);

  return (
    <div
      ref={domRef}
      className={`transition-all duration-1000 transform ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const LandingPage = () => {
  const navigate = useNavigate();
  const user = useCourseStore((state) => state.user);
  const { profile } = useCourseStore();

  // Contact form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    
    setToastMessage('Ваше сообщение отправлено! Мы свяжемся с вами в ближайшее время.');
    setShowToast(true);
    setName('');
    setEmail('');
    setMessage('');
    
    setTimeout(() => {
      setShowToast(false);
    }, 4000);
  };

  const getCabinetPath = () => {
    if (!user) return '/auth';
    if (profile?.role === 'teacher') return '/teacher';
    if (profile?.role === 'admin') return '/admin';
    return '/dashboard';
  };

  return (
    <div className="bg-slate-950 text-slate-100 transition-colors duration-300 overflow-x-hidden min-h-screen relative font-sans">
      
      {/* Dynamic CSS Keyframes Injection */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(1deg); }
        }
        @keyframes float-reverse {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(12px) rotate(-1deg); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-float-delayed {
          animation: float-reverse 8s ease-in-out infinite;
        }
      `}</style>

      {/* BACKGROUND GLOW SPOTS */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full filter blur-[150px] pointer-events-none select-none" />
      <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-purple-600/10 rounded-full filter blur-[150px] pointer-events-none select-none" />
      <div className="absolute bottom-1/4 left-10 w-[300px] h-[300px] bg-indigo-600/10 rounded-full filter blur-[120px] pointer-events-none select-none" />

      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      {/* 1. HERO SECTION (Tech-Style 2-Column layout) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          
          {/* Left Column Content */}
          <div className="lg:col-span-7 space-y-8 text-left">
            
            {/* Tagline Badge */}
            <div className="inline-flex items-center space-x-2 bg-blue-500/10 text-blue-400 border border-blue-500/25 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider">
              <Award className="h-4.5 w-4.5 text-blue-400 shrink-0 animate-pulse" />
              <span>Обучение Нового Поколения</span>
            </div>

            {/* Main title */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-extrabold text-white leading-tight tracking-tight">
              Интерактивный веб-квест: <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">Формирование математической грамотности</span>
            </h1>

            {/* Description */}
            <p className="text-base sm:text-lg text-slate-450 leading-relaxed max-w-2xl">
              Погрузитесь в игровой мир математических задач. Решайте реалистичные финансовые кейсы, изучайте законы масштаба и теории вероятностей с визуальной помощью и соревнуйтесь в таблице лидеров.
            </p>

            {/* Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-4 justify-start">
              <Link
                to="/auth"
                className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-8 py-4 rounded-2xl shadow-lg shadow-blue-500/20 active:scale-95 transition-all text-sm uppercase tracking-wider font-mono"
              >
                <span>Начать обучение</span>
                <ArrowRight className="ml-2 h-4.5 w-4.5" />
              </Link>

              <a
                href="https://youtube.com/@hitman_math?si=_bz8jFrQuxwEowaq"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 border border-slate-700 hover:border-slate-500 hover:bg-slate-800/60 text-slate-300 hover:text-white font-bold px-6 py-4 rounded-2xl active:scale-95 transition-all text-sm"
              >
                <YoutubeIcon className="h-5 w-5 text-red-500 shrink-0" />
                <span>Смотреть наш YouTube</span>
              </a>
            </div>

            {/* Quick stats mini-row */}
            <div className="pt-6 border-t border-slate-900 flex gap-8 text-slate-400 text-xs font-mono">
              <div>
                <span className="block text-xl font-bold text-white leading-none">3</span>
                <span>Реальных Модуля</span>
              </div>
              <div className="w-px bg-slate-900" />
              <div>
                <span className="block text-xl font-bold text-white leading-none">100%</span>
                <span>Геймификация</span>
              </div>
              <div className="w-px bg-slate-900" />
              <div>
                <span className="block text-xl font-bold text-white leading-none">XP</span>
                <span>Система уровней</span>
              </div>
            </div>

          </div>

          {/* Right Column Content - Floating Decorative Elements */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[400px]">
            
            {/* Center Glowing Plate */}
            <div className="absolute w-72 h-72 bg-gradient-to-tr from-blue-500/10 to-purple-500/10 rounded-full filter blur-3xl" />
            
            {/* Primary Preview Card */}
            <div className="relative w-80 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-md z-20 space-y-4 animate-float">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest font-mono">MathQuest Core</span>
                <span className="bg-emerald-500/10 text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/20">
                  Активен
                </span>
              </div>

              {/* Formula Render Simulation */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-850/60 font-mono text-center text-sm py-8 text-slate-350">
                {"$$\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}$$"}
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-500">
                  <span>ФИНАНСОВЫЙ КВЕСТ</span>
                  <span>75 XP</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-850/40">
                  <div className="bg-blue-500 h-2 rounded-full w-2/3 shadow-[0_0_8px_#3b82f6]" />
                </div>
              </div>
            </div>

            {/* Auxiliary Floating Card (Mini Leaderboard) */}
            <div className="absolute -bottom-6 -left-6 w-60 bg-slate-900/60 border border-slate-800 rounded-2xl p-4 shadow-xl backdrop-blur-md z-30 space-y-2.5 animate-float-delayed">
              <div className="flex items-center space-x-1.5 text-yellow-500 text-xs font-black">
                <Trophy className="h-4 w-4 fill-yellow-500" />
                <span>ТАБЛИЦА ЛИДЕРОВ</span>
              </div>
              <div className="space-y-1.5 text-xs font-semibold">
                <div className="flex justify-between items-center p-1.5 bg-yellow-500/5 border border-yellow-500/20 rounded-lg">
                  <span className="text-yellow-500 font-bold">1. Асан Т.</span>
                  <span className="font-mono">120 pts</span>
                </div>
                <div className="flex justify-between items-center p-1.5 bg-slate-950 rounded-lg">
                  <span className="text-slate-400">2. Улан О.</span>
                  <span className="font-mono">95 pts</span>
                </div>
              </div>
            </div>

            {/* Sparkle star tags floating around */}
            <div className="absolute top-6 -right-4 bg-slate-900/40 border border-slate-800 rounded-full p-2.5 backdrop-blur-sm z-30 animate-float">
              <Star className="h-4.5 w-4.5 text-indigo-400 fill-indigo-400" />
            </div>

          </div>

        </div>
      </section>

      {/* 2. ABOUT PLATFORM SECTION (Glassmorphic cards) */}
      <section id="about" className="py-24 px-4 border-t border-slate-900 bg-slate-950/40 relative z-10 scroll-mt-16">
        <div className="max-w-7xl mx-auto">
          
          <ScrollAnimate className="text-center space-y-4 max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl sm:text-4xl font-serif font-extrabold text-white">
              Обучение будущего: Особенности MathQuest
            </h2>
            <p className="text-slate-450 leading-relaxed">
              Математическая грамотность — это ключ к успешному решению жизненных задач. Платформа MathQuest сочетает академическую глубину и интерактивную игровую практику.
            </p>
          </ScrollAnimate>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Card 1 */}
            <ScrollAnimate className="backdrop-blur-md bg-white/5 border border-white/10 p-8 rounded-3xl hover:border-blue-500/50 hover:bg-white/10 transition-all duration-500 flex flex-col justify-between group">
              <div className="space-y-4 text-left">
                <div className="h-12 w-12 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center border border-blue-500/20 group-hover:scale-110 transition-transform">
                  <BarChart3 className="h-6 w-6" />
                </div>
                <h3 className="font-serif font-extrabold text-white text-lg">
                  Практические сценарии
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Мы учим решать реальные задачи: расчет кредитов, нахождение пропорций ингредиентов или оценка вероятностей сдачи экзаменов.
                </p>
              </div>
            </ScrollAnimate>

            {/* Card 2 */}
            <ScrollAnimate className="backdrop-blur-md bg-white/5 border border-white/10 p-8 rounded-3xl hover:border-blue-500/50 hover:bg-white/10 transition-all duration-500 flex flex-col justify-between group">
              <div className="space-y-4 text-left">
                <div className="h-12 w-12 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center border border-blue-500/20 group-hover:scale-110 transition-transform">
                  <Brain className="h-6 w-6" />
                </div>
                <h3 className="font-serif font-extrabold text-white text-lg">
                  Игровые веб-квесты
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Проходите темы как уровни компьютерной игры. Решайте задачи, продвигайтесь по карте территорий и побеждайте!
                </p>
              </div>
            </ScrollAnimate>

            {/* Card 3 */}
            <ScrollAnimate className="backdrop-blur-md bg-white/5 border border-white/10 p-8 rounded-3xl hover:border-blue-500/50 hover:bg-white/10 transition-all duration-500 flex flex-col justify-between group">
              <div className="space-y-4 text-left">
                <div className="h-12 w-12 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center border border-blue-500/20 group-hover:scale-110 transition-transform">
                  <Compass className="h-6 w-6" />
                </div>
                <h3 className="font-serif font-extrabold text-white text-lg">
                  Быстрая обратная связь
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Встроенный модуль разметки формул KaTeX, проверка ответов в реальном времени и подсказки к каждому заданию.
                </p>
              </div>
            </ScrollAnimate>

          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS SECTION (Как проходит обучение) */}
      <section className="py-24 px-4 border-t border-slate-900 bg-slate-950 relative z-10">
        <div className="max-w-7xl mx-auto">
          
          <ScrollAnimate className="text-center space-y-4 max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl sm:text-4xl font-serif font-extrabold text-white">
              Как проходит обучение? (Механика игры)
            </h2>
            <p className="text-slate-450 leading-relaxed">
              Простой интерактивный цикл, который превращает освоение теории в увлекательный игровой процесс.
            </p>
          </ScrollAnimate>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative text-left">
            
            {/* Step 1: Изучайте теорию */}
            <ScrollAnimate className="bg-slate-900/65 border border-slate-800/80 p-8 rounded-3xl space-y-4 shadow-xl hover:-translate-y-1 transition-all duration-300 relative group">
              <span className="inline-flex h-10 w-10 bg-blue-600 text-white rounded-2xl items-center justify-center text-sm font-black font-mono shadow-md group-hover:scale-110 transition-transform">
                01
              </span>
              <div className="space-y-2">
                <h3 className="font-bold text-white text-lg">
                  Изучайте теорию
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  Понятные конспекты и видео без воды. Никакой лишней академической рутины — только самое важное.
                </p>
              </div>
            </ScrollAnimate>

            {/* Step 2: Проходите квесты */}
            <ScrollAnimate className="bg-slate-900/65 border border-slate-800/80 p-8 rounded-3xl space-y-4 shadow-xl hover:-translate-y-1 transition-all duration-300 relative group">
              <span className="inline-flex h-10 w-10 bg-blue-600 text-white rounded-2xl items-center justify-center text-sm font-black font-mono shadow-md group-hover:scale-110 transition-transform">
                02
              </span>
              <div className="space-y-2">
                <h3 className="font-bold text-white text-lg">
                  Проходите квесты
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  Интерактивные задачи с мгновенной обратной связью. Проверяйте свои ответы на лету и получайте подсказки.
                </p>
              </div>
            </ScrollAnimate>

            {/* Step 3: Становитесь лучшим */}
            <ScrollAnimate className="bg-slate-900/65 border border-slate-800/80 p-8 rounded-3xl space-y-4 shadow-xl hover:-translate-y-1 transition-all duration-300 relative group">
              <span className="inline-flex h-10 w-10 bg-blue-600 text-white rounded-2xl items-center justify-center text-sm font-black font-mono shadow-md group-hover:scale-110 transition-transform">
                03
              </span>
              <div className="space-y-2">
                <h3 className="font-bold text-white text-lg">
                  Становитесь лучшим
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  Зарабатывайте опыт (XP) и поднимайтесь в глобальном рейтинге. Соревнуйтесь с одноклассниками в реальном времени!
                </p>
              </div>
            </ScrollAnimate>

          </div>
        </div>
      </section>

      {/* 4. PROGRAM SECTION (Что внутри квеста) */}
      <section className="py-24 px-4 border-t border-slate-900 bg-slate-950/40 relative z-10">
        <div className="max-w-7xl mx-auto">
          
          <ScrollAnimate className="text-center space-y-4 max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl sm:text-4xl font-serif font-extrabold text-white">
              Что внутри квеста? (Программа)
            </h2>
            <p className="text-slate-450 leading-relaxed">
              Программа разработана для практического освоения ключевых разделов математической грамотности, востребованных в реальной жизни.
            </p>
          </ScrollAnimate>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            
            {/* Card 1: Финансовая математика */}
            <ScrollAnimate className="bg-slate-900/60 border border-slate-800/80 p-8 rounded-3xl shadow-xl hover:-translate-y-1 hover:border-blue-500/50 hover:bg-slate-900/90 transition-all duration-300 space-y-4 flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="h-12 w-12 bg-blue-500/10 text-blue-400 rounded-2xl flex items-center justify-center border border-blue-500/20 group-hover:scale-110 transition-transform">
                  <Brain className="h-6 w-6" />
                </div>
                <h3 className="font-serif font-extrabold text-white text-lg">
                  Финансовая математика
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Кредиты, проценты и личный бюджет. Разберитесь с расчетом процентов, структурой простых и сложных кредитных ставок, условиями переплат.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500 font-mono">
                <span>Проценты, Кредиты</span>
                <span className="text-blue-400 font-bold">15 XP</span>
              </div>
            </ScrollAnimate>

            {/* Card 2: Логика и вероятность */}
            <ScrollAnimate className="bg-slate-900/60 border border-slate-800/80 p-8 rounded-3xl shadow-xl hover:-translate-y-1 hover:border-indigo-500/50 hover:bg-slate-900/90 transition-all duration-300 space-y-4 flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="h-12 w-12 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center border border-indigo-500/20 group-hover:scale-110 transition-transform">
                  <Zap className="h-6 w-6" />
                </div>
                <h3 className="font-serif font-extrabold text-white text-lg">
                  Логика и вероятность
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Оценка рисков, шансы событий и комбинаторика. Научитесь принимать взвешенные решения в условиях неопределенности.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500 font-mono">
                <span>Оценка рисков, События</span>
                <span className="text-indigo-400 font-bold">15 XP</span>
              </div>
            </ScrollAnimate>

            {/* Card 3: Пропорции и масштаб */}
            <ScrollAnimate className="bg-slate-900/60 border border-slate-800/80 p-8 rounded-3xl shadow-xl hover:-translate-y-1 hover:border-purple-500/50 hover:bg-slate-900/90 transition-all duration-300 space-y-4 flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="h-12 w-12 bg-purple-500/10 text-purple-400 rounded-2xl flex items-center justify-center border border-purple-500/20 group-hover:scale-110 transition-transform">
                  <Compass className="h-6 w-6" />
                </div>
                <h3 className="font-serif font-extrabold text-white text-lg">
                  Пропорции и масштаб
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Работа с картами, масштабирование чертежей, перевод единиц измерения и нахождение пропорций в кулинарии и строительстве.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500 font-mono">
                <span>Масштабирование, Карты</span>
                <span className="text-purple-400 font-bold">20 XP</span>
              </div>
            </ScrollAnimate>

          </div>
        </div>
      </section>

      {/* 4. ROLES SECTION */}
      <section className="py-24 px-4 border-t border-slate-900 bg-slate-950/40 relative z-10">
        <div className="max-w-7xl mx-auto">
          
          <ScrollAnimate className="text-center space-y-4 max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl sm:text-4xl font-serif font-extrabold text-white">
              Платформа для каждого
            </h2>
          </ScrollAnimate>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
            
            {/* Student Card */}
            <ScrollAnimate className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 space-y-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-blue-500/10 text-blue-400 rounded-2xl border border-blue-500/20">
                  <Compass className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-serif font-extrabold text-white">
                  Для Учеников
                </h3>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Интерактивное игровое приключение, превращающее скучное заучивание уравнений в захватывающий квест с понятной системой оценки ваших навыков.
              </p>
              <ul className="space-y-3 pt-4 border-t border-slate-800/80 text-xs sm:text-sm font-semibold">
                <li className="flex items-center space-x-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-blue-400 shrink-0" />
                  <span className="text-slate-350">Сюжетная игровая карта локаций</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-blue-400 shrink-0" />
                  <span className="text-slate-350">XP и уровни в профиле</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-blue-400 shrink-0" />
                  <span className="text-slate-350">Автоматический подсчет баллов</span>
                </li>
              </ul>
            </ScrollAnimate>

            {/* Teacher Card */}
            <ScrollAnimate className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 space-y-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-blue-500/10 text-blue-400 rounded-2xl border border-blue-500/20">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-serif font-extrabold text-white">
                  Для Преподавателей
                </h3>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Мощный конструктор учебного материала с возможностью структурирования модулей, ведения списков успеваемости классов и удобным добавлением тестов.
              </p>
              <ul className="space-y-3 pt-4 border-t border-slate-800/80 text-xs sm:text-sm font-semibold">
                <li className="flex items-center space-x-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-blue-400 shrink-0" />
                  <span className="text-slate-350">Конструктор модулей и шагов курса</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-blue-400 shrink-0" />
                  <span className="text-slate-350">Статистика баллов и прогресса учеников</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-blue-400 shrink-0" />
                  <span className="text-slate-350">Настройка подсказок и ответов</span>
                </li>
              </ul>
            </ScrollAnimate>

          </div>
        </div>
      </section>

      {/* 5. CONTACT US SECTION (Glassmorphism layout) */}
      <section id="contact" className="py-24 px-4 border-t border-slate-900 bg-slate-950 relative z-10 scroll-mt-16">
        <div className="max-w-7xl mx-auto">
          
          <ScrollAnimate className="text-center space-y-4 max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl sm:text-4xl font-serif font-extrabold text-white">
              Свяжитесь с нами
            </h2>
          </ScrollAnimate>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left">
            
            {/* Contact Form */}
            <ScrollAnimate className="bg-slate-900/60 border border-slate-800/80 p-8 rounded-3xl space-y-6">
              <h3 className="text-lg font-serif font-extrabold text-white flex items-center space-x-2">
                <MessageSquare className="h-5 w-5 text-blue-400" />
                <span>Напишите нам</span>
              </h3>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">
                    ФИО
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Иван Иванов"
                    className="w-full px-4 py-3 border border-slate-800 bg-slate-950 text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ivan@example.com"
                    className="w-full px-4 py-3 border border-slate-800 bg-slate-950 text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="message" className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">
                    Сообщение
                  </label>
                  <textarea
                    id="message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ваш вопрос или сообщение..."
                    className="w-full px-4 py-3 border border-slate-800 bg-slate-950 text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm resize-none transition-all font-sans"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-sm transition-all shadow-md flex items-center justify-center space-x-2 uppercase tracking-wider"
                >
                  <Send className="h-4.5 w-4.5" />
                  <span>Отправить запрос</span>
                </button>
              </form>
            </ScrollAnimate>

            {/* Contact Info */}
            <ScrollAnimate className="space-y-6">
              <div className="bg-slate-900/60 border border-slate-800/80 p-8 rounded-3xl space-y-6">
                <h3 className="text-xl font-serif font-extrabold text-white pb-3 border-b border-slate-800">
                  Контактные данные
                </h3>
                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <div className="p-3.5 bg-slate-950 text-blue-400 rounded-xl border border-slate-800 shrink-0">
                      <Phone className="h-5.5 w-5.5" />
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase">Телефон</h4>
                      <p className="text-sm font-semibold text-white mt-0.5">
                        <a href="tel:+996706948983" className="hover:underline">+996 706 948 983</a>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4">
                    <div className="p-3.5 bg-slate-950 text-blue-400 rounded-xl border border-slate-800 shrink-0">
                      <Mail className="h-5.5 w-5.5" />
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase">Email</h4>
                      <p className="text-sm font-semibold text-white mt-0.5 font-mono">
                        <a href="mailto:dokturbekov.16@gmail.com" className="hover:underline">dokturbekov.16@gmail.com</a>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4">
                    <div className="p-3.5 bg-slate-950 text-blue-400 rounded-xl border border-slate-800 shrink-0">
                      <MapPin className="h-5.5 w-5.5" />
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase">Адрес</h4>
                      <p className="text-sm font-semibold text-white mt-0.5 leading-relaxed">
                        город Нарын, улица Ленина 127/3
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-blue-600/5 border border-blue-500/20 rounded-3xl p-6 flex items-start space-x-4">
                <ShieldCheck className="h-6 w-6 text-blue-400 shrink-0 mt-0.5 animate-pulse" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">Информационная безопасность</h4>
                  <p className="text-xs text-slate-450 leading-relaxed">
                    MathQuest защищает персональные данные участников. Все соединения защищены TLS-шифрованием в соответствии с государственными стандартами безопасности КР.
                  </p>
                </div>
              </div>
            </ScrollAnimate>

          </div>
        </div>
      </section>

      {/* 6. MINIMALIST FOOTER */}
      <footer className="py-12 border-t border-slate-900 bg-slate-950 transition-colors duration-300 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            
            <div className="flex items-center space-x-3 select-none">
              <Compass className="h-7 w-7 text-blue-500 animate-spin-slow" />
              <span className="font-extrabold text-xl tracking-tight text-white">
                MathQuest
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 font-semibold font-mono">
              <span className="flex items-center space-x-1.5">
                <Phone className="h-3.5 w-3.5 text-blue-500" />
                <a href="tel:+996706948983" className="hover:underline">+996 706 948 983</a>
              </span>
              <span className="flex items-center space-x-1.5">
                <Mail className="h-3.5 w-3.5 text-blue-500" />
                <a href="mailto:dokturbekov.16@gmail.com" className="hover:underline">dokturbekov.16@gmail.com</a>
              </span>
              <span className="flex items-center space-x-1.5">
                <MapPin className="h-3.5 w-3.5 text-blue-500" />
                <span>город Нарын, улица Ленина 127/3</span>
              </span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs text-slate-600 font-semibold">
                &copy; 2026 MathQuest. Все права защищены.
              </span>
              <a
                href="https://youtube.com/@hitman_math?si=_bz8jFrQuxwEowaq"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube канал MathQuest"
                className="text-slate-600 hover:text-red-500 transition-colors duration-200"
              >
                <YoutubeIcon className="h-5 w-5" />
              </a>
            </div>

          </div>
        </div>
      </footer>

      {/* Success Toast */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-blue-600 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center space-x-2 animate-slideUp font-semibold">
          <CheckCircle2 className="h-5 w-5 text-white shrink-0" />
          <span className="text-sm">{toastMessage}</span>
        </div>
      )}

    </div>
  );
};

export default LandingPage;
