import React, { useState } from 'react';
import { ChevronRight, ArrowLeft, Trophy } from 'lucide-react';

export const GameScale = ({ onComplete, onBack }) => {
  const [selected, setSelected] = useState(null); // 'A', 'B', 'V'
  const [status, setStatus] = useState('playing'); // 'playing', 'error', 'success'

  const mountains = [
    {
      id: 'A',
      name: 'Гора А',
      mapDist: '5 см',
      scale: '1:100 000',
      calc: '5 * 100 000 см = 500 000 см = 5 км',
      height: 5000,
      visualHeight: 'h-40 sm:h-48',
      color: 'from-slate-500 to-slate-700',
    },
    {
      id: 'B',
      name: 'Гора Б',
      mapDist: '2 см',
      scale: '1:300 000',
      calc: '2 * 300 000 см = 600 000 см = 6 км',
      height: 6000,
      visualHeight: 'h-48 sm:h-56',
      color: 'from-blue-500 to-indigo-700',
    },
    {
      id: 'V',
      name: 'Гора В',
      mapDist: '8 см',
      scale: '1:50 000',
      calc: '8 * 50 000 см = 400 000 см = 4 км',
      height: 4000,
      visualHeight: 'h-32 sm:h-40',
      color: 'from-zinc-500 to-zinc-700',
    }
  ];

  const handleMountainClick = (id) => {
    if (status === 'success') return;
    setSelected(id);
    if (id === 'B') {
      setStatus('success');
    } else {
      setStatus('error');
      setTimeout(() => {
        setStatus('playing');
        setSelected(null);
      }, 1000);
    }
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
          Уровень 1: Масштаб гор
        </span>
      </div>

      {/* Intro */}
      <div className="space-y-2">
        <h3 className="text-xl sm:text-2xl font-serif font-extrabold text-white">
          Покорение Высочайшего Пика
        </h3>
        <p className="text-xs sm:text-sm text-slate-450 leading-relaxed max-w-2xl">
          Перед вами три вершины, обозначенные на топографической карте с разным масштабом.
          Вычислите реальную высоту каждой горы и <strong>нажмите на самую высокую гору</strong>, чтобы установить на ней флаг!
        </p>
      </div>

      {/* Visual Mountains Section */}
      <div className="relative bg-slate-950/80 border border-slate-850 rounded-2xl p-6 min-h-[300px] flex items-end justify-around gap-4 overflow-hidden">
        {/* Sky/Grid lines */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/10 to-transparent pointer-events-none" />
        
        {mountains.map((mt) => {
          const isSelected = selected === mt.id;
          const isCorrect = mt.id === 'B';
          let borderGlow = 'border-slate-800 hover:border-blue-500';
          let animClass = '';

          if (isSelected) {
            if (status === 'success') {
              borderGlow = 'border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]';
            } else if (status === 'error') {
              borderGlow = 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]';
              animClass = 'animate-bounce'; // Red shake/bounce effect
            }
          }

          return (
            <div
              key={mt.id}
              onClick={() => handleMountainClick(mt.id)}
              className={`flex flex-col items-center group cursor-pointer transition-all duration-300 w-32 sm:w-40 z-10 ${animClass}`}
            >
              {/* Mountain Shape */}
              <div 
                className={`w-full relative transition-all duration-300 transform group-hover:scale-105 ${mt.visualHeight} flex items-end justify-center`}
              >
                {/* SVG Mountain triangle shape */}
                <div 
                  className={`w-0 h-0 border-l-[60px] sm:border-l-[80px] border-r-[60px] sm:border-r-[80px] border-b-[160px] sm:border-b-[224px] border-l-transparent border-r-transparent transition-colors duration-300 ${
                    isSelected && status === 'success' 
                      ? 'border-b-emerald-600/80' 
                      : isSelected && status === 'error'
                      ? 'border-b-red-600/80'
                      : 'border-b-slate-700 group-hover:border-b-blue-600/80'
                  }`}
                >
                  {/* Snow Peak */}
                  <div className="w-0 h-0 border-l-[20px] sm:border-l-[25px] border-r-[20px] sm:border-r-[25px] border-b-[50px] sm:border-b-[70px] border-l-transparent border-r-transparent border-b-white absolute top-[30%] sm:top-[35%] left-1/2 transform -translate-x-1/2 opacity-90" />
                </div>
                
                {/* ID Label */}
                <span className="absolute bottom-2 text-white font-mono font-black text-lg select-none">
                  {mt.id}
                </span>

                {/* Flag when successful */}
                {isSelected && status === 'success' && (
                  <div className="absolute -top-6 text-2xl animate-bounce">🚩</div>
                )}
              </div>

              {/* Data Card */}
              <div 
                className={`mt-4 w-full bg-slate-900 border p-3 rounded-xl text-center transition-all ${borderGlow}`}
              >
                <h4 className="text-xs font-black text-slate-300">{mt.name}</h4>
                <div className="text-[10px] text-slate-400 mt-1 space-y-0.5 font-mono">
                  <p>Карта: {mt.mapDist}</p>
                  <p>Масштаб: {mt.scale}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer / Feedback */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
        <div>
          {status === 'success' ? (
            <div className="flex items-center space-x-2 text-emerald-450 animate-pulse">
              <Trophy className="h-5 w-5" />
              <span className="text-sm font-extrabold">Отлично! Верно. Гора Б = 6 км (высшая точка).</span>
            </div>
          ) : status === 'error' ? (
            <span className="text-sm font-bold text-red-400">Ошибка! Попробуйте еще раз. Решайте на черновике.</span>
          ) : (
            <span className="text-xs text-slate-400 font-medium">Подсказка: переведите сантиметры карты в реальные километры (1 км = 100 000 см).</span>
          )}
        </div>

        {status === 'success' && (
          <button
            onClick={onComplete}
            className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold rounded-xl transition-all shadow-md shadow-emerald-500/20 text-sm"
          >
            <span>Следующий уровень</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default GameScale;
