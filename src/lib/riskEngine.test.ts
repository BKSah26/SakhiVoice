import { describe, it, expect } from 'vitest';
import { evaluateRisk } from './riskEngine';
import { StructuredRecord } from '../types';

function createMockRecord(overrides: Partial<StructuredRecord> = {}): StructuredRecord {
  return {
    patientName: 'Test Patient',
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
      ancVisitsCount: null,
      ironFolicTaking: true,
      ttVaccineDone: true,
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
      bpSystolic: 120,
      bpDiastolic: 80,
      weightKg: 55,
      hemoglobin: 12.0,
      temperatureF: 98.4,
      pulse: 76,
      spo2: 99,
    },
    symptoms: [],
    notes: null,
    missingFields: [],
    confidence: {},
    ...overrides,
  };
}

describe('Risk Engine Deterministic Evaluations', () => {
  it('Headline Case 1: Sunita Devi with BP 150/100, swelling feet, and headache triggers R1 Possible Pre-Eclampsia (RED)', () => {
    const record = createMockRecord({
      patientName: 'Sunita Devi',
      ageYears: 24,
      category: 'PREGNANT',
      vitals: {
        bpSystolic: 150,
        bpDiastolic: 100,
        weightKg: 58,
        hemoglobin: 11.5,
        temperatureF: 98.4,
        pulse: 82,
        spo2: 98,
      },
      symptoms: ['swelling_feet', 'headache'],
    });

    const result = evaluateRisk(record, 'en');
    expect(result.riskLevel).toBe('RED');
    expect(result.primaryRule?.ruleId).toBe('R1_PREECLAMPSIA');
    expect(result.displayAction).toContain('Refer to PHC immediately');
  });

  it('Case 2: Severe Hypertension BP 160/110 triggers R2 (RED)', () => {
    const record = createMockRecord({
      vitals: {
        bpSystolic: 165,
        bpDiastolic: 112,
        weightKg: 60,
        hemoglobin: 11.0,
        temperatureF: 98.4,
        pulse: 88,
        spo2: 98,
      },
      symptoms: [],
    });

    const result = evaluateRisk(record, 'en');
    expect(result.riskLevel).toBe('RED');
    expect(result.primaryRule?.ruleId).toBe('R2_SEVERE_HTN');
  });

  it('Case 3: Convulsions during pregnancy triggers R3 Eclampsia (RED)', () => {
    const record = createMockRecord({
      symptoms: ['convulsions'],
    });

    const result = evaluateRisk(record, 'en');
    expect(result.riskLevel).toBe('RED');
    expect(result.primaryRule?.ruleId).toBe('R3_CONVULSIONS');
  });

  it('Case 4: Vaginal bleeding during pregnancy triggers R4 (RED)', () => {
    const record = createMockRecord({
      symptoms: ['bleeding'],
    });

    const result = evaluateRisk(record, 'en');
    expect(result.riskLevel).toBe('RED');
    expect(result.primaryRule?.ruleId).toBe('R4_BLEEDING');
  });

  it('Case 5: Severe Anemia with Hb < 7.0 triggers R5 (RED)', () => {
    const record = createMockRecord({
      vitals: {
        bpSystolic: 110,
        bpDiastolic: 70,
        weightKg: 50,
        hemoglobin: 6.4,
        temperatureF: 98.4,
        pulse: 80,
        spo2: 97,
      },
    });

    const result = evaluateRisk(record, 'en');
    expect(result.riskLevel).toBe('RED');
    expect(result.primaryRule?.ruleId).toBe('R5_SEVERE_ANEMIA');
  });

  it('Case 6: Reduced fetal movement in 3rd trimester triggers R6 (RED)', () => {
    const record = createMockRecord({
      pregnancy: {
        months: 8,
        trimester: 3,
        weeks: 32,
        lmpDate: null,
        eddDate: null,
        lastAncDate: null,
        ancVisitsCount: null,
        ironFolicTaking: true,
        ttVaccineDone: true,
      },
      symptoms: ['reduced_fetal_movement'],
    });

    const result = evaluateRisk(record, 'en');
    expect(result.riskLevel).toBe('RED');
    expect(result.primaryRule?.ruleId).toBe('R6_FETAL_MOVEMENT');
  });

  it('Case 7: Borderline BP 135/88 triggers Y1 (YELLOW)', () => {
    const record = createMockRecord({
      vitals: {
        bpSystolic: 135,
        bpDiastolic: 88,
        weightKg: 55,
        hemoglobin: 12.0,
        temperatureF: 98.4,
        pulse: 76,
        spo2: 99,
      },
      symptoms: [],
    });

    const result = evaluateRisk(record, 'en');
    expect(result.riskLevel).toBe('YELLOW');
    expect(result.primaryRule?.ruleId).toBe('Y1_MILD_HTN');
  });

  it('Case 8: Moderate Anemia Hb 10.5 triggers Y2 (YELLOW)', () => {
    const record = createMockRecord({
      patientName: 'Meena',
      vitals: {
        bpSystolic: 110,
        bpDiastolic: 70,
        weightKg: 52,
        hemoglobin: 10.5,
        temperatureF: 98.4,
        pulse: 74,
        spo2: 99,
      },
    });

    const result = evaluateRisk(record, 'en');
    expect(result.riskLevel).toBe('YELLOW');
    expect(result.primaryRule?.ruleId).toBe('Y2_MODERATE_ANEMIA');
  });

  it('Case 9: Newborn danger signs trigger NB_R1 (RED)', () => {
    const record = createMockRecord({
      patientName: 'Baby of Radha',
      category: 'NEWBORN',
      newborn: {
        ageDays: 6,
        weightKg: 2.4,
        feedingWell: false,
        breastfeedingExclusive: true,
        jaundice: false,
        fever: true,
        breathingRatePerMin: 65,
        cordInfection: false,
        vaccinesGiven: [],
      },
    });

    const result = evaluateRisk(record, 'en');
    expect(result.riskLevel).toBe('RED');
    expect(result.primaryRule?.ruleId).toBe('NB_R1_DANGER_SIGNS');
  });

  it('Case 10: TB with blood in cough and 3 missed doses triggers TB_R1 (RED)', () => {
    const record = createMockRecord({
      patientName: 'Ramesh Bhai',
      category: 'TB',
      tb: {
        coughDays: 20,
        weightLoss: true,
        nightSweats: true,
        bloodInSputum: true,
        onTreatment: true,
        missedDoses: 3,
      },
      symptoms: ['bleeding', 'cough'],
    });

    const result = evaluateRisk(record, 'en');
    expect(result.riskLevel).toBe('RED');
    expect(result.primaryRule?.ruleId).toBe('TB_R1_DANGER');
  });

  it('Case 11: Diabetes with fasting sugar > 300 triggers DM_R1 (RED)', () => {
    const record = createMockRecord({
      patientName: 'Mohan Lal',
      category: 'DIABETES',
      diabetes: {
        fastingSugar: 340,
        randomSugar: null,
        onMedication: true,
        missedMedication: false,
      },
    });

    const result = evaluateRisk(record, 'en');
    expect(result.riskLevel).toBe('RED');
    expect(result.primaryRule?.ruleId).toBe('DM_R1_CRITICAL_GLUCOSE');
  });

  it('Case 12: Normal healthy pregnant mother is GREEN', () => {
    const record = createMockRecord({
      patientName: 'Anjali Sharma',
      ageYears: 25,
      category: 'PREGNANT',
      vitals: {
        bpSystolic: 116,
        bpDiastolic: 76,
        weightKg: 56,
        hemoglobin: 12.2,
        temperatureF: 98.4,
        pulse: 72,
        spo2: 99,
      },
      symptoms: [],
    });

    const result = evaluateRisk(record, 'en');
    expect(result.riskLevel).toBe('GREEN');
    expect(result.triggeredRules.length).toBe(0);
  });
});
