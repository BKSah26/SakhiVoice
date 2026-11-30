import React, { useState, useEffect, useRef } from 'react';
import { 
  StructuredRecord, 
  OverallRiskEvaluation, 
  VoiceFlowState, 
  LanguageCode, 
  VisitRecord 
} from './types';
import { extractStructuredRecord } from './lib/extractor';
import { evaluateRisk } from './lib/riskEngine';
import { getNextFollowUpQuestions, FollowUpQuestion, mergeFollowUpAnswer } from './lib/followup';
import { storage } from './lib/storage';
import { speakText, playAlertSound, playAlertVibration, stopSpeaking } from './lib/speech';
import { getTranslations } from './lib/i18n';

// Components
import { LanguagePicker } from './components/LanguagePicker';
import { BigMicButton } from './components/BigMicButton';
import { RiskBanner } from './components/RiskBanner';
import { FieldCard } from './components/FieldCard';
import { FollowUpCard } from './components/FollowUpCard';
import { ConfirmRecordModal } from './components/ConfirmRecordModal';
import { SavedSuccessCard } from './components/SavedSuccessCard';
import { SupervisorDashboard } from './components/SupervisorDashboard';

import { 
  Sparkles, 
  WifiOff, 
  ExternalLink, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  HeartHandshake,
  Check
} from 'lucide-react';

export const App: React.FC = () => {
  // Navigation / View mode
  const [currentView, setCurrentView] = useState<'WORKER' | 'SUPERVISOR'>('WORKER');

  // Multi-Language State (Default Auto/Hinglish)
  const [language, setLanguage] = useState<LanguageCode>('auto');
  const t = getTranslations(language);

  // Audio mute toggle
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Voice Flow State Machine
  const [flowState, setFlowState] = useState<VoiceFlowState>('IDLE');
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);

  // Extracted Record & Risk
  const [record, setRecord] = useState<StructuredRecord | null>(null);
  const [riskEvaluation, setRiskEvaluation] = useState<OverallRiskEvaluation | null>(null);

  // Follow-up questions state
  const [followUpList, setFollowUpList] = useState<FollowUpQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // Last Saved Visit
  const [savedVisit, setSavedVisit] = useState<VisitRecord | null>(null);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef(false);

  // Synchronize ref with state
  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  // Clean up speech recognition on unmount
  useEffect(() => {
    return () => {
      stopSpeechRecognition();
    };
  }, []);

  const startSpeechRecognition = () => {
    if (typeof window === 'undefined') return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) return;

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore
        }
      }

      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language === 'en' ? 'en-IN' : 'hi-IN';

      let baseTranscript = transcript;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        let currentSpeech = '';
        for (let i = 0; i < event.results.length; ++i) {
          currentSpeech += event.results[i][0].transcript + ' ';
        }
        const combined = (baseTranscript ? baseTranscript.trim() + ' ' : '') + currentSpeech.trim();
        setTranscript(combined.trim());
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onerror = (e: any) => {
        // 'no-speech' is triggered on silence pauses; keep listening as user requested!
        if (e.error !== 'no-speech') {
          console.warn('SpeechRecognition error:', e.error);
        }
      };

      recognition.onend = () => {
        // If the user is still listening (has not clicked Done), restart recognition immediately
        if (isListeningRef.current) {
          try {
            baseTranscript = transcript;
            recognition.start();
          } catch {
            // Ignore
          }
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch (err) {
      console.warn('SpeechRecognition failed to start:', err);
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
  };

  // Auto-focus the dictation area on IDLE
  useEffect(() => {
    if (flowState === 'IDLE' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [flowState]);

  // Handle URL hash routing e.g. #/supervisor or ?view=supervisor
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash.includes('supervisor') || window.location.search.includes('supervisor')) {
        setCurrentView('SUPERVISOR');
      } else {
        setCurrentView('WORKER');
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  // Handle live dictation input changes - NO AUTO-STOP TIMEOUT!
  // User remains in control and clicks Done when finished speaking.
  const handleTranscriptChange = (newText: string) => {
    setTranscript(newText);
    setIsListening(true);
    setFlowState('LISTENING');
  };

  // Run the Extraction & Risk Evaluation - triggered ONLY when user clicks Done / Stop
  const runExtraction = (textToExtract: string) => {
    stopSpeechRecognition();
    setIsListening(false);
    isListeningRef.current = false;
    setFlowState('EXTRACTING');

    // Run in-browser deterministic extractor (< 20ms)
    const extracted = extractStructuredRecord(textToExtract);
    const risk = evaluateRisk(extracted, language);

    setRecord(extracted);
    setRiskEvaluation(risk);

    // Audio & Haptic feedback on Risk
    if (soundEnabled) {
      playAlertSound(risk.riskLevel);
      if (risk.riskLevel === 'RED') {
        playAlertVibration();
        // Spoken alert in worker language
        const targetLang = language === 'ta' ? 'ta' : language === 'en' ? 'en' : 'hi';
        const alertAnnouncement = targetLang === 'ta'
          ? `Aabathu! ${risk.displayTitle}. Udane PHC-ku anuppungal.`
          : targetLang === 'en'
          ? `Danger! ${risk.displayTitle}. ${risk.displayAction}`
          : `Khatra! ${risk.displayTitle}. Mareez ko turant PHC bhejein.`;
        speakText(alertAnnouncement, language);
      }
    }

    // Determine follow-up questions
    const pendingQuestions = getNextFollowUpQuestions(extracted);
    setFollowUpList(pendingQuestions);
    setCurrentQuestionIndex(0);

    // Transition state
    setTimeout(() => {
      if (pendingQuestions.length > 0) {
        setFlowState('FOLLOWUP');
      } else {
        setFlowState('CONFIRMING');
      }
    }, 500);
  };

  // Toggle Mic / Done button - User clicks to start and clicks to STOP
  const handleToggleMic = () => {
    if (isListening) {
      // Done button pressed by the user
      stopSpeechRecognition();
      setIsListening(false);
      isListeningRef.current = false;
      if (transcript.trim().length > 3) {
        runExtraction(transcript);
      } else {
        setFlowState('IDLE');
      }
    } else {
      setIsListening(true);
      isListeningRef.current = true;
      setFlowState('LISTENING');
      startSpeechRecognition();
      if (inputRef.current) inputRef.current.focus();
    }
  };

  // Demo chips handler
  const handleSampleChip = (sampleText: string) => {
    stopSpeaking();
    setTranscript(sampleText);
    runExtraction(sampleText);
  };

  // Handle Follow-Up Answer
  const handleFollowUpAnswer = (answer: string) => {
    if (!record) return;
    const currentQ = followUpList[currentQuestionIndex];
    const { updatedRecord, skipped } = mergeFollowUpAnswer(record, currentQ.fieldKey, answer);

    // Re-evaluate risk with merged data
    const newRisk = evaluateRisk(updatedRecord, language);
    setRecord(updatedRecord);
    setRiskEvaluation(newRisk);

    if (!skipped && soundEnabled) {
      playAlertSound('GREEN');
    }

    // Move to next question or confirmation
    if (currentQuestionIndex + 1 < followUpList.length) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setFlowState('CONFIRMING');
    }
  };

  const handleFollowUpSkip = () => {
    if (currentQuestionIndex + 1 < followUpList.length) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setFlowState('CONFIRMING');
    }
  };

  // Handle Voice Correction / Patch in Confirmation state
  const handleApplyPatch = (updated: StructuredRecord) => {
    const newRisk = evaluateRisk(updated, language);
    setRecord(updated);
    setRiskEvaluation(newRisk);
  };

  // Confirm and Save Visit
  const handleConfirmSave = () => {
    if (!record || !riskEvaluation) return;

    const newVisit: VisitRecord = {
      id: `visit-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      patientId: `pat-${Date.now()}`,
      patientName: record.patientName || 'Anonymous Patient',
      village: 'Rampur',
      workerId: 'w-1',
      workerName: 'Sunita (ASHA)',
      category: record.category || 'PREGNANT',
      visitDatetime: new Date().toISOString(),
      rawTranscript: transcript,
      languageDetected: language,
      structuredData: record,
      riskLevel: riskEvaluation.riskLevel,
      riskTitle: riskEvaluation.displayTitle,
      riskReason: riskEvaluation.displayReason,
      recommendedAction: riskEvaluation.displayAction,
      confirmed: true,
      timeSpentSeconds: 28, // 28s vs 10m manual
      createdAt: new Date().toISOString(),
      acknowledged: false,
    };

    // Save to storage (localStorage + BroadcastChannel stream)
    storage.saveVisit(newVisit);
    setSavedVisit(newVisit);
    setFlowState('SAVED');

    if (soundEnabled) {
      playAlertSound('GREEN');
      const savedMsg = language === 'en'
        ? 'Visit saved successfully'
        : language === 'hi'
        ? 'विजिट दर्ज हो गई'
        : 'Visit save ho gayi';
      speakText(savedMsg, language);
    }
  };

  // Reset for a new visit
  const handleNewVisit = () => {
    stopSpeaking();
    stopSpeechRecognition();
    setTranscript('');
    setRecord(null);
    setRiskEvaluation(null);
    setFollowUpList([]);
    setCurrentQuestionIndex(0);
    setSavedVisit(null);
    setIsListening(false);
    isListeningRef.current = false;
    setFlowState('IDLE');
  };

  // If in supervisor view mode, render supervisor dashboard
  if (currentView === 'SUPERVISOR') {
    return (
      <SupervisorDashboard 
        onBackToWorker={() => {
          window.location.hash = '';
          setCurrentView('WORKER');
        }} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-between font-sans">
      {/* Top App Header & Language Switcher */}
      <header className="w-full bg-white border-b border-purple-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-md mx-auto px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-purple-700 flex items-center justify-center text-white shadow-md">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl font-black text-purple-950 tracking-tight leading-none">
                  {t.appName}
                </h1>
                <span className="px-1.5 py-0.2 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold rounded-md flex items-center gap-0.5">
                  <WifiOff className="w-2.5 h-2.5" />
                  <span>OFFLINE</span>
                </span>
              </div>
              <p className="text-[11px] text-purple-700 font-semibold leading-tight">
                {t.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              title={soundEnabled ? 'Mute speech' : 'Enable speech'}
              aria-label="Toggle voice feedback"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-red-500" />}
            </button>

            <button
              onClick={() => {
                // Open supervisor in new tab or switch in place
                window.open('#/supervisor', '_blank');
              }}
              className="min-h-[40px] px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm transition"
            >
              <span>{t.doctorScreen}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Indic Native Language Picker */}
        <LanguagePicker currentLang={language} onSelectLanguage={setLanguage} />
      </header>

      {/* Main Mobile Screen Container (360px optimized) */}
      <main className="w-full max-w-md flex-1 px-4 py-4 flex flex-col gap-4">
        {/* IDLE / LISTENING / RECORDING STATE */}
        {flowState === 'IDLE' || flowState === 'LISTENING' ? (
          <div className="flex flex-col items-center">
            {/* Giant Central Mic Button */}
            <BigMicButton
              isListening={isListening}
              onToggle={handleToggleMic}
              label={isListening ? t.micFinishSpeaking : t.micRecordVisit}
              subLabel={t.micSubLabel}
              speakText={t.micSpeak}
              listeningText={t.micListening}
            />

            {/* Auto-focused Wispr Flow / Speech Dictation Text Area */}
            <div className="w-full mt-2 relative">
              <label htmlFor="dictation-input" className="sr-only">
                {t.dictationPrompt}
              </label>
              <textarea
                id="dictation-input"
                ref={inputRef}
                value={transcript}
                onChange={(e) => handleTranscriptChange(e.target.value)}
                placeholder={t.dictationPrompt}
                className="w-full min-h-[140px] p-4 text-lg font-semibold text-slate-900 bg-white border-2 border-purple-200 focus:border-purple-600 focus:ring-4 focus:ring-purple-100 rounded-3xl shadow-sm outline-none resize-none transition-all placeholder:text-slate-400 placeholder:font-normal leading-relaxed"
                aria-label="Dictate patient visit notes"
              />

              {/* Character/Burst feedback & Done button */}
              {transcript.trim().length > 0 && (
                <div className="absolute right-3 bottom-3 flex items-center gap-2">
                  <button
                    onClick={() => runExtraction(transcript)}
                    className="min-h-[48px] px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-2xl font-black text-sm shadow-md flex items-center gap-1.5 active:scale-95 transition"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>{t.doneButton}</span>
                  </button>
                </div>
              )}
            </div>

            <p className="mt-1.5 text-xs text-center text-slate-500 font-medium">
              {t.dictationHint}
            </p>

            {/* 1-Tap Sample Demo Utterances */}
            <div className="w-full mt-5 bg-white border border-purple-100 rounded-2xl p-3.5 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase text-purple-900 tracking-wider mb-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>{t.demoChipsTitle}</span>
              </div>

              <div className="flex flex-col gap-2">
                {/* Chip 1: Sunita Devi */}
                <button
                  onClick={() =>
                    handleSampleChip(
                      language === 'en'
                        ? 'Sunita Devi, 24 years old, 7th month of pregnancy, BP 150 by 100, swelling in feet and severe headache.'
                        : language === 'hi'
                        ? 'सुनीता देवी है, 24 साल की, सातवां महीना चल रहा है, BP 150 by 100 आया, पैर में सूजन है और सर में बहुत दर्द है।'
                        : 'Haan ji, Sunita Devi hai, chaubis saal ki, saatwa mahina chal raha hai, BP ek sau pachaas by sau aaya, pair mein sujan hai aur sar mein bahut dard hai.'
                    )
                  }
                  className="w-full text-left p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-950 font-bold text-xs border border-purple-200 transition flex items-center justify-between group active:scale-98"
                >
                  <span className="line-clamp-2">
                    {language === 'en' ? (
                      <>1. 🚨 <strong>Sunita Devi:</strong> 24 yrs, 7th month, BP 150/100, swelling feet, headache</>
                    ) : language === 'hi' ? (
                      <>1. 🚨 <strong>सुनीता देवी:</strong> 24 साल, 7वां महीना, BP 150/100, पैर में सूजन, सिरदर्द</>
                    ) : (
                      <>1. 🚨 <strong>Sunita Devi:</strong> 24 saal, 7th month, BP 150/100, pair mein sujan, sar dard</>
                    )}
                  </span>
                  <span className="ml-2 px-1.5 py-0.5 bg-red-600 text-white text-[10px] font-black rounded shrink-0">
                    RED
                  </span>
                </button>

                {/* Chip 2: Meena */}
                <button
                  onClick={() =>
                    handleSampleChip(
                      language === 'en'
                        ? 'Meena, 22 years old, 5th month of pregnancy, BP 110 by 70, Hb 10.5, taking iron tablets.'
                        : language === 'hi'
                        ? 'मीना, 22 साल, 5वां महीना, BP 110 by 70, Hb 10.5, सब ठीक है, आयरन की गोली ले रही है।'
                        : 'Meena, 22 years, 5th month, BP 110 by 70, Hb 10.5, sab theek hai, iron ki goli le rahi hai.'
                    )
                  }
                  className="w-full text-left p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-950 font-bold text-xs border border-purple-200 transition flex items-center justify-between group active:scale-98"
                >
                  <span className="line-clamp-2">
                    {language === 'en' ? (
                      <>2. 🟡 <strong>Meena:</strong> 22 yrs, 5th month, BP 110/70, Hb 10.5 (mild anemia)</>
                    ) : language === 'hi' ? (
                      <>2. 🟡 <strong>मीना:</strong> 22 साल, 5वां महीना, BP 110/70, Hb 10.5 (हल्का एनीमिया)</>
                    ) : (
                      <>2. 🟡 <strong>Meena:</strong> 22 yrs, 5th month, BP 110/70, Hb 10.5 (mild anemia)</>
                    )}
                  </span>
                  <span className="ml-2 px-1.5 py-0.5 bg-amber-500 text-slate-950 text-[10px] font-black rounded shrink-0">
                    YELLOW
                  </span>
                </button>

                {/* Chip 3: Lakshmi */}
                <button
                  onClick={() =>
                    handleSampleChip(
                      language === 'en'
                        ? 'Lakshmi, 28 years old, 8th month of pregnancy, BP 145 by 95, swelling in feet, severe headache.'
                        : language === 'hi'
                        ? 'लक्ष्मी, 28 साल, 8वां महीना, BP 145 by 95, पैर में सूजन, सिरदर्द।'
                        : 'Lakshmi, 28 years, 8th month, BP 145 by 95, pair me sujan, sar dard.'
                    )
                  }
                  className="w-full text-left p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-950 font-bold text-xs border border-purple-200 transition flex items-center justify-between group active:scale-98"
                >
                  <span className="line-clamp-2">
                    {language === 'en' ? (
                      <>3. 🚨 <strong>Lakshmi:</strong> 28 yrs, 8th month, BP 145/95, swollen feet, headache</>
                    ) : language === 'hi' ? (
                      <>3. 🚨 <strong>लक्ष्मी:</strong> 28 साल, 8वां महीना, BP 145/95, पैर में सूजन, सिरदर्द</>
                    ) : (
                      <>3. 🚨 <strong>Lakshmi:</strong> 28 years, 8th month, BP 145/95, pair me sujan, sar dard</>
                    )}
                  </span>
                  <span className="ml-2 px-1.5 py-0.5 bg-red-600 text-white text-[10px] font-black rounded shrink-0">
                    RED
                  </span>
                </button>

                {/* Chip 4: Baby of Radha */}
                <button
                  onClick={() =>
                    handleSampleChip(
                      language === 'en'
                        ? 'Baby of Radha, 6 days old, not feeding well, high fever, breathing fast.'
                        : language === 'hi'
                        ? 'राधा का बच्चा, 6 दिन का, दूध नहीं पी रहा, बुखार है, सांस तेज चल रही है।'
                        : 'Baby of Radha, 6 din ka, doodh nahi pi raha, bukhar hai, saans tez chal rahi hai.'
                    )
                  }
                  className="w-full text-left p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-950 font-bold text-xs border border-purple-200 transition flex items-center justify-between group active:scale-98"
                >
                  <span className="line-clamp-2">
                    {language === 'en' ? (
                      <>4. 🚨 <strong>Baby of Radha:</strong> 6 days, unable to feed, fever, fast breathing</>
                    ) : language === 'hi' ? (
                      <>4. 🚨 <strong>राधा का बच्चा:</strong> 6 दिन, दूध नहीं पी रहा, बुखार, सांस तेज</>
                    ) : (
                      <>4. 🚨 <strong>Baby of Radha:</strong> 6 din, doodh nahi pi raha, bukhar, saans tez</>
                    )}
                  </span>
                  <span className="ml-2 px-1.5 py-0.5 bg-red-600 text-white text-[10px] font-black rounded shrink-0">
                    RED
                  </span>
                </button>

                {/* Chip 5: Ramesh Bhai */}
                <button
                  onClick={() =>
                    handleSampleChip(
                      language === 'en'
                        ? 'Ramesh bhai, TB patient, missed medicine for three days, blood in cough.'
                        : language === 'hi'
                        ? 'रमेश भाई, टीबी का मरीज, तीन दिन से दवाई नहीं ली, खांसी में खून आया।'
                        : 'Ramesh bhai, TB ka marij, teen din se dawai nahi li, khaansi mein khoon aaya.'
                    )
                  }
                  className="w-full text-left p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-950 font-bold text-xs border border-purple-200 transition flex items-center justify-between group active:scale-98"
                >
                  <span className="line-clamp-2">
                    {language === 'en' ? (
                      <>5. 🚨 <strong>Ramesh Bhai (TB):</strong> 3 days missed doses, blood in sputum</>
                    ) : language === 'hi' ? (
                      <>5. 🚨 <strong>रमेश भाई (TB):</strong> 3 दिन दवाई छूटी, खांसी में खून</>
                    ) : (
                      <>5. 🚨 <strong>Ramesh Bhai (TB):</strong> 3 din dawai chhooti, khaansi mein khoon</>
                    )}
                  </span>
                  <span className="ml-2 px-1.5 py-0.5 bg-red-600 text-white text-[10px] font-black rounded shrink-0">
                    RED
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* EXTRACTING / REVIEW / FLOW STATE */}
        {flowState !== 'IDLE' && flowState !== 'LISTENING' && flowState !== 'SAVED' && record && riskEvaluation ? (
          <div className="space-y-4">
            {/* Top Control Bar with Reset button */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-purple-800">
                {flowState === 'EXTRACTING' && t.extracting}
                {flowState === 'FOLLOWUP' && t.stepFollowup}
                {flowState === 'CONFIRMING' && t.stepConfirm}
              </span>
              <button
                onClick={handleNewVisit}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.resetButton}</span>
              </button>
            </div>

            {/* Instant Deterministic Risk Banner */}
            <RiskBanner evaluation={riskEvaluation} language={language} />

            {/* Active Follow-Up Question Card if in FOLLOWUP state */}
            {flowState === 'FOLLOWUP' && followUpList.length > 0 && (
              <FollowUpCard
                question={followUpList[currentQuestionIndex]}
                language={language}
                onAnswer={handleFollowUpAnswer}
                onSkip={handleFollowUpSkip}
                questionNumber={currentQuestionIndex + 1}
                totalQuestions={followUpList.length}
              />
            )}

            {/* Voice Confirmation Card if in CONFIRMING state */}
            {flowState === 'CONFIRMING' && (
              <ConfirmRecordModal
                record={record}
                risk={riskEvaluation}
                language={language}
                onConfirm={handleConfirmSave}
                onApplyPatch={handleApplyPatch}
                onCancel={handleNewVisit}
              />
            )}

            {/* Structured Health Field Cards */}
            <FieldCard record={record} language={language} isExtracting={flowState === 'EXTRACTING'} />
          </div>
        ) : null}

        {/* SAVED SUCCESS STATE */}
        {flowState === 'SAVED' && savedVisit && (
          <SavedSuccessCard
            visit={savedVisit}
            language={language}
            onNewVisit={handleNewVisit}
          />
        )}
      </main>

      {/* Footer Disclaimer */}
      <footer className="w-full max-w-md px-4 py-3 text-center text-[11px] text-slate-500 border-t border-slate-200 bg-white/70">
        <p className="leading-tight">{t.disclaimer}</p>
        <p className="text-[10px] text-purple-800 font-bold mt-1">
          SakhiVoice Prototype • MoHFW / NHM Clinical Protocols
        </p>
      </footer>
    </div>
  );
};

export default App;
