import React from 'react';
import { Check, Play, ExternalLink } from 'lucide-react';

const getYouTubeInfo = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    return {
      embedUrl: `https://www.youtube.com/embed/${match[2]}?rel=0&showinfo=0`,
      originalUrl: `https://www.youtube.com/watch?v=${match[2]}`
    };
  }
  return null;
};

export const VideoView = ({ step, isCompleted, onComplete }) => {
  const rawVideoUrl = step.video_url || step.videoUrl;
  const ytInfo = getYouTubeInfo(rawVideoUrl);

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 transition-colors duration-300">
      
      {/* Video Container (16:9 Aspect Ratio) */}
      <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-inner border border-gray-100 dark:border-gray-900">
        {ytInfo ? (
          <iframe
            src={ytInfo.embedUrl}
            title="Video Lesson"
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : rawVideoUrl ? (
          <iframe
            src={rawVideoUrl}
            title="Video Lesson"
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 space-y-2">
            <Play className="h-12 w-12 text-gray-400 animate-pulse" />
            <span className="font-semibold text-sm">Видеофайл недоступен</span>
          </div>
        )}
      </div>

      {ytInfo && (
        <div className="flex justify-start items-center">
          <a
            href={ytInfo.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Не воспроизводится? Открыть на YouTube</span>
          </a>
        </div>
      )}

      {/* Video Description */}
      {step.content && (
        <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-700/50 text-left">
          <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Описание видеоурока</h4>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 leading-relaxed">
            {step.content}
          </p>
        </div>
      )}

      {/* Completion Button */}
      <div className="pt-6 border-t border-gray-100 dark:border-gray-700 flex justify-end">
        <button
          onClick={onComplete}
          className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-bold transition-all duration-200 ${
            isCompleted
              ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/40 cursor-default'
              : 'bg-brand-primary text-white hover:bg-blue-700 hover:shadow-md active:scale-98'
          }`}
        >
          <Check className="h-5 w-5" />
          <span>{isCompleted ? 'Пройдено' : 'Завершить просмотр'}</span>
        </button>
      </div>

    </div>
  );
};

export default VideoView;
