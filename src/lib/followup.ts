import { StructuredRecord } from '../types';
import { normalizeTranscript } from './normalizer';

export interface FollowUpQuestion {
  fieldKey: string;
  question: {
    en: string;
    hi: string;
    ta: string;
  };
  sampleAnswerHint: string;
}

export const CATEGORY_FOLLOW_UPS: Record<string, FollowUpQuestion[]> = {
  PREGNANT: [
    {
      fieldKey: 'hemoglobin',
      question: {
        en: 'What was her hemoglobin (Hb) level at last checkup?',
        hi: 'पिछली जांच में खून (Hb) कितना था?',
        ta: 'கடைசி பரிசோதனையில் ஹீமோகுளோபின் அளவு எவ்வளவு?',
      },
      sampleAnswerHint: 'e.g. "Hb 11" or "10.5"',
    },
    {
      fieldKey: 'ironFolicTaking',
      question: {
        en: 'Is she taking Iron-Folic Acid (IFA) tablets daily?',
        hi: 'क्या वो रोज आयरन-फोलिक एसिड की गोली ले रही हैं?',
        ta: 'அவர் தினமும் இரும்புச்சத்து மாத்திரை எடுத்துக்கொள்கிறாரா?',
      },
      sampleAnswerHint: 'e.g. "Haan roz le rahi hain" / "Nahi"',
    },
    {
      fieldKey: 'lastAncDate',
      question: {
        en: 'When was her last ANC checkup at the hospital/PHC?',
        hi: 'पिछला चेकअप (ANC) कब हुआ था?',
        ta: 'கடைசி கர்ப்ப பரிசோதனை எப்போது நடந்தது?',
      },
      sampleAnswerHint: 'e.g. "Pichle mahine" / "2 hafte pehle"',
    },
  ],
  NEWBORN: [
    {
      fieldKey: 'weightKg',
      question: {
        en: 'What is the newborn baby current weight in kg?',
        hi: 'नवजात शिशु का वजन कितने किलो है?',
        ta: 'குழந்தையின் எடை எத்தனை கிலோ?',
      },
      sampleAnswerHint: 'e.g. "2.8 kg" / "dhai kilo"',
    },
    {
      fieldKey: 'feedingWell',
      question: {
        en: 'Is the baby breastfeeding and feeding well?',
        hi: 'क्या बच्चा ठीक से दूध पी रहा है?',
        ta: 'குழந்தை நன்றாக தாய்ப்பால் குடிக்கிறதா?',
      },
      sampleAnswerHint: 'e.g. "Haan theek se pi raha hai"',
    },
  ],
  TB: [
    {
      fieldKey: 'missedDoses',
      question: {
        en: 'Has the patient missed any doses of TB medicine?',
        hi: 'क्या मरीज ने टीबी की कोई खुराक छोड़ी है?',
        ta: 'காசநோய் மருந்தை ஏதேனும் தவறவிட்டாரா?',
      },
      sampleAnswerHint: 'e.g. "Nahi, roz le rahe hain"',
    },
  ],
  DIABETES: [
    {
      fieldKey: 'fastingSugar',
      question: {
        en: 'What is the fasting or random blood sugar reading?',
        hi: 'खाली पेट या खाने के बाद शुगर कितनी आई?',
        ta: 'ரத்த சர்க்கரை அளவு எவ்வளவு?',
      },
      sampleAnswerHint: 'e.g. "140 sugar aaya"',
    },
  ],
};

/**
 * Returns pending follow-up questions for a record (up to 3 maximum)
 */
export function getNextFollowUpQuestions(record: StructuredRecord): FollowUpQuestion[] {
  const cat = record.category || 'PREGNANT';
  const pool = CATEGORY_FOLLOW_UPS[cat] || CATEGORY_FOLLOW_UPS.PREGNANT;

  const needed: FollowUpQuestion[] = [];
  for (const q of pool) {
    if (q.fieldKey === 'hemoglobin' && record.vitals.hemoglobin === null) {
      needed.push(q);
    } else if (q.fieldKey === 'ironFolicTaking' && record.pregnancy.ironFolicTaking === null) {
      needed.push(q);
    } else if (q.fieldKey === 'lastAncDate' && record.pregnancy.lastAncDate === null) {
      needed.push(q);
    } else if (q.fieldKey === 'weightKg' && record.newborn.weightKg === null) {
      needed.push(q);
    } else if (q.fieldKey === 'feedingWell' && record.newborn.feedingWell === null) {
      needed.push(q);
    } else if (q.fieldKey === 'missedDoses' && record.tb.missedDoses === null) {
      needed.push(q);
    } else if (q.fieldKey === 'fastingSugar' && record.diabetes.fastingSugar === null && record.diabetes.randomSugar === null) {
      needed.push(q);
    }

    if (needed.length >= 3) break;
  }

  return needed;
}

/**
 * Merges a spoken answer to a follow-up question
 */
export function mergeFollowUpAnswer(
  currentRecord: StructuredRecord,
  fieldKey: string,
  answerUtterance: string
): { updatedRecord: StructuredRecord; skipped: boolean } {
  const norm = normalizeTranscript(answerUtterance);
  const updated: StructuredRecord = JSON.parse(JSON.stringify(currentRecord));

  // Check if worker wants to skip
  if (/skip|chhodo|chodo|chhod\s*do|nahi\s*pata|maloom\s*nahi|theriyathu|pass/i.test(norm)) {
    return { updatedRecord: updated, skipped: true };
  }

  if (fieldKey === 'hemoglobin') {
    const m = norm.match(/(?:hb|hemoglobin|khoon)?\s*(\d{1,2}(?:\.\d{1,2})?)/i);
    if (m) {
      const val = parseFloat(m[1]);
      if (val >= 3.0 && val <= 18.0) {
        updated.vitals.hemoglobin = val;
        updated.confidence['vitals.hemoglobin'] = 1.0;
      }
    }
  } else if (fieldKey === 'ironFolicTaking') {
    if (/haan|yes|le\s*rahi|kha\s*rahi|aamaam/i.test(norm)) {
      updated.pregnancy.ironFolicTaking = true;
      updated.confidence['pregnancy.ironFolicTaking'] = 1.0;
    } else if (/nahi|no|nahi\s*le|illai/i.test(norm)) {
      updated.pregnancy.ironFolicTaking = false;
      updated.confidence['pregnancy.ironFolicTaking'] = 1.0;
    }
  } else if (fieldKey === 'lastAncDate') {
    updated.pregnancy.lastAncDate = 'Within 4 weeks';
    updated.confidence['pregnancy.lastAncDate'] = 0.9;
  } else if (fieldKey === 'weightKg') {
    const m = norm.match(/(\d(?:\.\d{1,2})?)/);
    if (m) {
      updated.newborn.weightKg = parseFloat(m[1]);
      updated.confidence['newborn.weightKg'] = 1.0;
    }
  } else if (fieldKey === 'feedingWell') {
    if (/haan|yes|theek|pi\s*raha|aamaam/i.test(norm)) {
      updated.newborn.feedingWell = true;
    } else {
      updated.newborn.feedingWell = false;
    }
  }

  return { updatedRecord: updated, skipped: false };
}
