import React, { useState, useEffect } from 'react';
import { Trophy, ArrowLeft, RotateCcw, Zap } from 'lucide-react';

export const GameSpeedTime = ({ onComplete, onBack }) => {
  const [answer, setAnswer] = useState('');
  const [status, setStatus] = useState('playing'); // 'playing', 'error', 'success', 'animating', 'finished'
  const [blueOffset, setBlueOffset] = useState(0); // visual position offset
  const [redOffset, setRedOffset] = useState(0);

  const handleConfirm = (e) => {
    e.preventDefault();
    if (status !== 'playing') return;

    if (answer.trim() === '1') {
      setStatus('animating');
    } else {
      setStatus('error');
      setTimeout(() => {
        setStatus('playing');
        setAnswer('');
      }, 1500);
    }
  };

  useEffect(() => {
    if (status === 'animating') {
      // Animate cars on the track.
      // Red car is faster (80 km/h), blue is slower (60 km/h)
      // We will increment offsets progressively.
      let frame = 0;
      const interval = setInterval(() => {
        frame += 1;
        setRedOffset(prev => Math.min(85, prev + 2.5)); // Red advances faster
        setBlueOffset(prev => Math.min(65, prev + 1.8)); // Blue advances slower

        if (frame >= 40) {
          clearInterval(interval);
          setStatus('finished');
        }
      }, 80);

      return () => clearInterval(interval);
    }
  }, [status]);

  const handleReset = () => {
    setAnswer('');
    setStatus('playing');
    setBlueOffset(0);
    setRedOffset(0);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 text-white text-left animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-xs font-bold text-blue-400 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Назад к карте</span>
        </button>
        <span className="bg-blue-500/10 text-blue-400 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider font-mono">
          Уровень 5: Великая гонка
        </span>
      </div>

      {/* Intro */}
      <div className="space-y-2">
        <h3 className="text-xl sm:text-2xl font-serif font-extrabold text-white">
          Скорость и Расстояние
        </h3>
        <p className="text-xs sm:text-sm text-slate-450 leading-relaxed max-w-2xl">
          Две гоночные машинки стартуют одновременно. Расстояние до финиша — <strong>240 км</strong>. 
          Синяя машинка едет со скоростью <strong>60 км/ч</strong>, а красная — <strong>80 км/ч</strong>.
          Вычислите: <strong>на сколько часов красная машинка приедет быстрее?</strong>
        </p>
      </div>

      {/* Race Track Canvas */}
      <div className="bg-slate-950 border border-slate-850 rounded-2xl p-6 min-h-[220px] flex flex-col justify-around relative overflow-hidden">
        
        {/* Finish Line Checkered Banner */}
        <div className="absolute right-12 top-0 bottom-0 w-2.5 bg-repeat bg-contain opacity-40" 
             style={{ backgroundImage: 'linear-gradient(45deg, #fff 25%, transparent 25%), linear-gradient(-45deg, #fff 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #fff 75%), linear-gradient(-45deg, transparent 75%, #fff 75%)', backgroundSize: '10px 10px' }} />

        {/* Track 1: Red Car */}
        <div className="space-y-1.5 relative border-b border-slate-800/50 pb-4">
          <span className="text-[9px] text-red-500 font-bold uppercase tracking-wider">Красный трек (80 км/ч)</span>
          <div className="h-10 bg-slate-900 border border-slate-850 rounded-lg relative flex items-center">
            {/* Animated Car */}
            <div 
              style={{ left: `${redOffset}%` }}
              className="absolute text-2xl transition-all duration-300 ease-out select-none flex items-center space-x-1.5"
            >
              <span>🏎️</span>
              {status === 'animating' && <Zap className="h-3 w-3 text-red-500 animate-pulse fill-red-500" />}
            </div>
          </div>
        </div>

        {/* Track 2: Blue Car */}
        <div className="space-y-1.5 relative pt-2">
          <span className="text-[9px] text-blue-500 font-bold uppercase tracking-wider">Синий трек (60 км/ч)</span>
          <div className="h-10 bg-slate-900 border border-slate-850 rounded-lg relative flex items-center">
            {/* Animated Car */}
            <div 
              style={{ left: `${blueOffset}%` }}
              className="absolute text-2xl transition-all duration-300 ease-out select-none"
            >
              🚙
            </div>
          </div>
        </div>
      </div>

      {/* Answer Form / End Status */}
      <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        
        {status === 'finished' ? (
          <div className="flex items-center space-x-3 text-emerald-450 animate-fadeIn">
            <Trophy className="h-8 w-8 text-yellow-500 fill-yellow-500/20 animate-bounce" />
            <div>
              <h4 className="font-extrabold text-base text-white">Поздравляем! Квест полностью пройден!</h4>
              <p className="text-xs text-slate-400 mt-0.5">Красная машина приехала за 3 часа, а синяя за 4 часа. Разница — 1 час.</p>
            </div>
          </div>
        ) : status === 'animating' ? (
          <div className="flex items-center space-x-2 text-blue-400">
            <span className="animate-spin text-lg">🏁</span>
            <span className="text-sm font-extrabold font-mono">Гонка в процессе... Вычисляем результаты...</span>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="w-full flex flex-col sm:flex-row items-end gap-4">
            <div className="flex-1 space-y-1">
              <label htmlFor="answer" className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Ваш ответ (разница в часах):</label>
              <input 
                id="answer"
                type="number"
                value={answer}
                disabled={status === 'error'}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Например, 2"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={!answer || status === 'error'}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs uppercase tracking-widest font-mono transition-colors shadow-md shadow-blue-500/20 shrink-0"
            >
              Подтвердить ответ
            </button>
          </form>
        )}

        {status === 'error' && (
          <span className="text-sm font-bold text-red-400 animate-pulse">
            Неверный ответ! Перепроверьте формулы (t = S / v).
          </span>
        )}

        {status === 'finished' && (
          <div className="flex items-center space-x-3 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="p-3 bg-slate-800 hover:bg-slate-750 rounded-xl text-slate-400 hover:text-white transition-colors"
              title="Запустить заново"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              onClick={onComplete}
              className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600 text-slate-950 font-black rounded-xl text-xs uppercase tracking-widest font-mono transition-all shadow-md shadow-yellow-500/20"
            >
              Завершить квест
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameSpeedTime;
