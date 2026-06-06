import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import MathText from '../components/MathText';
import { CheckCircle2, XCircle, HelpCircle, Trophy, Sparkles, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const triggerConfetti = () => {
  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const colors = ['#f43f5e', '#3b82f6', '#10b981', '#eab308', '#a855f7', '#ff7849'];
  const particles = [];

  // Left corner launch
  for (let i = 0; i < 80; i++) {
    particles.push({
      x: 0,
      y: height - 20,
      angle: -Math.PI / 4 + (Math.random() - 0.5) * 0.4,
      speed: Math.random() * 18 + 12,
      r: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 1,
      decay: Math.random() * 0.015 + 0.008,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 12
    });
  }

  // Right corner launch
  for (let i = 0; i < 80; i++) {
    particles.push({
      x: width,
      y: height - 20,
      angle: -3 * Math.PI / 4 + (Math.random() - 0.5) * 0.4,
      speed: Math.random() * 18 + 12,
      r: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 1,
      decay: Math.random() * 0.015 + 0.008,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 12
    });
  }

  const update = () => {
    ctx.clearRect(0, 0, width, height);
    let active = false;

    particles.forEach((p) => {
      if (p.opacity > 0) {
        active = true;
        const vx = Math.cos(p.angle) * p.speed;
        const vy = Math.sin(p.angle) * p.speed + 0.35; // gravity
        
        p.x += vx;
        p.y += vy;
        p.speed *= 0.97; // air resistance
        p.opacity -= p.decay;
        p.rotation += p.rotationSpeed;

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        ctx.restore();
      }
    });

    if (active) {
      requestAnimationFrame(update);
    } else {
      document.body.removeChild(canvas);
    }
  };

  update();
};

export const QuestView = ({ step, isCompleted, onComplete, addPoints, activeIdx = 0, totalSteps = 0 }) => {
  const [userAnswer, setUserAnswer] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'success' | 'error'
  const [showHint, setShowHint] = useState(false);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    setUserAnswer('');
    setStatus(isCompleted ? 'success' : 'idle');
    setShowHint(false);
    setShake(false);
  }, [step.id, isCompleted]);

  // Parse or dynamically generate choices for the multiple-choice cards
  let questOptions = [];
  if (step.options) {
    if (Array.isArray(step.options)) {
      questOptions = step.options;
    } else if (typeof step.options === 'string') {
      questOptions = step.options.split(',').map(o => o.trim()).filter(Boolean);
    }
  }

  // Fallback choices generator if they are empty
  if (questOptions.length === 0) {
    const correctNum = parseFloat(step.correct_answer);
    if (!isNaN(correctNum)) {
      questOptions = [
        step.correct_answer,
        String(correctNum + 10),
        String(correctNum - 5),
        String(correctNum * 2)
      ];
    } else {
      questOptions = [
        step.correct_answer,
        "Неверно 1",
        "Неверно 2",
        "Неверно 3"
      ];
    }

    // Deterministic shuffle using a simple seed based on step ID
    let seed = 0;
    for (let i = 0; i < step.id.length; i++) {
      seed += step.id.charCodeAt(i);
    }
    questOptions.sort((a, b) => {
      const keyA = (parseFloat(a) || 0) + seed;
      const keyB = (parseFloat(b) || 0) + seed;
      return (keyA % 3) - (keyB % 3);
    });

    // Enforce that correct answer is present
    if (!questOptions.includes(step.correct_answer)) {
      questOptions[0] = step.correct_answer;
    }
  }

  const getQuestionText = () => {
    return step.question || step.question_ru || '';
  };

  const getHintText = () => {
    return step.hint || step.hint_ru || '';
  };

  const handleCheck = (e) => {
    e.preventDefault();
    if (!userAnswer) {
      toast.error('Пожалуйста, выберите один из вариантов!');
      return;
    }

    const cleanedUser = userAnswer.trim().toLowerCase();
    const cleanedCorrect = step.correct_answer.trim().toLowerCase();

    if (cleanedUser === cleanedCorrect) {
      setStatus('success');
      if (!isCompleted) {
        addPoints(step.points || 10);
      }
      triggerConfetti();
    } else {
      setStatus('error');
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  const shakeAnimation = {
    shake: {
      x: [0, -10, 10, -10, 10, -5, 5, 0],
      transition: { duration: 0.4 }
    },
    default: { x: 0 }
  };

  return (
    <motion.div 
      animate={shake ? "shake" : "default"}
      variants={shakeAnimation}
      className={`bg-white dark:bg-slate-800 border rounded-3xl p-6 sm:p-8 shadow-md transition-all duration-300 ${
        status === 'error' ? 'border-red-500 bg-red-50/5 dark:bg-red-950/5' : ''
      } ${
        status === 'success' ? 'border-emerald-500 dark:border-emerald-600 bg-emerald-50/5 dark:bg-emerald-950/10 shadow-lg shadow-emerald-500/10' : 'border-slate-200 dark:border-slate-700'
      }`}
    >
      {/* 1. Level progress indicator at the top */}
      {totalSteps > 0 && (
        <div className="mb-6 space-y-1.5 text-left">
          <div className="flex justify-between items-center text-xs font-black text-slate-400 dark:text-slate-555 uppercase tracking-widest">
            <span>Прогресс уровня</span>
            <span>Шаг {activeIdx + 1} из {totalSteps}</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-700 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-blue-600 h-full rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(37,99,235,0.4)]" 
              style={{ width: `${((activeIdx + 1) / totalSteps) * 100}%` }}
            />
          </div>
        </div>
      )}
      
      {/* Header Info */}
      <div className="flex justify-between items-center mb-6">
        <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
          Квест-Задача
        </span>
        <div className="flex items-center space-x-1.5 text-yellow-600 dark:text-yellow-450 font-bold text-sm bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-100 dark:border-yellow-900/30 px-3 py-1 rounded-xl">
          <Trophy className="h-4.5 w-4.5 fill-yellow-500 text-yellow-500" />
          <span>+{step.points || 10} XP</span>
        </div>
      </div>

      {/* Quest Statement */}
      <motion.div 
        key={step.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="prose max-w-none text-xl sm:text-2xl text-slate-800 dark:text-slate-100 font-serif leading-relaxed mb-8 text-left font-medium"
      >
        <MathText text={getQuestionText()} />
      </motion.div>

      {/* Choice Options List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
        {questOptions.map((opt, idx) => {
          const isSelected = userAnswer === opt;
          
          let cardStyle = "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-800 dark:text-slate-200 hover:border-slate-350 dark:hover:border-slate-600";
          if (status === 'success' && isSelected) {
            cardStyle = "border-emerald-500 bg-emerald-50/10 text-emerald-800 dark:text-emerald-300 dark:border-emerald-600 dark:bg-emerald-950/20";
          } else if (status === 'error' && isSelected) {
            cardStyle = "border-red-500 bg-red-50/10 text-red-800 dark:text-red-300 dark:border-red-600 dark:bg-red-950/20";
          } else if (isSelected) {
            cardStyle = "border-blue-600 bg-blue-50/10 text-blue-800 dark:text-blue-300 dark:border-blue-500 dark:bg-blue-950/20";
          }

          return (
            <motion.div
              key={idx}
              whileHover={status !== 'success' ? { y: -4, scale: 1.015, boxShadow: "0 12px 20px -8px rgba(0, 0, 0, 0.08)" } : {}}
              whileTap={status !== 'success' ? { scale: 0.985 } : {}}
              onClick={() => {
                if (status !== 'success') {
                  setUserAnswer(opt);
                  setStatus('idle');
                }
              }}
              className={`border-2 rounded-2xl p-5 cursor-pointer text-left transition-colors duration-200 flex items-center justify-between shadow-sm select-none ${cardStyle}`}
            >
              <span className="font-bold text-base sm:text-lg">{opt}</span>
              <div className={`h-5.5 w-5.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                isSelected 
                  ? 'border-blue-600 dark:border-blue-500 bg-blue-600 dark:bg-blue-500' 
                  : 'border-slate-300 dark:border-slate-700'
              }`}>
                {isSelected && <div className="h-2 w-2 rounded-full bg-white" />}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Answer Verification Button */}
      {status !== 'success' && (
        <button
          type="button"
          onClick={handleCheck}
          disabled={!userAnswer}
          className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-md hover:shadow-lg active:scale-98 transition-all flex items-center justify-center space-x-2 text-base uppercase tracking-wider disabled:opacity-50 disabled:pointer-events-none mt-6"
        >
          <span>Проверить ответ</span>
        </button>
      )}

      {/* Error and Success Feedbacks */}
      {status === 'error' && (
        <div className="flex items-center space-x-2 text-red-750 dark:text-red-300 font-semibold text-sm bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 p-3.5 rounded-xl text-left mt-4 animate-fadeIn">
          <XCircle className="h-5 w-5 shrink-0 text-red-500" />
          <span>Ответ неверный. Попробуйте еще раз или воспользуйтесь подсказкой!</span>
        </div>
      )}

      {/* Success State view */}
      <AnimatePresence>
        {status === 'success' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6 text-left mt-6"
          >
            <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300 p-4 rounded-xl flex items-center space-x-3">
              <div className="h-10 w-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <Sparkles className="h-6 w-6 animate-pulse" />
              </div>
              <div>
                <h4 className="font-extrabold text-base">Великолепная работа! Ответ верный!</h4>
                <p className="text-xs font-semibold text-emerald-600/90 dark:text-emerald-400 mt-0.5">
                  Вы заработали +{step.points || 10} очков опыта (XP)!
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={onComplete}
                className="flex items-center space-x-2 bg-emerald-600 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 hover:shadow-emerald-500/30 active:scale-98 transition-all text-base uppercase tracking-wider"
              >
                <span>Следующий шаг</span>
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hints Accordion */}
      {status !== 'success' && getHintText() && (
        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700 text-left">
          {!showHint ? (
            <button
              onClick={() => setShowHint(true)}
              className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-450 dark:text-slate-555 hover:text-slate-655 dark:hover:text-slate-350 transition-colors uppercase tracking-wider"
            >
              <HelpCircle className="h-4.5 w-4.5" />
              <span>Показать подсказку</span>
            </button>
          ) : (
            <div className="bg-yellow-50/50 dark:bg-yellow-950/20 border border-yellow-100 dark:border-yellow-900/30 rounded-xl p-4 text-sm text-yellow-850 dark:text-yellow-250 leading-relaxed relative animate-fadeIn">
              <h5 className="font-bold text-xs uppercase tracking-wider text-yellow-600 dark:text-yellow-500 mb-1.5">
                Подсказка
              </h5>
              <MathText text={getHintText()} className="text-yellow-850 dark:text-yellow-250" />
              <button
                onClick={() => setShowHint(false)}
                className="absolute top-4 right-4 text-xs font-semibold text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-300"
              >
                Скрыть
              </button>
            </div>
          )}
        </div>
      )}

    </motion.div>
  );
};

export default QuestView;
