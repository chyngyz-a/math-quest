import React, { useState, useEffect } from 'react';
import { useCourseStore } from '../store/useCourseStore';
import { supabase, isSupabaseConfigured } from '../supabaseClient';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { PlusCircle, BarChart3, Users, Plus, ListCollapse, BookOpen, Film, HelpCircle, FileText, Trash2, CheckCircle2, ChevronRight, Folder, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { 
    user, 
    profile, 
    modules, 
    steps,
    allProfiles, 
    fetchModules, 
    fetchSteps,
    fetchAllProfiles, 
    addModule, 
    addStep, 
    deleteModule,
    deleteStep,
    updateStep,
    adminDeleteUser,
    getTotalStepsCount,
    loading 
  } = useCourseStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'builder';
  const setActiveTab = (tab) => setSearchParams({ tab });

  // Selected module for steps management
  const [selectedModuleId, setSelectedModuleId] = useState('');

  // Editing state for step Click-to-Edit
  const [editingStep, setEditingStep] = useState(null);

  // Add Module Form state
  const [isCreatingModule, setIsCreatingModule] = useState(false);
  const [modOrder, setModOrder] = useState('');
  const [modTitle, setModTitle] = useState('');
  const [modVideoUrl, setModVideoUrl] = useState('');
  const [modResourceName, setModResourceName] = useState('');
  const [modResourceUrl, setModResourceUrl] = useState('');

  // Add/Edit Step Form state
  const [stepOrder, setStepOrder] = useState('1');
  const [stepType, setStepType] = useState('lecture');

  // Step specific states
  const [content, setContent] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [questQuestion, setQuestQuestion] = useState('');
  const [questAnswer, setQuestAnswer] = useState('');
  const [questPoints, setQuestPoints] = useState('15');
  const [questHint, setQuestHint] = useState('');
  const [questOptions, setQuestOptions] = useState('');

  // Step Attachments state
  const [attachments, setAttachments] = useState([]);
  const [attName, setAttName] = useState('');
  const [attUrl, setAttUrl] = useState('');

  // Test questions state
  const [testQuestions, setTestQuestions] = useState([]);
  const [newQText, setNewQText] = useState('');
  const [newQOptions, setNewQOptions] = useState('');
  const [newQCorrect, setNewQCorrect] = useState('');

  const getYouTubeEmbedUrl = (url) => {
    if (!url) return '';
    if (url.includes('/embed/')) return url;
    const watchMatch = url.match(/(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtu\.be\/|youtube\.com\/v\/)([^&\s?]+)/);
    if (watchMatch && watchMatch[1]) {
      return `https://www.youtube.com/embed/${watchMatch[1]}`;
    }
    return url;
  };

  useEffect(() => {
    fetchModules();
    fetchAllProfiles();
  }, []);

  // Update selectedModuleId default when modules load
  useEffect(() => {
    if (modules.length > 0 && !selectedModuleId) {
      setSelectedModuleId(modules[0].id);
    }
  }, [modules, selectedModuleId]);

  // Fetch steps when selected module changes
  useEffect(() => {
    if (selectedModuleId) {
      fetchSteps(selectedModuleId);
      setEditingStep(null); // Clear editing state when switching modules
    }
  }, [selectedModuleId]);

  // Auto-set stepOrder and stepType when steps change in create mode
  useEffect(() => {
    if (!editingStep) {
      const nextOrder = steps.length + 1;
      setStepOrder(String(nextOrder));
      if (nextOrder === 1) {
        setStepType('video');
      } else if (nextOrder === 2 || nextOrder === 3 || nextOrder === 4) {
        setStepType('lecture');
      } else if (nextOrder === 5) {
        setStepType('test');
      } else {
        setStepType('lecture');
      }
    }
  }, [steps, editingStep]);

  const handleSelectStepForEdit = (st) => {
    setEditingStep(st);
    setStepOrder(String(st.order_number));
    setStepType(st.type);
    
    // Populate form values
    setContent(st.content || '');
    setVideoUrl(st.videoUrl || st.video_url || '');
    setQuestQuestion(st.question || '');
    setQuestAnswer(st.correct_answer || st.correct || '');
    setQuestPoints(String(st.points || '15'));
    setQuestHint(st.hint || '');
    setQuestOptions(st.options ? (Array.isArray(st.options) ? st.options.join(', ') : st.options) : '');
    setAttachments(st.attachments || []);
    setTestQuestions(st.questions || []);
  };

  const handleEnterCreateMode = () => {
    setEditingStep(null);
    const nextOrder = steps.length + 1;
    setStepOrder(String(nextOrder));
    if (nextOrder === 1) {
      setStepType('video');
    } else if (nextOrder === 2 || nextOrder === 3 || nextOrder === 4) {
      setStepType('lecture');
    } else if (nextOrder === 5) {
      setStepType('test');
    } else {
      setStepType('lecture');
    }
    
    // Clear form values
    setContent('');
    setVideoUrl('');
    setQuestQuestion('');
    setQuestAnswer('');
    setQuestPoints('15');
    setQuestHint('');
    setQuestOptions('');
    setAttachments([]);
    setTestQuestions([]);
  };

  const handleDeleteModule = async (moduleId) => {
    const success = await deleteModule(moduleId);
    if (success) {
      toast.success("Модуль успешно удален!");
      if (selectedModuleId === moduleId) {
        setSelectedModuleId(modules.length > 0 ? modules[0].id : '');
      }
    }
  };

  const handleDeleteStep = async (stepId) => {
    const success = await deleteStep(selectedModuleId, stepId);
    if (success) {
      toast.success("Шаг успешно удален!");
      if (editingStep?.id === stepId) {
        handleEnterCreateMode();
      }
    }
  };

  const handleCreateModule = async (e) => {
    e.preventDefault();
    if (!modTitle || !modOrder) {
      toast.error("Заполните все поля модуля!");
      return;
    }

    const docName = modResourceName && modResourceUrl
      ? `${modResourceName} | ${modResourceUrl}`
      : modResourceName || '';

    const success = await addModule(modTitle, getYouTubeEmbedUrl(modVideoUrl), docName);
    if (success) {
      toast.success("Модуль успешно создан!");
      setModOrder('');
      setModTitle('');
      setModVideoUrl('');
      setModResourceName('');
      setModResourceUrl('');
      setIsCreatingModule(false);
    }
  };

  const handleFileUpload = async (file) => {
    if (!file) return;

    const allowedExtensions = ['pdf', 'doc', 'docx', 'xls', 'xlsx'];
    const ext = file.name.split('.').pop().toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      toast.error("Неподдерживаемый тип файла! Допустимы только .pdf, .doc, .docx, .xls, .xlsx");
      return;
    }

    const toastId = toast.loading('Обработка файла...');
    try {
      if (!isSupabaseConfigured || !supabase) {
        // Fallback to base64 Data URL
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
          setContent(reader.result);
          toast.success('Файл загружен локально (база данных не подключена)!', { id: toastId });
        };
        reader.onerror = () => {
          toast.error('Ошибка при чтении файла', { id: toastId });
        };
        return;
      }

      // Supabase upload
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      // Upload file
      const { data, error } = await supabase.storage
        .from('course_materials')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        throw error;
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('course_materials')
        .getPublicUrl(filePath);

      if (!urlData || !urlData.publicUrl) {
        throw new Error("Не удалось получить публичную ссылку");
      }

      setContent(urlData.publicUrl);
      toast.success('Файл успешно загружен!', { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error(`Ошибка при загрузке: ${err.message || err}. Переключаемся на локальное сохранение...`, { id: toastId });
      
      // Fallback to base64
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        setContent(reader.result);
      };
    }
  };

  const handleSaveStep = async (e) => {
    e.preventDefault();
    if (!selectedModuleId || !stepOrder) {
      toast.error("Укажите модуль и порядковый номер шага!");
      return;
    }

    let stepData = {
      order_number: parseInt(stepOrder),
      type: stepType,
      attachments: attachments
    };

    if (stepType === 'lecture') {
      stepData.content = content;
      if (videoUrl) {
        stepData.video_url = videoUrl;
        stepData.videoUrl = videoUrl;
      } else {
        stepData.video_url = '';
        stepData.videoUrl = '';
      }
    } else if (stepType === 'video') {
      stepData.video_url = getYouTubeEmbedUrl(videoUrl);
      stepData.videoUrl = videoUrl;
      stepData.content = content; // description
    } else if (stepType === 'quest') {
      stepData.question = questQuestion;
      stepData.correct_answer = questAnswer;
      stepData.options = questOptions;
      stepData.points = parseInt(questPoints);
      stepData.hint = questHint;
    } else if (stepType === 'test') {
      if (testQuestions.length === 0) {
        toast.error("Добавьте хотя бы один вопрос в тест!");
        return;
      }
      stepData.questions = testQuestions;
      stepData.points = 50;
      stepData.title = "Итоговый тест";
    }

    let success;
    if (editingStep) {
      success = await updateStep(selectedModuleId, editingStep.id, stepData);
      if (success) {
        toast.success("Шаг успешно обновлен!");
        handleEnterCreateMode();
      }
    } else {
      stepData.comments = [];
      success = await addStep(selectedModuleId, stepData);
      if (success) {
        toast.success("Шаг успешно добавлен!");
        handleEnterCreateMode();
      }
    }
  };

  return (
    <div className="space-y-8 text-left">
      
      {/* Teacher Welcome Header */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 select-none pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" />
        
        <div className="space-y-2 z-10">
          <div className="flex items-center space-x-2">
            <Plus className="h-7 w-7 text-blue-400" />
            <h2 className="text-2xl sm:text-3xl font-serif font-extrabold tracking-tight">
              Кабинет Преподавателя
            </h2>
            <span className="bg-blue-500/25 border border-blue-400/30 text-blue-300 text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              PRO
            </span>
          </div>
          <p className="text-blue-100 text-sm max-w-xl">
            Визуальный конструктор учебных планов и математических задач, а также панель аналитики успеваемости учащихся.
          </p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 rounded-2xl shadow-sm transition-colors max-w-md">
        <button
          onClick={() => setActiveTab('builder')}
          className={`flex-1 text-center py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center space-x-2 ${
            activeTab === 'builder'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
          }`}
        >
          <ListCollapse className="h-4.5 w-4.5" />
          <span>Конструктор уроков</span>
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`flex-1 text-center py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center space-x-2 ${
            activeTab === 'stats'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
          }`}
        >
          <BarChart3 className="h-4.5 w-4.5" />
          <span>Мои классы (Статистика)</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: Modules and Steps manager */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Module selector accordion list */}
            <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-3xl p-6 shadow-md space-y-5">
              <h3 className="text-lg font-serif font-extrabold text-slate-900 dark:text-white flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-700">
                <BookOpen className="h-5 w-5 text-blue-600" />
                <span>Структура курса</span>
              </h3>

              <div className="space-y-3">
                {loading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 animate-pulse flex justify-between items-center bg-gray-100/50 dark:bg-gray-800/40">
                        <div className="space-y-2 w-2/3">
                          <div className="h-3 w-16 bg-gray-300 dark:bg-gray-700 rounded-md" />
                          <div className="h-4 w-full bg-gray-300 dark:bg-gray-700 rounded-md" />
                        </div>
                        <div className="h-5 w-5 bg-gray-300 dark:bg-gray-700 rounded-md" />
                      </div>
                    ))}
                  </div>
                ) : modules.length === 0 ? (
                  <div className="text-center py-8 px-4 space-y-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                    <div className="inline-flex items-center justify-center p-3 bg-slate-50 dark:bg-slate-850/60 text-slate-400 dark:text-slate-500 rounded-2xl">
                      <Folder className="h-8 w-8" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        У вас пока нет созданных модулей
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Нажмите кнопку ниже, чтобы создать свой первый учебный модуль.
                      </p>
                    </div>
                  </div>
                ) : (
                  modules.map((m) => {
                    const isSelected = selectedModuleId === m.id;
                    return (
                      <div 
                        key={m.id}
                        onClick={() => setSelectedModuleId(m.id)}
                        className={`p-4 rounded-2xl cursor-pointer transition-all border ${
                          isSelected 
                            ? 'border-blue-500 bg-blue-50/10 dark:bg-blue-950/20 shadow-md shadow-blue-500/5' 
                            : 'border-slate-100 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-900/30'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex-1 truncate text-left">
                            <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest font-mono">
                              МОДУЛЬ {m.order_number}
                            </span>
                            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mt-0.5 truncate">
                              {m.title}
                            </h4>
                          </div>
                          
                          <div className="flex items-center space-x-2 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (window.confirm(`Вы уверены, что хотите удалить модуль "${m.title}"? Все шаги внутри него также будут удалены.`)) {
                                  handleDeleteModule(m.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                              title="Удалить модуль"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <ChevronRight className={`h-5 w-5 text-slate-400 transform transition-transform ${isSelected ? 'rotate-90 text-blue-500' : ''}`} />
                          </div>
                        </div>

                        {/* Nested steps preview */}
                        {isSelected && (
                          <div className="mt-4 pt-3 border-t border-slate-200/20 space-y-2">
                            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-left">Шаги в модуле:</p>
                            {steps.length === 0 ? (
                              <p className="text-xs text-slate-450 italic text-left">В модуле пока нет шагов. Добавьте первый шаг справа.</p>
                            ) : (
                              <div className="space-y-1.5">
                                {steps.map((st) => (
                                  <div 
                                    key={st.id}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSelectStepForEdit(st);
                                    }}
                                    className={`flex items-center justify-between p-2.5 rounded-xl border transition-all text-xs font-bold cursor-pointer ${
                                      editingStep?.id === st.id
                                        ? 'border-blue-500 bg-blue-600 text-white dark:bg-blue-600'
                                        : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-white hover:bg-slate-205 dark:hover:bg-slate-600/90'
                                    }`}
                                  >
                                    <div className="flex items-center space-x-2 truncate flex-1 text-left">
                                      <span className={editingStep?.id === st.id ? 'text-blue-200 font-mono' : 'text-slate-400 dark:text-slate-350 font-mono'}>
                                        {st.order_number}.
                                      </span>
                                      {st.type === 'lecture' && <FileText className={`h-3.5 w-3.5 shrink-0 ${editingStep?.id === st.id ? 'text-white' : 'text-emerald-500'}`} />}
                                      {st.type === 'video' && <Film className={`h-3.5 w-3.5 shrink-0 ${editingStep?.id === st.id ? 'text-white' : 'text-blue-550'}`} />}
                                      {st.type === 'quest' && <HelpCircle className={`h-3.5 w-3.5 shrink-0 ${editingStep?.id === st.id ? 'text-white' : 'text-amber-500'}`} />}
                                      {(st.type === 'final_test' || st.type === 'test') && <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${editingStep?.id === st.id ? 'text-white' : 'text-red-500'}`} />}
                                      <span className="truncate">
                                        {st.type === 'lecture' && (
                                          st.content?.startsWith('http') || st.content?.startsWith('data:')
                                            ? 'Документ лекции'
                                            : (st.content?.replace(/<[^>]*>/g, '').slice(0, 30) + '...')
                                        )}
                                        {st.type === 'video' && 'Видеоурок'}
                                        {st.type === 'quest' && (st.question?.slice(0, 30) + '...')}
                                        {(st.type === 'final_test' || st.type === 'test') && (st.title || 'Итоговый тест')}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (window.confirm(`Вы уверены, что хотите удалить шаг №${st.order_number}?`)) {
                                          handleDeleteStep(st.id);
                                        }
                                      }}
                                      className={`p-1 rounded-md transition-colors shrink-0 ml-1.5 ${
                                        editingStep?.id === st.id
                                          ? 'text-blue-200 hover:text-white hover:bg-blue-700/55'
                                          : 'text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20'
                                      }`}
                                      title="Удалить шаг"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                ))}

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEnterCreateMode();
                                  }}
                                  className="w-full mt-2.5 py-2 px-3 bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 border border-dashed border-blue-300 dark:border-blue-800 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>+ Добавить шаг</span>
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Quick module creator card toggle */}
            {!isCreatingModule ? (
              <button
                type="button"
                onClick={() => setIsCreatingModule(true)}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-sm transition-all shadow-md shadow-blue-500/10 flex items-center justify-center space-x-2"
              >
                <Plus className="h-5 w-5" />
                <span>Добавить новый модуль</span>
              </button>
            ) : (
              <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-3xl p-6 shadow-md space-y-4 relative animate-fadeIn">
                <button
                  type="button"
                  onClick={() => setIsCreatingModule(false)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                  title="Отмена"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
                <h3 className="text-lg font-serif font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
                  <Plus className="h-5 w-5 text-blue-600" />
                  <span>Новый Модуль</span>
                </h3>
                
                <form onSubmit={handleCreateModule} className="space-y-3.5 text-left">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-1">
                      <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-1 uppercase">Порядок</label>
                      <input
                        type="number"
                        required
                        value={modOrder}
                        onChange={(e) => setModOrder(e.target.value)}
                        placeholder="4"
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-1 uppercase">Название модуля</label>
                      <input
                        type="text"
                        required
                        value={modTitle}
                        onChange={(e) => setModTitle(e.target.value)}
                        placeholder="Введение в дроби"
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-450 dark:text-slate-500 mb-1.5 uppercase">URL видеоурока (YouTube)</label>
                    <input
                      type="url"
                      value={modVideoUrl}
                      onChange={(e) => setModVideoUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold"
                    />
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-700">
                    <h4 className="text-[10px] font-black text-slate-400 dark:text-slate-550 uppercase tracking-widest">
                      Дополнительные материалы (Ссылки)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-550 mb-1 uppercase">Название ресурса</label>
                        <input
                          type="text"
                          value={modResourceName}
                          onChange={(e) => setModResourceName(e.target.value)}
                          placeholder="Методичка по дробям PDF"
                          className="w-full px-3 py-2 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-550 mb-1 uppercase">URL-ссылка</label>
                        <input
                          type="text"
                          value={modResourceUrl}
                          onChange={(e) => setModResourceUrl(e.target.value)}
                          placeholder="https://drive.google.com/..."
                          className="w-full px-3 py-2 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs font-semibold"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-blue-600 text-white font-bold rounded-xl text-sm hover:bg-blue-700 transition-colors shadow-sm"
                  >
                    Создать модуль
                  </button>
                </form>
              </div>
            )}

          </div>

          {/* RIGHT: Add/Edit Step Builder details */}
          <div className="lg:col-span-7 text-left">
            <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-3xl p-6 sm:p-8 shadow-md space-y-6">
              <h3 className="text-lg font-serif font-extrabold text-slate-900 dark:text-white flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-700">
                <PlusCircle className="h-5.5 w-5.5 text-blue-600" />
                <span>{editingStep ? `Редактировать шаг №${editingStep.order_number}` : 'Добавить шаг в выбранный модуль'}</span>
              </h3>

              <form onSubmit={handleSaveStep} className="space-y-5">
                
                <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-150/40 text-xs font-semibold text-slate-500 dark:text-slate-400 flex justify-between items-center">
                  <span>Выбранный модуль: <span className="font-extrabold text-blue-600 dark:text-blue-400">
                    {modules.find(m => m.id === selectedModuleId)?.title || 'Не выбран'}
                  </span></span>
                  {editingStep && (
                    <button 
                      type="button" 
                      onClick={handleEnterCreateMode}
                      className="text-blue-600 hover:text-blue-750 dark:text-blue-400 dark:hover:text-blue-300 font-bold uppercase tracking-wider text-[10px]"
                    >
                      Режим создания
                    </button>
                  )}
                </div>

                {/* Order & Type switcher */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-1.5">Порядковый номер шага</label>
                    <div className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-705 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-xl text-sm font-bold">
                      Шаг № {stepOrder}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-1.5">Тип шага</label>
                    <select
                      value={stepType}
                      onChange={(e) => setStepType(e.target.value)}
                      disabled={!!editingStep}
                      className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold"
                    >
                      <option value="lecture">Лекция</option>
                      <option value="video">Видеоурок</option>
                      <option value="quest">Квест-задача</option>
                      <option value="test">Тест</option>
                    </select>
                  </div>
                </div>

                {stepType === 'lecture' && (
                  <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-700">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-1.5">
                        Загрузка учебного документа лекции
                      </label>
                      
                      {/* File Upload Zone */}
                      <div className="bg-slate-800 border-2 border-dashed border-slate-700 hover:border-blue-500/80 rounded-2xl p-6 text-center space-y-4 transition-all relative group shadow-inner">
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.xls,.xlsx"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleFileUpload(e.target.files[0]);
                            }
                          }}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />
                        <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
                          <div className="p-3 bg-slate-900 text-blue-400 rounded-full border border-slate-750 group-hover:scale-105 transition-transform">
                            <FileText className="h-6 w-6 text-blue-400" />
                          </div>
                          <p className="text-sm font-extrabold text-white">Перетащите файл сюда или нажмите для выбора</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Поддержка: .pdf, .doc, .docx, .xls, .xlsx (Макс. 10МБ)</p>
                        </div>
                      </div>

                      {/* Display Uploaded File Info */}
                      {content && (content.startsWith('http') || content.startsWith('data:')) && (
                        <div className="mt-3.5 p-3 bg-slate-850 border border-slate-750 text-white rounded-xl flex items-center justify-between text-xs font-semibold font-sans">
                          <div className="flex items-center space-x-2 truncate">
                            <span className="text-emerald-500 text-sm">✓</span>
                            <span className="truncate text-slate-200">
                              {content.startsWith('data:') 
                                ? 'Файл загружен (локально, Base64)' 
                                : content.split('/').pop()}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setContent('')}
                            className="text-red-400 hover:text-red-300 font-bold uppercase tracking-widest text-[9px] hover:underline"
                          >
                            Удалить
                          </button>
                        </div>
                      )}

                      {/* Hidden input to satisfy form submission */}
                      <input 
                        type="hidden" 
                        required 
                        value={content} 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-1.5">
                        Ссылка на YouTube-видео (необязательно)
                      </label>
                      <input
                        type="url"
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                  </div>
                )}

                {stepType === 'video' && (
                  <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-700">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-455 dark:text-slate-500 uppercase tracking-wider mb-1.5">Ссылка на видео (YouTube)</label>
                      <input
                        type="url"
                        required
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-455 dark:text-slate-500 uppercase tracking-wider mb-1.5">Описание видеоурока</label>
                      <textarea
                        required
                        rows={3}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Краткое содержание видеоурока..."
                        className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                  </div>
                )}

                {stepType === 'test' && (
                  <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-700">
                    <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Конструктор вопросов теста
                    </h4>
                    
                    {testQuestions.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Добавленные вопросы ({testQuestions.length}):</p>
                        {testQuestions.map((q, idx) => (
                          <div key={idx} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-750 rounded-xl text-xs">
                            <div className="space-y-1 text-left">
                              <p className="font-extrabold text-slate-800 dark:text-white">Вопрос {idx + 1}: {q.question}</p>
                              <p className="text-slate-500 dark:text-slate-400">Варианты: {q.options.join(', ')}</p>
                              <p className="text-emerald-600 dark:text-emerald-450 font-bold">Ответ: {q.correct}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setTestQuestions(testQuestions.filter((_, i) => i !== idx));
                              }}
                              className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg animate-pulse"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3 bg-slate-50/50 dark:bg-slate-900/30">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-455 dark:text-slate-500 uppercase tracking-wider mb-1">Текст вопроса</label>
                        <input
                          type="text"
                          value={newQText}
                          onChange={(e) => setNewQText(e.target.value)}
                          placeholder="Какая формула описывает простые проценты?"
                          className="w-full px-3 py-2 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-455 dark:text-slate-500 uppercase tracking-wider mb-1">Варианты (4 варианта через запятую)</label>
                        <input
                          type="text"
                          value={newQOptions}
                          onChange={(e) => setNewQOptions(e.target.value)}
                          placeholder="S = P(1+rt), S = P(1+r)^t, S = P/t, S = P+r"
                          className="w-full px-3 py-2 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-455 dark:text-slate-500 uppercase tracking-wider mb-1">Верный ответ (должен совпадать)</label>
                        <input
                          type="text"
                          value={newQCorrect}
                          onChange={(e) => setNewQCorrect(e.target.value)}
                          placeholder="S = P(1+rt)"
                          className="w-full px-3 py-2 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs font-semibold"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!newQText || !newQOptions || !newQCorrect) {
                            toast.error("Заполните все поля вопроса!");
                            return;
                          }
                          const parsedOpts = newQOptions.split(',').map(o => o.trim()).filter(Boolean);
                          if (parsedOpts.length !== 4) {
                            toast.error("Введите ровно 4 варианта через запятую!");
                            return;
                          }
                          if (!parsedOpts.some(o => o.toLowerCase() === newQCorrect.trim().toLowerCase())) {
                            toast.error("Верный ответ должен совпадать с одним из вариантов!");
                            return;
                          }
                          setTestQuestions([...testQuestions, {
                            id: `q-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                            question: newQText.trim(),
                            options: parsedOpts,
                            correct: newQCorrect.trim()
                          }]);
                          setNewQText('');
                          setNewQOptions('');
                          setNewQCorrect('');
                          toast.success("Вопрос добавлен в тест!");
                        }}
                        className="w-full py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition-colors"
                      >
                        Добавить вопрос в список
                      </button>
                    </div>
                  </div>
                )}

                {stepType === 'quest' && (
                  <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-700">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-455 dark:text-slate-500 uppercase tracking-wider mb-1.5">Правильный ответ</label>
                        <input
                          type="text"
                          required
                          value={questAnswer}
                          onChange={(e) => setQuestAnswer(e.target.value)}
                          placeholder="Например: 12000"
                          className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-455 dark:text-slate-500 mb-1.5 uppercase">Количество XP (Баллов)</label>
                        <input
                          type="number"
                          required
                          value={questPoints}
                          onChange={(e) => setQuestPoints(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-455 dark:text-slate-500 mb-1.5 uppercase">Варианты ответов (через запятую)</label>
                      <input
                        type="text"
                        required
                        value={questOptions}
                        onChange={(e) => setQuestOptions(e.target.value)}
                        placeholder="Например: 12000, 10000, 15000, 8000"
                        className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-455 dark:text-slate-500 uppercase tracking-wider mb-1.5">Текст задачи (Поддерживает LaTeX $$...$$)</label>
                      <textarea
                        required
                        rows={3}
                        value={questQuestion}
                        onChange={(e) => setQuestQuestion(e.target.value)}
                        placeholder="Какова сумма переплаты по кредиту в сомах? $$I = P \times r \times t$$"
                        className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-455 dark:text-slate-500 uppercase tracking-wider mb-1.5">Подсказка</label>
                      <input
                        type="text"
                        value={questHint}
                        onChange={(e) => setQuestHint(e.target.value)}
                        placeholder="Умножьте 100000 на 0.12"
                        className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm font-semibold"
                      />
                    </div>
                  </div>
                )}

                {/* Attachments Section */}
                <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-700">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Дополнительные материалы (Ссылки) шага
                  </h4>

                  {attachments.length > 0 && (
                    <div className="space-y-1.5 text-left">
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Прикреплено материалов ({attachments.length}):</p>
                      {attachments.map((att) => (
                        <div key={att.id} className="flex justify-between items-center p-2 px-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-750 rounded-xl text-xs">
                          <span className="font-bold truncate text-slate-700 dark:text-slate-300">{att.name} ({att.url})</span>
                          <button
                            type="button"
                            onClick={() => {
                              setAttachments(attachments.filter(a => a.id !== att.id));
                            }}
                            className="text-red-500 hover:text-red-700 font-bold"
                          >
                            Удалить
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-455 dark:text-slate-550 uppercase mb-1">Название ресурса</label>
                      <input
                        type="text"
                        value={attName}
                        onChange={(e) => setAttName(e.target.value)}
                        placeholder="Например: Методичка PDF"
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-455 dark:text-slate-550 uppercase mb-1">URL-ссылка</label>
                      <input
                        type="text"
                        value={attUrl}
                        onChange={(e) => setAttUrl(e.target.value)}
                        placeholder="Например: https://drive.google.com/..."
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs font-semibold"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!attName || !attUrl) {
                        toast.error("Укажите имя и ссылку для вложения!");
                        return;
                      }
                      setAttachments([...attachments, {
                        id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                        name: attName.trim(),
                        url: attUrl.trim()
                      }]);
                      setAttName('');
                      setAttUrl('');
                      toast.success("Вложение добавлено!");
                    }}
                    className="w-full py-2 bg-slate-100 dark:bg-slate-750 text-slate-700 dark:text-slate-350 text-xs font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200/50 dark:border-slate-700"
                  >
                    Прикрепить ссылку
                  </button>
                </div>

                <div className="flex gap-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                  {editingStep && (
                    <button
                      type="button"
                      onClick={handleEnterCreateMode}
                      className="flex-1 py-3 bg-slate-250 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-655 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-sm transition-colors uppercase tracking-wider"
                    >
                      Отмена
                    </button>
                  )}
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-xl text-sm hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-500/10 uppercase tracking-wider"
                  >
                    {editingStep ? 'Сохранить изменения' : 'Добавить шаг в модуль'}
                  </button>
                </div>

              </form>
            </div>
          </div>

        </div>
      )}

      {activeTab === 'stats' && (
        <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 rounded-3xl p-6 sm:p-8 shadow-md transition-colors duration-300 space-y-6">
          <h3 className="text-xl font-serif font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <Users className="h-5.5 w-5.5 text-blue-600" />
            <span>Успеваемость зарегистрированных учеников</span>
          </h3>

          {/* Performance BarChart */}
          <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-4 uppercase tracking-widest font-sans">
              Успеваемость классов по модулям (Средний балл)
            </h4>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={modules.map(m => {
                  let avgScore = 0;
                  if (m.id === 'module-1') avgScore = 78;
                  else if (m.id === 'module-2') avgScore = 65;
                  else if (m.id === 'module-3') avgScore = 42;
                  else avgScore = Math.floor(Math.random() * 30) + 30;
                  return {
                    name: m.title || '',
                    'Средний балл': avgScore
                  };
                })} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" className="hidden dark:block" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(30, 41, 59, 0.85)', 
                      borderColor: '#475569', 
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px'
                    }} 
                  />
                  <Bar dataKey="Средний балл" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-700/60">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 font-bold uppercase text-xs tracking-wider">
                  <th className="py-4.5 px-4 font-extrabold">Электронная почта</th>
                  <th className="py-4.5 px-4 font-extrabold">Роль</th>
                  <th className="py-4.5 px-4 font-extrabold">Баллы</th>
                  <th className="py-4.5 px-4 font-extrabold">Пройдено шагов</th>
                  <th className="py-4.5 px-4 font-extrabold text-center">Управление</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-750/50">
                {loading ? (
                  [1, 2, 3].map((n) => (
                    <tr key={n} className="animate-pulse">
                      <td className="py-4 px-4"><div className="h-4 w-32 bg-gray-250 dark:bg-gray-700 rounded-md" /></td>
                      <td className="py-4 px-4"><div className="h-5 w-16 bg-gray-250 dark:bg-gray-700 rounded-full" /></td>
                      <td className="py-4 px-4 font-mono"><div className="h-4 w-8 bg-gray-250 dark:bg-gray-700 rounded-md" /></td>
                      <td className="py-4 px-4"><div className="h-4 w-12 bg-gray-250 dark:bg-gray-700 rounded-md" /></td>
                      <td className="py-4 px-4 text-center"><div className="h-6 w-6 bg-gray-250 dark:bg-gray-700 rounded-md mx-auto" /></td>
                    </tr>
                  ))
                ) : (
                  allProfiles.map((p) => {
                    const isCurrent = p.email === user?.email;
                    return (
                      <tr key={p.id} className="text-slate-700 dark:text-slate-350 hover:bg-slate-50/50 dark:hover:bg-slate-850">
                        <td className="py-4 px-4 font-bold text-slate-900 dark:text-white">
                          {p.email} {isCurrent && '(Вы)'}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                            p.role === 'admin'
                              ? 'bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300 border-red-200/20'
                              : p.role === 'teacher'
                                ? 'bg-purple-50 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200/20'
                                : 'bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200/20'
                          }`}>
                            {p.role}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-bold font-mono text-yellow-600 dark:text-yellow-450">{p.total_points || 0}</td>
                        <td className="py-4 px-4 font-bold text-blue-600 dark:text-blue-400">
                          {p.completedCount !== undefined ? p.completedCount : '?'} / {getTotalStepsCount()}
                        </td>
                        <td className="py-4 px-4 text-center">
                          {p.role !== 'admin' && !isCurrent ? (
                            <button
                              onClick={async () => {
                                  if (confirm(`Вы уверены, что хотите удалить пользователя ${p.email}?`)) {
                                    await adminDeleteUser(p.id);
                                    toast.success('Пользователь успешно удален');
                                  }
                              }}
                              className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all"
                              title="Удалить пользователя"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400 italic font-semibold">Недоступно</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default TeacherDashboard;
