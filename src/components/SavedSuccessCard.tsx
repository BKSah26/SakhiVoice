import React from 'react';
import { VisitRecord, LanguageCode } from '../types';
import { CheckCircle, Clock, Share2, Volume2, Plus, AlertCircle } from 'lucide-react';
import { generatePatientSummary } from '../lib/summary';
import { evaluateRisk } from '../lib/riskEngine';
import { speakText } from '../lib/speech';
import { getTranslations } from '../lib/i18n';

interface SavedSuccessCardProps {
  visit: VisitRecord;
  language: LanguageCode;
  onNewVisit: () => void;
}

export const SavedSuccessCard: React.FC<SavedSuccessCardProps> = ({
  visit,
  language,
  onNewVisit,
}) => {
  const risk = evaluateRisk(visit.structuredData, language);
  const summary = generatePatientSummary(visit.structuredData, risk, language);
  const t = getTranslations(language);

  const handlePlayAloud = () => {
    speakText(summary.text, language);
  };

  return (
    <div className="w-full bg-white border-2 border-emerald-300 rounded-3xl p-5 shadow-xl animate-in zoom-in-95 duration-200">
      <div className="flex flex-col items-center text-center">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-2">
          <CheckCircle className="w-10 h-10 stroke-[2.5]" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">
          {t.savedTitle}
        </h2>
        <p className="text-sm font-semibold text-slate-600 mt-0.5">
          {visit.patientName} • {visit.village}
        </p>

        {/* 28 sec vs 10 min manual highlight banner */}
        <div className="mt-3 w-full bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-center justify-center gap-2">
          <Clock className="w-5 h-5 text-emerald-700 shrink-0" />
          <span className="text-sm font-extrabold text-emerald-900">
            {t.timeSavings}
          </span>
        </div>
      </div>

      {/* Patient Voice & WhatsApp Summary Section */}
      <div className="mt-4 bg-slate-50 border border-slate-200 rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-purple-800 tracking-wider">
            {t.patientSummaryTitle}
          </span>
          <button
            onClick={handlePlayAloud}
            className="p-1.5 hover:bg-purple-100 rounded-lg text-purple-700 transition flex items-center gap-1 text-xs font-bold"
            title={t.listenButton}
          >
            <Volume2 className="w-4 h-4" />
            <span>{t.listenButton}</span>
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-800 leading-relaxed font-medium italic">
          "{summary.text}"
        </p>

        {summary.dangerSigns.length > 0 && (
          <div className="mt-2.5 pt-2 border-t border-slate-200 text-xs">
            <span className="font-bold text-red-700 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {t.dangerSignsTitle}
            </span>
            <ul className="list-disc list-inside text-slate-600 mt-1 space-y-0.5 font-medium">
              {summary.dangerSigns.map((ds, i) => (
                <li key={i}>{ds}</li>
              ))}
            </ul>
          </div>
        )}

        {/* WhatsApp Share Button */}
        <div className="mt-3">
          <a
            href={summary.whatsAppLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[52px] px-4 py-2.5 bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-white font-black text-sm rounded-xl shadow flex items-center justify-center gap-2 transition"
          >
            <Share2 className="w-5 h-5" />
            <span>{t.whatsAppButton}</span>
          </a>
        </div>
      </div>

      {/* Primary Next Action */}
      <div className="mt-5">
        <button
          onClick={onNewVisit}
          className="w-full min-h-[56px] px-5 py-3.5 bg-purple-700 hover:bg-purple-800 text-white rounded-2xl font-black text-lg shadow-lg flex items-center justify-center gap-2 active:scale-95 transition"
        >
          <Plus className="w-6 h-6 stroke-[3]" />
          <span>{t.recordAnother}</span>
        </button>
      </div>
    </div>
  );
};
