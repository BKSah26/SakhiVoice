import { Patient, VisitRecord } from '../types';

const PATIENTS_STORAGE_KEY = 'sakhivoice_patients';
const VISITS_STORAGE_KEY = 'sakhivoice_visits';

// 15 Synthetic Patients with realistic Indian names, villages, and risk conditions
export const INITIAL_SYNTHETIC_PATIENTS: Patient[] = [
  {
    id: 'pat-1',
    name: 'Sunita Devi',
    age: 24,
    sex: 'F',
    category: 'PREGNANT',
    village: 'Rampur',
    phone: '+91 98765 43210',
    language: 'hi',
    workerId: 'w-1',
    riskLevel: 'RED',
    lmpDate: '2026-05-10',
    eddDate: '2027-02-15',
    lastVisitDate: '2026-11-28',
  },
  {
    id: 'pat-2',
    name: 'Meena Sharma',
    age: 22,
    sex: 'F',
    category: 'PREGNANT',
    village: 'Gopalpur',
    phone: '+91 98765 43211',
    language: 'hi',
    workerId: 'w-1',
    riskLevel: 'YELLOW',
    lmpDate: '2026-07-01',
    eddDate: '2027-04-07',
    lastVisitDate: '2026-11-25',
  },
  {
    id: 'pat-3',
    name: 'Lakshmi Sundaram',
    age: 28,
    sex: 'F',
    category: 'PREGNANT',
    village: 'Thirunagar',
    phone: '+91 98765 43212',
    language: 'ta',
    workerId: 'w-2',
    riskLevel: 'RED',
    lmpDate: '2026-04-12',
    eddDate: '2027-01-17',
    lastVisitDate: '2026-11-27',
  },
  {
    id: 'pat-4',
    name: 'Baby of Radha',
    age: 0,
    sex: 'F',
    category: 'NEWBORN',
    village: 'Rampur',
    phone: '+91 98765 43213',
    language: 'hi',
    workerId: 'w-1',
    riskLevel: 'RED',
    lastVisitDate: '2026-11-29',
  },
  {
    id: 'pat-5',
    name: 'Ramesh Bhai',
    age: 46,
    sex: 'M',
    category: 'TB',
    village: 'Belgaum',
    phone: '+91 98765 43214',
    language: 'hi',
    workerId: 'w-1',
    riskLevel: 'RED',
    lastVisitDate: '2026-11-29',
  },
  {
    id: 'pat-6',
    name: 'Anandi Bai',
    age: 52,
    sex: 'F',
    category: 'DIABETES',
    village: 'Chandanpur',
    phone: '+91 98765 43215',
    language: 'hi',
    workerId: 'w-1',
    riskLevel: 'YELLOW',
    lastVisitDate: '2026-11-20',
  },
  {
    id: 'pat-7',
    name: 'Pooja Kumari',
    age: 19,
    sex: 'F',
    category: 'PREGNANT',
    village: 'Rampur',
    phone: '+91 98765 43216',
    language: 'hi',
    workerId: 'w-1',
    riskLevel: 'GREEN',
    lmpDate: '2026-08-15',
    eddDate: '2027-05-22',
    lastVisitDate: '2026-11-22',
  },
  {
    id: 'pat-8',
    name: 'Kavitha Murugan',
    age: 26,
    sex: 'F',
    category: 'PREGNANT',
    village: 'Kottur',
    phone: '+91 98765 43217',
    language: 'ta',
    workerId: 'w-2',
    riskLevel: 'GREEN',
    lmpDate: '2026-06-20',
    eddDate: '2027-03-27',
    lastVisitDate: '2026-11-18',
  },
  {
    id: 'pat-9',
    name: 'Baby of Priyanka',
    age: 0,
    sex: 'M',
    category: 'NEWBORN',
    village: 'Gopalpur',
    phone: '+91 98765 43218',
    language: 'hi',
    workerId: 'w-1',
    riskLevel: 'GREEN',
    lastVisitDate: '2026-11-24',
  },
  {
    id: 'pat-10',
    name: 'Suresh Kumar',
    age: 38,
    sex: 'M',
    category: 'TB',
    village: 'Rampur',
    phone: '+91 98765 43219',
    language: 'hi',
    workerId: 'w-1',
    riskLevel: 'GREEN',
    lastVisitDate: '2026-11-26',
  },
  {
    id: 'pat-11',
    name: 'Geeta Verma',
    age: 29,
    sex: 'F',
    category: 'PREGNANT',
    village: 'Chandanpur',
    phone: '+91 98765 43220',
    language: 'hi',
    workerId: 'w-3',
    riskLevel: 'YELLOW',
    lmpDate: '2026-03-05',
    eddDate: '2026-12-10',
    lastVisitDate: '2026-11-15',
  },
  {
    id: 'pat-12',
    name: 'Kamla Yadav',
    age: 36,
    sex: 'F',
    category: 'PREGNANT',
    village: 'Rampur',
    phone: '+91 98765 43221',
    language: 'hi',
    workerId: 'w-1',
    riskLevel: 'YELLOW',
    lmpDate: '2026-07-22',
    eddDate: '2027-04-29',
    lastVisitDate: '2026-11-12',
  },
  {
    id: 'pat-13',
    name: 'Baby of Anitha',
    age: 0,
    sex: 'F',
    category: 'NEWBORN',
    village: 'Thirunagar',
    phone: '+91 98765 43222',
    language: 'ta',
    workerId: 'w-2',
    riskLevel: 'YELLOW',
    lastVisitDate: '2026-11-28',
  },
  {
    id: 'pat-14',
    name: 'Mohan Lal',
    age: 58,
    sex: 'M',
    category: 'DIABETES',
    village: 'Gopalpur',
    phone: '+91 98765 43223',
    language: 'hi',
    workerId: 'w-1',
    riskLevel: 'RED',
    lastVisitDate: '2026-11-21',
  },
  {
    id: 'pat-15',
    name: 'Rekha Devi',
    age: 23,
    sex: 'F',
    category: 'PREGNANT',
    village: 'Belgaum',
    phone: '+91 98765 43224',
    language: 'hi',
    workerId: 'w-3',
    riskLevel: 'GREEN',
    lmpDate: '2026-08-01',
    eddDate: '2027-05-08',
    lastVisitDate: '2026-11-27',
  },
];

// Initial seeded past visits to make supervisor dashboard look populated immediately
export const INITIAL_SEEDED_VISITS: VisitRecord[] = [
  {
    id: 'visit-init-1',
    patientId: 'pat-1',
    patientName: 'Sunita Devi',
    village: 'Rampur',
    workerId: 'w-1',
    workerName: 'Sunita (ASHA)',
    category: 'PREGNANT',
    visitDatetime: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    rawTranscript: 'Sunita Devi, 24 saal, saatwa mahina, BP 150/100, pair mein sujan aur sar dard',
    languageDetected: 'hi',
    structuredData: {
      patientName: 'Sunita Devi',
      ageYears: 24,
      sex: 'F',
      category: 'PREGNANT',
      pregnancy: {
        months: 7,
        trimester: 3,
        weeks: 28,
        lmpDate: null,
        eddDate: null,
        lastAncDate: null,
        ancVisitsCount: 3,
        ironFolicTaking: true,
        ttVaccineDone: true,
      },
      newborn: { ageDays: null, weightKg: null, feedingWell: null, breastfeedingExclusive: null, jaundice: null, fever: null, breathingRatePerMin: null, cordInfection: null, vaccinesGiven: [] },
      tb: { coughDays: null, weightLoss: null, nightSweats: null, bloodInSputum: null, onTreatment: null, missedDoses: null },
      diabetes: { fastingSugar: null, randomSugar: null, onMedication: null, missedMedication: null },
      vitals: { bpSystolic: 150, bpDiastolic: 100, weightKg: 58, hemoglobin: 11.2, temperatureF: 98.6, pulse: 84, spo2: 98 },
      symptoms: ['swelling_feet', 'headache'],
      notes: null,
      missingFields: [],
      confidence: {},
    },
    riskLevel: 'RED',
    riskTitle: 'Possible Pre-Eclampsia',
    riskReason: 'BP: 150/100 mmHg with danger signs: swelling_feet, headache',
    recommendedAction: 'Possible pre-eclampsia. Refer to PHC immediately.',
    confirmed: true,
    timeSpentSeconds: 28,
    createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    acknowledged: false,
  },
  {
    id: 'visit-init-2',
    patientId: 'pat-3',
    patientName: 'Lakshmi Sundaram',
    village: 'Thirunagar',
    workerId: 'w-2',
    workerName: 'Kalaivani (ANM)',
    category: 'PREGNANT',
    visitDatetime: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    rawTranscript: 'Lakshmi, 28 vayasu, 8th month, BP 145 by 95, kaal la veekkam, thalai vali',
    languageDetected: 'ta',
    structuredData: {
      patientName: 'Lakshmi Sundaram',
      ageYears: 28,
      sex: 'F',
      category: 'PREGNANT',
      pregnancy: {
        months: 8,
        trimester: 3,
        weeks: 32,
        lmpDate: null,
        eddDate: null,
        lastAncDate: null,
        ancVisitsCount: 4,
        ironFolicTaking: true,
        ttVaccineDone: true,
      },
      newborn: { ageDays: null, weightKg: null, feedingWell: null, breastfeedingExclusive: null, jaundice: null, fever: null, breathingRatePerMin: null, cordInfection: null, vaccinesGiven: [] },
      tb: { coughDays: null, weightLoss: null, nightSweats: null, bloodInSputum: null, onTreatment: null, missedDoses: null },
      diabetes: { fastingSugar: null, randomSugar: null, onMedication: null, missedMedication: null },
      vitals: { bpSystolic: 145, bpDiastolic: 95, weightKg: 62, hemoglobin: 10.8, temperatureF: 98.4, pulse: 82, spo2: 99 },
      symptoms: ['swelling_feet', 'headache'],
      notes: null,
      missingFields: [],
      confidence: {},
    },
    riskLevel: 'RED',
    riskTitle: 'Possible Pre-Eclampsia',
    riskReason: 'BP 145/95 with swelling in feet and headache',
    recommendedAction: 'Possible pre-eclampsia. Refer to PHC immediately.',
    confirmed: true,
    timeSpentSeconds: 26,
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    acknowledged: false,
  },
  {
    id: 'visit-init-3',
    patientId: 'pat-2',
    patientName: 'Meena Sharma',
    village: 'Gopalpur',
    workerId: 'w-1',
    workerName: 'Sunita (ASHA)',
    category: 'PREGNANT',
    visitDatetime: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    rawTranscript: 'Meena, 22 years, 5th month, BP 110 by 70, Hb 10.5',
    languageDetected: 'hi',
    structuredData: {
      patientName: 'Meena Sharma',
      ageYears: 22,
      sex: 'F',
      category: 'PREGNANT',
      pregnancy: {
        months: 5,
        trimester: 2,
        weeks: 20,
        lmpDate: null,
        eddDate: null,
        lastAncDate: null,
        ancVisitsCount: 2,
        ironFolicTaking: true,
        ttVaccineDone: true,
      },
      newborn: { ageDays: null, weightKg: null, feedingWell: null, breastfeedingExclusive: null, jaundice: null, fever: null, breathingRatePerMin: null, cordInfection: null, vaccinesGiven: [] },
      tb: { coughDays: null, weightLoss: null, nightSweats: null, bloodInSputum: null, onTreatment: null, missedDoses: null },
      diabetes: { fastingSugar: null, randomSugar: null, onMedication: null, missedMedication: null },
      vitals: { bpSystolic: 110, bpDiastolic: 70, weightKg: 51, hemoglobin: 10.5, temperatureF: 98.4, pulse: 76, spo2: 99 },
      symptoms: [],
      notes: null,
      missingFields: [],
      confidence: {},
    },
    riskLevel: 'YELLOW',
    riskTitle: 'Mild to Moderate Anemia',
    riskReason: 'Hemoglobin: 10.5 g/dL',
    recommendedAction: 'Counsel on daily IFA tablets, iron-rich diet, and recheck in 2 weeks.',
    confirmed: true,
    timeSpentSeconds: 24,
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    acknowledged: true,
  },
];

/**
 * Storage & BroadcastChannel Manager
 */
class StorageService {
  private channel: BroadcastChannel | null = null;
  private listeners: Array<(event: { type: string; payload?: unknown }) => void> = [];

  constructor() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.channel = new BroadcastChannel('sakhivoice_channel');
        this.channel.onmessage = (event) => {
          this.listeners.forEach((fn) => fn(event.data));
        };
      } catch {
        // Fallback for browsers without BroadcastChannel
      }
    }
  }

  public subscribe(fn: (event: { type: string; payload?: unknown }) => void) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  public broadcast(type: string, payload?: unknown) {
    if (this.channel) {
      try {
        this.channel.postMessage({ type, payload });
      } catch {
        // Ignore
      }
    }
    // Also notify local listeners in current tab
    this.listeners.forEach((fn) => fn({ type, payload }));
  }

  public getPatients(): Patient[] {
    if (typeof window === 'undefined') return INITIAL_SYNTHETIC_PATIENTS;
    try {
      const stored = localStorage.getItem(PATIENTS_STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(PATIENTS_STORAGE_KEY, JSON.stringify(INITIAL_SYNTHETIC_PATIENTS));
        return INITIAL_SYNTHETIC_PATIENTS;
      }
      return JSON.parse(stored);
    } catch {
      return INITIAL_SYNTHETIC_PATIENTS;
    }
  }

  public getVisits(): VisitRecord[] {
    if (typeof window === 'undefined') return INITIAL_SEEDED_VISITS;
    try {
      const stored = localStorage.getItem(VISITS_STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(VISITS_STORAGE_KEY, JSON.stringify(INITIAL_SEEDED_VISITS));
        return INITIAL_SEEDED_VISITS;
      }
      return JSON.parse(stored);
    } catch {
      return INITIAL_SEEDED_VISITS;
    }
  }

  public saveVisit(visit: VisitRecord): void {
    const visits = this.getVisits();
    // Add new visit at the front
    const updated = [visit, ...visits.filter((v) => v.id !== visit.id)];
    if (typeof window !== 'undefined') {
      localStorage.setItem(VISITS_STORAGE_KEY, JSON.stringify(updated));
    }

    // Update patient's last visit & risk level
    const patients = this.getPatients();
    const existing = patients.find((p) => p.name.toLowerCase() === visit.patientName.toLowerCase() || p.id === visit.patientId);
    if (existing) {
      existing.lastVisitDate = new Date().toISOString();
      existing.riskLevel = visit.riskLevel;
    } else {
      // Create new patient
      const newPat: Patient = {
        id: visit.patientId || `pat-${Date.now()}`,
        name: visit.patientName,
        age: visit.structuredData.ageYears || 24,
        sex: visit.structuredData.sex || 'F',
        category: visit.category,
        village: visit.village || 'Rampur',
        language: (visit.languageDetected as 'hi' | 'en' | 'ta') || 'hi',
        workerId: visit.workerId,
        lastVisitDate: new Date().toISOString(),
        riskLevel: visit.riskLevel,
      };
      patients.push(newPat);
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(PATIENTS_STORAGE_KEY, JSON.stringify(patients));
    }

    // Broadcast live to supervisor tab
    this.broadcast('NEW_VISIT', visit);
  }

  public acknowledgeVisit(visitId: string): void {
    const visits = this.getVisits();
    const target = visits.find((v) => v.id === visitId);
    if (target) {
      target.acknowledged = true;
      if (typeof window !== 'undefined') {
        localStorage.setItem(VISITS_STORAGE_KEY, JSON.stringify(visits));
      }
      this.broadcast('ACK_VISIT', { visitId });
    }
  }
}

export const storage = new StorageService();
