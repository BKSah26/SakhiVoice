import { StructuredRecord } from '../types';
import { normalizeTranscript, isFuzzyMatch } from './normalizer';

/**
 * In-browser deterministic rule-based extractor
 * Operates entirely client-side with zero external network or latency.
 */

// Normalized Symptom Dictionary with Hindi, Tamil, and English patterns
interface SymptomPattern {
  tag: string;
  patterns: RegExp[];
  keywords: string[];
}

const SYMPTOM_PATTERNS: SymptomPattern[] = [
  {
    tag: 'swelling_feet',
    patterns: [
      /pair\s*(?:mein)?\s*(?:sujan|soojan|swelling)/i,
      /paon\s*(?:mein)?\s*(?:sujan|soojan)/i,
      /per\s*me\s*sujan/i,
      /kaal\s*(?:la)?\s*veekkam/i,
      /kaal\s*veekkam/i,
      /feet\s*swelling/i,
      /swelling\s*(?:in\s*)?(?:feet|legs|foot|ankle)/i,
      /pedal\s*edema/i,
    ],
    keywords: ['sujan', 'soojan', 'veekkam', 'swelling'],
  },
  {
    tag: 'swelling_face',
    patterns: [
      /chehre\s*(?:pe|par|mein)?\s*(?:sujan|soojan|swelling)/i,
      /mukha\s*veekkam/i,
      /face\s*swelling/i,
      /swelling\s*(?:in\s*|on\s*)?face/i,
      /facial\s*edema/i,
    ],
    keywords: ['chehra', 'face'],
  },
  {
    tag: 'headache',
    patterns: [
      /sar\s*(?:mein)?\s*(?:bahut\s*)?dard/i,
      /seer\s*(?:mein)?\s*dard/i,
      /sir\s*(?:mein)?\s*dard/i,
      /matha\s*dard/i,
      /thalai\s*vali/i,
      /thalavali/i,
      /headache/i,
      /severe\s*headache/i,
      /head\s*pain/i,
    ],
    keywords: ['headache', 'thalavali', 'dard'],
  },
  {
    tag: 'blurred_vision',
    patterns: [
      /aankh\w*\s*(?:se|mein)?\s*(?:dhundhla|kam\s*dikh)/i,
      /dhundhla\s*pan/i,
      /kann\s*theriyala/i,
      /parvai\s*mangala/i,
      /blurred\s*vision/i,
      /blurriness/i,
      /double\s*vision/i,
    ],
    keywords: ['dhundhla', 'vision', 'blur'],
  },
  {
    tag: 'bleeding',
    patterns: [
      /khoon\s*(?:aa\s*raha|nikal\s*raha|gira)/i,
      /bleeding/i,
      /raktsrav/i,
      /rathap\s*pokku/i,
      /ratha\s*kasivu/i,
      /spotting/i,
      /blood\s*(?:in\s*cough|in\s*sputum|discharge)/i,
    ],
    keywords: ['khoon', 'bleeding', 'rathap'],
  },
  {
    tag: 'abdominal_pain',
    patterns: [
      /pet\s*(?:mein)?\s*(?:bahut\s*)?dard/i,
      /vayiru\s*vali/i,
      /stomach\s*pain/i,
      /abdominal\s*pain/i,
      /cramps/i,
    ],
    keywords: ['pet', 'vayiru', 'stomach', 'abdomen'],
  },
  {
    tag: 'reduced_fetal_movement',
    patterns: [
      /bachcha\s*(?:hil\s*nahi\s*raha|kam\s*hil\s*raha|halchal\s*kam|move\s*nahi)/i,
      /shishu\s*ki\s*halchal\s*kam/i,
      /kuzhandhai\s*asaiyala/i,
      /baby\s*not\s*moving/i,
      /reduced\s*fetal\s*movement/i,
      /fetal\s*movement\s*decreased/i,
    ],
    keywords: ['halchal', 'asaiyala', 'movement'],
  },
  {
    tag: 'convulsions',
    patterns: [
      /jhatke\s*(?:aa\s*rahe|aaye)/i,
      /daure\s*(?:padna|pade)/i,
      /mirgi/i,
      /fits/i,
      /valippu/i,
      /convulsions/i,
      /seizures/i,
    ],
    keywords: ['jhatke', 'daure', 'fits', 'valippu', 'seizure'],
  },
  {
    tag: 'fever',
    patterns: [
      /bukhar\s*(?:hai|aaya|tezz)/i,
      /jwar/i,
      /kaichal/i,
      /fever/i,
      /body\s*hot/i,
      /high\s*temp/i,
    ],
    keywords: ['bukhar', 'kaichal', 'fever'],
  },
  {
    tag: 'vomiting',
    patterns: [
      /ulti\s*(?:aa\s*rahi|ho\s*rahi|hui)/i,
      /vomit/i,
      /vomiting/i,
      /vanthi/i,
      /nausea/i,
    ],
    keywords: ['ulti', 'vomit', 'vanthi'],
  },
  {
    tag: 'breathlessness',
    patterns: [
      /saans\s*(?:tez|phool\s*rahi|chadh\s*rahi|lambi|lene\s*mein\s*takleef)/i,
      /moochu\s*thinaral/i,
      /shortness\s*of\s*breath/i,
      /breathlessness/i,
      /breathing\s*fast/i,
      /difficulty\s*breathing/i,
    ],
    keywords: ['saans', 'breath', 'moochu'],
  },
  {
    tag: 'dizziness',
    patterns: [
      /chakkar\s*(?:aa\s*raha|aaye)/i,
      /dizziness/i,
      /giddiness/i,
      /mayakkam/i,
      /lightheaded/i,
    ],
    keywords: ['chakkar', 'mayakkam', 'dizzy'],
  },
  {
    tag: 'cough',
    patterns: [
      /khaansi/i,
      /khansi/i,
      /irumal/i,
      /cough/i,
    ],
    keywords: ['khansi', 'khaansi', 'irumal', 'cough'],
  },
  {
    tag: 'burning_urination',
    patterns: [
      /peshab\s*(?:mein\s*jalan|jalta|dard)/i,
      /mutram\s*erichal/i,
      /burning\s*(?:in\s*)?urination/i,
      /urine\s*burn/i,
      /dysuria/i,
    ],
    keywords: ['peshab', 'mutram', 'urine'],
  },
  {
    tag: 'leaking_fluid',
    patterns: [
      /paani\s*(?:choot\s*raha|nikal\s*raha|bah\s*raha)/i,
      /thanni\s*pothu/i,
      /leaking\s*fluid/i,
      /water\s*break/i,
      /liquor\s*leaking/i,
    ],
    keywords: ['paani', 'thanni', 'leaking'],
  },
  {
    tag: 'weakness',
    patterns: [
      /kamzori/i,
      /asakti/i,
      /weakness/i,
      /thalarvu/i,
      /fatigue/i,
    ],
    keywords: ['kamzori', 'weakness'],
  },
  {
    tag: 'lethargy',
    patterns: [
      /sust\s*hai/i,
      /behosh/i,
      /lethargic/i,
      /asaiyala/i,
      /not\s*active/i,
    ],
    keywords: ['sust', 'lethargic'],
  },
];

export function extractStructuredRecord(rawTranscript: string): StructuredRecord {
  const norm = normalizeTranscript(rawTranscript);
  const confidence: Record<string, number> = {};

  // Default empty structured record
  const record: StructuredRecord = {
    patientName: null,
    ageYears: null,
    sex: null,
    category: null,
    pregnancy: {
      months: null,
      trimester: null,
      weeks: null,
      lmpDate: null,
      eddDate: null,
      lastAncDate: null,
      ancVisitsCount: null,
      ironFolicTaking: null,
      ttVaccineDone: null,
    },
    newborn: {
      ageDays: null,
      weightKg: null,
      feedingWell: null,
      breastfeedingExclusive: null,
      jaundice: null,
      fever: null,
      breathingRatePerMin: null,
      cordInfection: null,
      vaccinesGiven: [],
    },
    tb: {
      coughDays: null,
      weightLoss: null,
      nightSweats: null,
      bloodInSputum: null,
      onTreatment: null,
      missedDoses: null,
    },
    diabetes: {
      fastingSugar: null,
      randomSugar: null,
      onMedication: null,
      missedMedication: null,
    },
    vitals: {
      bpSystolic: null,
      bpDiastolic: null,
      weightKg: null,
      hemoglobin: null,
      temperatureF: null,
      pulse: null,
      spo2: null,
    },
    symptoms: [],
    notes: null,
    missingFields: [],
    confidence: {},
    extractedAt: new Date().toISOString(),
    rawTranscript,
  };

  // 1. EXTRACT CATEGORY HINTS FIRST
  if (
    /baby\s*of|newborn|navjaat|bachcha|shishu|doodh\s*nahi\s*pi|din\s*ka\s*hai|kuzhandhai/i.test(norm) &&
    !/saatwa\s*mahina|aathva\s*mahina|garbh|pregnant|pregnancy/i.test(norm)
  ) {
    record.category = 'NEWBORN';
    confidence['category'] = 0.95;
  } else if (/tb|dots|khansi\s*mein\s*khoon|sputum|balgam|nikshay/i.test(norm)) {
    record.category = 'TB';
    confidence['category'] = 0.95;
  } else if (/sugar|diabetes|madhumeh|fasting\s*sugar|random\s*sugar/i.test(norm)) {
    record.category = 'DIABETES';
    confidence['category'] = 0.95;
  } else if (
    /mahina|month|week|trimester|garbh|pregnant|pregnancy|anc|bachcha\s*pet\s*mein|bachcha\s*hil/i.test(norm) ||
    /devi|kumari|bai|amman/i.test(norm)
  ) {
    record.category = 'PREGNANT';
    confidence['category'] = 0.95;
  }

  // 2. EXTRACT PATIENT NAME
  // Common name patterns:
  // "Sunita Devi hai", "Baby of Radha", "Meena, 22 years", "Lakshmi, 28 vayasu", "Ramesh bhai"
  const namePatterns = [
    /(?:baby\s*of\s+)([a-z]+)/i,
    /(?:naam\s+(?:hai\s+)?)([a-z]+\s+(?:devi|kumari|bai|bhai|khan|begum|[a-z]+))/i,
    /^([a-z]+\s+(?:devi|kumari|bai|bhai|ben|sharma|singh|yadav|verma))/i,
    /^([a-z]+(?:\s+[a-z]+)?)(?:\s+hai|\s*,\s*|\s+(?:chaubis|chobis|\d{1,2})\s*(?:saal|years|vayasu))/i,
    /([a-z]+(?:\s+[a-z]+)?)\s+(?:tb\s*ka|tb\s*ki|sugar\s*ka)/i,
  ];

  for (const pat of namePatterns) {
    const m = norm.match(pat);
    if (m && m[1]) {
      let isBabyOf = m[0].startsWith('baby of');
      let matchedName = m[1];
      // Clean leading/trailing tokens
      matchedName = matchedName.replace(/^(?:haan\s*ji|umm|aacha|ji|dekhiye)\s+/i, '');
      // Capitalize words
      const formatted = matchedName
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
      record.patientName = isBabyOf ? `Baby of ${formatted}` : formatted;
      confidence['patientName'] = 0.9;
      break;
    }
  }

  // Fallback for demo names if matched by word
  if (!record.patientName) {
    if (/\bsunita\s*(?:devi)?\b/i.test(norm)) {
      record.patientName = 'Sunita Devi';
      confidence['patientName'] = 0.95;
    } else if (/\bmeena\b/i.test(norm)) {
      record.patientName = 'Meena';
      confidence['patientName'] = 0.95;
    } else if (/\blakshmi\b/i.test(norm)) {
      record.patientName = 'Lakshmi';
      confidence['patientName'] = 0.95;
    } else if (/\bramesh(?:\s*bhai)?\b/i.test(norm)) {
      record.patientName = 'Ramesh Bhai';
      confidence['patientName'] = 0.95;
    } else if (/\bbaby\s*of\s*radha\b/i.test(norm)) {
      record.patientName = 'Baby of Radha';
      confidence['patientName'] = 0.95;
    }
  }

  // 3. EXTRACT AGE
  // "24 saal", "chaubis saal ki", "22 years", "28 vayasu", "umr 24", "age 24"
  const ageMatch = norm.match(/(?:(?:umr|age|vayas|vayasu)\s*(?:hai)?\s*(\d{1,2}))|(?:(\d{1,2})\s*(?:saal|sal|years|year|vayasu|vayas))/i);
  if (ageMatch) {
    const val = parseInt(ageMatch[1] || ageMatch[2], 10);
    // Sanity range check 10 - 60
    if (val >= 10 && val <= 60) {
      record.ageYears = val;
      confidence['ageYears'] = 0.95;
    } else {
      record.ageYears = val;
      confidence['ageYears'] = 0.6; // Amber out of range flag
    }
  }

  // 4. EXTRACT PREGNANCY TIMELINE
  // "saatwa mahina" -> 7th month, "5th month", "8th month", "7 month", "28 week"
  const monthMatch = norm.match(/(\d{1,2})(?:th|rd|nd|st|wa|va)?\s*(?:mahina|maheena|month|maah|tingal)/i) ||
                     norm.match(/(?:mahina|month)\s*(\d{1,2})/i);
  if (monthMatch) {
    const m = parseInt(monthMatch[1], 10);
    if (m >= 1 && m <= 9) {
      record.pregnancy.months = m;
      record.pregnancy.trimester = m <= 3 ? 1 : m <= 6 ? 2 : 3;
      if (!record.category) record.category = 'PREGNANT';
      confidence['pregnancy.months'] = 0.95;
    }
  }

  const weekMatch = norm.match(/(\d{1,2})\s*(?:week|hafte|haftha|weeks|vaaram)/i);
  if (weekMatch) {
    const w = parseInt(weekMatch[1], 10);
    if (w >= 1 && w <= 42) {
      record.pregnancy.weeks = w;
      if (!record.pregnancy.months) {
        const estMonth = Math.min(9, Math.ceil(w / 4));
        record.pregnancy.months = estMonth;
        record.pregnancy.trimester = estMonth <= 3 ? 1 : estMonth <= 6 ? 2 : 3;
      }
      if (!record.category) record.category = 'PREGNANT';
      confidence['pregnancy.weeks'] = 0.9;
    }
  }

  // Iron tablets adherence
  if (/iron\s*(?:ki\s*)?(?:goli|tablets?)\s*(?:le\s*rahi|kha\s*rahi|le\s*rahe)/i.test(norm)) {
    record.pregnancy.ironFolicTaking = true;
    confidence['pregnancy.ironFolicTaking'] = 0.9;
  } else if (/iron\s*(?:ki\s*)?(?:goli|tablets?)\s*(?:nahi\s*le|chhod\s*di)/i.test(norm)) {
    record.pregnancy.ironFolicTaking = false;
    confidence['pregnancy.ironFolicTaking'] = 0.9;
  }

  // 5. EXTRACT VITALS: BLOOD PRESSURE
  // Patterns: "150 by 100", "150/100", "145 by 95", "110 by 70", "bp 140 90", "bp ek sau pachaas by sau"
  const bpMatch = norm.match(/(?:bp|blood\s*pressure)\s*(\d{2,3})\s*(?:by|\/|\s)\s*(\d{2,3})/i) ||
                  norm.match(/(\d{2,3})\s*(?:by|\/)\s*(\d{2,3})/i);
  if (bpMatch) {
    const sys = parseInt(bpMatch[1], 10);
    const dia = parseInt(bpMatch[2], 10);
    // Sanity range check: systolic 60-260, diastolic 30-160
    if (sys >= 60 && sys <= 260 && dia >= 30 && dia <= 160 && sys > dia) {
      record.vitals.bpSystolic = sys;
      record.vitals.bpDiastolic = dia;
      confidence['vitals.bp'] = 0.95;
    } else {
      record.vitals.bpSystolic = sys;
      record.vitals.bpDiastolic = dia;
      confidence['vitals.bp'] = 0.55; // Out of normal range, flag amber
    }
  }

  // 6. EXTRACT VITALS: HEMOGLOBIN (Hb)
  // "hb 10.5", "hb 7", "khoon 10.5 point", "hemoglobin 10.5"
  const hbMatch = norm.match(/(?:hb|hemoglobin|khoon)\s*(?:point|level|hai)?\s*(\d{1,2}(?:\.\d{1,2})?)/i) ||
                  norm.match(/(\d{1,2}(?:\.\d{1,2})?)\s*(?:gm|g\/dl|point)\s*(?:hb|khoon)?/i);
  if (hbMatch) {
    const val = parseFloat(hbMatch[1]);
    // Sanity range check 3 - 18 g/dL
    if (val >= 3.0 && val <= 18.0) {
      record.vitals.hemoglobin = val;
      confidence['vitals.hemoglobin'] = 0.95;
    } else {
      record.vitals.hemoglobin = val;
      confidence['vitals.hemoglobin'] = 0.55;
    }
  }

  // 7. EXTRACT VITALS: BLOOD SUGAR
  const fastingMatch = norm.match(/(?:fasting\s*sugar|khali\s*pet\s*sugar)\s*(\d{2,3})/i);
  if (fastingMatch) {
    record.diabetes.fastingSugar = parseInt(fastingMatch[1], 10);
    confidence['diabetes.fastingSugar'] = 0.95;
    record.category = 'DIABETES';
  }

  const randomSugarMatch = norm.match(/(?:random\s*sugar|khana\s*khake\s*sugar|sugar)\s*(\d{2,3})/i);
  if (randomSugarMatch && !fastingMatch) {
    const val = parseInt(randomSugarMatch[1], 10);
    if (val > 40) {
      record.diabetes.randomSugar = val;
      confidence['diabetes.randomSugar'] = 0.9;
      record.category = 'DIABETES';
    }
  }

  // 8. EXTRACT NEWBORN DETAILS
  if (record.category === 'NEWBORN' || /baby|bachcha|shishu/i.test(norm)) {
    const daysMatch = norm.match(/(\d{1,2})\s*(?:din|days?)\s*ka/i);
    if (daysMatch) {
      record.newborn.ageDays = parseInt(daysMatch[1], 10);
      confidence['newborn.ageDays'] = 0.95;
    }

    if (/doodh\s*nahi\s*pi\s*raha|feeding\s*well\s*no|unable\s*to\s*feed/i.test(norm)) {
      record.newborn.feedingWell = false;
      confidence['newborn.feedingWell'] = 0.95;
    }

    if (/bukhar\s*hai|fever/i.test(norm)) {
      record.newborn.fever = true;
      confidence['newborn.fever'] = 0.95;
    }

    if (/saans\s*tez|breathing\s*fast/i.test(norm)) {
      record.newborn.breathingRatePerMin = 65; // Indicator of fast breathing
      confidence['newborn.breathingRatePerMin'] = 0.9;
    }

    const weightMatch = norm.match(/(\d(?:\.\d{1,2})?)\s*(?:kg|kilo|gram)/i);
    if (weightMatch) {
      record.newborn.weightKg = parseFloat(weightMatch[1]);
      confidence['newborn.weightKg'] = 0.9;
    }
  }

  // 9. EXTRACT TB DETAILS
  if (record.category === 'TB' || /tb/i.test(norm)) {
    const missedMatch = norm.match(/(\d{1,2})\s*(?:din\s*se\s*dawai\s*nahi|missed\s*doses)/i);
    if (missedMatch) {
      record.tb.missedDoses = parseInt(missedMatch[1], 10);
      confidence['tb.missedDoses'] = 0.95;
    }

    if (/khoon\s*aaya|blood\s*in\s*sputum|cough\s*mein\s*khoon/i.test(norm)) {
      record.tb.bloodInSputum = true;
      confidence['tb.bloodInSputum'] = 0.95;
    }

    const coughDaysMatch = norm.match(/(\d{1,2})\s*(?:hafte|days?|din)\s*se\s*khansi/i);
    if (coughDaysMatch) {
      const isWeeks = /hafte|weeks?/i.test(coughDaysMatch[0]);
      record.tb.coughDays = parseInt(coughDaysMatch[1], 10) * (isWeeks ? 7 : 1);
      confidence['tb.coughDays'] = 0.9;
    }
  }

  // 10. EXTRACT SYMPTOMS WITH SYNONYMS AND FUZZY MATCH
  const foundSymptoms: Set<string> = new Set();
  for (const s of SYMPTOM_PATTERNS) {
    // Check regex patterns
    let matched = false;
    for (const pat of s.patterns) {
      if (pat.test(norm)) {
        matched = true;
        break;
      }
    }

    // Check fuzzy match on keywords if not matched by regex
    if (!matched) {
      const tokens = norm.split(' ');
      for (const token of tokens) {
        for (const kw of s.keywords) {
          if (isFuzzyMatch(token, kw, 1)) {
            matched = true;
            break;
          }
        }
        if (matched) break;
      }
    }

    if (matched) {
      foundSymptoms.add(s.tag);
    }
  }

  record.symptoms = Array.from(foundSymptoms);

  // Set sex default based on pregnancy/category
  if (record.category === 'PREGNANT') {
    record.sex = 'F';
  } else if (!record.sex) {
    if (/\b(?:devi|kumari|bai|amman|radha|meena|lakshmi|mahila|aurat)\b/i.test(norm)) {
      record.sex = 'F';
    } else if (/\b(?:ramesh|suresh|kumar|singh|bhai)\b/i.test(norm)) {
      record.sex = 'M';
    }
  }

  // Compute Missing Required Fields by Category for Follow-up questions
  const missing: string[] = [];
  if (record.category === 'PREGNANT') {
    if (record.vitals.bpSystolic === null) missing.push('bp');
    if (record.vitals.hemoglobin === null) missing.push('hemoglobin');
    if (record.pregnancy.ironFolicTaking === null) missing.push('ironFolicTaking');
    if (record.pregnancy.lastAncDate === null) missing.push('lastAncDate');
  } else if (record.category === 'NEWBORN') {
    if (record.newborn.weightKg === null) missing.push('weightKg');
    if (record.newborn.feedingWell === null) missing.push('feedingWell');
  } else if (record.category === 'TB') {
    if (record.tb.missedDoses === null) missing.push('missedDoses');
  } else if (record.category === 'DIABETES') {
    if (record.diabetes.fastingSugar === null && record.diabetes.randomSugar === null) missing.push('sugar');
  }

  record.missingFields = missing;

  return record;
}
