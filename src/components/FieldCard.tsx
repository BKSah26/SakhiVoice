import React from 'react';
import { StructuredRecord, LanguageCode } from '../types';
import { User, Activity, Heart, Calendar, Baby, AlertCircle } from 'lucide-react';
import { getTranslations } from '../lib/i18n';

interface FieldCardProps {
  record: StructuredRecord;
  language: LanguageCode;
  isExtracting?: boolean;
}

export const FieldCard: React.FC<FieldCardProps> = ({ record, language, isExtracting }) => {
  const { patientName, ageYears, category, pregnancy, vitals, symptoms, confidence } = record;
  const t = getTranslations(language);

  const isLowConfidence = (field: string) => {
    return confidence[field] !== undefined && confidence[field] < 0.7;
  };

  const getSymptomLabel = (sym: string): string => {
    const isEn = language === 'en';
    const isHi = language === 'hi';

    const englishMap: Record<string, string> = {
      swelling_feet: 'Swelling in Feet',
      swelling_face: 'Facial Swelling',
      headache: 'Headache',
      blurred_vision: 'Blurred Vision',
      bleeding: 'Bleeding',
      abdominal_pain: 'Abdominal Pain',
      reduced_fetal_movement: 'Reduced Baby Movement',
      convulsions: 'Convulsions / Fits',
      fever: 'Fever',
      breathlessness: 'Breathlessness',
      cough: 'Cough',
      dizziness: 'Dizziness',
      vomiting: 'Vomiting',
      burning_urination: 'Burning Urination',
      leaking_fluid: 'Leaking Fluid',
      weakness: 'Weakness',
      lethargy: 'Lethargy',
    };

    const hindiMap: Record<string, string> = {
      swelling_feet: 'पैर में सूजन',
      swelling_face: 'चेहरे पर सूजन',
      headache: 'सिरदर्द',
      blurred_vision: 'धुंधला दिखना',
      bleeding: 'रक्तस्राव',
      abdominal_pain: 'पेट दर्द',
      reduced_fetal_movement: 'हलचल कम',
      convulsions: 'दौरे / झटके',
      fever: 'बुखार',
      breathlessness: 'सांस की तकलीफ',
      cough: 'खांसी',
      dizziness: 'चक्कर',
      vomiting: 'उल्टी',
      burning_urination: 'पेशाब में जलन',
      leaking_fluid: 'पानी छूटना',
      weakness: 'कमजोरी',
      lethargy: 'सुस्ती / बेहोशी',
    };

    const hinglishMap: Record<string, string> = {
      swelling_feet: 'Pair me sujan',
      swelling_face: 'Chehre pe sujan',
      headache: 'Sar dard',
      blurred_vision: 'Dhundhla dikhna',
      bleeding: 'Khoon aana / Bleeding',
      abdominal_pain: 'Pet dard',
      reduced_fetal_movement: 'Halchal kam',
      convulsions: 'Daure / Jhatke',
      fever: 'Bukhar / Fever',
      breathlessness: 'Saans lene me takleef',
      cough: 'Khansi / Cough',
      dizziness: 'Chakkar / Dizziness',
      vomiting: 'Ulti / Vomiting',
      burning_urination: 'Peshab me jalan',
      leaking_fluid: 'Paani chhootna',
      weakness: 'Kamzori',
      lethargy: 'Sust / Lethargy',
    };

    if (isEn) return englishMap[sym] || sym;
    if (isHi) return hindiMap[sym] || sym;
    return hinglishMap[sym] || sym;
  };

  return (
    <div className="w-full space-y-3">
      {/* Patient demographics card */}
      <div className={`p-4 rounded-2xl bg-white border-2 shadow-sm transition-all duration-300 ${
        isLowConfidence('patientName') ? 'border-amber-400 bg-amber-50/50' : 'border-purple-100'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-purple-700 font-bold text-xs uppercase tracking-wider">
            <User className="w-4 h-4" />
            <span>{t.patientDetailsLabel}</span>
          </div>
          {category && (
            <span className="px-2.5 py-0.5 bg-purple-100 text-purple-800 text-xs font-black rounded-full uppercase">
              {category}
            </span>
          )}
        </div>

        <div className="mt-2 flex items-baseline justify-between">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {patientName || (isExtracting ? t.searchingName : t.noNameRecorded)}
          </h2>
          <div className="text-right">
            <span className="text-lg font-bold text-slate-700">
              {ageYears ? `${ageYears} ${t.yearsSuffix}` : ''}
            </span>
            {isLowConfidence('ageYears') && (
              <span className="ml-1 text-xs text-amber-600 font-bold" title="Low confidence">⚠️</span>
            )}
          </div>
        </div>

        {/* Pregnancy details if applicable */}
        {category === 'PREGNANT' && pregnancy.months && (
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-sm">
            <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
              <Calendar className="w-4 h-4 text-pink-600" />
              <span>
                {t.pregnancyLabel}: <strong className="text-pink-700">{pregnancy.months}{language === 'en' ? 'th ' : ''}{t.monthSuffix}</strong> ({t.trimesterLabel} {pregnancy.trimester})
              </span>
            </div>
            {pregnancy.ironFolicTaking !== null && (
              <span className={`text-xs px-2 py-0.5 rounded-md font-bold ${
                pregnancy.ironFolicTaking ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
              }`}>
                {pregnancy.ironFolicTaking ? t.ifaYes : t.ifaNo}
              </span>
            )}
          </div>
        )}

        {/* Newborn details if applicable */}
        {category === 'NEWBORN' && (
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-sm">
            <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
              <Baby className="w-4 h-4 text-sky-600" />
              <span>
                {t.ageDaysPrefix}: <strong>{record.newborn.ageDays ? `${record.newborn.ageDays} ${language === 'en' ? 'days' : language === 'hi' ? 'दिन' : 'din'}` : (language === 'en' ? 'Newborn' : 'नवजात')}</strong>
              </span>
            </div>
            {record.newborn.feedingWell !== null && (
              <span className={`text-xs px-2 py-0.5 rounded-md font-bold ${
                record.newborn.feedingWell ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
              }`}>
                {record.newborn.feedingWell ? t.feedingYes : t.feedingNo}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Vitals grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Blood Pressure Card */}
        <div className={`p-3.5 rounded-2xl bg-white border-2 shadow-sm transition-all ${
          isLowConfidence('vitals.bp') 
            ? 'border-amber-400 bg-amber-50/50' 
            : vitals.bpSystolic && vitals.bpSystolic >= 140 
              ? 'border-red-300 bg-red-50/30' 
              : 'border-purple-100'
        }`}>
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <div className="flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-rose-500" />
              <span>{t.bpLabel}</span>
            </div>
            {isLowConfidence('vitals.bp') && <AlertCircle className="w-3.5 h-3.5 text-amber-500" />}
          </div>
          <div className="mt-1">
            <span className={`text-2xl font-black ${
              vitals.bpSystolic && vitals.bpSystolic >= 140 ? 'text-red-600' : 'text-slate-800'
            }`}>
              {vitals.bpSystolic && vitals.bpDiastolic ? `${vitals.bpSystolic}/${vitals.bpDiastolic}` : '--/--'}
            </span>
            <span className="text-xs text-slate-500 font-medium ml-1">mmHg</span>
          </div>
        </div>

        {/* Hemoglobin Card */}
        <div className={`p-3.5 rounded-2xl bg-white border-2 shadow-sm transition-all ${
          isLowConfidence('vitals.hemoglobin')
            ? 'border-amber-400 bg-amber-50/50'
            : vitals.hemoglobin && vitals.hemoglobin < 7
              ? 'border-red-300 bg-red-50/30'
              : 'border-purple-100'
        }`}>
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <div className="flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-red-600" />
              <span>{t.hbLabel}</span>
            </div>
            {isLowConfidence('vitals.hemoglobin') && <AlertCircle className="w-3.5 h-3.5 text-amber-500" />}
          </div>
          <div className="mt-1">
            <span className={`text-2xl font-black ${
              vitals.hemoglobin && vitals.hemoglobin < 7 ? 'text-red-600' : 'text-slate-800'
            }`}>
              {vitals.hemoglobin ? vitals.hemoglobin : '--'}
            </span>
            <span className="text-xs text-slate-500 font-medium ml-1">g/dL</span>
          </div>
        </div>
      </div>

      {/* Symptoms list */}
      {symptoms.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-white border-2 border-purple-100 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
            {t.symptomsDetectedLabel}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {symptoms.map((sym) => {
              const isDangerSymptom = ['headache', 'swelling_feet', 'swelling_face', 'bleeding', 'convulsions', 'blurred_vision'].includes(sym);
              return (
                <span
                  key={sym}
                  className={`px-3 py-1 rounded-xl text-xs font-extrabold ${
                    isDangerSymptom
                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                      : 'bg-slate-100 text-slate-800 border border-slate-200'
                  }`}
                >
                  {getSymptomLabel(sym)}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
