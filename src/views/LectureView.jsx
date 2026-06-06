import React from 'react';
import MathText from '../components/MathText';
import { Check, ExternalLink, FileText, Download } from 'lucide-react';

// YouTube parser requested by user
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

// Parse content to check if it's a document file
const getFileInfo = (content) => {
  if (!content) return null;
  
  if (content.startsWith('data:')) {
    const mimeMatch = content.match(/^data:([^;]+);/);
    const mime = mimeMatch ? mimeMatch[1] : '';
    let type = 'unknown';
    if (mime === 'application/pdf') {
      type = 'pdf';
    } else if (mime.includes('word') || mime.includes('document')) {
      type = 'docx';
    } else if (mime.includes('excel') || mime.includes('sheet')) {
      type = 'xlsx';
    }
    return { isFile: true, isBase64: true, type, url: content };
  }
  
  if (content.startsWith('http://') || content.startsWith('https://')) {
    const cleanUrl = content.split('?')[0].split('#')[0];
    const ext = cleanUrl.split('.').pop().toLowerCase();
    const allowed = ['pdf', 'doc', 'docx', 'xls', 'xlsx'];
    if (allowed.includes(ext)) {
      return { isFile: true, isBase64: false, type: ext, url: content };
    }
  }
  
  return null;
};

const getDownloadName = (fileInfo) => {
  if (!fileInfo.isBase64) {
    return fileInfo.url.split('/').pop();
  }
  return `lecture.${fileInfo.type === 'unknown' ? 'bin' : fileInfo.type}`;
};

export const LectureView = ({ step, isCompleted, onComplete }) => {
  // Use either videoUrl or video_url from step
  const rawVideoUrl = step.videoUrl || step.video_url;
  const ytInfo = getYouTubeInfo(rawVideoUrl);
  const fileInfo = getFileInfo(step.content);

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700 rounded-2xl p-6 sm:p-8 shadow-sm space-y-8 transition-colors duration-300">
      
      {/* Upper Block: YouTube Iframe & Fallback */}
      {ytInfo && (
        <div className="space-y-3">
          <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-lg border border-gray-150 dark:border-gray-900">
            <iframe
              src={ytInfo.embedUrl}
              title="Видео разбор к лекции"
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          {/* Error Fallback */}
          <div className="flex justify-start items-center">
            <a
              href={ytInfo.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Видео не работает? Открыть на YouTube</span>
            </a>
          </div>
        </div>
      )}

      {/* Lower Block: Lecture Document Viewer or HTML + LaTeX content */}
      <div className="prose dark:prose-invert max-w-none">
        {fileInfo ? (
          <div className="space-y-4">
            <div className="border border-slate-205 dark:border-slate-700 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900/50 shadow-inner">
              {fileInfo.type === 'pdf' || (!fileInfo.isBase64 && ['pdf', 'doc', 'docx', 'xls', 'xlsx'].includes(fileInfo.type)) ? (
                <iframe
                  src={
                    fileInfo.type === 'pdf'
                      ? fileInfo.url
                      : `https://docs.google.com/gview?url=${encodeURIComponent(fileInfo.url)}&embedded=true`
                  }
                  title="Просмотр документа лекции"
                  className="w-full h-[600px] border-0"
                  allowFullScreen
                />
              ) : (
                <div className="p-12 text-center space-y-4 bg-slate-800 text-white">
                  <div className="inline-flex items-center justify-center p-4 bg-slate-900 text-blue-400 rounded-full border border-slate-750">
                    <FileText className="h-10 w-10" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-extrabold">
                      Интерактивный просмотр этого формата недоступен офлайн
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-md mx-auto">
                      Для изучения материала, пожалуйста, воспользуйтесь кнопкой «Скачать документ» ниже и откройте его на вашем устройстве.
                    </p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex justify-start">
              <a
                href={fileInfo.url}
                download={getDownloadName(fileInfo)}
                className="inline-flex items-center space-x-2 px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-slate-950/20"
              >
                <Download className="h-4 w-4" />
                <span>Скачать документ</span>
              </a>
            </div>
          </div>
        ) : (
          <MathText text={step.content || ''} className="text-gray-850 dark:text-gray-200 text-lg leading-relaxed" />
        )}
      </div>

      {/* Completion Button */}
      <div className="pt-6 border-t border-gray-105 dark:border-gray-700 flex justify-end">
        <button
          onClick={onComplete}
          className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-bold transition-all duration-205 ${
            isCompleted
              ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900/40 cursor-default'
              : 'bg-brand-primary text-white hover:bg-blue-700 hover:shadow-md active:scale-98'
          }`}
        >
          <Check className="h-5 w-5" />
          <span>{isCompleted ? 'Пройдено' : 'Изучено'}</span>
        </button>
      </div>
    </div>
  );
};

export default LectureView;

