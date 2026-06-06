import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCourseStore } from '../store/useCourseStore';
import SidebarNavigation from '../components/SidebarNavigation';
import LectureView from './LectureView';
import VideoView from './VideoView';
import QuestView from './QuestView';
import TestView from './TestView';
import toast from 'react-hot-toast';
import { ArrowLeft, Menu, ChevronRight, ChevronLeft, MessageCircle, FileText, Download, Send } from 'lucide-react';

export const CourseInterface = () => {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  
  const { 
    steps, 
    activeStep, 
    userProgress, 
    fetchSteps, 
    setActiveStep, 
    markStepComplete, 
    addPoints,
    modules,
    fetchModules,
    loading,
    addComment
  } = useCourseStore();

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [commentInput, setCommentInput] = useState('');

  useEffect(() => {
    fetchSteps(moduleId);
    if (modules.length === 0) {
      fetchModules();
    }
  }, [moduleId]);

  const currentModule = modules.find(m => m.id === moduleId);

  // Navigate to previous/next steps
  const activeIdx = steps.findIndex(st => st.id === activeStep?.id);
  const hasPrev = activeIdx > 0;
  const hasNext = activeIdx !== -1 && activeIdx < steps.length - 1;

  const handlePrev = () => {
    if (hasPrev) setActiveStep(steps[activeIdx - 1]);
  };

  const handleNext = () => {
    if (hasNext) setActiveStep(steps[activeIdx + 1]);
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentInput.trim() || !activeStep) return;

    const success = await addComment(activeStep.id, commentInput.trim());
    if (success) {
      setCommentInput('');
      toast.success("Комментарий опубликован!");
    } else {
      toast.error("Не удалось добавить комментарий. Пожалуйста, войдите в систему.");
    }
  };

  // Render appropriate step view
  const renderStepContent = () => {
    if (!activeStep) return null;

    const isCompleted = !!userProgress[activeStep.id];
    const onComplete = () => {
      markStepComplete(activeStep.id);
      if (!hasNext) {
        toast.success("Поздравляем! Модуль полностью пройден!");
        navigate('/dashboard');
      }
    };

    switch (activeStep.type) {
      case 'lecture':
        return (
          <LectureView 
            step={activeStep} 
            isCompleted={isCompleted} 
            onComplete={onComplete} 
          />
        );
      case 'video':
        return (
          <VideoView 
            step={activeStep} 
            isCompleted={isCompleted} 
            onComplete={onComplete} 
          />
        );
      case 'quest':
        return (
          <QuestView 
            step={activeStep} 
            isCompleted={isCompleted} 
            onComplete={onComplete}
            addPoints={addPoints}
            activeIdx={activeIdx}
            totalSteps={steps.length}
          />
        );
      case 'test':
        return (
          <TestView 
            step={activeStep} 
            isCompleted={isCompleted} 
            onComplete={onComplete}
            addPoints={addPoints}
          />
        );
      default:
        return <div className="p-8 text-center text-gray-500">Неподдерживаемый тип шага</div>;
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      
      <SidebarNavigation
        steps={steps}
        activeStep={activeStep}
        setActiveStep={setActiveStep}
        userProgress={userProgress}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
        moduleVideoUrl={currentModule?.video_url}
        moduleDocumentName={currentModule?.document_name}
      />

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 max-w-4xl mx-auto flex flex-col justify-between">
        
        <div className="space-y-6">
          {/* Header Action Bar */}
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-4 shrink-0">
            <Link
              to="/dashboard"
              className="inline-flex items-center text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-brand-primary dark:hover:text-blue-400 transition-colors uppercase tracking-wider space-x-1"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Назад в панель</span>
            </Link>

            {/* Mobile Sidebar Trigger (Burger Menu) */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg text-gray-655 dark:text-gray-300 hover:bg-gray-105 dark:hover:bg-gray-800 border border-gray-205 dark:border-gray-700 active:scale-95 transition-all"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

          {/* Visual Step Progress Indicator */}
          {steps.length > 0 && activeStep && (
            <div className="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 p-4 rounded-2xl shadow-sm space-y-2 transition-colors duration-300 shrink-0">
              <div className="flex justify-between items-center text-xs font-bold text-gray-400 dark:text-gray-555 uppercase tracking-wider">
                <span>Прогресс урока</span>
                <span>Шаг {activeIdx + 1} из {steps.length}</span>
              </div>
              <div className="flex items-center space-x-2 pt-1">
                {steps.map((st, idx) => {
                  const isActive = activeStep.id === st.id;
                  const isCompleted = !!userProgress[st.id];
                  return (
                    <div
                      key={st.id}
                      onClick={() => setActiveStep(st)}
                      className={`h-2 rounded-full cursor-pointer flex-1 transition-all duration-300 ${
                        isActive
                          ? 'bg-brand-primary dark:bg-blue-500'
                          : isCompleted
                            ? 'bg-emerald-500 dark:bg-emerald-600'
                            : 'bg-gray-200 dark:bg-gray-700'
                      }`}
                      title={`Шаг ${idx + 1}`}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Loading Indicator */}
          {loading && steps.length === 0 ? (
            <div className="text-center py-20 text-gray-455 dark:text-gray-555 font-semibold">
              Загрузка шагов обучения...
            </div>
          ) : (
            /* Smooth mount transition key triggers re-fade on activeStep changes */
            activeStep && (
              <div key={activeStep.id} className="animate-fadeIn space-y-6">
                
                {/* Step content: video player, lecture or test */}
                {renderStepContent()}

                {/* Attachments Section */}
                {activeStep.attachments && activeStep.attachments.length > 0 && (
                  <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-2xl shadow-sm space-y-3 transition-colors duration-300">
                    <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center space-x-2">
                      <FileText className="h-4.5 w-4.5 text-brand-primary dark:text-blue-400" />
                      <span>Прикрепленные материалы</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {activeStep.attachments.map((att) => (
                        <button
                          key={att.id}
                          onClick={() => {
                            toast.success(`Файл "${att.name}" успешно скачан (имитация)`);
                            if (att.url && att.url.startsWith('http')) {
                              window.open(att.url, '_blank');
                            }
                          }}
                          className="flex items-center justify-between p-3 rounded-xl border border-gray-150 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-brand-primary dark:hover:border-blue-500 transition-all text-left group"
                        >
                          <div className="flex items-center space-x-2.5 overflow-hidden">
                            <FileText className="h-5 w-5 text-gray-400 group-hover:text-brand-primary dark:group-hover:text-blue-400 shrink-0" />
                            <span className="text-xs font-bold text-gray-700 dark:text-gray-300 truncate">
                              {att.name}
                            </span>
                          </div>
                          <Download className="h-4 w-4 text-gray-400 group-hover:text-brand-primary dark:group-hover:text-blue-400 shrink-0 ml-2" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Comments Section (Stepik Style) */}
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-2xl shadow-sm space-y-6 transition-colors duration-300">
                  <h3 className="text-base font-extrabold text-gray-900 dark:text-white flex items-center space-x-2 pb-3 border-b border-gray-100 dark:border-gray-700">
                    <MessageCircle className="h-5 w-5 text-brand-primary dark:text-blue-500" />
                    <span>Комментарии ({activeStep.comments?.length || 0})</span>
                  </h3>

                  {/* List of Comments */}
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                    {(!activeStep.comments || activeStep.comments.length === 0) ? (
                      <p className="text-xs font-medium text-gray-400 dark:text-gray-500 py-4 text-center">
                        Здесь пока нет комментариев. Оставьте свой отзыв первым!
                      </p>
                    ) : (
                      activeStep.comments.map((comm) => (
                        <div key={comm.id} className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-750/30 space-y-1.5">
                          <div className="flex justify-between items-center text-xs font-bold text-gray-500 dark:text-gray-400">
                            <span className="text-gray-800 dark:text-gray-200 font-extrabold">{comm.userName}</span>
                            <span>{comm.date}</span>
                          </div>
                          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                            {comm.text}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Comment input textarea */}
                  <form onSubmit={handleCommentSubmit} className="space-y-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                    <textarea
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Написать комментарий..."
                      rows={3}
                      className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm font-semibold text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary dark:focus:ring-blue-500 transition-all resize-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={!commentInput.trim()}
                        className="inline-flex items-center space-x-1.5 px-5 py-2.5 bg-brand-primary hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md disabled:opacity-50 disabled:pointer-events-none active:scale-95 transition-all uppercase tracking-wider"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Отправить</span>
                      </button>
                    </div>
                  </form>
                </div>

              </div>
            )
          )}
        </div>

        {/* Footer Navigation Buttons */}
        {steps.length > 0 && activeStep && (
          <div className="mt-8 pt-6 border-t border-gray-205 dark:border-gray-700 flex justify-between items-center shrink-0">
            <button
              onClick={handlePrev}
              disabled={!hasPrev}
              className="inline-flex items-center space-x-1.5 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-bold text-gray-655 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-55 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronLeft className="h-4.5 w-4.5" />
              <span>Назад</span>
            </button>

            <button
              onClick={handleNext}
              disabled={!hasNext}
              className="inline-flex items-center space-x-1.5 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-bold text-gray-655 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-55 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none"
            >
              <span>Далее</span>
              <ChevronRight className="h-4.5 w-4.5" />
            </button>
          </div>
        )}

      </main>

    </div>
  );
};

export default CourseInterface;
