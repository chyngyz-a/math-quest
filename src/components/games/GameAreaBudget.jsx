import React, { useState } from 'react';
import { ChevronRight, ArrowLeft, Trophy, Paintbrush, ShoppingCart } from 'lucide-react';

export const GameAreaBudget = ({ onComplete, onBack }) => {
  const [buckets, setBuckets] = useState(0); // Count of purchased buckets
  const [status, setStatus] = useState('playing'); // 'playing', 'error', 'success'

  const roomWidth = 5;
  const roomLength = 4;
  const roomArea = roomWidth * roomLength; // 20 sq.m.
  const bucketCoverage = 8; // covers 8 sq.m.

  const handleAddBucket = () => {
    if (status === 'success') return;
    setBuckets(prev => Math.min(10, prev + 1));
  };

  const handleRemoveBucket = () => {
    if (status === 'success') return;
    setBuckets(prev => Math.max(0, prev - 1));
  };

  const handleConfirm = () => {
    if (status === 'success') return;
    
    // Correct answer is 3 buckets (2 covers 16, need 3 to cover 20)
    if (buckets === 3) {
      setStatus('success');
    } else {
      setStatus('error');
      setTimeout(() => {
        setStatus('playing');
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
          Уровень 4: Площадь и Бюджет
        </span>
      </div>

      {/* Intro */}
      <div className="space-y-2">
        <h3 className="text-xl sm:text-2xl font-serif font-extrabold text-white">
          Ремонт мечты
        </h3>
        <p className="text-xs sm:text-sm text-slate-450 leading-relaxed max-w-2xl">
          Перед вами прямоугольная комната размером <strong>5м × 4м</strong>.
          У вас есть краска для пола: одно ведро покрывает <strong>8 кв.м.</strong> площади.
          Кликните по ведру краски нужное число раз, чтобы купить оптимальное количество банок, и нажмите <strong>«Подтвердить покупку»</strong>!
        </p>
      </div>

      {/* Interactive Renovation Screen */}
      <div className="bg-slate-950 border border-slate-850 rounded-2xl p-6 flex flex-col lg:flex-row items-center justify-around gap-8 min-h-[320px] overflow-hidden">
        
        {/* Room 2D Plan */}
        <div className="flex flex-col items-center space-y-3 shrink-0">
          <span className="text-xs font-bold text-slate-400">Ширина комнаты: {roomWidth} м</span>
          <div 
            className={`w-52 h-44 border-4 border-slate-700 bg-slate-900 rounded-xl relative flex items-center justify-center transition-all duration-300 shadow-md ${
              status === 'success' 
                ? 'bg-blue-500/80 border-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.4)]' 
                : status === 'error'
                ? 'border-red-500 shadow-[0_0_25px_rgba(239,68,68,0.2)] animate-pulse'
                : ''
            }`}
          >
            {/* Painted Overlay */}
            {status === 'success' && (
              <div className="absolute inset-0 bg-blue-400/35 flex items-center justify-center animate-fadeIn rounded-lg">
                <span className="text-2xl">✨ Покрашено!</span>
              </div>
            )}
            
            {/* Grids */}
            <div className="absolute inset-0 grid grid-cols-5 grid-rows-4 opacity-15 pointer-events-none">
              {Array.from({ length: 20 }).map((_, i) => (
                <div key={i} className="border border-slate-500" />
              ))}
            </div>

            <div className="text-center font-mono z-10">
              <p className="text-sm text-slate-450 font-bold">Длина: {roomLength} м</p>
              <h4 className="text-lg font-black text-white mt-1">S = {roomArea} м²</h4>
            </div>
          </div>
          <span className="text-[10px] text-slate-500 font-bold uppercase">План комнаты 5м × 4м</span>
        </div>

        {/* Purchase Shelf */}
        <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Paintbrush className="h-5 w-5 text-blue-400" />
              <span className="text-xs font-bold text-slate-350 uppercase">Банка краски (8 м²)</span>
            </div>
            <span className="text-xs text-slate-500 font-bold">Лимит: 10 банок</span>
          </div>

          {/* Bucket Clicker/Store */}
          <div className="flex items-center justify-center space-x-6 py-4 bg-slate-950/60 border border-slate-850 rounded-xl">
            {/* Paint Bucket Graphic */}
            <div 
              onClick={handleAddBucket}
              className="h-24 w-20 border-2 border-slate-700 bg-slate-850 rounded-t-xl rounded-b-2xl flex flex-col justify-between p-2 shadow-md hover:scale-105 cursor-pointer hover:border-blue-500 active:scale-95 transition-all relative group"
            >
              <div className="h-1 bg-slate-600 rounded-full w-3/4 mx-auto mt-1" />
              <div className="h-8 w-12 bg-blue-500 rounded-lg mx-auto flex items-center justify-center text-xs font-black shadow-inner">
                PAINT
              </div>
              <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest text-center mt-1">Купить</span>
            </div>

            {/* Quantity Controls */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={handleRemoveBucket}
                  className="h-8 w-8 bg-slate-800 hover:bg-slate-750 text-white rounded-lg flex items-center justify-center font-bold font-mono transition-colors"
                >
                  -
                </button>
                <span className="text-xl font-mono font-black text-blue-450 w-8 text-center">{buckets}</span>
                <button
                  type="button"
                  onClick={handleAddBucket}
                  className="h-8 w-8 bg-slate-800 hover:bg-slate-750 text-white rounded-lg flex items-center justify-center font-bold font-mono transition-colors"
                >
                  +
                </button>
              </div>
              <p className="text-[9px] text-slate-500 text-center font-bold">
                Покрывает: {buckets * bucketCoverage} м²
              </p>
            </div>
          </div>

          {/* Cart display */}
          <div className="flex flex-wrap gap-1.5 min-h-[40px] p-2.5 bg-slate-950/40 rounded-xl border border-slate-850/65">
            {buckets === 0 ? (
              <span className="text-[10px] text-slate-600 italic font-medium my-auto mx-auto flex items-center space-x-1.5">
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>Корзина пуста</span>
              </span>
            ) : (
              Array.from({ length: buckets }).map((_, i) => (
                <div key={i} className="h-7 w-6 bg-blue-500 rounded-sm border border-blue-600 flex items-center justify-center text-xs font-black text-slate-950 shadow-sm animate-fadeIn">
                  🪣
                </div>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full py-3 bg-gradient-to-r from-blue-650 to-indigo-650 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-500/10 uppercase tracking-widest font-mono"
          >
            Подтвердить покупку
          </button>
        </div>
      </div>

      {/* Footer / Feedback */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
        <div>
          {status === 'success' ? (
            <div className="flex items-center space-x-2 text-emerald-450">
              <Trophy className="h-5 w-5 fill-emerald-500/10" />
              <span className="text-sm font-extrabold">Отличный расчет! 3 ведра покроют 24 кв.м. (20 м² пола + остаток).</span>
            </div>
          ) : status === 'error' ? (
            <span className="text-sm font-bold text-red-400">Неверное количество банок! Посчитайте остатки площади.</span>
          ) : (
            <span className="text-xs text-slate-400 font-medium">Подсказка: площадь пола равна {roomArea} м². Каждая банка покрывает {bucketCoverage} м².</span>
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

export default GameAreaBudget;
