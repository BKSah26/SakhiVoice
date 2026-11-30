import React, { useState, useEffect } from 'react';
import { StructuredRecord, OverallRiskEvaluation, LanguageCode } from '../types';
import { Check, Edit3, X, Volume2, Sparkles } from 'lucide-react';
import { speakText } from '../lib/speech';
import { applyVoicePatch } from '../lib/corrections';
import { getTranslations } from '../lib/i18n';

interface ConfirmRecordModalProps {
  record: StructuredRecord;
  risk: OverallRiskEvaluation;
  language: LanguageCode;
  onConfirm: () => void;
  onApplyPatch: (updated: StructuredRecord, fieldLabel: string, newVal: string) => void;
  onCancel: () => void;
}

export const ConfirmRecordModal: React.FC<ConfirmRecordModalProps> = ({
  record,
  language,
  onConfirm,
  onApplyPatch,
  onCancel,
}) => {
  const [correctionInput, setCorrectionInput] = useState('');
  const [showEditInput, setShowEditInput] = useState(false);
  const [patchFeedback, setPatchFeedback] = useState<string | null>(null);
  const t = getTranslations(language);

  const getConfirmationPrompt = () => {
    const isEn = language === 'en';
    const isHi = language === 'hi';

    const parts: string[] = [];
    if (record.patientName) parts.push(record.patientName);
    if (record.ageYears) parts.push(`${record.ageYears} ${isEn ? 'years' : isHi ? 'वर्ष' : 'saal'}`);
    if (record.pregnancy.months) parts.push(`${record.pregnancy.months}${isEn ? 'th month' : isHi ? 'वाँ महीना' : 'wa mahina'}`);
    if (record.vitals.bpSystolic && record.vitals.bpDiastolic) {
      parts.push(`BP ${record.vitals.bpSystolic} by ${record.vitals.bpDiastolic}`);
    }
    if (record.vitals.hemoglobin) parts.push(`Hb ${record.vitals.hemoglobin}`);
    if (record.symptoms.length > 0) parts.push(record.symptoms.join(', '));

    return `${parts.join(', ')}. ${t.confirmPromptSpoken}`;
  };

  // Read out summary aloud automatically
  useEffect(() => {
    const promptText = getConfirmationPrompt();
    speakText(promptText, language);
  }, [record, language]);

  const handleReadAgain = () => {
    const promptText = getConfirmationPrompt();
    speakText(promptText, language);
  };

  const handlePatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionInput.trim()) return;

    // Check if worker said "haan/yes"
    if (/^(?:haan|yes|ha|sahi\s*hai|theek\s*hai|save|confirm|ok|okay)$/i.test(correctionInput.trim())) {
      onConfirm();
      return;
    }

    const patch = applyVoicePatch(record, correctionInput.trim());
    if (patch) {
      const targetLang = language === 'en' ? 'en' : 'hi';
      const label = patch.changedFieldLabel[targetLang];
      const feedback = language === 'en'
        ? `${label} updated to ${patch.newValueText}`
        : `${label} बदल कर ${patch.newValueText} किया गया`;
      setPatchFeedback(feedback);
      speakText(`${label} ${patch.newValueText}`, language);
      onApplyPatch(patch.updatedRecord, label, patch.newValueText);
      setCorrectionInput('');
      setShowEditInput(false);
    } else {
      const retryMsg = language === 'en'
        ? 'Could not parse correction. Please repeat (e.g. "Change BP to 140 by 90")'
        : 'समझ नहीं आया, कृपया दोबारा कहें (जैसे "BP 140 by 90 कर दो")';
      setPatchFeedback(retryMsg);
      speakText(language === 'en' ? 'Please repeat correction' : 'कृपया दोबारा कहें', language);
    }
  };

  return (
    <div className="w-full bg-white border-2 border-purple-300 rounded-3xl p-5 shadow-xl animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-purple-700 font-extrabold text-sm">
          <Sparkles className="w-5 h-5 text-purple-600" />
          <span>{t.confirmTitle}</span>
        </div>
        <button
          onClick={handleReadAgain}
          className="p-2 hover:bg-purple-50 text-purple-700 rounded-full transition"
          title={t.speakAloudTitle}
        >
          <Volume2 className="w-5 h-5" />
        </button>
      </div>

      <div className="mt-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-slate-900">
        <p className="text-xl font-black leading-snug">
          {record.patientName || (language === 'en' ? 'Patient' : 'मरीज')}
          {record.ageYears ? `, ${record.ageYears} ${t.yearsSuffix}` : ''}
          {record.pregnancy.months ? `, ${record.pregnancy.months}${language === 'en' ? 'th ' : ''}${t.monthSuffix}` : ''}
        </p>
        <p className="text-base font-bold text-slate-700 mt-1">
          {record.vitals.bpSystolic ? `BP: ${record.vitals.bpSystolic}/${record.vitals.bpDiastolic} mmHg` : ''}
          {record.vitals.hemoglobin ? ` • Hb: ${record.vitals.hemoglobin} g/dL` : ''}
        </p>
        {record.symptoms.length > 0 && (
          <p className="text-sm font-semibold text-rose-700 mt-1">
            {t.symptomsDetectedLabel}: {record.symptoms.join(', ')}
          </p>
        )}
      </div>

      <p className="mt-3 text-center text-lg font-black text-purple-950">
        "{t.confirmQuestion}"
      </p>

      {patchFeedback && (
        <div className="mt-2 p-2.5 bg-purple-50 border border-purple-200 rounded-xl text-xs font-bold text-purple-800 text-center">
          {patchFeedback}
        </div>
      )}

      {/* Voice correction text box if editing */}
      {showEditInput && (
        <form onSubmit={handlePatchSubmit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={correctionInput}
            onChange={(e) => setCorrectionInput(e.target.value)}
            placeholder={t.patchPlaceholder}
            className="flex-1 min-h-[52px] px-3.5 rounded-xl border-2 border-purple-300 focus:border-purple-600 focus:outline-none text-sm font-semibold"
            autoFocus
          />
          <button
            type="submit"
            className="min-h-[52px] px-4 bg-purple-700 text-white rounded-xl font-bold text-sm shadow active:scale-95 transition"
          >
            {t.applyPatchButton}
          </button>
        </form>
      )}

      {/* Big Action Buttons */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          onClick={onConfirm}
          className="min-h-[56px] px-5 py-3.5 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white rounded-2xl font-black text-lg shadow-lg flex items-center justify-center gap-2 active:scale-95 transition"
        >
          <Check className="w-6 h-6 stroke-[3]" />
          <span>{t.yesButton}</span>
        </button>

        <button
          onClick={() => setShowEditInput(!showEditInput)}
          className="min-h-[56px] px-4 py-3 bg-purple-100 hover:bg-purple-200 text-purple-900 rounded-2xl font-bold text-base flex items-center justify-center gap-2 active:scale-95 transition"
        >
          <Edit3 className="w-5 h-5" />
          <span>{t.editButton}</span>
        </button>

        <button
          onClick={onCancel}
          className="min-h-[56px] px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold text-base flex items-center justify-center gap-2 active:scale-95 transition"
        >
          <X className="w-5 h-5" />
          <span>{t.cancelButton}</span>
        </button>
      </div>
    </div>
  );
};
