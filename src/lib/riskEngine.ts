import { StructuredRecord, RiskRuleResult, OverallRiskEvaluation, RiskLevel, LanguageCode } from '../types';

export interface RiskRuleDefinition {
  id: string;
  category: 'PREGNANT' | 'NEWBORN' | 'TB' | 'DIABETES' | 'ALL';
  level: RiskLevel;
  check: (record: StructuredRecord) => { triggered: boolean; facts: string[] };
  title: {
    en: string;
    hi: string;
    ta: string;
  };
  reasonTemplate: {
    en: (facts: string[]) => string;
    hi: (facts: string[]) => string;
    ta: (facts: string[]) => string;
  };
  action: {
    en: string;
    hi: string;
    ta: string;
  };
}

export const RISK_RULES: RiskRuleDefinition[] = [
  // ================= PREGNANCY RED =================
  {
    id: 'R2_SEVERE_HTN',
    category: 'PREGNANT',
    level: 'RED',
    check: (r) => {
      const s = r.vitals.bpSystolic;
      const d = r.vitals.bpDiastolic;
      if ((s !== null && s >= 160) || (d !== null && d >= 110)) {
        return {
          triggered: true,
          facts: [`BP: ${s ?? '-'}/${d ?? '-'} mmHg (>= 160/110)`],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Severe Hypertension in Pregnancy',
      hi: 'गर्भावस्था में अति उच्च रक्तचाप (Severe HTN)',
      ta: 'கர்ப்ப காலத்தில் தீவிர உயர் இரத்த அழுத்தம்',
    },
    reasonTemplate: {
      en: (f) => `Critical blood pressure detected: ${f.join(', ')}. Risk of stroke and placental abruption.`,
      hi: (f) => `अत्यधिक गंभीर रक्तचाप दर्ज: ${f.join(', ')}। दौरा या जटिलता का अत्यधिक खतरा।`,
      ta: (f) => `அபாயகரமான ரத்த அழுத்தம்: ${f.join(', ')}. உடனடியாக மருத்துவமனைக்கு அனுப்பவும்.`,
    },
    action: {
      en: 'Urgent emergency referral to First Referral Unit (FRU) / Hospital immediately.',
      hi: 'मरीज को तुरंत FRU या बड़े अस्पताल रेफर करें।',
      ta: 'உடனடியாக FRU அல்லது பெரிய மருத்துவமனைக்கு அனுப்பவும்.',
    },
  },
  {
    id: 'R1_PREECLAMPSIA',
    category: 'PREGNANT',
    level: 'RED',
    check: (r) => {
      const s = r.vitals.bpSystolic;
      const d = r.vitals.bpDiastolic;
      const bpElevated = (s !== null && s >= 140) || (d !== null && d >= 90);
      const preeclampsiaSymptoms = [
        'headache',
        'blurred_vision',
        'swelling_face',
        'swelling_feet',
        'abdominal_pain',
      ];
      const matchedSymptoms = r.symptoms.filter((sym) => preeclampsiaSymptoms.includes(sym));

      if (bpElevated && matchedSymptoms.length > 0) {
        return {
          triggered: true,
          facts: [
            `High BP: ${s ?? '-'}/${d ?? '-'} mmHg`,
            `Danger symptoms: ${matchedSymptoms.join(', ')}`,
          ],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Possible Pre-Eclampsia',
      hi: 'संभावित प्री-एक्लेम्पसिया (Possible Pre-Eclampsia)',
      ta: 'ப்ரீ-எக்லாம்ப்சியா அபாயம் (Pre-Eclampsia)',
    },
    reasonTemplate: {
      en: (f) => `Elevated blood pressure with pre-eclampsia danger signs: ${f.join(', ')}.`,
      hi: (f) => `उच्च रक्तचाप के साथ खतरे के लक्षण मिले: ${f.join(', ')}।`,
      ta: (f) => `உயர் ரத்த அழுத்தத்துடன் ஆபத்து அறிகுறிகள்: ${f.join(', ')}.`,
    },
    action: {
      en: 'Possible pre-eclampsia. Refer to PHC immediately.',
      hi: 'मरीज को तुरंत प्राथमिक स्वास्थ्य केंद्र (PHC) भेजें।',
      ta: 'உடனடியாக PHC-க்கு அனுப்பவும்.',
    },
  },
  {
    id: 'R3_CONVULSIONS',
    category: 'PREGNANT',
    level: 'RED',
    check: (r) => {
      if (r.symptoms.includes('convulsions')) {
        return {
          triggered: true,
          facts: ['Convulsions / fits reported in pregnancy'],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Possible Eclampsia / Convulsions',
      hi: 'एक्लेम्पसिया / दौरे (Eclampsia)',
      ta: 'எக்லாம்ப்சியா / வலிப்பு அபாயம்',
    },
    reasonTemplate: {
      en: () => 'Convulsions or fits reported during pregnancy. Life-threatening obstetric emergency.',
      hi: () => 'गर्भावस्था में झटके या दौरे के लक्षण। यह जीवन के लिए अत्यंत गंभीर आपात स्थिति है।',
      ta: () => 'கர்ப்ப காலத்தில் வலிப்பு ஏற்பட்டுள்ளது. அவசர சிகிச்சை தேவை.',
    },
    action: {
      en: 'Obstetric emergency. Call 108 ambulance and refer to FRU immediately.',
      hi: 'आपात स्थिति! 108 एम्बुलेंस बुलाएं और तुरंत FRU अस्पताल भेजें।',
      ta: 'அவசர நிலை! 108 ஆம்புலன்ஸை அழைத்து உடனடியாக மருத்துவமனைக்கு அனுப்பவும்.',
    },
  },
  {
    id: 'R4_BLEEDING',
    category: 'PREGNANT',
    level: 'RED',
    check: (r) => {
      if (r.symptoms.includes('bleeding')) {
        return {
          triggered: true,
          facts: ['Vaginal bleeding reported during pregnancy'],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Antepartum Hemorrhage / Vaginal Bleeding',
      hi: 'गर्भावस्था में रक्तस्राव (Vaginal Bleeding)',
      ta: 'கர்ப்ப காலத்தில் ரத்தப்போக்கு',
    },
    reasonTemplate: {
      en: () => 'Vaginal bleeding reported during pregnancy. Threat to maternal and fetal life.',
      hi: () => 'गर्भावस्था के दौरान रक्तस्राव। मां और शिशु दोनों के लिए गंभीर खतरा।',
      ta: () => 'கர்ப்பத்தில் ரத்தப்போக்கு ஏற்பட்டுள்ளது. உடனடியாக மருத்துவ உதவி தேவை.',
    },
    action: {
      en: 'Emergency referral to higher health facility immediately.',
      hi: 'मरीज को बिना देर किए उच्च स्वास्थ्य केंद्र पर तुरंत रेफर करें।',
      ta: 'உடனடியாக பெரிய மருத்துவமனைக்கு அனுப்பவும்.',
    },
  },
  {
    id: 'R5_SEVERE_ANEMIA',
    category: 'PREGNANT',
    level: 'RED',
    check: (r) => {
      const hb = r.vitals.hemoglobin;
      if (hb !== null && hb < 7.0) {
        return {
          triggered: true,
          facts: [`Hemoglobin: ${hb} g/dL (< 7.0 g/dL)`],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Severe Anemia in Pregnancy',
      hi: 'अत्यधिक गंभीर एनीमिया (Hb < 7 g/dL)',
      ta: 'கர்ப்ப காலத்தில் தீவிர ரத்த சோகை',
    },
    reasonTemplate: {
      en: (f) => `Severely low hemoglobin: ${f.join(', ')}. High risk of heart failure and maternal mortality.`,
      hi: (f) => `हीमोग्लोबिन खतरनाक स्तर पर कम है: ${f.join(', ')}। तुरंत उपचार आवश्यक है।`,
      ta: (f) => `ஹீமோகுளோபின் மிகவும் குறைவு: ${f.join(', ')}. அவசர சிகிச்சை தேவை.`,
    },
    action: {
      en: 'Refer to PHC/FRU for urgent blood transfusion or parenteral iron evaluation.',
      hi: 'मरीज को तुरंत PHC/FRU भेजें ताकि इंजेक्शन या रक्त चढ़ाने की व्यवस्था हो सके।',
      ta: 'உடனடியாக PHC/FRU மருத்துவமனைக்கு அனுப்பவும்.',
    },
  },
  {
    id: 'R6_FETAL_MOVEMENT',
    category: 'PREGNANT',
    level: 'RED',
    check: (r) => {
      const is3rdTrimester = (r.pregnancy.months !== null && r.pregnancy.months >= 7) ||
                             (r.pregnancy.trimester === 3) ||
                             (r.pregnancy.weeks !== null && r.pregnancy.weeks >= 28);
      if (is3rdTrimester && r.symptoms.includes('reduced_fetal_movement')) {
        return {
          triggered: true,
          facts: ['3rd trimester with reduced or absent fetal movement'],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Reduced Fetal Movement (3rd Trimester)',
      hi: 'शिशु की हलचल में कमी (तीसरी तिमाही)',
      ta: 'கருவின் அசைவு குறைவு (3வது பருவம்)',
    },
    reasonTemplate: {
      en: () => 'Reduced or absent fetal movements in late pregnancy indicate fetal distress.',
      hi: () => 'तीसरी तिमाही में गर्भ में बच्चे की हलचल कम होना खतरे की घंटी है।',
      ta: () => 'குழந்தையின் அசைவு குறைந்துள்ளது. உடனடியாக பரிசோதிக்க வேண்டும்.',
    },
    action: {
      en: 'Refer to PHC for fetal heart rate check and ultrasound the same day.',
      hi: 'आज ही प्राथमिक स्वास्थ्य केंद्र (PHC) पर डॉक्टर को दिखाएं।',
      ta: 'இன்றே PHC மருத்துவரிடம் அழைத்து செல்லவும்.',
    },
  },
  {
    id: 'R7_PROM_FEVER_UTI',
    category: 'PREGNANT',
    level: 'RED',
    check: (r) => {
      const hasLeaking = r.symptoms.includes('leaking_fluid');
      const feverWithUti = r.symptoms.includes('fever') && r.symptoms.includes('burning_urination');
      if (hasLeaking || feverWithUti) {
        return {
          triggered: true,
          facts: hasLeaking ? ['Amniotic fluid leaking before labor'] : ['High fever with burning urination (severe infection)'],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Premature Rupture of Membranes / Severe Maternal Infection',
      hi: 'पानी छूटना / गंभीर यूरिन व बुखार संक्रमण',
      ta: 'கர்ப்ப காலத்தில் நீர் உடைதல் / தீவிர தொற்று',
    },
    reasonTemplate: {
      en: (f) => `Critical infection or fluid loss: ${f.join(', ')}.`,
      hi: (f) => `गंभीर संक्रमण या पानी की थैली फटने का खतरा: ${f.join(', ')}।`,
      ta: (f) => `கர்ப்பகால தீவிர தொற்று அல்லது நீர் கசிவு: ${f.join(', ')}.`,
    },
    action: {
      en: 'Urgent referral to PHC to prevent neonatal sepsis and maternal complications.',
      hi: 'संक्रमण से बचाव के लिए मरीज को तुरंत PHC रेफर करें।',
      ta: 'உடனடியாக PHC-க்கு அனுப்பவும்.',
    },
  },
  {
    id: 'R8_RESPIRATORY_DISTRESS',
    category: 'PREGNANT',
    level: 'RED',
    check: (r) => {
      const hasBreathless = r.symptoms.includes('breathlessness');
      const lowSpo2 = r.vitals.spo2 !== null && r.vitals.spo2 < 94;
      if (hasBreathless || lowSpo2) {
        return {
          triggered: true,
          facts: lowSpo2 ? [`Low SpO2: ${r.vitals.spo2}% (<94%)`] : ['Severe maternal breathlessness'],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Severe Breathlessness / Hypoxia',
      hi: 'सांस लेने में अत्यधिक तकलीफ / ऑक्सीजन की कमी',
      ta: 'தீவிர மூச்சுத்திணறல் / ஆக்ஸிஜன் குறைவு',
    },
    reasonTemplate: {
      en: (f) => `Maternal respiratory distress detected: ${f.join(', ')}.`,
      hi: (f) => `सांस की तकलीफ या कम ऑक्सीजन स्तर: ${f.join(', ')}।`,
      ta: (f) => `மூச்சுத்திணறல் அல்லது ஆக்ஸிஜன் குறைவு: ${f.join(', ')}.`,
    },
    action: {
      en: 'Urgent referral to hospital with oxygen support.',
      hi: 'मरीज को तुरंत ऑक्सीजन सुविधा वाले अस्पताल भेजें।',
      ta: 'உடனடியாக ஆக்ஸிஜன் வசதியுள்ள மருத்துவமனைக்கு அனுப்பவும்.',
    },
  },

  // ================= PREGNANCY YELLOW =================
  {
    id: 'Y1_MILD_HTN',
    category: 'PREGNANT',
    level: 'YELLOW',
    check: (r) => {
      const s = r.vitals.bpSystolic;
      const d = r.vitals.bpDiastolic;
      const isMildSystolic = s !== null && s >= 130 && s < 140;
      const isMildDiastolic = d !== null && d >= 85 && d < 90;
      if (isMildSystolic || isMildDiastolic) {
        return {
          triggered: true,
          facts: [`Borderline BP: ${s ?? '-'}/${d ?? '-'} mmHg`],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Borderline Blood Pressure',
      hi: 'बढ़ा हुआ रक्तचाप (Borderline BP)',
      ta: 'அதிகரித்த ரத்த அழுத்தம்',
    },
    reasonTemplate: {
      en: (f) => `BP is elevated above normal threshold: ${f.join(', ')}.`,
      hi: (f) => `रक्तचाप सामान्य से थोड़ा अधिक है: ${f.join(', ')}।`,
      ta: (f) => `ரத்த அழுத்தம் இயல்பை விட அதிகம்: ${f.join(', ')}.`,
    },
    action: {
      en: 'Recheck BP within 24 to 48 hours. Monitor closely for headache or swelling.',
      hi: '24 से 48 घंटे में दोबारा BP नापें और सिरदर्द व सूजन पर नजर रखें।',
      ta: '24-48 மணி நேரத்தில் மீண்டும் ரத்த அழுத்தம் பார்க்கவும்.',
    },
  },
  {
    id: 'Y2_MODERATE_ANEMIA',
    category: 'PREGNANT',
    level: 'YELLOW',
    check: (r) => {
      const hb = r.vitals.hemoglobin;
      if (hb !== null && hb >= 7.0 && hb < 11.0) {
        return {
          triggered: true,
          facts: [`Hemoglobin: ${hb} g/dL (Mild to Moderate Anemia)`],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Mild to Moderate Anemia',
      hi: 'हल्का या मध्यम एनीमिया (Hb 7-10.9 g/dL)',
      ta: 'மிதமான ரத்த சோகை',
    },
    reasonTemplate: {
      en: (f) => `Hemoglobin level is sub-optimal: ${f.join(', ')}.`,
      hi: (f) => `खून की कमी पाई गई: ${f.join(', ')}।`,
      ta: (f) => `ஹீமோகுளோபின் அளவு குறைவு: ${f.join(', ')}.`,
    },
    action: {
      en: 'Counsel on daily Iron-Folic Acid tablets, nutritious diet (greens, jaggery), and recheck in 2 weeks.',
      hi: 'रोजाना आयरन-फोलिक एसिड की गोली खाने और हरी सब्जियां व गुड़ लेने की सलाह दें। 2 हफ्ते बाद जांचें।',
      ta: 'தினசரி இரும்புச்சத்து மாத்திரை மற்றும் சத்தான உணவு சாப்பிட அறிவுறுத்தவும்.',
    },
  },
  {
    id: 'Y4_AGE_RISK',
    category: 'PREGNANT',
    level: 'YELLOW',
    check: (r) => {
      const age = r.ageYears;
      if (age !== null && (age < 18 || age > 35)) {
        return {
          triggered: true,
          facts: [`Maternal age: ${age} years (<18 or >35)`],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'High-Risk Pregnancy by Maternal Age',
      hi: 'उम्र के कारण उच्च जोखिम गर्भावस्था (Age <18 or >35)',
      ta: 'வயது சார்ந்த தீவிர கர்ப்ப கண்காணிப்பு',
    },
    reasonTemplate: {
      en: (f) => `High risk due to maternal age factors: ${f.join(', ')}.`,
      hi: (f) => `कम या अधिक उम्र के कारण अतिरिक्त सतर्कता आवश्यक: ${f.join(', ')}।`,
      ta: (f) => `தாயின் வயது காரணமாக சிறப்பு கவனிப்பு தேவை: ${f.join(', ')}.`,
    },
    action: {
      en: 'Ensure institutional delivery planning and regular ANC checkups with MO at PHC.',
      hi: 'सुनिश्चित करें कि प्रसव अस्पताल में हो और PHC डॉक्टर से नियमित जांच करवाएं।',
      ta: 'மருத்துவமனை பிரசவத்தை உறுதிசெய்து, தவறாமல் பரிசோதிக்கவும்.',
    },
  },
  {
    id: 'Y3_MISSED_ANC',
    category: 'PREGNANT',
    level: 'YELLOW',
    check: (r) => {
      const is3rdTrimester = (r.pregnancy.months !== null && r.pregnancy.months >= 7) ||
                             (r.pregnancy.trimester === 3);
      const visits = r.pregnancy.ancVisitsCount;
      if (is3rdTrimester && visits !== null && visits < 4) {
        return {
          triggered: true,
          facts: [`Only ${visits} ANC checkups completed by 3rd trimester (< 4 visits)`],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Inadequate ANC Checkups',
      hi: 'अपूर्ण प्रसवपूर्व जांच (Inadequate ANC)',
      ta: 'முழுமையற்ற கர்ப்பகால பரிசோதனை',
    },
    reasonTemplate: {
      en: (f) => `Third trimester reached without recommended 4 ANC visits: ${f.join(', ')}.`,
      hi: (f) => `तीसरी तिमाही तक 4 आवश्यक जांचें पूरी नहीं हुईं: ${f.join(', ')}।`,
      ta: (f) => `3வது பருவத்திலும் 4 பரிசோதனைகள் நிறைவடையவில்லை: ${f.join(', ')}.`,
    },
    action: {
      en: 'Schedule immediate ANC checkup at the nearest Pradhan Mantri Surakshit Matritva Abhiyan (PMSMA) / PHC clinic.',
      hi: 'मरीज को तुरंत निकटतम PHC या PMSMA क्लीनिक में जांच के लिए ले जाएं।',
      ta: 'உடனடியாக PHC மருத்துவரிடம் அழைத்து செல்லவும்.',
    },
  },
  {
    id: 'Y5_MISSED_IFA',
    category: 'PREGNANT',
    level: 'YELLOW',
    check: (r) => {
      if (r.pregnancy.ironFolicTaking === false) {
        return {
          triggered: true,
          facts: ['Not taking Iron & Folic Acid tablets'],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Missed Iron-Folic Acid Adherence',
      hi: 'आयरन-फोलिक एसिड की गोलियां नहीं ले रही हैं',
      ta: 'இரும்புச்சத்து மாத்திரைகள் எடுக்கவில்லை',
    },
    reasonTemplate: {
      en: () => 'Patient is not taking prescribed Iron Folic Acid (IFA) supplements.',
      hi: () => 'गर्भवती महिला नियमित रूप से आयरन की लाल गोलियां नहीं खा रही है।',
      ta: () => 'நோயாளி பரிந்துரைக்கப்பட்ட இரும்புச்சத்து மாத்திரைகளை உட்கொள்ளவில்லை.',
    },
    action: {
      en: 'Counsel on importance of IFA to prevent anemia. Provide IFA supply.',
      hi: 'एनीमिया से बचाव के लिए समझाएं और 100 दिन की गोलियों का सेवन सुनिश्चित करें।',
      ta: 'ரத்த சோகையை தடுக்க மாத்திரைகளை தொடர்ந்து சாப்பிட வலியுறுத்தவும்.',
    },
  },

  // ================= NEWBORN RED =================
  {
    id: 'NB_R1_DANGER_SIGNS',
    category: 'NEWBORN',
    level: 'RED',
    check: (r) => {
      const nb = r.newborn;
      const facts: string[] = [];
      if (nb.feedingWell === false) facts.push('Unable to feed or breastfeed');
      if (nb.fever === true) facts.push('Newborn fever or hypothermia');
      if (nb.breathingRatePerMin !== null && nb.breathingRatePerMin >= 60) facts.push(`Fast breathing (${nb.breathingRatePerMin}/min >= 60)`);
      if (nb.weightKg !== null && nb.weightKg < 2.0) facts.push(`Very low birth weight: ${nb.weightKg} kg (< 2.0 kg)`);
      if (nb.cordInfection === true) facts.push('Umbilical cord infection with pus');
      if (nb.jaundice === true && nb.ageDays !== null && nb.ageDays <= 1) facts.push('Jaundice on Day 1 (Pathological)');
      if (r.symptoms.includes('convulsions') || r.symptoms.includes('lethargy')) facts.push('Lethargy or convulsions in newborn');

      if (facts.length > 0) {
        return { triggered: true, facts };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Critical Newborn Danger Signs',
      hi: 'नवजात शिशु में गंभीर खतरे के लक्षण (Newborn Emergency)',
      ta: 'பச்சிளங்குழந்தை தீவிர ஆபத்து அறிகுறிகள்',
    },
    reasonTemplate: {
      en: (f) => `Life-threatening newborn danger signs detected: ${f.join(', ')}.`,
      hi: (f) => `नवजात शिशु में जानलेवा खतरे के लक्षण: ${f.join(', ')}।`,
      ta: (f) => `பச்சிளங்குழந்தைக்கு அவசர சிகிச்சை அறிகுறிகள்: ${f.join(', ')}.`,
    },
    action: {
      en: 'IMNCI emergency! Keep warm (Kangaroo Mother Care) and rush to SNCU/FRU immediately.',
      hi: 'तुरंत SNCU/जिला अस्पताल रेफर करें। बच्चे को गर्म रखें (KMC दें)।',
      ta: 'உடனடியாக SNCU/பெரிய மருத்துவமனைக்கு குழந்தையை கொண்டு செல்லவும்.',
    },
  },
  {
    id: 'NB_Y1_LOW_BIRTH_WEIGHT',
    category: 'NEWBORN',
    level: 'YELLOW',
    check: (r) => {
      const nb = r.newborn;
      if (nb.weightKg !== null && nb.weightKg >= 2.0 && nb.weightKg < 2.5) {
        return {
          triggered: true,
          facts: [`Low birth weight: ${nb.weightKg} kg (2.0 - 2.5 kg)`],
        };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Low Birth Weight Newborn',
      hi: 'कम वजन वाला नवजात शिशु (2.0-2.5 kg)',
      ta: 'குறைந்த எடையுள்ள குழந்தை',
    },
    reasonTemplate: {
      en: (f) => `Baby is low birth weight: ${f.join(', ')}. Needs special thermal care and feeding support.`,
      hi: (f) => `शिशु का वजन कम है: ${f.join(', ')}। विशेष देखभाल की आवश्यकता है।`,
      ta: (f) => `குழந்தையின் எடை குறைவு: ${f.join(', ')}. கூடுதல் கவனம் தேவை.`,
    },
    action: {
      en: 'Teach Kangaroo Mother Care (KMC), ensure exclusive breastfeeding every 2 hours, monitor daily.',
      hi: 'मां को कंगारू मदर केयर (KMC) सिखाएं और हर 2 घंटे में स्तनपान कराने को कहें।',
      ta: 'தாயின் மார்போடு அணைத்து வைக்கவும் (KMC) மற்றும் தாய்ப்பால் ஊட்டவும்.',
    },
  },

  // ================= TB RED & YELLOW =================
  {
    id: 'TB_R1_DANGER',
    category: 'TB',
    level: 'RED',
    check: (r) => {
      const tb = r.tb;
      const facts: string[] = [];
      if (tb.bloodInSputum === true || r.symptoms.includes('bleeding')) facts.push('Hemoptysis (blood in cough/sputum)');
      if (tb.missedDoses !== null && tb.missedDoses >= 3) facts.push(`Missed ${tb.missedDoses} doses of DOTS anti-TB medication`);
      if (r.symptoms.includes('breathlessness')) facts.push('Respiratory distress in TB patient');

      if (facts.length > 0) {
        return { triggered: true, facts };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Severe TB Complications / Treatment Default',
      hi: 'टीबी में गंभीर जटिलता / दवा छूटने का खतरा',
      ta: 'தீவிர காசநோய் சிக்கல் / மருந்துகள் தவறவிடப்பட்டது',
    },
    reasonTemplate: {
      en: (f) => `Dangerous TB indicators: ${f.join(', ')}. Risk of drug resistance or hemorrhage.`,
      hi: (f) => `टीबी में खतरनाक स्थिति: ${f.join(', ')}। दवा छूटने या खून आने पर तुरंत डॉक्टर आवश्यक।`,
      ta: (f) => `காசநோய் அபாய அறிகுறிகள்: ${f.join(', ')}. உடனடியாக மருத்துவரை அணுகவும்.`,
    },
    action: {
      en: 'Urgent referral to PHC Medical Officer / NTEP TB center today.',
      hi: 'आज ही मरीज को PHC डॉक्टर या टीबी केंद्र पर ले जाएं।',
      ta: 'இன்றே PHC காசநோய் பிரிவுக்கு அழைத்து செல்லவும்.',
    },
  },
  {
    id: 'TB_Y1_SUSPECT',
    category: 'TB',
    level: 'YELLOW',
    check: (r) => {
      const tb = r.tb;
      const facts: string[] = [];
      if (tb.coughDays !== null && tb.coughDays > 14) facts.push(`Cough lasting ${tb.coughDays} days (> 2 weeks)`);
      if (tb.weightLoss === true) facts.push('Unexplained weight loss');
      if (tb.nightSweats === true) facts.push('Night sweats');

      if (facts.length > 0 && tb.onTreatment !== true) {
        return { triggered: true, facts };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Presumptive Pulmonary TB Suspect',
      hi: 'संभावित टीबी मरीज (TB Suspect)',
      ta: 'காசநோய் சந்தேக அறிகுறிகள்',
    },
    reasonTemplate: {
      en: (f) => `Symptoms match presumptive TB: ${f.join(', ')}.`,
      hi: (f) => `2 हफ्ते से ज्यादा खांसी या अन्य लक्षण: ${f.join(', ')}।`,
      ta: (f) => `2 வாரங்களுக்கு மேலான இருமல்: ${f.join(', ')}.`,
    },
    action: {
      en: 'Refer for sputum microscopy / CBNAAT test and chest X-ray at PHC.',
      hi: 'मरीज को बलगम की जांच (CBNAAT) के लिए PHC रेफर करें।',
      ta: 'சளி பரிசோதனைக்கு PHC-க்கு அனுப்பவும்.',
    },
  },

  // ================= DIABETES RED & YELLOW =================
  {
    id: 'DM_R1_CRITICAL_GLUCOSE',
    category: 'DIABETES',
    level: 'RED',
    check: (r) => {
      const dm = r.diabetes;
      const facts: string[] = [];
      if (dm.fastingSugar !== null && dm.fastingSugar > 300) facts.push(`Fasting glucose ${dm.fastingSugar} mg/dL (> 300)`);
      if (dm.randomSugar !== null && dm.randomSugar > 400) facts.push(`Random glucose ${dm.randomSugar} mg/dL (> 400)`);
      if (r.symptoms.includes('vomiting') || r.symptoms.includes('dizziness') || r.symptoms.includes('breathlessness')) {
        if ((dm.fastingSugar && dm.fastingSugar > 250) || (dm.randomSugar && dm.randomSugar > 300)) {
          facts.push('Hyperglycemia with ketoacidosis warning signs');
        }
      }

      if (facts.length > 0) {
        return { triggered: true, facts };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Severe Hyperglycemia / Crisis',
      hi: 'अत्यधिक उच्च शुगर स्तर (Severe Hyperglycemia)',
      ta: 'தீவிர சர்க்கரை நோய் அபாயம்',
    },
    reasonTemplate: {
      en: (f) => `Critical blood glucose level: ${f.join(', ')}. Risk of Diabetic Ketoacidosis (DKA) or coma.`,
      hi: (f) => `शुगर का स्तर अत्यधिक खतरनाक: ${f.join(', ')}। कोमा या गंभीर स्थिति का खतरा।`,
      ta: (f) => `சர்க்கரை அளவு மிகவும் ஆபத்தான நிலையில் உள்ளது: ${f.join(', ')}.`,
    },
    action: {
      en: 'Emergency medical referral to CHC/District Hospital immediately.',
      hi: 'मरीज को तुरंत नजदीकी बड़े अस्पताल रेफर करें।',
      ta: 'உடனடியாக பெரிய மருத்துவமனைக்கு அனுப்பவும்.',
    },
  },
  {
    id: 'DM_Y1_ELEVATED',
    category: 'DIABETES',
    level: 'YELLOW',
    check: (r) => {
      const dm = r.diabetes;
      const facts: string[] = [];
      if (dm.fastingSugar !== null && dm.fastingSugar >= 126 && dm.fastingSugar <= 300) {
        facts.push(`Fasting glucose ${dm.fastingSugar} mg/dL (126-300)`);
      }
      if (dm.randomSugar !== null && dm.randomSugar >= 200 && dm.randomSugar <= 400) {
        facts.push(`Random glucose ${dm.randomSugar} mg/dL (200-400)`);
      }
      if (dm.missedMedication === true) {
        facts.push('Missed prescribed diabetes medication');
      }

      if (facts.length > 0) {
        return { triggered: true, facts };
      }
      return { triggered: false, facts: [] };
    },
    title: {
      en: 'Uncontrolled Diabetes',
      hi: 'अनियंत्रित शुगर (Uncontrolled Sugar)',
      ta: 'கட்டுப்பாடற்ற சர்க்கரை அளவு',
    },
    reasonTemplate: {
      en: (f) => `Blood sugar is above target range: ${f.join(', ')}.`,
      hi: (f) => `शुगर का स्तर सामान्य से अधिक है: ${f.join(', ')}।`,
      ta: (f) => `சர்க்கரை அளவு அதிகமாக உள்ளது: ${f.join(', ')}.`,
    },
    action: {
      en: 'Schedule doctor consultation for dosage adjustment, diet counseling, and adherence review.',
      hi: 'दवाई की मात्रा सही करवाने के लिए PHC डॉक्टर को दिखाएं और परहेज बताएं।',
      ta: 'மருத்துவரை அணுகி மருந்து அளவை சரிசெய்யவும்.',
    },
  },
];

export function evaluateRisk(record: StructuredRecord, lang: LanguageCode = 'hi'): OverallRiskEvaluation {
  const triggered: RiskRuleResult[] = [];

  for (const rule of RISK_RULES) {
    // If the category is specific, match record category or allow if record category is null/OTHER but symptoms match
    if (rule.category !== 'ALL' && record.category && record.category !== rule.category) {
      // If pregnancy rules, skip only if category is explicitly NEWBORN or TB or DIABETES without pregnancy fields
      if (rule.category === 'PREGNANT' && (record.category === 'NEWBORN' || record.category === 'TB' || record.category === 'DIABETES')) {
        continue;
      }
      if (rule.category !== 'PREGNANT') {
        continue;
      }
    }

    const { triggered: isTriggered, facts } = rule.check(record);
    if (isTriggered) {
      triggered.push({
        ruleId: rule.id,
        level: rule.level,
        title: rule.title,
        reason: {
          en: rule.reasonTemplate.en(facts),
          hi: rule.reasonTemplate.hi(facts),
          ta: rule.reasonTemplate.ta(facts),
        },
        recommendedAction: rule.action,
        matchedFacts: facts,
      });
    }
  }

  // Determine overall level: RED if any RED, else YELLOW if any YELLOW, else GREEN
  const hasRed = triggered.some((t) => t.level === 'RED');
  const hasYellow = triggered.some((t) => t.level === 'YELLOW');
  const riskLevel: RiskLevel = hasRed ? 'RED' : hasYellow ? 'YELLOW' : 'GREEN';

  // Primary rule is the most severe rule
  const primaryRule = triggered.find((t) => t.level === riskLevel) || null;

  const targetLang = (lang === 'auto' ? 'hi' : lang) as 'en' | 'hi' | 'ta';

  let displayTitle = '';
  let displayReason = '';
  let displayAction = '';

  if (primaryRule) {
    displayTitle = primaryRule.title[targetLang] || primaryRule.title.en;
    displayReason = primaryRule.reason[targetLang] || primaryRule.reason.en;
    displayAction = primaryRule.recommendedAction[targetLang] || primaryRule.recommendedAction.en;
  } else {
    // GREEN
    const defaultGreen = {
      en: {
        title: 'Normal / Stable',
        reason: 'All recorded vitals and indicators are within acceptable limits.',
        action: 'Continue routine care, counsel on hygiene and nutrition, and schedule next standard visit.',
      },
      hi: {
        title: 'सामान्य / सब ठीक है (Normal)',
        reason: 'सभी दर्ज की गई जांचें और लक्षण सामान्य सीमा में हैं।',
        action: 'नियमित देखभाल जारी रखें, पौष्टिक आहार की सलाह दें और अगली विजिट तय करें।',
      },
      ta: {
        title: 'இயல்பு / நலம்',
        reason: 'அனைத்து பரிசோதனைகளும் இயல்பான அளவில் உள்ளன.',
        action: 'வழக்கமான பராமரிப்பைத் தொடரவும்.',
      },
    };
    displayTitle = defaultGreen[targetLang].title;
    displayReason = defaultGreen[targetLang].reason;
    displayAction = defaultGreen[targetLang].action;
  }

  return {
    riskLevel,
    triggeredRules: triggered,
    primaryRule,
    displayTitle,
    displayReason,
    displayAction,
  };
}
