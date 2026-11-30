export type PatientCategory = 'PREGNANT' | 'NEWBORN' | 'TB' | 'DIABETES' | 'OTHER';
export type RiskLevel = 'RED' | 'YELLOW' | 'GREEN';
export type LanguageCode = 'hi' | 'en' | 'ta' | 'auto';

export interface Vitals {
  bpSystolic: number | null;
  bpDiastolic: number | null;
  weightKg: number | null;
  hemoglobin: number | null;
  temperatureF: number | null;
  pulse: number | null;
  spo2: number | null;
}

export interface PregnancyData {
  months: number | null;
  trimester: 1 | 2 | 3 | null;
  weeks: number | null;
  lmpDate: string | null;
  eddDate: string | null;
  lastAncDate: string | null;
  ancVisitsCount: number | null;
  ironFolicTaking: boolean | null;
  ttVaccineDone: boolean | null;
}

export interface NewbornData {
  ageDays: number | null;
  weightKg: number | null;
  feedingWell: boolean | null;
  breastfeedingExclusive: boolean | null;
  jaundice: boolean | null;
  fever: boolean | null;
  breathingRatePerMin: number | null;
  cordInfection: boolean | null;
  vaccinesGiven: string[];
}

export interface TBData {
  coughDays: number | null;
  weightLoss: boolean | null;
  nightSweats: boolean | null;
  bloodInSputum: boolean | null;
  onTreatment: boolean | null;
  missedDoses: number | null;
}

export interface DiabetesData {
  fastingSugar: number | null;
  randomSugar: number | null;
  onMedication: boolean | null;
  missedMedication: boolean | null;
}

export interface StructuredRecord {
  patientName: string | null;
  ageYears: number | null;
  sex: 'F' | 'M' | null;
  category: PatientCategory | null;
  pregnancy: PregnancyData;
  newborn: NewbornData;
  tb: TBData;
  diabetes: DiabetesData;
  vitals: Vitals;
  symptoms: string[]; // normalized tags: swelling_feet, swelling_face, headache, blurred_vision, bleeding, abdominal_pain, reduced_fetal_movement, convulsions, fever, vomiting, breathlessness, burning_urination, leaking_fluid, cough, weakness, dizziness, etc.
  notes: string | null;
  missingFields: string[];
  confidence: Record<string, number>; // 0.0 - 1.0 per field
  extractedAt?: string;
  rawTranscript?: string;
}

export interface RiskRuleResult {
  ruleId: string;
  level: RiskLevel;
  title: {
    en: string;
    hi: string;
    ta: string;
  };
  reason: {
    en: string;
    hi: string;
    ta: string;
  };
  recommendedAction: {
    en: string;
    hi: string;
    ta: string;
  };
  matchedFacts: string[];
}

export interface OverallRiskEvaluation {
  riskLevel: RiskLevel;
  triggeredRules: RiskRuleResult[];
  primaryRule: RiskRuleResult | null;
  displayTitle: string;
  displayReason: string;
  displayAction: string;
}

export interface VisitRecord {
  id: string; // client uuid
  patientId: string;
  patientName: string;
  village: string;
  workerId: string;
  workerName: string;
  category: PatientCategory;
  visitDatetime: string;
  rawTranscript: string;
  languageDetected: string;
  structuredData: StructuredRecord;
  riskLevel: RiskLevel;
  riskTitle: string;
  riskReason: string;
  recommendedAction: string;
  confirmed: boolean;
  timeSpentSeconds: number;
  syncedAt?: string;
  createdAt: string;
  acknowledged?: boolean;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  sex: 'F' | 'M';
  category: PatientCategory;
  village: string;
  phone?: string;
  language: LanguageCode;
  workerId: string;
  lastVisitDate?: string;
  riskLevel?: RiskLevel;
  lmpDate?: string;
  eddDate?: string;
}

export type VoiceFlowState = 
  | 'IDLE'
  | 'LISTENING'
  | 'EXTRACTING'
  | 'FOLLOWUP'
  | 'CONFIRMING'
  | 'SAVED';
