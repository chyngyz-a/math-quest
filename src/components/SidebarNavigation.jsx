import React from 'react';
import toast from 'react-hot-toast';
import { FileText, Play, HelpCircle, CheckCircle2, Circle, Award } from 'lucide-react';

export const SidebarNavigation = ({
  steps = [],
  activeStep = null,
  setActiveStep,
  userProgress = {},
  isMobileOpen = false,
  setIsMobileOpen,
  moduleVideoUrl,
  moduleDocumentName
}) => {

  const getStepIcon = (type, isCompleted) => {
    if (isCompleted) {
      return <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0 fill-emerald-50 dark:fill-emerald-950/20" />;
    }
    switch (type) {
      case 'lecture':
        return <FileText className="h-4.5 w-4.5 text-blue-500 shrink-0" />;
      case 'video':
        return <Play className="h-4.5 w-4.5 text-indigo-500 shrink-0" />;
      case 'quest':
        return <HelpCircle className="h-4.5 w-4.5 text-emerald-500 shrink-0" />;
      case 'test':
      case 'final_test':
        return <Award className="h-4.5 w-4.5 text-red-500 shrink-0" />;
      default:
        return <Circle className="h-4.5 w-4.5 text-gray-400 shrink-0" />;
    }
  };

  const getStepLabel = (step, idx) => {
    switch (step.type) {
      case 'video':
        return `Видеоурок`;
      case 'lecture':
        const lecturesBefore = steps.slice(0, idx).filter(s => s.type === 'lecture').length;
        return `Лекция ${lecturesBefore + 1}`;
      case 'test':
      case 'final_test':
        return `Итоговый тест`;
      case 'quest':
        return `Квест-задача`;
      default:
        return `Шаг ${step.order_number}`;
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-colors duration-300">
      
      {/* Title */}
      <div className="p-6 border-b border-gray-100 dark:border-gray-700 shrink-0">
        <h3 className="font-extrabold text-gray-900 dark:text-white tracking-tight text-base">
          Шаги модуля
        </h3>
      </div>

      {/* Steps list */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1.5">
        {steps.map((step, index) => {
          const isActive = activeStep?.id === step.id;
          const isCompleted = !!userProgress[step.id];

          return (
            <button
              key={step.id}
              onClick={() => {
                setActiveStep(step);
                if (setIsMobileOpen) setIsMobileOpen(false);
              }}
              className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-left text-sm font-semibold transition-all duration-200 border ${
                isActive
                  ? 'bg-brand-primary/5 dark:bg-blue-950/20 border-brand-primary/20 dark:border-brand-primary/30 text-brand-primary dark:text-blue-400'
                  : 'bg-transparent border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {getStepIcon(step.type, isCompleted)}
              <span className="truncate leading-none">
                {getStepLabel(step, index)}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Module Materials Footer Section */}
      {(moduleVideoUrl || moduleDocumentName) && (
        <div className="p-5 border-t border-gray-100 dark:border-gray-700 space-y-3 shrink-0 bg-gray-50/50 dark:bg-slate-900/20 text-left">
          <h4 className="text-[10px] font-black text-gray-400 dark:text-gray-550 uppercase tracking-widest">
            Материалы модуля
          </h4>
          {moduleVideoUrl && (
            <a
              href={moduleVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-2 text-xs font-bold text-indigo-655 dark:text-indigo-400 hover:underline py-1"
            >
              <Play className="h-3.5 w-3.5 shrink-0 text-indigo-500 fill-indigo-500/10" />
              <span className="truncate">Открыть видеоурок</span>
            </a>
          )}
          {moduleDocumentName && (
            <div className="flex items-center justify-between text-xs font-bold text-slate-750 dark:text-slate-350">
              <div className="flex items-center space-x-2 truncate py-1">
                <FileText className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                {moduleDocumentName.includes(' | ') ? (
                  <a
                    href={moduleDocumentName.split(' | ')[1]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate text-blue-600 dark:text-blue-400 hover:underline"
                    title={moduleDocumentName.split(' | ')[0]}
                  >
                    {moduleDocumentName.split(' | ')[0]}
                  </a>
                ) : (
                  <span className="truncate" title={moduleDocumentName}>{moduleDocumentName}</span>
                )}
              </div>
              {moduleDocumentName.includes(' | ') ? (
                <a
                  href={moduleDocumentName.split(' | ')[1]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] font-black text-blue-600 dark:text-blue-400 hover:underline ml-2 uppercase tracking-wider shrink-0"
                >
                  Открыть
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => toast.success(`[Mock-Режим] Начало скачивания файла: ${moduleDocumentName}`)}
                  className="text-[10px] font-black text-blue-600 dark:text-blue-400 hover:underline ml-2 uppercase tracking-wider shrink-0"
                >
                  Скачать
                </button>
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (visible on md+) */}
      <aside className="hidden md:block w-72 h-[calc(100vh-4rem)] sticky top-16 shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="md:hidden fixed inset-0 z-40 bg-gray-900/40 backdrop-blur-sm transition-opacity"
        />
      )}

      {/* Mobile Drawer */}
      <div
        className={`md:hidden fixed inset-y-0 left-0 z-50 w-72 max-w-xs bg-white dark:bg-gray-800 transform transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </div>
    </>
  );
};

export default SidebarNavigation;
