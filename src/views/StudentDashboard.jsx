import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCourseStore } from '../store/useCourseStore';
import ProgressBar from '../components/ProgressBar';
import { useSearchParams } from 'react-router-dom';
import { Trophy, BookOpen, ChevronRight, Award, Sparkles, MapPin, Users, Zap, Star, FileText, X } from 'lucide-react';
import toast from 'react-hot-toast';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

// Game Components Imports
import GameScale from '../components/games/GameScale';
import GamePercents from '../components/games/GamePercents';
import GameProportions from '../components/games/GameProportions';
import GameAreaBudget from '../components/games/GameAreaBudget';
import GameSpeedTime from '../components/games/GameSpeedTime';

export const StudentDashboard = () => {
  const navigate = useNavigate();
  const { 
    user, 
    profile, 
    modules, 
    userProgress, 
    allProfiles,
    fetchModules, 
    fetchProfileAndProgress, 
    fetchAllProfiles,
    getModuleStepsCount,
    getTotalStepsCount,
    loading
  } = useCourseStore();

  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'courses';
  const role = profile?.role || user?.role || 'student';
  const isStaff = role === 'admin' || role === 'teacher';
  
  const [selectedStudent, setSelectedStudent] = useState(null);
  
  // Game progression states
  const [unlockedLevel, setUnlockedLevel] = useState(() => Number(localStorage.getItem('mathquest_unlocked_level') || 1));
  const [activeGame, setActiveGame] = useState(null); // null or 1, 2, 3, 4, 5

  useEffect(() => {
    fetchModules();
    fetchProfileAndProgress();
    fetchAllProfiles();
  }, []);

  const totalPoints = profile?.total_points || 0;
  const certificateRef = useRef(null);

  const handleDownloadCertificate = async () => {
    if (!certificateRef.current) return;
    const toastId = toast.loading('Генерация сертификата...');
    try {
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        useCORS: true
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [800, 565]
      });
      pdf.addImage(imgData, 'PNG', 0, 0, 800, 565);
      pdf.save('mathquest-certificate.pdf');
      toast.success('Сертификат успешно сохранен!', { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error('Не удалось сгенерировать сертификат', { id: toastId });
    }
  };

  const handleGameComplete = (levelNum) => {
    const nextLevel = levelNum + 1;
    if (nextLevel > unlockedLevel) {
      setUnlockedLevel(nextLevel);
      localStorage.setItem('mathquest_unlocked_level', nextLevel);
      
      // Reward points!
      toast.success(`Уровень ${levelNum} пройден! +150 XP!`);
      
      // Update mock profile score in localStorage
      const profileKey = `mock_profile_${user?.id}`;
      const existingProfile = JSON.parse(localStorage.getItem(profileKey) || '{}');
      const updatedPoints = (existingProfile.total_points || 0) + 150;
      existingProfile.total_points = updatedPoints;
      localStorage.setItem(profileKey, JSON.stringify(existingProfile));

      // Refresh store to recalculate points immediately
      fetchProfileAndProgress();
    }
    setActiveGame(null);
  };

  // Level & XP math
  const currentLevel = Math.floor(totalPoints / 100) + 1;
  const currentXP = totalPoints % 100;
  const xpNeeded = 100;
  const xpPercent = Math.min(100, Math.round((currentXP / xpNeeded) * 105)); // adjustment to ensure max is 100%

  const completedCount = Object.values(userProgress).filter(val => val === true).length;
  const TOTAL_STEPS = getTotalStepsCount() || 9; 
  const progressPercent = Math.min(100, Math.round((completedCount / TOTAL_STEPS) * 100));

  const handleModuleClick = (moduleId) => {
    navigate(`/course/module/${moduleId}`);
  };

  const getModuleStepsStats = (mod) => {
    const totalSteps = getModuleStepsCount(mod.id);
    let stepIds = [];
    if (mod.id === 'module-1') stepIds = ['step-1-1', 'step-1-2', 'step-1-3'];
    else if (mod.id === 'module-2') stepIds = ['step-2-1', 'step-2-2', 'step-2-3'];
    else if (mod.id === 'module-3') stepIds = ['step-3-1', 'step-3-2', 'step-3-3'];
    
    const customStepsMap = JSON.parse(localStorage.getItem('mock_custom_steps') || '{}');
    const customSteps = customStepsMap[mod.id] || [];
    customSteps.forEach(st => {
      stepIds.push(st.id);
    });

    const completed = stepIds.filter(id => userProgress[id] === true).length;
    const percent = totalSteps > 0 ? Math.min(100, Math.round((completed / totalSteps) * 100)) : 0;

    return { completed, total: totalSteps, percent };
  };

  const getModuleTitle = (mod) => {
    return mod.title || mod.title_ru || '';
  };

  const getStudentProgress = (studentId) => {
    if (!studentId) return {};
    try {
      return JSON.parse(localStorage.getItem(`mock_progress_${studentId}`) || '{}');
    } catch (e) {
      return {};
    }
  };

  // Flat Russian-only Levels list
  const premiumLevels = [
    {
      id: "module-1",
      number: "1",
      title: "Финансовая грамотность",
      desc: "Путешествие в мир процентов, кредитных расчетов и управления капиталом.",
      bgStyle: "from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-850",
      borderAccent: "border-blue-200 dark:border-blue-900/40",
      textAccent: "text-blue-600 dark:text-blue-400"
    },
    {
      id: "module-2",
      number: "2",
      title: "Масштаб и пропорции",
      desc: "Освойте пропорциональные зависимости и расчеты масштаба в жизненных сценариях.",
      bgStyle: "from-purple-50 to-pink-50 dark:from-slate-800 dark:to-slate-850",
      borderAccent: "border-purple-200 dark:border-purple-900/40",
      textAccent: "text-purple-600 dark:text-purple-400"
    },
    {
      id: "module-3",
      number: "3",
      title: "Логика и вероятность",
      desc: "Изучите основы теории вероятностей на примере вытаскивания экзаменационных билетов.",
      bgStyle: "from-amber-50 to-orange-50 dark:from-slate-800 dark:to-slate-850",
      borderAccent: "border-amber-200 dark:border-amber-900/40",
      textAccent: "text-amber-600 dark:text-amber-400"
    }
  ];

  // Generate competitive leaderboard dynamically
  const getLeaderboard = () => {
    // Competitors list
    const competitors = [
      { id: "comp-1", email: "asan.talantbekov@gmail.com", name: "Асан Талантбеков", total_points: 120 },
      { id: "comp-2", email: "ulan.osmonov@gmail.com", name: "Улан Осмонов", total_points: 95 }
    ];

    const currentRole = profile?.role || user?.role || 'student';
    const showCurrentUser = currentRole === 'student';

    // Current user profile
    const currentUserProfile = showCurrentUser ? {
      id: user?.id || "current-user",
      email: user?.email || "Вы",
      name: user?.email ? user.email.split('@')[0] : "Вы",
      total_points: totalPoints,
      isCurrentUser: true
    } : null;

    // Other real students (only role === 'student')
    const realStudents = allProfiles
      .filter(p => p.role === 'student' && p.email !== user?.email)
      .map(p => ({
        id: p.id,
        email: p.email,
        name: p.name || p.email.split('@')[0],
        total_points: p.total_points || 0
      }));

    // Combine all, sort desc
    const combined = [];
    if (currentUserProfile) {
      combined.push(currentUserProfile);
    }
    combined.push(...competitors, ...realStudents);
    return combined.sort((a, b) => b.total_points - a.total_points);
  };

  const leaderboardList = getLeaderboard();

  return (
    <div className="space-y-10">
      
      {/* 1. PREMIUM PROFILE CARD (Top Section) */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/60 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 transition-all duration-300">
        
        {/* User Info Left */}
        <div className="flex items-center space-x-4 self-start md:self-center">
          <div className="h-16 w-16 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-blue-500/20 select-none">
            {user?.email?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-serif font-extrabold text-slate-900 dark:text-white">
              Приветствуем, {profile?.name || user?.name || user?.email?.split('@')[0] || 'Пользователь'}!
            </h2>
            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5">
              Роль: {profile?.role === 'admin' ? 'Администратор' : profile?.role === 'teacher' ? 'Преподаватель' : 'Ученик'} • Математическая грамотность
            </p>
          </div>
        </div>

        {/* Level XP Bar Center */}
        <div className="flex-1 max-w-md w-full space-y-2">
          <div className="flex justify-between items-center text-xs font-bold text-slate-555 dark:text-slate-400">
            <span className="flex items-center space-x-1">
              <Zap className="h-4 w-4 text-blue-500 fill-blue-500" />
              <span>Уровень {currentLevel}</span>
            </span>
            <span>{currentXP} / {xpNeeded} XP до уровня {currentLevel + 1}</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-3 overflow-hidden border border-slate-200/40 dark:border-slate-800">
            <div 
              className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full transition-all duration-500 shadow-[0_0_8px_#3b82f6]" 
              style={{ width: `${xpPercent}%` }}
            />
          </div>
        </div>

        {/* Points & Stats Right */}
        <div className="flex items-center space-x-6">
          <div className="text-center p-3 bg-yellow-500/5 dark:bg-yellow-500/10 border border-yellow-255 dark:border-yellow-900/30 rounded-2xl min-w-[100px] shadow-sm">
            <Trophy className="h-6 w-6 text-yellow-500 fill-yellow-500 mx-auto mb-1" />
            <span className="block text-2xl font-mono font-black text-yellow-600 dark:text-yellow-450 leading-none">
              {totalPoints}
            </span>
            <span className="text-[10px] font-black uppercase text-yellow-600/80 mt-1 block">Баллы</span>
          </div>

          <div className="text-center p-3 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-255 dark:border-emerald-900/30 rounded-2xl min-w-[100px] shadow-sm">
            <Star className="h-6 w-6 text-emerald-500 fill-emerald-500 mx-auto mb-1" />
            <span className="block text-2xl font-mono font-black text-emerald-650 dark:text-emerald-455 leading-none">
              {completedCount} / {TOTAL_STEPS}
            </span>
            <span className="text-[10px] font-black uppercase text-emerald-600/80 mt-1 block">Квесты</span>
          </div>
        </div>
      </div>

      {/* Tab A: Courses Grid */}
      {activeTab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Col: Quest Modules Grid */}
          <div className={isStaff ? "lg:col-span-2" : "lg:col-span-3"}>
            <div className={`grid grid-cols-1 ${isStaff ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-6`}>
              {loading ? (
                // Skeletons loader
                [1, 2, 3, 4].map((n) => (
                  <div key={n} className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-3xl p-6 shadow-md animate-pulse min-h-[240px] flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="h-3 w-16 bg-gray-200 dark:bg-gray-700 rounded-md" />
                      <div className="h-5 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-md" />
                      <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded-md" />
                      <div className="h-4 w-5/6 bg-gray-200 dark:bg-gray-700 rounded-md" />
                    </div>
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-750 flex items-center space-x-2">
                      <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full" />
                    </div>
                  </div>
                ))
              ) : modules.length === 0 ? (
                // Empty state for student
                <div className={`${isStaff ? 'col-span-2' : 'col-span-3'} text-center py-12 px-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl space-y-4`}>
                  <div className="inline-flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-850 text-slate-400 dark:text-slate-500 rounded-full">
                    <BookOpen className="h-10 w-10" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      Доступных квестов пока нет
                    </h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                      Ваше путешествие скоро начнется. Ждем заданий от учителя!
                    </p>
                  </div>
                </div>
              ) : (
                modules.map((mod) => {
                  const lvl = premiumLevels.find(l => l.number === String(mod.order_number)) || {
                    id: mod.id,
                    number: String(mod.order_number),
                    desc: "Дополнительный модуль от преподавателя. Закрепите пройденный материал новыми интересными квестами.",
                    bgStyle: "from-indigo-50/50 to-indigo-100/30 dark:from-slate-800 dark:to-slate-850",
                    borderAccent: "border-indigo-200 dark:border-indigo-900/40",
                    textAccent: "text-indigo-600 dark:text-indigo-400"
                  };

                  const title = getModuleTitle(mod);
                  const desc = lvl.desc || '';
                  const { completed: completedSteps, total: totalSteps, percent: moduleProgressPercent } = getModuleStepsStats(mod);

                  return (
                    <div
                      key={mod.id}
                      onClick={() => handleModuleClick(mod.id)}
                      className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-3xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1 hover:border-blue-500 dark:hover:border-blue-500 cursor-pointer transition-all duration-300 flex flex-col justify-between min-h-[240px] group relative overflow-hidden"
                    >
                      {/* Glowing effect inside card */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                      <div>
                        <div className="flex justify-between items-start mb-3 z-10 relative">
                          <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest font-mono">
                            МОДУЛЬ {mod.order_number}
                          </span>
                          {moduleProgressPercent === 100 && (
                            <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-350 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-emerald-250/20">
                              Пройден
                            </span>
                          )}
                        </div>
                        <h4 className="font-serif text-slate-900 dark:text-white text-lg font-extrabold group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 z-10 relative">
                          {title}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 z-10 relative">
                          {desc}
                        </p>

                        {/* Video and Document Attached Badges */}
                        <div className="flex flex-wrap items-center gap-1.5 mt-3.5 z-10 relative">
                          {(mod.video_url || mod.videoUrl) && (
                            <span className="bg-indigo-500/10 text-indigo-655 dark:text-indigo-400 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center space-x-1 border border-indigo-500/10 shadow-sm select-none">
                              <span>🎥</span>
                              <span>Видеоурок</span>
                            </span>
                          )}
                          {mod.document_name && (
                            <span className="bg-emerald-500/10 text-emerald-650 dark:text-emerald-455 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center space-x-1 border border-emerald-500/10 shadow-sm select-none">
                              <span>📎</span>
                              {mod.document_name.includes(' | ') ? (
                                <a
                                  href={mod.document_name.split(' | ')[1]}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="max-w-[140px] truncate hover:underline"
                                  title={mod.document_name.split(' | ')[0]}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {mod.document_name.split(' | ')[0]}
                                </a>
                              ) : (
                                <span className="max-w-[140px] truncate" title={mod.document_name}>{mod.document_name}</span>
                              )}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-700/50 z-10 relative">
                        <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className="bg-blue-600 h-1.5 rounded-full" 
                            style={{ width: `${moduleProgressPercent}%` }}
                          />
                        </div>
                        <div className="flex justify-between items-center text-xs font-bold text-slate-400 dark:text-slate-500">
                          <span>Шагов завершено: {completedSteps} / {totalSteps}</span>
                          <span className="inline-flex items-center text-blue-600 dark:text-blue-400 font-mono">
                            <span>Начать</span>
                            <ChevronRight className="h-4 w-4 ml-0.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Dynamic Leaderboard */}
          {isStaff && (
            <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-3xl p-6 shadow-xl space-y-6 text-left">
              <h3 className="text-lg font-serif text-slate-900 dark:text-white font-extrabold flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-700">
                <Users className="h-5 w-5 text-blue-600" />
                <span>Глобальный рейтинг класса</span>
              </h3>

              <div className="space-y-4">
                {leaderboardList.slice(0, 5).map((studentItem, idx) => {
                  const rank = idx + 1;
                  let glowStyle = "bg-slate-50/50 dark:bg-slate-905/30 border-slate-150 dark:border-slate-850";
                  let badgeColor = "bg-slate-300 text-slate-800";
                  
                  if (rank === 1) {
                    glowStyle = "border-yellow-400 bg-yellow-500/5 dark:bg-yellow-500/10 shadow-[0_0_15px_rgba(250,204,21,0.2)] border-2";
                    badgeColor = "bg-yellow-400 text-yellow-955 font-black";
                  } else if (rank === 2) {
                    glowStyle = "border-slate-350 bg-slate-400/5 dark:bg-slate-400/10 shadow-[0_0_15px_rgba(148,163,184,0.15)] border";
                    badgeColor = "bg-slate-350 text-slate-955";
                  } else if (rank === 3) {
                    glowStyle = "border-amber-600 bg-amber-700/5 dark:bg-amber-700/10 shadow-[0_0_15px_rgba(180,83,9,0.1)] border";
                    badgeColor = "bg-amber-600 text-amber-50 font-bold";
                  }

                  if (studentItem.isCurrentUser) {
                    glowStyle += " ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-800";
                  }

                  return (
                    <div 
                      key={studentItem.id}
                      className={`flex items-center justify-between p-3.5 rounded-2xl transition-all duration-300 ${glowStyle}`}
                    >
                      <div className="flex items-center space-x-3 truncate">
                        <span className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 ${badgeColor}`}>
                          {rank}
                        </span>
                        <span className={`text-sm truncate font-semibold ${studentItem.isCurrentUser ? 'text-blue-600 dark:text-blue-400 font-extrabold' : 'text-slate-800 dark:text-slate-200'}`}>
                          {studentItem.name} {studentItem.isCurrentUser && '(Вы)'}
                        </span>
                      </div>
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white font-mono shrink-0">
                        {studentItem.total_points} баллов
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl space-y-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed border border-slate-100 dark:border-slate-800">
                <h4 className="font-extrabold text-slate-955 dark:text-white uppercase tracking-wider">Как подняться в рейтинге?</h4>
                <p>Решайте квест-задачи в каждом модуле без ошибок. Верные ответы с первой попытки дают максимальный опыт и баллы.</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab B: Interactive Quest Map & Mini-games */}
      {activeTab === 'map' && (
        activeGame !== null ? (
          /* Render the active game */
          <div className="animate-fadeIn">
            {activeGame === 1 && <GameScale onComplete={() => handleGameComplete(1)} onBack={() => setActiveGame(null)} />}
            {activeGame === 2 && <GamePercents onComplete={() => handleGameComplete(2)} onBack={() => setActiveGame(null)} />}
            {activeGame === 3 && <GameProportions onComplete={() => handleGameComplete(3)} onBack={() => setActiveGame(null)} />}
            {activeGame === 4 && <GameAreaBudget onComplete={() => handleGameComplete(4)} onBack={() => setActiveGame(null)} />}
            {activeGame === 5 && <GameSpeedTime onComplete={() => handleGameComplete(5)} onBack={() => setActiveGame(null)} />}
          </div>
        ) : (
          /* Render RPG-style Quest Map */
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-md space-y-6 text-left animate-fadeIn">
            <div className="space-y-1">
              <h3 className="text-xl font-serif text-slate-100 font-extrabold flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-blue-500 animate-pulse" />
                <span>Карта территорий квеста (RPG)</span>
              </h3>
              <p className="text-xs text-slate-450 leading-relaxed font-sans">
                Уровни открываются строго последовательно. Пройдите предыдущее задание, чтобы разблокировать следующее.
              </p>
            </div>

            {/* RPG Skill Tree Layout */}
            <div className="relative bg-slate-950/80 border border-slate-850 rounded-3xl p-8 sm:p-16 overflow-x-auto min-h-[350px] flex items-center justify-center">
              
              {/* Connector SVG Line for RPG Tree */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none select-none hidden md:block">
                <path 
                  d="M 120 180 Q 280 60 480 180 T 840 180" 
                  fill="none" 
                  stroke="#334155" 
                  strokeWidth="4" 
                  className="transition-colors duration-500"
                />
                <path 
                  d="M 120 180 Q 280 60 480 180 T 840 180" 
                  fill="none" 
                  stroke="#3b82f6" 
                  strokeWidth="4" 
                  strokeDasharray="8 8"
                  style={{
                    strokeDashoffset: 100,
                    animation: 'dash 30s linear infinite',
                  }}
                  className="opacity-70"
                />
              </svg>

              <style>{`
                @keyframes dash {
                  to {
                    stroke-dashoffset: 0;
                  }
                }
              `}</style>

              <div className="flex flex-col md:flex-row items-center justify-between w-full max-w-4xl gap-8 z-10">
                {[
                  { id: 1, name: 'Локация 1: Высоты гор', label: 'Масштаб', desc: 'Уровень 1' },
                  { id: 2, name: 'Локация 2: Черная Пятница', label: 'Проценты', desc: 'Уровень 2' },
                  { id: 3, name: 'Локация 3: Пиццерия', label: 'Пропорции', desc: 'Уровень 3' },
                  { id: 4, name: 'Локация 4: Ремонтная зона', label: 'Площадь', desc: 'Уровень 4' },
                  { id: 5, name: 'Локация 5: Великая гонка', label: 'Скорость', desc: 'Уровень 5' },
                ].map((lvl) => {
                  const isCompleted = lvl.id < unlockedLevel;
                  const isCurrent = lvl.id === unlockedLevel;
                  const isLocked = lvl.id > unlockedLevel;

                  let cardStyle = 'border-slate-800 bg-slate-900/40 text-slate-500 opacity-55 cursor-not-allowed';
                  let statusBadge = <span className="absolute -top-3 -right-3 h-6 w-6 bg-slate-800 text-slate-500/80 rounded-full flex items-center justify-center text-xs border border-slate-700">🔒</span>;

                  if (isCompleted) {
                    cardStyle = 'border-emerald-500/85 bg-slate-900 text-emerald-300 shadow-md shadow-emerald-500/5 hover:scale-105 cursor-pointer hover:border-emerald-450';
                    statusBadge = <span className="absolute -top-3 -right-3 h-6 w-6 bg-emerald-500 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-md shadow-emerald-500/25">✓</span>;
                  } else if (isCurrent) {
                    cardStyle = 'border-blue-600 bg-slate-900 text-blue-400 shadow-lg shadow-blue-500/10 hover:scale-105 cursor-pointer hover:border-blue-500';
                    statusBadge = <span className="absolute -top-3 -right-3 h-6 w-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-[10px] font-black uppercase tracking-wider shadow-md shadow-blue-500/30 animate-pulse">PLAY</span>;
                  }

                  return (
                    <div 
                      key={lvl.id}
                      onClick={() => !isLocked && setActiveGame(lvl.id)}
                      className={`relative border-2 p-5 rounded-3xl text-center w-44 shrink-0 transition-all duration-300 ${cardStyle}`}
                    >
                      {statusBadge}
                      <h4 className="font-serif text-[10px] font-black tracking-widest uppercase text-slate-550 mb-1">{lvl.desc}</h4>
                      <p className="font-serif text-xs font-extrabold text-slate-350">{lvl.label}</p>
                      <p className="text-[10px] mt-1 font-semibold text-slate-400 opacity-80">{lvl.name}</p>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        )
      )}

      {/* Tab C: Achievements list */}
      {activeTab === 'achievements' && (
        isStaff ? (
          selectedStudent === null ? (
            /* Master View: Wide Global Leaderboard */
            <div className="space-y-8 animate-fadeIn text-left">
              <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-750">
                  <div className="flex items-center space-x-3">
                    <Users className="h-6 w-6 text-blue-655 dark:text-blue-450" />
                    <div>
                      <h3 className="text-xl font-serif text-slate-900 dark:text-white font-extrabold">
                        Глобальный рейтинг класса
                      </h3>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 font-sans">
                        Сводная таблица успеваемости и баллов всех зарегистрированных учеников (Нажмите на ученика для просмотра профиля)
                      </p>
                    </div>
                  </div>
                  <span className="bg-blue-500/10 text-blue-650 dark:text-blue-400 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider font-mono">
                    Панель управления
                  </span>
                </div>

                {/* Leaderboard Table/List */}
                <div className="space-y-3.5">
                  {(() => {
                    const allUsers = JSON.parse(localStorage.getItem('mathquest_users')) || [];
                    const students = allUsers
                      .filter(u => u.role === 'student')
                      .map(u => {
                        const profKey = `mock_profile_${u.id}`;
                        const prof = JSON.parse(localStorage.getItem(profKey) || '{}');
                        const score = prof.total_points !== undefined ? prof.total_points : (u.score !== undefined ? u.score : 0);
                        return { ...u, score };
                      });
                    students.sort((a, b) => b.score - a.score);

                    if (students.length === 0) {
                      return (
                        <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-750 rounded-2xl text-slate-400 dark:text-slate-500 text-sm font-sans">
                          Ученики пока не зарегистрированы в системе.
                        </div>
                      );
                    }

                    return students.map((student, idx) => {
                      const place = idx + 1;
                      let placeBadgeColor = "bg-slate-100 dark:bg-slate-700/50 text-slate-655 dark:text-slate-400";
                      let cardGlow = "border-slate-100 dark:border-slate-750/60 bg-white dark:bg-slate-800";

                      if (place === 1) {
                        placeBadgeColor = "bg-gradient-to-tr from-yellow-400 to-amber-400 text-yellow-955 font-black shadow-[0_2px_10px_rgba(250,204,21,0.4)]";
                        cardGlow = "border-yellow-400/50 bg-gradient-to-r from-yellow-500/5 to-amber-500/5 dark:from-yellow-500/10 dark:to-amber-500/5";
                      } else if (place === 2) {
                        placeBadgeColor = "bg-gradient-to-tr from-slate-200 to-slate-350 text-slate-900 font-extrabold shadow-[0_2px_8px_rgba(148,163,184,0.3)]";
                        cardGlow = "border-slate-300/40 bg-gradient-to-r from-slate-400/5 to-transparent";
                      } else if (place === 3) {
                        placeBadgeColor = "bg-gradient-to-tr from-amber-650 to-amber-700 text-amber-50 font-extrabold shadow-[0_2px_8px_rgba(180,83,9,0.3)]";
                        cardGlow = "border-amber-600/30 bg-gradient-to-r from-amber-700/5 to-transparent";
                      }

                      return (
                        <div
                          key={student.id}
                          onClick={() => setSelectedStudent(student)}
                          className={`flex items-center justify-between p-4 border rounded-2xl transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 ${cardGlow}`}
                        >
                          <div className="flex items-center space-x-4 min-w-0">
                            {/* Place Badge */}
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-mono shrink-0 select-none ${placeBadgeColor}`}>
                              {place}
                            </div>
                            {/* Name and Email */}
                            <div className="truncate font-sans">
                              <h4 className="text-sm font-extrabold text-slate-850 dark:text-slate-200 truncate">
                                {student.name || student.email.split('@')[0]}
                              </h4>
                              <p className="text-[10px] text-slate-450 dark:text-slate-500 truncate mt-0.5">
                                {student.email}
                              </p>
                            </div>
                          </div>

                          {/* Score display */}
                          <div className="text-right shrink-0 font-sans">
                            <span className="text-base font-mono font-black text-slate-900 dark:text-white">
                              {student.score}
                            </span>
                            <span className="text-[9px] font-black uppercase text-slate-450 dark:text-slate-500 block mt-0.5 tracking-wider font-mono">
                              баллов (XP)
                            </span>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>
          ) : (
            /* Detail View: Профиль ученика */
            <div className="space-y-8 animate-fadeIn text-left">
              {/* Шапка профиля */}
              <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/60 rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="flex items-center space-x-2 text-xs font-bold text-blue-655 dark:text-blue-400 hover:underline transition-all"
                >
                  <span>⬅ Назад к рейтингу</span>
                </button>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-serif font-extrabold text-slate-900 dark:text-white">
                      Профиль ученика: {selectedStudent.name || selectedStudent.email.split('@')[0]}
                    </h2>
                    <p className="text-xs font-bold text-slate-455 dark:text-slate-500 mt-1">
                      Email: {selectedStudent.email}
                    </p>
                  </div>
                  <div className="text-center p-3 bg-yellow-500/5 dark:bg-yellow-500/10 border border-yellow-255 dark:border-yellow-900/30 rounded-2xl min-w-[120px] shadow-sm shrink-0">
                    <Trophy className="h-6 w-6 text-yellow-500 fill-yellow-500 mx-auto mb-1" />
                    <span className="block text-2xl font-mono font-black text-yellow-600 dark:text-yellow-450 leading-none">
                      {selectedStudent.score}
                    </span>
                    <span className="text-[10px] font-black uppercase text-yellow-600/80 mt-1 block">Баллы (XP)</span>
                  </div>
                </div>
              </div>

              {/* Grid 2 колонки */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Левая колонка: Аналитика математических навыков */}
                <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-3xl p-6 shadow-md space-y-5">
                  <h3 className="text-base font-serif text-slate-900 dark:text-white font-extrabold flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-700">
                    <Star className="h-4 w-4 text-blue-600" />
                    <span>Аналитика математических навыков</span>
                  </h3>
                  
                  <div className="h-60 w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={(() => {
                        const studentProgress = getStudentProgress(selectedStudent.id);
                        const studentScore = selectedStudent.score;
                        return [
                          { subject: 'Логика', A: Math.min(100, (studentScore > 0 ? 60 : 0) + (studentProgress['step-3-3'] ? 40 : 0)), fullMark: 100 },
                          { subject: 'Финансы', A: Math.min(100, (studentScore > 0 ? 55 : 0) + (studentProgress['step-1-3'] ? 45 : 0)), fullMark: 100 },
                          { subject: 'Геометрия', A: Math.min(100, (studentScore > 0 ? 50 : 0) + (studentProgress['step-2-3'] ? 50 : 0)), fullMark: 100 },
                          { subject: 'Вычисления', A: Math.min(100, (studentScore > 0 ? 75 : 0)), fullMark: 100 },
                        ];
                      })()}>
                        <PolarGrid stroke="#e2e8f0" className="dark:hidden" />
                        <PolarGrid stroke="#334155" className="hidden dark:block" />
                        <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={11} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#94a3b8" fontSize={9} />
                        <Radar name="Навыки" dataKey="A" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.6} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Правая колонка: Сертификация */}
                <div className="bg-gradient-to-br from-slate-900 to-indigo-950 border border-slate-800 text-white rounded-3xl p-6 shadow-md flex flex-col justify-between min-h-[280px]">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Trophy className="h-5 w-5 text-yellow-500 fill-yellow-500/20" />
                      <h4 className="font-serif font-extrabold text-sm uppercase tracking-wider text-slate-100">
                        Сертификация
                      </h4>
                    </div>
                    <p className="text-sm text-slate-355 leading-relaxed font-sans">
                      Сгенерировать сертификат о прохождении курса для <strong className="text-white font-extrabold">{selectedStudent.name || selectedStudent.email.split('@')[0]}</strong>.
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">
                      Официальный документ подтвердит успеваемость и набранные {selectedStudent.score} XP баллов в рамках интерактивной платформы MathQuest.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadCertificate}
                    className="w-full mt-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-500/20 uppercase tracking-widest font-mono"
                  >
                    Скачать сертификат (PDF)
                  </button>
                </div>
              </div>
            </div>
          )
        ) : (
          /* Render original student achievements / progress view */
          <div className="space-y-8 animate-fadeIn">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
              
              {/* Left: Achievements list */}
              <div className="lg:col-span-7 bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-3xl p-6 sm:p-8 shadow-md space-y-6">
                <h3 className="text-xl font-serif text-slate-900 dark:text-white font-extrabold flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-700">
                  <Award className="h-5 w-5 text-blue-600" />
                  <span>Заработанные достижения</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      id: 'first_steps',
                      title: 'Первопроходец',
                      desc: 'Начать обучение и заработать первые баллы.',
                      unlocked: totalPoints > 0
                    },
                    {
                      id: 'finance_master',
                      title: 'Финансовый аналитик',
                      desc: 'Решить все задачи в первом модуле по финансовой грамотности.',
                      unlocked: Object.keys(userProgress).filter(k => k.startsWith('step-1-') && userProgress[k]).length >= 3
                    },
                    {
                      id: 'scale_master',
                      title: 'Эксперт масштаба',
                      desc: 'Пройти все шаги модуля масштаб и пропорции.',
                      unlocked: Object.keys(userProgress).filter(k => k.startsWith('step-2-') && userProgress[k]).length >= 3
                    },
                    {
                      id: 'prob_master',
                      title: 'Теоретик вероятностей',
                      desc: 'Овладеть модулем вероятности и логики.',
                      unlocked: Object.keys(userProgress).filter(k => k.startsWith('step-3-') && userProgress[k]).length >= 3
                    }
                  ].map((b) => (
                    <div
                      key={b.id}
                      className={`flex items-center space-x-4 p-5 border rounded-2xl transition-all duration-300 ${
                        b.unlocked
                          ? 'bg-emerald-50/10 dark:bg-emerald-950/10 border-emerald-200 dark:border-emerald-900/40 opacity-100 shadow-sm'
                          : 'bg-slate-50/50 dark:bg-slate-900/20 border-slate-150 dark:border-slate-800 opacity-50'
                      }`}
                    >
                      <div className={`p-3 rounded-xl shrink-0 ${
                        b.unlocked 
                          ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-650 dark:text-emerald-455' 
                          : 'bg-slate-100 dark:bg-slate-900 text-slate-400'
                      }`}>
                        <Award className="h-8 w-8" />
                      </div>
                      <div>
                        <h4 className="font-serif font-extrabold text-sm text-slate-900 dark:text-white flex items-center space-x-1.5">
                          <span>{b.title}</span>
                          {b.unlocked && (
                            <span className="bg-emerald-500/10 text-emerald-655 dark:text-emerald-450 text-[9px] px-2 py-0.5 rounded-full font-black">
                              ПОЛУЧЕНО
                            </span>
                          )}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                          {b.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Certificate Download Card */}
              <div className="lg:col-span-5 space-y-6">
                {/* Certificate Download Card */}
                <div className="bg-gradient-to-br from-slate-900 to-indigo-950 border border-slate-800 text-white rounded-3xl p-6 shadow-md space-y-4">
                  <div className="flex items-center space-x-2">
                    <Trophy className="h-5 w-5 text-yellow-500 fill-yellow-500/20" />
                    <h4 className="font-serif font-extrabold text-sm uppercase tracking-wider text-slate-100">
                      Сертификация
                    </h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    После завершения квестов вы можете сгенерировать официальный именной сертификат MathQuest об успешном прохождении курса.
                  </p>
                  <button
                    type="button"
                    onClick={handleDownloadCertificate}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-500/20 uppercase tracking-widest font-mono"
                  >
                    Скачать сертификат (PDF)
                  </button>
                </div>
              </div>
              
            </div>
          </div>
        )
      )}

      {/* Hidden Certificate Template for PDF export */}
      <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
        <div 
          ref={certificateRef}
          style={{ width: '800px', height: '565px' }}
          className="bg-white text-slate-900 p-12 border-[16px] border-amber-500/20 rounded-sm relative flex flex-col justify-between select-none"
        >
          <div className="absolute inset-2 border-2 border-amber-600/30 pointer-events-none" />

          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none">
            <Trophy className="h-96 w-96 text-amber-600" />
          </div>

          {/* Certificate Header */}
          <div className="text-center space-y-2 z-10">
            <div className="flex justify-center items-center space-x-1.5 text-amber-600">
              <Trophy className="h-8 w-8 fill-amber-500/10" />
              <span className="font-serif font-black text-xs uppercase tracking-widest">MathQuest EdTech</span>
            </div>
            <h1 className="text-4xl font-serif font-extrabold tracking-tight text-slate-800 uppercase mt-4">
              СЕРТИФИКАТ
            </h1>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              подтверждающий прохождение обучения
            </p>
          </div>

          {/* Certificate Body */}
          <div className="text-center space-y-6 z-10">
            <p className="text-sm italic text-slate-500 font-serif">Настоящим документом подтверждается, что</p>
            <h2 className="text-3xl font-serif font-extrabold text-slate-955 border-b-2 border-slate-200 inline-block px-12 pb-2">
              {selectedStudent ? (selectedStudent.name || selectedStudent.email.split('@')[0]) : (profile?.name || user?.name || user?.email?.split('@')[0])}
            </h2>
            <p className="text-sm text-slate-650 max-w-lg mx-auto leading-relaxed">
              успешно завершил(а) интерактивный веб-квест по дисциплине <strong className="text-slate-900 font-extrabold">«Математическая грамотность»</strong>, продемонстрировав выдающиеся навыки анализа числовой информации, логических суждений и решения практических кейсов PISA.
            </p>
          </div>

          {/* Certificate Footer */}
          <div className="flex justify-between items-end border-t border-slate-100 pt-6 z-10 font-sans">
            <div className="text-left space-y-1">
              <p className="text-[10px] text-slate-400 font-bold uppercase">Результат обучения</p>
              <p className="text-sm font-extrabold text-slate-800">{selectedStudent ? selectedStudent.score : totalPoints} Баллов (XP)</p>
              <p className="text-[9px] text-slate-450 font-mono">ID: {selectedStudent ? selectedStudent.id?.slice(0, 12) : user?.id?.slice(0, 12)}</p>
            </div>
            
            <div className="text-center space-y-1.5 relative">
              <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 w-16 h-16 bg-blue-500/5 border border-blue-500/10 rounded-full flex items-center justify-center rotate-12">
                <span className="text-[8px] font-black text-blue-500 uppercase tracking-widest font-mono">MATHQUEST</span>
              </div>
              <div className="border-b border-slate-355 w-32 mx-auto" />
              <p className="text-[9px] text-slate-450 font-bold uppercase">Цифровая печать</p>
            </div>

            <div className="text-right space-y-1">
              <p className="text-[10px] text-slate-450 font-bold uppercase">Дата выдачи</p>
              <p className="text-sm font-extrabold text-slate-800">{new Date().toLocaleDateString()}</p>
              <p className="text-[9px] text-slate-450 font-bold uppercase">MathQuest Platform</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
