import React, { useState } from 'react';
import { ChevronRight, ArrowLeft, Trophy, Star } from 'lucide-react';

export const GamePercents = ({ onComplete, onBack }) => {
  const [selected, setSelected] = useState(null); // 1, 2, 3
  const [status, setStatus] = useState('playing'); // 'playing', 'error', 'success'

  const laptops = [
    {
      id: 1,
      name: 'Asus Vivobook Pro',
      price: 80000,
      discount: 15,
      finalPrice: 68000,
      specs: 'Ryzen 5 / 16GB RAM / 512GB SSD',
      image: '💻'
    },
    {
      id: 2,
      name: 'Lenovo Legion 5',
      price: 90000,
      discount: 25,
      finalPrice: 67500,
      specs: 'Core i5 / 16GB RAM / 512GB SSD / RTX 3050',
      image: '🎮'
    },
    {
      id: 3,
      name: 'Acer Aspire Lite',
      price: 70000,
      discount: 5,
      finalPrice: 66500,
      specs: 'Core i3 / 8GB RAM / 256GB SSD',
      image: '💼'
    }
  ];

  const handleChoose = (id) => {
    if (status === 'success') return;
    setSelected(id);
    if (id === 3) {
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
          Уровень 2: Черная Пятница
        </span>
      </div>

      {/* Intro */}
      <div className="space-y-2">
        <h3 className="text-xl sm:text-2xl font-serif font-extrabold text-white">
          Охота за лучшей ценой
        </h3>
        <p className="text-xs sm:text-sm text-slate-450 leading-relaxed max-w-2xl">
          Магазины объявили скидки в честь Черной Пятницы!
          Посчитайте итоговую стоимость каждого ноутбука с учетом скидки и <strong>выберите самый выгодный ноутбук</strong>, который обойдется дешевле всего!
        </p>
      </div>

      {/* Laptops Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
        {status === 'success' && (
          <div className="absolute inset-0 bg-emerald-500/5 pointer-events-none rounded-2xl z-0 animate-pulse" />
        )}
        
        {laptops.map((lap) => {
          const isSelected = selected === lap.id;
          let cardBorder = 'border-slate-800 hover:border-blue-500 hover:-translate-y-1';
          let badgeColor = 'bg-red-500/20 text-red-400 border border-red-500/30';
          let animClass = '';

          if (isSelected) {
            if (status === 'success') {
              cardBorder = 'border-emerald-500 shadow-[0_4px_25px_rgba(16,185,129,0.2)] bg-emerald-950/20';
            } else if (status === 'error') {
              cardBorder = 'border-red-500 shadow-[0_4px_25px_rgba(239,68,68,0.2)] bg-red-950/20';
              animClass = 'animate-shake'; // CSS shake
            }
          }

          return (
            <div
              key={lap.id}
              onClick={() => handleChoose(lap.id)}
              className={`bg-slate-950 border rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 cursor-pointer relative overflow-hidden group ${cardBorder} ${animClass} z-10`}
            >
              {/* Discount Badge */}
              <div className="absolute top-3 right-3">
                <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${badgeColor}`}>
                  -{lap.discount}%
                </span>
              </div>

              <div className="space-y-4">
                {/* Product Image Placeholder */}
                <div className="h-28 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center text-4xl select-none group-hover:scale-105 transition-transform">
                  {lap.image}
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-extrabold text-base text-white group-hover:text-blue-400 transition-colors">
                    {lap.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-semibold">{lap.specs}</p>
                </div>
              </div>

              {/* Price Details */}
              <div className="mt-6 pt-4 border-t border-slate-900/60 flex items-end justify-between">
                <div>
                  <span className="block text-[10px] text-slate-500 font-bold uppercase">Базовая цена</span>
                  <span className="text-xs text-slate-400 font-bold line-through">
                    {lap.price.toLocaleString()} сом
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] text-slate-400 font-black uppercase tracking-wider">Цена со скидкой</span>
                  <span className="text-base font-mono font-black text-blue-400 group-hover:text-blue-300">
                    ? сом
                  </span>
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
            <div className="flex items-center space-x-2 text-emerald-450">
              <Trophy className="h-5 w-5 fill-emerald-500/10" />
              <span className="text-sm font-extrabold">Ура! Верно. Acer Aspire Lite обошелся в 66 500 сом.</span>
            </div>
          ) : status === 'error' ? (
            <span className="text-sm font-bold text-red-400">Неверно! Этот ноутбук обойдется дороже.</span>
          ) : (
            <span className="text-xs text-slate-400 font-medium">Подсказка: формула итоговой цены: Цена * (1 - Скидка / 100).</span>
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

export default GamePercents;
