import React, { useState } from 'react';
import { ChevronRight, ArrowLeft, Trophy } from 'lucide-react';

export const GameProportions = ({ onComplete, onBack }) => {
  const [flour, setFlour] = useState(600); // Slider state: default 600g
  const [isBaked, setIsBaked] = useState(false);

  const targetFlour = 1050; // flour for 7 portions: (300 / 2) * 7 = 1050
  const currentPortions = Math.round((flour / 150) * 10) / 10; // 1 portion = 150g flour
  
  // Calculate visual scale of pizza based on flour amount
  // 1050g represents the target size
  const pizzaScale = Math.min(1.4, Math.max(0.6, flour / 900));

  const handleBake = () => {
    if (flour === targetFlour) {
      setIsBaked(true);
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
          Уровень 3: Пропорции Пиццы
        </span>
      </div>

      {/* Intro */}
      <div className="space-y-2">
        <h3 className="text-xl sm:text-2xl font-serif font-extrabold text-white">
          Шеф-повар Итальянской Пиццерии
        </h3>
        <p className="text-xs sm:text-sm text-slate-450 leading-relaxed max-w-2xl">
          Рецепт гласит: <strong>«На 2 порции пиццы требуется 300 грамм муки»</strong>.
          К вам пришла компания из <strong>7 человек</strong>. Настройте ползунок так, чтобы отмерить точное количество муки в граммах для приготовления нужного объема теста!
        </p>
      </div>

      {/* Interactive Cooking Stage */}
      <div className="bg-slate-950 border border-slate-850 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-around gap-8 min-h-[300px] overflow-hidden relative">
        {/* Visual Pizza Display */}
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="h-48 w-48 flex items-center justify-center relative">
            {/* Animated Pizza Circle */}
            <div 
              style={{ transform: `scale(${pizzaScale})` }}
              className={`h-36 w-36 bg-amber-500 border-8 border-amber-600 rounded-full flex items-center justify-center relative transition-transform duration-300 shadow-lg ${
                isBaked ? 'animate-pulse shadow-[0_0_20px_rgba(245,158,11,0.5)] border-red-700 bg-amber-650' : ''
              }`}
            >
              {/* Pizza Slices lines */}
              <div className="absolute inset-0 border border-amber-650/40 rounded-full" />
              <div className="absolute top-0 bottom-0 left-1/2 border-l border-amber-750/30" />
              <div className="absolute left-0 right-0 top-1/2 border-t border-amber-750/30" />
              <div className="absolute inset-4 border border-dashed border-red-500/20 rounded-full" />
              
              {/* Pepperoni Slices */}
              <div className="absolute top-6 left-12 w-4 h-4 bg-red-600 rounded-full border border-red-750" />
              <div className="absolute top-12 left-6 w-4 h-4 bg-red-600 rounded-full border border-red-750" />
              <div className="absolute top-10 right-8 w-4 h-4 bg-red-600 rounded-full border border-red-750" />
              <div className="absolute bottom-10 left-10 w-4 h-4 bg-red-600 rounded-full border border-red-750" />
              <div className="absolute bottom-8 right-12 w-4 h-4 bg-red-600 rounded-full border border-red-750" />
              <div className="absolute center w-4 h-4 bg-red-600 rounded-full border border-red-750" />
            </div>
          </div>
          <span className="text-xs font-bold text-slate-400">
            Размер пиццы: {currentPortions} порций
          </span>
        </div>

        {/* Control Box */}
        <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase">Ингредиент: Мука</span>
            <span className="text-lg font-mono font-black text-blue-400">{flour} г</span>
          </div>

          {/* Slider input */}
          <div className="space-y-2">
            <input 
              type="range" 
              min={150} 
              max={1500} 
              step={50}
              value={flour}
              disabled={isBaked}
              onChange={(e) => setFlour(Number(e.target.value))}
              className="w-full accent-blue-500 bg-slate-950 h-2 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-bold text-slate-500 font-mono">
              <span>150 г (1 порция)</span>
              <span>750 г</span>
              <span>1500 г (10 порций)</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleBake}
            disabled={flour !== targetFlour || isBaked}
            className={`w-full py-3 rounded-xl font-bold uppercase tracking-wider text-xs transition-all ${
              flour === targetFlour && !isBaked
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 shadow-md shadow-amber-500/20 cursor-pointer'
                : isBaked
                ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/20'
                : 'bg-slate-950 text-slate-600 border border-slate-850 cursor-not-allowed'
            }`}
          >
            {isBaked ? 'Пицца Испечена! 🍕' : 'Испечь пиццу'}
          </button>
        </div>
      </div>

      {/* Footer / Feedback */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
        <div>
          {isBaked ? (
            <div className="flex items-center space-x-2 text-emerald-450">
              <Trophy className="h-5 w-5 fill-emerald-500/10" />
              <span className="text-sm font-extrabold">Отличная пропорция! На 7 человек нужно ровно 1050 грамм муки.</span>
            </div>
          ) : flour === targetFlour ? (
            <span className="text-sm font-bold text-amber-400 animate-pulse">Идеальный баланс! Нажмите кнопку «Испечь пиццу».</span>
          ) : (
            <span className="text-xs text-slate-400 font-medium">Перемещайте ползунок. Ваша цель — найти количество муки для 7 порций.</span>
          )}
        </div>

        {isBaked && (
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

export default GameProportions;
