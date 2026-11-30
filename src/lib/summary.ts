import { StructuredRecord, OverallRiskEvaluation, LanguageCode } from '../types';

export interface PatientSummaryData {
  text: string;
  wordCount: number;
  whatsAppLink: string;
  dangerSigns: string[];
}

/**
 * Generates plain-language spoken and WhatsApp summary
 * Max 60 words, 5th-grade reading level.
 */
export function generatePatientSummary(
  record: StructuredRecord,
  risk: OverallRiskEvaluation,
  lang: LanguageCode = 'hi'
): PatientSummaryData {
  const targetLang = (lang === 'auto' ? 'hi' : lang) as 'hi' | 'en' | 'ta';
  const name = record.patientName || (targetLang === 'ta' ? 'அம்மா' : targetLang === 'hi' ? 'माता जी' : 'Patient');
  const bpText = record.vitals.bpSystolic && record.vitals.bpDiastolic 
    ? `${record.vitals.bpSystolic}/${record.vitals.bpDiastolic}` 
    : '';

  let text = '';
  let dangerSigns: string[] = [];

  if (targetLang === 'hi') {
    if (risk.riskLevel === 'RED') {
      text = `${name} जी, आज आपका BP थोड़ा ज्यादा (${bpText || '150/100'}) आया है। कल सुबह PHC जाकर डॉक्टर को दिखाएं। यदि तेज सिरदर्द, धुंधला दिखना या दौरे के लक्षण आएं तो तुरंत 108 एम्बुलेंस बुलाएं।`;
      dangerSigns = ['तेज सिरदर्द (Severe Headache)', 'आंखों में धुंधलापन (Blurred Vision)', 'दौरे या झटके (Convulsions)'];
    } else if (risk.riskLevel === 'YELLOW') {
      text = `${name} जी, खून की हल्की कमी है। रोज हरी पत्तेदार सब्जियां खाएं और आयरन की लाल गोली दूध के बिना लें। 2 हफ्ते बाद दोबारा जांच कराएं।`;
      dangerSigns = ['अत्यधिक कमजोरी या चक्कर', 'सांस फूलना', 'बुखार'];
    } else {
      text = `${name} जी, आज आपकी जांच में सब सामान्य आया है। पौष्टिक खाना खाएं, पर्याप्त आराम करें और नियमित समय पर अगली जांच के लिए आएं।`;
      dangerSigns = ['पेट में तेज दर्द', 'पानी या खून छूटना', 'बच्चे की हलचल कम होना'];
    }
  } else if (targetLang === 'ta') {
    if (risk.riskLevel === 'RED') {
      text = `${name} அம்மா, உங்கள் ரத்த அழுத்தம் (${bpText || '145/95'}) அதிகமாக உள்ளது. நாளை காலை PHC மருத்துவரை சந்திக்கவும். கடுமையான தலைவலி, பார்வை மங்கல், அல்லது வலிப்பு ஏற்பட்டால் உடனே 108 அழைக்கவும்.`;
      dangerSigns = ['கடுமையான தலைவலி', 'பார்வை மங்கல்', 'வலிப்பு'];
    } else if (risk.riskLevel === 'YELLOW') {
      text = `${name} அம்மா, ரத்த அளவு சற்று குறைவாக உள்ளது. தினசரி இரும்புச்சத்து மாத்திரை மற்றும் கீரை சாப்பிடவும். 2 வாரங்களில் மீண்டும் பரிசோதிக்கவும்.`;
      dangerSigns = ['அதிக சோர்வு', 'மூச்சுத்திணறல்', 'மயக்கம்'];
    } else {
      text = `${name} அம்மா, பரிசோதனை முடிவுகள் அனைத்தும் இயல்பாக உள்ளன. சத்தான உணவை உட்கொண்டு, வழக்கமான பரிசோதனைக்கு வரவும்.`;
      dangerSigns = ['வயிற்று வலி', 'ரத்தப்போக்கு', 'அசைவு குறைவு'];
    }
  } else {
    // English
    if (risk.riskLevel === 'RED') {
      text = `${name}, your blood pressure is high (${bpText || '150/100'}). Please visit the PHC doctor tomorrow morning. If you experience severe headache, blurred vision, or fits, immediately call 108 ambulance.`;
      dangerSigns = ['Severe headache', 'Blurred vision', 'Convulsions / Fits'];
    } else if (risk.riskLevel === 'YELLOW') {
      text = `${name}, mild anemia was detected. Please take daily Iron Folic Acid tablets and eat green leafy vegetables. Recheck in 2 weeks at PHC.`;
      dangerSigns = ['Extreme dizziness', 'Shortness of breath', 'Severe fatigue'];
    } else {
      text = `${name}, all your vitals are completely normal today. Keep eating nutritious food, stay hydrated, and attend your next scheduled visit.`;
      dangerSigns = ['Severe abdominal pain', 'Any bleeding or fluid leak', 'Reduced baby movement'];
    }
  }

  const wordCount = text.trim().split(/\s+/).length;
  const encodedText = encodeURIComponent(`*SakhiVoice Health Summary*\n\n${text}\n\nEmergency Helpline: 108\nPHC Care Team`);
  const whatsAppLink = `https://wa.me/?text=${encodedText}`;

  return {
    text,
    wordCount,
    whatsAppLink,
    dangerSigns,
  };
}
