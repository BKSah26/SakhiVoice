import { describe, it, expect } from 'vitest';
import { extractStructuredRecord } from './extractor';
import { applyVoicePatch } from './corrections';
import { evaluateRisk } from './riskEngine';

describe('In-Browser Extractor and Voice Corrections', () => {
  it('Demo Chip 1: Hinglish messy dictation for Sunita Devi with BP 150/100 and headache', () => {
    const input = 'haan ji... Sunita Devi hai, umm, chaubis saal ki, saatwa mahina chal raha hai, BP ek sau pachaas by sau aaya, pair mein sujan hai aur sar mein bahut dard hai.';
    const record = extractStructuredRecord(input);

    expect(record.patientName).toBe('Sunita Devi');
    expect(record.ageYears).toBe(24);
    expect(record.category).toBe('PREGNANT');
    expect(record.pregnancy.months).toBe(7);
    expect(record.pregnancy.trimester).toBe(3);
    expect(record.vitals.bpSystolic).toBe(150);
    expect(record.vitals.bpDiastolic).toBe(100);
    expect(record.symptoms).toContain('swelling_feet');
    expect(record.symptoms).toContain('headache');

    const risk = evaluateRisk(record, 'hi');
    expect(risk.riskLevel).toBe('RED');
    expect(risk.primaryRule?.ruleId).toBe('R1_PREECLAMPSIA');
  });

  it('Demo Chip 2: Meena 22 years 5th month BP 110/70 Hb 10.5', () => {
    const input = 'Meena, 22 years, 5th month, BP 110 by 70, Hb 10.5.';
    const record = extractStructuredRecord(input);

    expect(record.patientName).toBe('Meena');
    expect(record.ageYears).toBe(22);
    expect(record.category).toBe('PREGNANT');
    expect(record.pregnancy.months).toBe(5);
    expect(record.vitals.bpSystolic).toBe(110);
    expect(record.vitals.bpDiastolic).toBe(70);
    expect(record.vitals.hemoglobin).toBe(10.5);

    const risk = evaluateRisk(record, 'en');
    expect(risk.riskLevel).toBe('YELLOW');
    expect(risk.primaryRule?.ruleId).toBe('Y2_MODERATE_ANEMIA');
  });

  it('Demo Chip 3: Tamil-English noisy mix for Lakshmi', () => {
    const input = 'Lakshmi, 28 vayasu, 8th month, BP 145 by 95, kaal la veekkam, thalai vali.';
    const record = extractStructuredRecord(input);

    expect(record.patientName).toBe('Lakshmi');
    expect(record.ageYears).toBe(28);
    expect(record.pregnancy.months).toBe(8);
    expect(record.vitals.bpSystolic).toBe(145);
    expect(record.vitals.bpDiastolic).toBe(95);
    expect(record.symptoms).toContain('swelling_feet');
    expect(record.symptoms).toContain('headache');

    const risk = evaluateRisk(record, 'ta');
    expect(risk.riskLevel).toBe('RED');
  });

  it('Newborn case: Baby of Radha 6 days, not feeding, fever, fast breathing', () => {
    const input = 'Baby of Radha, 6 din ka, doodh nahi pi raha, bukhar hai, saans tez chal rahi hai.';
    const record = extractStructuredRecord(input);

    expect(record.patientName).toBe('Baby of Radha');
    expect(record.category).toBe('NEWBORN');
    expect(record.newborn.ageDays).toBe(6);
    expect(record.newborn.feedingWell).toBe(false);
    expect(record.newborn.fever).toBe(true);

    const risk = evaluateRisk(record, 'hi');
    expect(risk.riskLevel).toBe('RED');
  });

  it('TB Case: Ramesh bhai, 3 days missed medicine, blood in cough', () => {
    const input = 'Ramesh bhai, TB ka marij, teen din se dawai nahi li, khaansi mein khoon aaya.';
    const record = extractStructuredRecord(input);

    expect(record.patientName).toBe('Ramesh Bhai');
    expect(record.category).toBe('TB');
    expect(record.tb.missedDoses).toBe(3);
    expect(record.tb.bloodInSputum).toBe(true);

    const risk = evaluateRisk(record, 'hi');
    expect(risk.riskLevel).toBe('RED');
  });

  it('Voice Patch: Updates BP when worker says "BP 140 by 90 kar do"', () => {
    const record = extractStructuredRecord('Sunita Devi, BP 150 by 100');
    const patch = applyVoicePatch(record, 'BP 140 by 90 kar do');

    expect(patch).not.toBeNull();
    expect(patch?.updatedRecord.vitals.bpSystolic).toBe(140);
    expect(patch?.updatedRecord.vitals.bpDiastolic).toBe(90);
    expect(patch?.newValueText).toBe('140 by 90');
  });
});
