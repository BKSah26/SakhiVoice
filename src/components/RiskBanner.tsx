import React from 'react';
import { OverallRiskEvaluation, LanguageCode } from '../types';
import { AlertCircle, AlertTriangle, CheckCircle2, Volume2, ShieldAlert } from 'lucide-react';
import { speakText } from '../lib/speech';
import { getTranslations } from '../lib/i18n';

interface RiskBannerProps {
  evaluation: OverallRiskEvaluation;
  language: LanguageCode;
  onAnnounce?: () => void;
}

export const RiskBanner: React.FC<RiskBannerProps> = ({ evaluation, language, onAnnounce }) => {
  const { riskLevel, displayTitle, displayReason, displayAction } = evaluation;
  const t = getTranslations(language);

  const handleSpeak = () => {
    let announcement = '';
    const isEnglish = language === 'en';
    const isHindi = language === 'hi';

    if (riskLevel === 'RED') {
      if (isEnglish) {
        announcement = `Danger! ${displayTitle}. ${displayAction}`;
      } else if (isHindi) {
        announcement = `खतरा! ${displayTitle}। मरीज को तुरंत PHC भेजें।`;
      } else {
        announcement = `Khatra! ${displayTitle}. Mareez ko turant PHC bhejein.`;
      }
    } else if (riskLevel === 'YELLOW') {
      announcement = isEnglish
        ? `Caution: ${displayTitle}. ${displayAction}`
        : isHindi
        ? `सावधान: ${displayTitle}। ${displayAction}`
        : `Savdhan: ${displayTitle}. ${displayAction}`;
    } else {
      announcement = isEnglish
        ? 'Normal. All vital signs are stable.'
        : isHindi
        ? 'सब ठीक है। सभी जांचें सामान्य हैं।'
        : 'Sab theek hai. Sabhi jaanchen samanya hain.';
    }

    speakText(announcement, language);
    onAnnounce?.();
  };

  if (riskLevel === 'RED') {
    return (
      <div 
        className="w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white rounded-2xl p-4 shadow-lg border-2 border-red-300 animate-pulse relative overflow-hidden"
        role="alert"
        aria-live="assertive"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-sm">
              <ShieldAlert className="w-8 h-8 text-white animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-white text-red-700 text-xs font-black rounded-md tracking-wider uppercase">
                  {t.riskBannerKhatra}
                </span>
              </div>
              <h3 className="text-xl font-black mt-1 leading-tight text-white drop-shadow">
                {displayTitle}
              </h3>
            </div>
          </div>
          <button
            onClick={handleSpeak}
            className="p-3 bg-white/25 hover:bg-white/40 active:scale-95 text-white rounded-xl backdrop-blur-sm transition-all shrink-0 min-h-[48px] min-w-[48px] flex items-center justify-center"
            title={t.speakAloudTitle}
            aria-label="Announce danger alert"
          >
            <Volume2 className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>

        <div className="mt-3 bg-black/20 rounded-xl p-3 border border-white/20 text-white/95">
          <p className="text-sm font-semibold leading-snug">
            <span className="text-yellow-200 font-bold">{t.riskReasonLabel} </span>
            {displayReason}
          </p>
        </div>

        <div className="mt-2.5 bg-white text-red-900 rounded-xl p-3.5 shadow-md border-l-4 border-red-800 flex items-center gap-2">
          <AlertCircle className="w-6 h-6 text-red-600 shrink-0" />
          <p className="text-base font-extrabold leading-tight">
            <span className="text-red-700 underline font-black">{t.riskActionLabel} </span>
            {displayAction}
          </p>
        </div>
      </div>
    );
  }

  if (riskLevel === 'YELLOW') {
    return (
      <div 
        className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-900 rounded-2xl p-4 shadow-md border-2 border-amber-300 relative"
        role="alert"
        aria-live="polite"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-white/30 rounded-xl">
              <AlertTriangle className="w-7 h-7 text-amber-950" />
            </div>
            <div>
              <span className="px-2 py-0.5 bg-amber-950 text-amber-200 text-xs font-black rounded-md tracking-wider uppercase">
                {t.riskBannerSavdhan}
              </span>
              <h3 className="text-lg font-black mt-1 leading-tight text-slate-950">
                {displayTitle}
              </h3>
            </div>
          </div>
          <button
            onClick={handleSpeak}
            className="p-3 bg-black/10 hover:bg-black/20 active:scale-95 text-slate-950 rounded-xl transition-all shrink-0 min-h-[48px] min-w-[48px] flex items-center justify-center"
            title={t.speakAloudTitle}
          >
            <Volume2 className="w-6 h-6" />
          </button>
        </div>

        <div className="mt-3 bg-black/10 rounded-xl p-3 text-slate-950">
          <p className="text-sm font-semibold leading-snug">
            <span className="font-bold">{t.riskReasonLabel} </span>
            {displayReason}
          </p>
        </div>

        <div className="mt-2.5 bg-white/90 text-amber-950 rounded-xl p-3 border border-amber-200 text-sm font-bold">
          <span className="font-extrabold">{t.riskActionLabel} </span>
          {displayAction}
        </div>
      </div>
    );
  }

  // GREEN
  return (
    <div 
      className="w-full bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-2xl p-4 shadow-md border-2 border-emerald-300 relative"
      role="status"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-white/20 rounded-xl">
            <CheckCircle2 className="w-7 h-7 text-white" />
          </div>
          <div>
            <span className="px-2 py-0.5 bg-white text-emerald-800 text-xs font-black rounded-md tracking-wider uppercase">
              {t.riskBannerTheek}
            </span>
            <h3 className="text-lg font-black mt-1 text-white leading-tight">
              {displayTitle}
            </h3>
          </div>
        </div>
        <button
          onClick={handleSpeak}
          className="p-3 bg-white/20 hover:bg-white/30 active:scale-95 text-white rounded-xl transition-all shrink-0 min-h-[48px] min-w-[48px] flex items-center justify-center"
          title={t.speakAloudTitle}
        >
          <Volume2 className="w-6 h-6" />
        </button>
      </div>
      <p className="mt-2 text-sm font-medium text-emerald-50">
        {displayReason}
      </p>
    </div>
  );
};
