import { StructuredRecord } from '../types';
import { normalizeTranscript } from './normalizer';

export interface PatchResult {
  updatedRecord: StructuredRecord;
  changedFieldLabel: {
    en: string;
    hi: string;
    ta: string;
  };
  newValueText: string;
}

/**
 * Parses spoken correction commands such as:
 * - "BP 140 by 90 kar do"
 * - "naam Sunita Kumari kar do" / "naam Sunita Kumari"
 * - "Hb 11 point 2 kar do"
 * - "umr 26 saal"
 * - "8th month kar do"
 */
export function applyVoicePatch(
  currentRecord: StructuredRecord,
  correctionUtterance: string
): PatchResult | null {
  const norm = normalizeTranscript(correctionUtterance);
  const updated: StructuredRecord = JSON.parse(JSON.stringify(currentRecord));

  // 1. Blood pressure patch
  const bpMatch = norm.match(/(?:bp|blood\s*pressure)?\s*(\d{2,3})\s*(?:by|\/|\s)\s*(\d{2,3})/i);
  if (bpMatch) {
    const sys = parseInt(bpMatch[1], 10);
    const dia = parseInt(bpMatch[2], 10);
    if (sys >= 60 && sys <= 260 && dia >= 30 && dia <= 160) {
      updated.vitals.bpSystolic = sys;
      updated.vitals.bpDiastolic = dia;
      updated.confidence['vitals.bp'] = 1.0;
      return {
        updatedRecord: updated,
        changedFieldLabel: {
          en: 'Blood Pressure',
          hi: 'रक्तचाप (BP)',
          ta: 'ரத்த அழுத்தம்',
        },
        newValueText: `${sys} by ${dia}`,
      };
    }
  }

  // 2. Name patch: "naam Sunita Kumari", "name Rekha Devi"
  const nameMatch = norm.match(/(?:naam|name)\s+(?:hai\s+)?([a-z]+(?:\s+[a-z]+)?)/i);
  if (nameMatch && nameMatch[1]) {
    const formatted = nameMatch[1]
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
    updated.patientName = formatted;
    updated.confidence['patientName'] = 1.0;
    return {
      updatedRecord: updated,
      changedFieldLabel: {
        en: 'Patient Name',
        hi: 'मरीज का नाम',
        ta: 'நோயாளி பெயர்',
      },
      newValueText: formatted,
    };
  }

  // 3. Hemoglobin patch: "Hb 11", "hemoglobin 10.2"
  const hbMatch = norm.match(/(?:hb|hemoglobin|khoon)\s*(\d{1,2}(?:\.\d{1,2})?)/i);
  if (hbMatch) {
    const val = parseFloat(hbMatch[1]);
    if (val >= 3.0 && val <= 18.0) {
      updated.vitals.hemoglobin = val;
      updated.confidence['vitals.hemoglobin'] = 1.0;
      return {
        updatedRecord: updated,
        changedFieldLabel: {
          en: 'Hemoglobin',
          hi: 'हीमोग्लोबिन (Hb)',
          ta: 'ஹீமோகுளோபின்',
        },
        newValueText: `${val} g/dL`,
      };
    }
  }

  // 4. Age patch: "umr 26 saal", "age 25"
  const ageMatch = norm.match(/(?:umr|age|vayas)\s*(\d{1,2})/i) || norm.match(/(\d{1,2})\s*(?:saal|years|vayasu)/i);
  if (ageMatch) {
    const val = parseInt(ageMatch[1], 10);
    updated.ageYears = val;
    updated.confidence['ageYears'] = 1.0;
    return {
      updatedRecord: updated,
      changedFieldLabel: {
        en: 'Age',
        hi: 'उम्र',
        ta: 'வயது',
      },
      newValueText: `${val} years`,
    };
  }

  // 5. Pregnancy month patch: "8th month", "aathva mahina"
  const monthMatch = norm.match(/(\d{1,2})(?:th|rd|nd|st|wa|va)?\s*(?:mahina|month)/i);
  if (monthMatch) {
    const m = parseInt(monthMatch[1], 10);
    if (m >= 1 && m <= 9) {
      updated.pregnancy.months = m;
      updated.pregnancy.trimester = m <= 3 ? 1 : m <= 6 ? 2 : 3;
      updated.confidence['pregnancy.months'] = 1.0;
      return {
        updatedRecord: updated,
        changedFieldLabel: {
          en: 'Pregnancy Month',
          hi: 'गर्भावस्था का महीना',
          ta: 'கர்ப்ப மாதம்',
        },
        newValueText: `${m} month`,
      };
    }
  }

  return null;
}
