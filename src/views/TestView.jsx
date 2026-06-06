import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import MathText from '../components/MathText';
import { CheckCircle2, XCircle, Trophy, Sparkles, ChevronRight, RotateCcw, Award } from 'lucide-react';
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

export const TestView = ({ step, isCompleted, onComplete, addPoints }) => {
  const questions = step.questions || [];
  
  // State variables
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // key: questionIndex, value: selectedOption
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [wrongQuestions, setWrongQuestions] = useState([]);

  // Reset when step changes
  useEffect(() => {
    setCurrentQuestionIdx(0);
    setAnswers({});
    setIsSubmitted(isCompleted);
    if (isCompleted) {
      setScore(questions.length);
      setWrongQuestions([]);
    } else {
      setScore(0);
      setWrongQuestions([]);
    }
  }, [step.id]);

  if (questions.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 rounded-2xl p-8 text-center text-gray-500">
        В тесте нет вопросов.
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIdx];
  const selectedAnswer = answers[currentQuestionIdx];

  // Choices options parser
  let questOptions = [];
  if (currentQuestion?.options) {
    if (Array.isArray(currentQuestion.options)) {
      questOptions = currentQuestion.options;
    } else if (typeof currentQuestion.options === 'string') {
      questOptions = currentQuestion.options.split(',').map(o => o.trim()).filter(Boolean);
    }
  }

  const handleSelectOption = (opt) => {
    if (isSubmitted) return;
    setAnswers({
      ...answers,
      [currentQuestionIdx]: opt
    });
  };

  const handleNext = () => {
    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx(currentQuestionIdx - 1);
    }
  };

  const handleSubmitTest = () => {
    // Verify all questions are answered
    if (Object.keys(answers).length < questions.length) {
      toast.error("Пожалуйста, ответьте на все вопросы перед завершением теста!");
      return;
    }

    let calculatedScore = 0;
    const wrong = [];

    questions.forEach((q, idx) => {
      const userAnswer = answers[idx]?.trim().toLowerCase();
      const correct = q.correct?.trim().toLowerCase();
      if (userAnswer === correct) {
        calculatedScore++;
      } else {
        wrong.push(idx);
      }
    });

    setScore(calculatedScore);
    setWrongQuestions(wrong);
    setIsSubmitted(true);

    if (calculatedScore === questions.length) {
      triggerConfetti();
      toast.success("Отлично! Вы ответили верно на все вопросы!");
      if (!isCompleted) {
        addPoints(step.points || 50);
      }
    } else {
      toast.error(`Тест завершен. Верных ответов: ${calculatedScore} из ${questions.length}`);
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentQuestionIdx(0);
    setIsSubmitted(false);
    setScore(0);
    setWrongQuestions([]);
  };

  return (
    <div className="bg-white dark:bg-slate-800/95 border border-gray-200 dark:border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-md transition-all duration-300 text-slate-900 dark:text-slate-100">
      
      {/* Upper Status Header */}
      <div className="flex justify-between items-center mb-6">
        <span className="bg-brand-primary dark:bg-blue-900/40 text-white dark:text-blue-200 text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider">
          Итоговый Тест
        </span>
        <div className="flex items-center space-x-1.5 text-yellow-600 dark:text-yellow-450 font-bold text-sm bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-100 dark:border-yellow-900/30 px-3 py-1 rounded-xl">
          <Trophy className="h-4.5 w-4.5 fill-yellow-500 text-yellow-500" />
          <span>+{step.points || 50} XP</span>
        </div>
      </div>

      {!isSubmitted ? (
        // --- TEST PASSING MODE ---
        <div className="space-y-6">
          {/* Question Index Progress */}
          <div className="space-y-2 text-left">
            <div className="flex justify-between items-center text-xs font-bold text-gray-400 dark:text-slate-300 uppercase tracking-widest">
              <span>Вопрос {currentQuestionIdx + 1} из {questions.length}</span>
              <span>{Math.round((Object.keys(answers).length / questions.length) * 100)}% заполнено</span>
            </div>
            <div className="w-full bg-gray-100 dark:bg-gray-900 border border-gray-200/40 dark:border-gray-700 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-brand-primary h-full rounded-full transition-all duration-300"
                style={{ width: `${((currentQuestionIdx + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question Body */}
          <div className="text-left py-4">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white leading-relaxed">
              <MathText text={currentQuestion?.question || ''} className="text-gray-900 dark:text-white font-bold" />
            </h3>
          </div>

          {/* Choice Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {questOptions.map((opt, idx) => {
              const isSelected = selectedAnswer === opt;
              const cardStyle = isSelected
                ? "border-brand-primary bg-blue-50/10 text-brand-primary dark:border-blue-500 dark:bg-blue-950/20"
                : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/50 text-gray-800 dark:text-slate-100 hover:border-gray-300 dark:hover:border-gray-600";

              return (
                <motion.div
                  key={idx}
                  whileHover={{ y: -3, scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleSelectOption(opt)}
                  className={`border-2 rounded-2xl p-4 sm:p-5 cursor-pointer text-left transition-all duration-200 flex items-center justify-between shadow-sm select-none ${cardStyle}`}
                >
                  <span className={`font-semibold text-base ${isSelected ? 'text-brand-primary dark:text-white font-extrabold' : 'text-gray-800 dark:text-white'}`}>
                    <MathText text={opt} className={isSelected ? 'text-brand-primary dark:text-white font-extrabold' : 'text-gray-800 dark:text-white'} />
                  </span>
                  <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    isSelected 
                      ? 'border-brand-primary dark:border-blue-500 bg-brand-primary dark:bg-blue-500' 
                      : 'border-gray-300 dark:border-gray-700'
                  }`}>
                    {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Action Navigation Buttons */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-100 dark:border-gray-700">
            <button
              onClick={handlePrev}
              disabled={currentQuestionIdx === 0}
              className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 font-bold text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-30 transition-all select-none"
            >
              Предыдущий
            </button>

            {currentQuestionIdx < questions.length - 1 ? (
              <button
                onClick={handleNext}
                disabled={!selectedAnswer}
                className="px-5 py-2.5 rounded-xl bg-brand-primary text-white font-bold text-sm hover:bg-blue-700 disabled:opacity-50 transition-all select-none"
              >
                Следующий
              </button>
            ) : (
              <button
                onClick={handleSubmitTest}
                disabled={Object.keys(answers).length < questions.length}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 disabled:opacity-50 transition-all select-none shadow-md"
              >
                Завершить тест
              </button>
            )}
          </div>
        </div>
      ) : (
        // --- SUMMARY RESULT VIEW ---
        <div className="space-y-6 text-center py-6">
          <div className="flex justify-center">
            {score === questions.length ? (
              <div className="h-20 w-20 bg-emerald-100 dark:bg-emerald-950/30 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <Award className="h-12 w-12" />
              </div>
            ) : (
              <div className="h-20 w-20 bg-yellow-100 dark:bg-yellow-950/30 rounded-full flex items-center justify-center text-yellow-600 dark:text-yellow-450">
                <Sparkles className="h-10 w-10" />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white">
              {score === questions.length ? "Потрясающий результат!" : "Тест завершен"}
            </h3>
            <p className="text-sm font-semibold text-gray-500 dark:text-slate-200">
              Вы ответили правильно на <span className="text-brand-primary dark:text-blue-400 font-extrabold text-base">{score}</span> из <span className="font-bold text-base text-slate-800 dark:text-white">{questions.length}</span> вопросов
            </p>
          </div>

          {score === questions.length ? (
            <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 p-4 rounded-2xl max-w-md mx-auto text-left flex items-start space-x-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-emerald-800 dark:text-emerald-300">Модуль успешно завершен!</h4>
                <p className="text-xs font-semibold text-emerald-600/90 dark:text-emerald-255 mt-1">
                  Вы отлично усвоили материал и получили +{step.points || 50} XP. Теперь вы можете переходить к следующему модулю.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-yellow-55/40 dark:bg-yellow-950/10 border border-yellow-100 dark:border-yellow-900/20 p-4 rounded-2xl max-w-md mx-auto text-left space-y-2">
              <div className="flex items-start space-x-3">
                <XCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-yellow-800 dark:text-yellow-450">Есть ошибки</h4>
                  <p className="text-xs font-semibold text-yellow-600/90 dark:text-yellow-255 mt-1">
                    Чтобы получить максимальное количество очков и закрепить знания на 100%, рекомендуем пройти тест заново.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="flex justify-center items-center space-x-4 pt-6 border-t border-gray-100 dark:border-gray-700">
            {score < questions.length && (
              <button
                onClick={handleRetry}
                className="inline-flex items-center space-x-1.5 px-5 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold hover:bg-gray-50 dark:hover:bg-gray-700 active:scale-95 transition-all text-sm uppercase tracking-wider"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Пройти еще раз</span>
              </button>
            )}

            <button
              onClick={onComplete}
              className="inline-flex items-center space-x-1.5 px-6 py-3 bg-brand-primary text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 active:scale-95 transition-all text-sm uppercase tracking-wider"
            >
              <span>{score === questions.length ? "Завершить уровень" : "Продолжить"}</span>
              <ChevronRight className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default TestView;
