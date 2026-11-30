import React, { useState, useEffect } from 'react';
import { FollowUpQuestion } from '../lib/followup';
import { LanguageCode } from '../types';
import { HelpCircle, Volume2, ArrowRight, SkipForward } from 'lucide-react';
import { speakText } from '../lib/speech';
import { getTranslations } from '../lib/i18n';

interface FollowUpCardProps {
  question: FollowUpQuestion;
  language: LanguageCode;
  onAnswer: (answer: string) => void;
  onSkip: () => void;
  questionNumber: number;
  totalQuestions: number;
}

export const FollowUpCard: React.FC<FollowUpCardProps> = ({
  question,
  language,
  onAnswer,
  onSkip,
  questionNumber,
  totalQuestions,
}) => {
  const [answerInput, setAnswerInput] = useState('');
  const t = getTranslations(language);
  const targetLang = (language === 'en' ? 'en' : 'hi') as 'en' | 'hi';
  const qText = question.question[targetLang] || question.question.hi;

  useEffect(() => {
    // Speak question automatically when card opens
    speakText(qText, language);
  }, [question, language, qText]);

  const handleSpeakQuestion = () => {
    speakText(qText, language);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (answerInput.trim()) {
      onAnswer(answerInput.trim());
      setAnswerInput('');
    }
  };

  return (
    <div className="w-full bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-300 rounded-3xl p-5 shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between text-xs font-bold text-purple-700">
        <div className="flex items-center gap-1.5 bg-purple-200/60 px-3 py-1 rounded-full">
          <HelpCircle className="w-4 h-4 text-purple-800" />
          <span>{t.followUpTitle} ({questionNumber} / {totalQuestions})</span>
        </div>
        <button
          onClick={handleSpeakQuestion}
          className="p-2 hover:bg-purple-200/70 rounded-full text-purple-800 transition"
          title={t.speakAloudTitle}
        >
          <Volume2 className="w-5 h-5" />
        </button>
      </div>

      <h3 className="text-xl font-black text-slate-900 mt-2.5 leading-snug">
        {qText}
      </h3>
      <p className="text-xs text-slate-500 mt-1">
        {t.hintPrefix} {question.sampleAnswerHint}
      </p>

      {/* Quick preset response buttons based on field */}
      <div className="mt-3 flex flex-wrap gap-2">
        {question.fieldKey === 'ironFolicTaking' && (
          <>
            <button
              onClick={() => onAnswer(language === 'en' ? 'Yes, taking daily' : 'Haan, roz le rahi hain')}
              className="min-h-[48px] px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-sm active:scale-95 transition"
            >
              {t.quickYes}
            </button>
            <button
              onClick={() => onAnswer(language === 'en' ? 'No, not taking' : 'Nahi, nahi le rahi')}
              className="min-h-[48px] px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-sm shadow-sm active:scale-95 transition"
            >
              {t.quickNo}
            </button>
          </>
        )}

        {question.fieldKey === 'hemoglobin' && (
          <>
            <button
              onClick={() => onAnswer('11 point 0')}
              className="min-h-[44px] px-3.5 py-1.5 bg-white border border-purple-300 rounded-xl font-bold text-sm text-purple-900 hover:bg-purple-100"
            >
              11.0 g/dL
            </button>
            <button
              onClick={() => onAnswer('10 point 5')}
              className="min-h-[44px] px-3.5 py-1.5 bg-white border border-purple-300 rounded-xl font-bold text-sm text-purple-900 hover:bg-purple-100"
            >
              10.5 g/dL
            </button>
            <button
              onClick={() => onAnswer('9 point 0')}
              className="min-h-[44px] px-3.5 py-1.5 bg-white border border-purple-300 rounded-xl font-bold text-sm text-purple-900 hover:bg-purple-100"
            >
              9.0 g/dL
            </button>
          </>
        )}
      </div>

      {/* Spoken/typed text entry */}
      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          type="text"
          value={answerInput}
          onChange={(e) => setAnswerInput(e.target.value)}
          placeholder={t.followUpPlaceholder}
          className="flex-1 min-h-[52px] px-4 rounded-xl border-2 border-purple-200 focus:border-purple-600 focus:outline-none text-base font-semibold bg-white"
        />
        <button
          type="submit"
          disabled={!answerInput.trim()}
          className="min-h-[52px] min-w-[56px] px-4 bg-purple-700 disabled:opacity-40 text-white rounded-xl font-bold flex items-center justify-center shadow-md active:scale-95 transition"
        >
          <ArrowRight className="w-6 h-6" />
        </button>
      </form>

      <div className="mt-3 flex justify-end">
        <button
          onClick={onSkip}
          className="min-h-[44px] px-3 py-1.5 text-slate-500 hover:text-slate-800 text-sm font-bold flex items-center gap-1 active:scale-95 transition"
        >
          <SkipForward className="w-4 h-4" />
          <span>{t.skipPrompt}</span>
        </button>
      </div>
    </div>
  );
};
