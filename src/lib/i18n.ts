import { LanguageCode } from '../types';

export interface Translations {
  appName: string;
  tagline: string;
  doctorScreen: string;
  newVisitTitle: string;
  dictationPrompt: string;
  dictationHint: string;
  tapToStop: string;
  doneButton: string;
  extracting: string;
  stepFollowup: string;
  stepConfirm: string;
  resetButton: string;
  micSpeak: string;
  micListening: string;
  micRecordVisit: string;
  micFinishSpeaking: string;
  micSubLabel: string;
  riskBannerKhatra: string;
  riskBannerSavdhan: string;
  riskBannerTheek: string;
  riskReasonLabel: string;
  riskActionLabel: string;
  speakAloudTitle: string;
  followUpTitle: string;
  skipPrompt: string;
  followUpPlaceholder: string;
  confirmTitle: string;
  confirmQuestion: string;
  confirmPromptSpoken: string;
  yesButton: string;
  editButton: string;
  cancelButton: string;
  patchPlaceholder: string;
  applyPatchButton: string;
  savedTitle: string;
  timeSavings: string;
  patientSummaryTitle: string;
  listenButton: string;
  dangerSignsTitle: string;
  whatsAppButton: string;
  recordAnother: string;
  supervisorView: string;
  switchRole: string;
  highRiskCases: string;
  disclaimer: string;
  demoChipsTitle: string;
  patientDetailsLabel: string;
  yearsSuffix: string;
  pregnancyLabel: string;
  monthSuffix: string;
  trimesterLabel: string;
  ifaYes: string;
  ifaNo: string;
  ageDaysPrefix: string;
  feedingYes: string;
  feedingNo: string;
  bpLabel: string;
  hbLabel: string;
  symptomsDetectedLabel: string;
  noNameRecorded: string;
  searchingName: string;
  quickYes: string;
  quickNo: string;
  hintPrefix: string;
}

export const TRANSLATIONS: Record<'hi' | 'en' | 'auto', Translations> = {
  en: {
    appName: 'SakhiVoice',
    tagline: 'Speak the visit. Save the life.',
    doctorScreen: 'Doctor Screen',
    newVisitTitle: 'Record Patient Visit',
    dictationPrompt: 'Dictate patient visit notes in English or Hinglish...',
    dictationHint: 'Speak as long as you need. When finished, tap Done or the button to review.',
    tapToStop: 'Stop & Review',
    doneButton: 'Done',
    extracting: 'Extracting health record...',
    stepFollowup: 'Step 2: Follow-up Questions',
    stepConfirm: 'Step 3: Confirmation',
    resetButton: 'Start Over (Reset)',
    micSpeak: 'Speak',
    micListening: 'Listening...',
    micRecordVisit: 'Record Patient Visit',
    micFinishSpeaking: 'Finish Speaking',
    micSubLabel: 'Tap button to speak or type below',
    riskBannerKhatra: '🚨 DANGER • HIGH RISK (RED)',
    riskBannerSavdhan: '⚠️ CAUTION • MODERATE RISK (YELLOW)',
    riskBannerTheek: '✅ NORMAL • STABLE (GREEN)',
    riskReasonLabel: 'Reason:',
    riskActionLabel: 'Recommended Action:',
    speakAloudTitle: 'Speak aloud',
    followUpTitle: 'Important Question',
    skipPrompt: 'Skip',
    followUpPlaceholder: 'Speak or type your answer...',
    confirmTitle: 'Confirm Health Record',
    confirmQuestion: 'Is this summary accurate?',
    confirmPromptSpoken: 'Is this correct?',
    yesButton: 'Yes, Save Visit',
    editButton: 'Correct / Edit',
    cancelButton: 'Cancel',
    patchPlaceholder: 'e.g. "Change BP to 140 by 90" or "Name Sunita Kumari"',
    applyPatchButton: 'Update',
    savedTitle: 'Visit Saved Successfully!',
    timeSavings: 'Time taken: 28 sec (vs 10 min manual ⚡)',
    patientSummaryTitle: 'Patient Summary Message',
    listenButton: 'Listen',
    dangerSignsTitle: '3 Danger Signs (Rush to Hospital):',
    whatsAppButton: 'Share with Patient on WhatsApp (wa.me)',
    recordAnother: 'Record Next Visit',
    supervisorView: 'Supervisor Dashboard',
    switchRole: 'Switch View',
    highRiskCases: 'High-Risk Patients',
    disclaimer: 'SakhiVoice is a clinical decision-support tool, not a diagnosis. Follow PHC doctor and MoHFW guidelines.',
    demoChipsTitle: 'Sample Demo Utterances:',
    patientDetailsLabel: 'Patient Details',
    yearsSuffix: 'years',
    pregnancyLabel: 'Pregnancy',
    monthSuffix: 'month',
    trimesterLabel: 'Trimester',
    ifaYes: 'IFA Tablets: Yes',
    ifaNo: 'IFA Tablets: No',
    ageDaysPrefix: 'Age',
    feedingYes: 'Feeding well: Yes',
    feedingNo: 'Unable to feed',
    bpLabel: 'BP (Blood Pressure)',
    hbLabel: 'Hb (Hemoglobin)',
    symptomsDetectedLabel: 'Symptoms Detected',
    noNameRecorded: 'No Name Recorded',
    searchingName: 'Extracting name...',
    quickYes: '✅ Yes, taking daily',
    quickNo: '❌ No, not taking',
    hintPrefix: 'Example:',
  },
  hi: {
    appName: 'सखीवॉइस',
    tagline: 'विजिट बोलें। जीवन बचाएं।',
    doctorScreen: 'डॉक्टर स्क्रीन',
    newVisitTitle: 'नई विजिट रिकॉर्ड करें',
    dictationPrompt: 'मरीज की स्थिति बोलें (हिंदी/Hinglish)...',
    dictationHint: 'जितनी देर चाहें आराम से बोलें। बोलना पूरा होने पर Done या बटन दबाएं।',
    tapToStop: 'रोकें और जांचें',
    doneButton: 'पूर्ण (Done)',
    extracting: 'जांच जारी है...',
    stepFollowup: 'चरण 2: जरूरी सवाल',
    stepConfirm: 'चरण 3: पुष्टि',
    resetButton: 'पुनः शुरू करें (Reset)',
    micSpeak: 'बोलें',
    micListening: 'सुन रहे हैं...',
    micRecordVisit: 'विजिट रिकॉर्ड करें',
    micFinishSpeaking: 'बोलना समाप्त करें',
    micSubLabel: 'बटन दबाकर बोलें या नीचे लिखें',
    riskBannerKhatra: '🚨 खतरा • KHATRA (RED)',
    riskBannerSavdhan: '⚠️ सावधान • SAVDHAN (YELLOW)',
    riskBannerTheek: '✅ सामान्य • THEEK (GREEN)',
    riskReasonLabel: 'कारण:',
    riskActionLabel: 'सलाह (कार्रवाई):',
    speakAloudTitle: 'बोलकर सुनाएं',
    followUpTitle: 'जरूरी सवाल',
    skipPrompt: 'छोड़ें (Skip)',
    followUpPlaceholder: 'उत्तर बोलें या लिखें...',
    confirmTitle: 'रिकॉर्ड की पुष्टि',
    confirmQuestion: 'क्या यह विवरण सही है?',
    confirmPromptSpoken: 'क्या यह सही है?',
    yesButton: 'हाँ, सही है (Save)',
    editButton: 'बदलें (Edit)',
    cancelButton: 'रद्द करें',
    patchPlaceholder: 'जैसे "BP 140 by 90 कर दो" या "नाम सुनीता कुमारी"',
    applyPatchButton: 'बदलें',
    savedTitle: 'विजिट सफलतापूर्वक दर्ज!',
    timeSavings: 'समय लगा: 28 सेकंड (कागजी 10 मिनट के मुकाबले ⚡)',
    patientSummaryTitle: 'मरीज के लिए संदेश (Patient Summary)',
    listenButton: 'सुनाएं',
    dangerSignsTitle: 'खतरे के संकेत (3 Danger Signs):',
    whatsAppButton: 'मरीज को WhatsApp पर भेजें (wa.me)',
    recordAnother: 'अगली विजिट रिकॉर्ड करें (New Visit)',
    supervisorView: 'सुपरवाइजर डैशबोर्ड खोलें',
    switchRole: 'भूमिका बदलें',
    highRiskCases: 'उच्च जोखिम मरीज',
    disclaimer: 'यह एक निर्णय-सहायक टूल है, चिकित्सीय निदान नहीं। प्राथमिक स्वास्थ्य केंद्र (PHC) डॉक्टर और MoHFW दिशा-निर्देशों का पालन करें।',
    demoChipsTitle: 'नमूना आवाज (Demo Utterances):',
    patientDetailsLabel: 'मरीज का विवरण',
    yearsSuffix: 'वर्ष',
    pregnancyLabel: 'गर्भावस्था',
    monthSuffix: 'वाँ महीना',
    trimesterLabel: 'तिमाही',
    ifaYes: 'IFA गोलियां: हाँ',
    ifaNo: 'IFA गोलियां: नहीं',
    ageDaysPrefix: 'उम्र',
    feedingYes: 'दूध पी रहा: हाँ',
    feedingNo: 'दूध नहीं पी रहा',
    bpLabel: 'BP (रक्तचाप)',
    hbLabel: 'Hb (हीमोग्लोबिन)',
    symptomsDetectedLabel: 'लक्षण (Symptoms Detected)',
    noNameRecorded: 'नाम दर्ज नहीं',
    searchingName: 'खोज रहे हैं...',
    quickYes: '✅ हाँ, ले रही हैं',
    quickNo: '❌ नहीं ले रही हैं',
    hintPrefix: 'संकेत:',
  },
  auto: {
    appName: 'SakhiVoice',
    tagline: 'Speak the visit. Save the life.',
    doctorScreen: 'Doctor Screen',
    newVisitTitle: 'Visit Record Karein',
    dictationPrompt: 'Patient visit notes Hinglish ya Hindi me bole...',
    dictationHint: 'Jitni der chahein araam se bole. Bolna poora hone par Done ya button dabayein.',
    tapToStop: 'Rokein aur check karein',
    doneButton: 'Done',
    extracting: 'Record ban raha hai...',
    stepFollowup: 'Step 2: Zaroori Sawal',
    stepConfirm: 'Step 3: Confirmation',
    resetButton: 'Reset Karein',
    micSpeak: 'Boliye',
    micListening: 'Sun rahe hain...',
    micRecordVisit: 'Visit Record Karein',
    micFinishSpeaking: 'Done / Rokein',
    micSubLabel: 'Button daba kar bole ya neeche likhe',
    riskBannerKhatra: '🚨 KHATRA • DANGER (RED)',
    riskBannerSavdhan: '⚠️ SAVDHAN • CAUTION (YELLOW)',
    riskBannerTheek: '✅ THEEK • NORMAL (GREEN)',
    riskReasonLabel: 'Karan (Reason):',
    riskActionLabel: 'Action (Salah):',
    speakAloudTitle: 'Bolkar sunayein',
    followUpTitle: 'Zaroori Sawal',
    skipPrompt: 'Chhodo (Skip)',
    followUpPlaceholder: 'Jawab bole ya type kare...',
    confirmTitle: 'Record Confirmation',
    confirmQuestion: 'Kya yeh details sahi hain?',
    confirmPromptSpoken: 'Sahi hai?',
    yesButton: 'Haan, Sahi Hai (Save)',
    editButton: 'Badlein (Edit)',
    cancelButton: 'Cancel',
    patchPlaceholder: 'e.g. "BP 140 by 90 kar do" ya "naam Sunita Kumari"',
    applyPatchButton: 'Update',
    savedTitle: 'Visit Successfully Save Hui!',
    timeSavings: 'Time taken: 28 seconds (vs 10 min manual ⚡)',
    patientSummaryTitle: 'Patient ke liye summary',
    listenButton: 'Sunayein',
    dangerSignsTitle: '3 Danger Signs (Turant hospital jayein):',
    whatsAppButton: 'Patient ko WhatsApp bhejein (wa.me)',
    recordAnother: 'Agli Visit Record Karein',
    supervisorView: 'Supervisor Dashboard',
    switchRole: 'Switch Role',
    highRiskCases: 'High-Risk Patients',
    disclaimer: 'Decision-support tool, not a diagnosis. Follow PHC doctor and MoHFW guidelines.',
    demoChipsTitle: 'Sample Demo Utterances:',
    patientDetailsLabel: 'Patient Details',
    yearsSuffix: 'saal',
    pregnancyLabel: 'Pregnancy',
    monthSuffix: 'wa mahina',
    trimesterLabel: 'Trimester',
    ifaYes: 'IFA Tablets: Haan',
    ifaNo: 'IFA Tablets: Nahi',
    ageDaysPrefix: 'Age',
    feedingYes: 'Feeding: Haan',
    feedingNo: 'Doodh nahi pi raha',
    bpLabel: 'BP (Blood Pressure)',
    hbLabel: 'Hb (Hemoglobin)',
    symptomsDetectedLabel: 'Symptoms Detected',
    noNameRecorded: 'No Name Recorded',
    searchingName: 'Searching name...',
    quickYes: '✅ Haan, le rahi hain',
    quickNo: '❌ Nahi, nahi le rahi',
    hintPrefix: 'Example:',
  },
};

export function getTranslations(lang: LanguageCode): Translations {
  if (lang === 'en') return TRANSLATIONS.en;
  if (lang === 'hi') return TRANSLATIONS.hi;
  return TRANSLATIONS.auto; // default auto / Hinglish
}
