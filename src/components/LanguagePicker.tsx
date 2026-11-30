import React from 'react';
import { LanguageCode } from '../types';
import { Globe } from 'lucide-react';

interface LanguagePickerProps {
  currentLang: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
}

export const LanguagePicker: React.FC<LanguagePickerProps> = ({ currentLang, onSelectLanguage }) => {
  // Only Hinglish, Hindi, and English (Tamil removed as requested)
  const options: { code: LanguageCode; label: string; sub: string }[] = [
    { code: 'auto', label: 'Hinglish / Auto', sub: 'हिंदी + English' },
    { code: 'hi', label: 'हिन्दी', sub: 'Hindi' },
    { code: 'en', label: 'English', sub: 'English' },
  ];

  const headerLabel = currentLang === 'en' ? 'Language:' : currentLang === 'hi' ? 'भाषा:' : 'भाषा / Lang:';

  return (
    <div className="w-full bg-white/90 backdrop-blur-sm border-b border-purple-100 p-2 shadow-sm">
      <div className="max-w-md mx-auto flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 text-purple-700 px-1 font-bold text-sm shrink-0">
          <Globe className="w-4 h-4" />
          <span className="hidden sm:inline">{headerLabel}</span>
        </div>
        <div className="flex items-center gap-2 flex-1 justify-end">
          {options.map((opt) => {
            const isSelected = currentLang === opt.code;
            return (
              <button
                key={opt.code}
                onClick={() => onSelectLanguage(opt.code)}
                className={`min-h-[44px] min-w-[85px] px-3.5 py-1.5 rounded-xl font-semibold text-sm transition-all duration-200 flex flex-col items-center justify-center shrink-0 border ${
                  isSelected
                    ? 'bg-purple-700 text-white border-purple-700 shadow-md scale-105'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-purple-50 active:scale-95'
                }`}
                aria-label={`Select language ${opt.label}`}
              >
                <span className="leading-tight text-base font-bold">{opt.label}</span>
                <span className={`text-[10px] leading-none ${isSelected ? 'text-purple-200' : 'text-slate-400'}`}>
                  {opt.sub}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
