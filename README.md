# 🌸 SakhiVoice (सखीवॉइस)
> **"Speak the visit. Save the life."**

[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/Vitest-18%20Passed-green)](https://vitest.dev/)
[![Offline](https://img.shields.io/badge/PWA-Offline%20Ready-success)](#)

---

## 📌 Executive Summary

India has over **1 million ASHA and ANM community health workers** who conduct door-to-door home visits to track high-risk pregnant women, newborns, and TB/diabetes patients. After each visit, workers manually record details in paper registers, then later re-enter them into government digital portals (such as RCH and ASHA Soft). 

**The Pain Point:**
- Manual data entry takes **10+ minutes per visit**.
- Causes high rates of missing records, data entry fatigue, and missed danger signs (high-risk pre-eclampsia or neonatal distress going unnoticed).
- Primary Health Centre (PHC) doctors and supervisors only see field data days or weeks late.

**The SakhiVoice Solution:**
A voice-first, offline-ready application that transforms **one messy dictated Hinglish sentence into a structured health record, deterministic risk evaluation, and live supervisor alert within 30 seconds**.

---

## 🏗️ Architecture & Data Flow

```mermaid
flowchart TD
    A["🎙️ Wispr Flow / Worker Dictation (Hinglish/Devanagari/Tamil)"] --> B["⚡ Auto-focused Dictation Area (Auto-extract in 2s or 'Done')"]
    B --> C["🧠 In-Browser Rule-Based Extractor (Normalizer + Transliteration + Regex)"]
    C --> D["📋 Structured Health Record (Name, Age, BP, Hb, Trimester, Symptoms)"]
    D --> E["⚖️ Deterministic Risk Engine (MoHFW Clinical Guidelines)"]
    E --> F{"Risk Level?"}
    F -- "🚨 RED (e.g. Pre-Eclampsia)" --> G["🔴 Full-Width Danger Siren Banner + Spoken Voice Warning + Haptic Vibration"]
    F -- "🟡 YELLOW (e.g. Mild Anemia)" --> H["🟡 Caution Banner + Dietary & IFA Advice"]
    F -- "🟢 GREEN (Normal)" --> I["🟢 Stable Banner"]
    E --> J["❓ Dynamic Follow-Up Service (Max 3 missing fields asked aloud)"]
    J --> K["🗣️ Voice Confirmation Readback ('...Sahi hai?')"]
    K --> L["💾 LocalStorage Persistence (Instant Offline Save)"]
    L --> M["📡 BroadcastChannel Stream ('sakhivoice_channel')"]
    M --> N["🏥 PHC Supervisor Dashboard (Tab 2: Live slide-in alert, no refresh)"]
    L --> O["💬 Plain-Language Patient Summary (< 60 words, wa.me WhatsApp Deep Link)"]
```

---

## 🎯 Assumptions

1. **Pure In-Browser Client-Side Prototype:** The system operates 100% in the browser with **no backend or API keys required**. This ensures zero-latency performance (< 20ms extraction), offline resilience on low-end smartphones, and zero cost during field demos.
2. **Wispr Flow & Dictation Input:** Real-world dictation arrives from Wispr Flow or speech engines in bursts with punctuation, mixing English medical terms (`BP`, `Hb`, `ANC`) with Hindi/Indic numbers (`chaubis`, `saatwa mahina`, `ek sau pachaas by sau`). An auto-extractor runs after a 2-second typing pause or immediately on tapping "Done".
3. **Live Cross-Tab Streaming:** Real-time updates between the Worker screen and the Doctor/Supervisor dashboard use the standard HTML5 `BroadcastChannel` API (`sakhivoice_channel`), enabling multi-window live telemetry without requiring WebSocket servers.
4. **WhatsApp Communication:** Deep-linking (`https://wa.me/?text=...`) delivers synthesized plain-language summaries directly to the patient's family without requiring WhatsApp Business API approvals.
5. **Clinical Protocol Adherence:** Risk rules strictly mirror Government of India Ministry of Health & Family Welfare (MoHFW) / National Health Mission (NHM) standards for maternal and child health.

---

## 🚀 Quick Start & Run Commands

### 1. Installation
```bash
# Clone the repository and navigate into it
cd SakhiVoice

# Install all dependencies
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### 3. Run Unit Tests (18 test cases)
```bash
npm test
```

### 4. Build for Production
```bash
npm run build
```

---

## 🧪 4-Step Live Demo Script

Follow these 4 steps to demonstrate the end-to-end flow:

### **Step 1: Open Worker and Supervisor Screens Side-by-Side**
1. Open **Tab 1**: [http://localhost:5173](http://localhost:5173) (ASHA Worker Voice Screen).
2. Open **Tab 2**: [http://localhost:5173/#/supervisor](http://localhost:5173/#/supervisor) (PHC Doctor / Supervisor Dashboard) in a separate browser window.

### **Step 2: Dictate a Messy Visit Note (or Tap Demo Chip 1)**
In Tab 1, tap **Demo Chip 1** (or speak/type into the box):
> *"Haan ji, Sunita Devi hai, chaubis saal ki, saatwa mahina chal raha hai, BP ek sau pachaas by sau aaya, pair mein sujan hai aur sar mein bahut dard hai."*

### **Step 3: Instant Extraction, Risk Detection & Voice Alert**
- In **< 100 milliseconds**, the record cards animate:
  - **Name:** Sunita Devi
  - **Age:** 24 years
  - **Pregnancy:** 7th month (Trimester 3)
  - **BP:** 150/100 mmHg
  - **Symptoms:** `swelling_feet`, `headache`
- **Rule R1 fires (RED - Possible Pre-Eclampsia)**.
- Full-width red siren flashes, the phone vibrates, and the app speaks aloud:
  > *"खतरा! संभावित प्री-एक्लेम्पसिया (Possible Pre-Eclampsia). मरीज को तुरंत PHC भेजें।"*
- If needed, follow-up questions ask for any missing fields (e.g. Hb, IFA adherence).

### **Step 4: Confirm & Watch Live Telemetry in Tab 2**
1. On Tab 1, the app speaks: *"Sunita Devi, 24 saal, saatwa mahina, BP 150 by 100, pair mein sujan, sar dard. Sahi hai?"*
2. Tap **"हाँ, सही है (Save)"** (or say *"Haan"*).
3. **Switch to Tab 2 (Supervisor Screen):**
   - The new **RED alert instantly slides in at the top with an audio pulse**—without page refresh!
   - Doctor sees Sunita Devi at the top of the table with **"Possible Pre-Eclampsia"**, recommended action, and a one-tap `tel:` link to call the ASHA worker.
   - Shows **"Time taken: 28 seconds vs 10 minutes manual entry"** (95% time savings).
   - Worker can tap **"मरीज को WhatsApp भेजें"** to share a 5th-grade reading-level summary with warning signs and emergency 108 contact.

---

## 📊 Deterministic Clinical Risk Rules Table

| Rule ID | Category | Level | Clinical Condition | Trigger Criteria | MoHFW / NHM Action |
|---|---|---|---|---|---|
| **R1_PREECLAMPSIA** | PREGNANT | 🚨 RED | Possible Pre-Eclampsia | BP Systolic ≥ 140 OR Diastolic ≥ 90 **AND** any of (headache, blurred vision, swelling face, swelling feet, abdominal pain) | Refer to PHC immediately. |
| **R2_SEVERE_HTN** | PREGNANT | 🚨 RED | Severe Hypertension | BP Systolic ≥ 160 OR Diastolic ≥ 110 (regardless of symptoms) | Urgent emergency referral to FRU / Hospital. |
| **R3_CONVULSIONS** | PREGNANT | 🚨 RED | Eclampsia / Fits | Convulsions or fits reported at any point in pregnancy | Obstetric emergency. Call 108 ambulance, refer to FRU. |
| **R4_BLEEDING** | PREGNANT | 🚨 RED | Antepartum Hemorrhage | Vaginal bleeding reported during pregnancy | Immediate emergency referral. |
| **R5_SEVERE_ANEMIA** | PREGNANT | 🚨 RED | Severe Anemia | Hemoglobin (Hb) < 7.0 g/dL | Refer to PHC/FRU for parenteral iron or transfusion evaluation. |
| **R6_FETAL_MOVEMENT** | PREGNANT | 🚨 RED | Reduced Fetal Movement | 3rd Trimester (month ≥ 7) with decreased or absent fetal movements | Refer to PHC the same day for FHR and ultrasound. |
| **R7_PROM_FEVER_UTI** | PREGNANT | 🚨 RED | PROM / Severe Infection | Amniotic fluid leaking or fever with burning urination | Urgent PHC referral to prevent sepsis. |
| **R8_RESPIRATORY** | PREGNANT | 🚨 RED | Respiratory Distress | Severe maternal breathlessness or SpO2 < 94% | Urgent referral to hospital with oxygen support. |
| **Y1_MILD_HTN** | PREGNANT | 🟡 YELLOW | Borderline Hypertension | BP Systolic 130–139 OR Diastolic 85–89 mmHg | Recheck BP in 24–48 hours; monitor closely. |
| **Y2_MODERATE_ANEMIA** | PREGNANT | 🟡 YELLOW | Mild to Moderate Anemia | Hemoglobin (Hb) between 7.0 and 10.9 g/dL | Counsel on daily Iron-Folic Acid (IFA) & diet; recheck in 2 weeks. |
| **Y4_AGE_RISK** | PREGNANT | 🟡 YELLOW | High-Risk Age | Maternal age < 18 or > 35 years | Ensure institutional delivery and regular ANC visits. |
| **Y3_MISSED_ANC** | PREGNANT | 🟡 YELLOW | Inadequate ANC | Third trimester reached with < 4 completed ANC checkups | Schedule immediate PMSMA/PHC visit. |
| **Y5_MISSED_IFA** | PREGNANT | 🟡 YELLOW | Missed IFA Adherence | Not taking daily iron-folic acid supplements | Counsel on anemia prevention; supply IFA tablets. |
| **NB_R1_DANGER** | NEWBORN | 🚨 RED | Critical Newborn Danger | Not feeding, fever, breathing ≥ 60/min, weight < 2.0 kg, jaundice day 1, or cord pus | IMNCI emergency! Kangaroo Mother Care, rush to SNCU/FRU. |
| **NB_Y1_LOW_WEIGHT** | NEWBORN | 🟡 YELLOW | Low Birth Weight | Weight 2.0 – 2.5 kg | Kangaroo Mother Care, exclusive breastfeeding every 2 hrs. |
| **TB_R1_DANGER** | TB | 🚨 RED | Severe TB Complication | Blood in sputum, ≥ 3 missed DOTS doses, or breathlessness | Urgent referral to NTEP TB center / MO today. |
| **TB_Y1_SUSPECT** | TB | 🟡 YELLOW | Presumptive TB Suspect | Cough > 2 weeks, unexplained weight loss, or night sweats | Refer for CBNAAT sputum test & chest X-ray. |
| **DM_R1_CRITICAL** | DIABETES | 🚨 RED | Hyperglycemic Crisis | Fasting sugar > 300 mg/dL or Random > 400 mg/dL | Emergency referral to CHC/District Hospital. |
| **DM_Y1_ELEVATED** | DIABETES | 🟡 YELLOW | Uncontrolled Glucose | Fasting sugar 126–300 mg/dL or missed medication | Doctor review for dosage adjustment and diet counseling. |

---

## 🌐 Multi-Language & Indic Script Support

SakhiVoice provides native script selection tailored to rural healthcare workers:
- **हिन्दी (Hindi):** Primary spoken and written interface.
- **தமிழ் (Tamil):** Full UI and voice prompts for Tamil Nadu health workers.
- **English:** Medical term compatibility and urban PHC doctor preference.
- **Auto / Hinglish:** Automatic transliteration handling colloquial phrases (*"ek sau pachaas by sau"*, *"pair mein sujan"*, *"thalai vali"*).

---

## 🔒 Privacy & Digital Personal Data Protection (DPDP) Act Compliance

1. **Zero External PII Transmission:** The entire rule engine, number parser, and structured extractor run client-side inside the browser engine. Patient names, health conditions, and transcripts are never transmitted to external third-party LLM providers.
2. **Synthetic Data Sandbox:** Seeded data contains 15 synthetic patients and past visits generated purely for demonstration purposes.
3. **Local Storage Sandboxing:** All records are stored securely in browser-sandboxed `localStorage`, isolable and purgeable at any time.

---

## 🚀 Known Limitations & Future Work

- **ABDM (Ayushman Bharat Digital Mission) Integration:** Connecting with the national ABHA (Ayushman Bharat Health Account) registry to fetch and link longitudinal health records.
- **Bhashini AI APIs:** Integrating official Govt. of India Bhashini models for on-device ASR and TTS across 22 scheduled regional languages (Marathi, Telugu, Bengali, Gujarati, etc.).
- **Government Portal Sync:** Direct FHIR-compliant sync adapters to auto-populate the RCH (Reproductive and Child Health) and ASHA Soft web portals.
- **On-Device Whisper WebGPU:** Bundling lightweight quantised Whisper models for fully offline speech acoustic recognition without relying on OS dictation.

---

## ⚖️ Clinical Disclaimer
> **Notice:** SakhiVoice is a clinical decision-support tool designed for ASHA and ANM workers. It is not an automated medical diagnostic tool. Health workers must always verify patient conditions and adhere strictly to the Primary Health Centre (PHC) Medical Officer's advice and national guidelines published by the Ministry of Health and Family Welfare (MoHFW) / National Health Mission (NHM).
