/**
 * SakhiVoice Text & Audio-Transcript Normalizer
 * Handles Hinglish, Devanagari, Tamil-English phonetic normalizations,
 * number words, and common dictation slips from Wispr Flow or speech engines.
 */

// Devanagari digits to standard Arabic numerals
const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
};

// Hindi / Indic Number Words
const HINDI_NUMBERS: Record<string, number> = {
  'ek': 1, 'do': 2, 'teen': 3, 'tin': 3, 'chaar': 4, 'char': 4, 'paanch': 5, 'panch': 5,
  'chhe': 6, 'chhah': 6, 'saat': 7, 'aath': 8, 'nau': 9, 'das': 10,
  'gyarah': 11, 'baarah': 12, 'terah': 13, 'chaudah': 14, 'pandrah': 15,
  'solah': 16, 'satrah': 17, 'athaarah': 18, 'atharah': 18, 'unnees': 19,
  'bees': 20, 'ikkees': 21, 'baees': 22, 'teyees': 23, 'chaubis': 24, 'chobis': 24,
  'pachees': 25, 'pachis': 25, 'chhabees': 26, 'sattais': 27, 'atthaees': 28, 'atthais': 28,
  'untees': 29, 'tees': 30, 'ikatees': 31, 'battees': 32, 'taintees': 33, 'chauntees': 34,
  'pentees': 35, 'paintis': 35, 'chhatees': 36, 'saintis': 37, 'adhtees': 38, 'untaalees': 39,
  'chaalees': 40, 'chalis': 40, 'paitaalees': 45, 'pachaas': 50, 'pachas': 50,
  'saath': 60, 'sattar': 70, 'assi': 80, 'nabbe': 90, 'sau': 100, 'so': 100,
  // Ordinals
  'pehla': 1, 'pahla': 1, 'doosra': 2, 'dusra': 2, 'teesra': 3, 'tisra': 3,
  'chautha': 4, 'paanchva': 5, 'panchva': 5, 'chhetha': 6, 'chhatha': 6,
  'saatwa': 7, 'satva': 7, 'aathva': 8, 'athva': 8, 'nauva': 9,
  // Tamil numbers / terms
  'onnu': 1, 'rendu': 2, 'moonu': 3, 'naalu': 4, 'anju': 5, 'aaru': 6,
  'ezhu': 7, 'ettu': 8, 'onbathu': 9, 'pathu': 10, 'iruvathu': 20,
  'iruvathi': 20,
};

// Common Devanagari words to English/Roman transliterations for easy token matching
const DEVANAGARI_WORD_MAP: Record<string, string> = {
  'सुनीता': 'sunita',
  'देवी': 'devi',
  'मीना': 'meena',
  'लक्ष्मी': 'lakshmi',
  'साल': 'saal',
  'उम्र': 'umr',
  'महीना': 'mahina',
  'माह': 'mahina',
  'हफ्ता': 'week',
  'सप्ताह': 'week',
  'बीपी': 'bp',
  'रक्तचाप': 'bp',
  'एचबी': 'hb',
  'खून': 'khoon',
  'शुगर': 'sugar',
  'सूजन': 'sujan',
  'पैर': 'pair',
  'सिर': 'sar',
  'सर': 'sar',
  'दर्द': 'dard',
  'बुखार': 'bukhar',
  'खांसी': 'khansi',
  'उल्टी': 'ulti',
  'चक्कर': 'chakkar',
  'दौरा': 'daura',
  'बच्चा': 'bachcha',
  'हलचल': 'halchal',
  'दूध': 'doodh',
  'सांस': 'saans',
  'दवाई': 'dawai',
  'चौबीस': '24',
  'पच्चीस': '25',
  'सातवां': '7th',
  'आठवां': '8th',
  'पांचवां': '5th',
  'एक': '1',
  'दो': '2',
  'तीन': '3',
  'चार': '4',
  'पांच': '5',
  'छह': '6',
  'सात': '7',
  'आठ': '8',
  'नौ': '9',
  'दस': '10',
  'सौ': '100',
  'पचास': '50',
  'सत्तर': '70',
  'अस्सी': '80',
  'नब्बे': '90',
};

/**
 * Replace Devanagari digits with Arabic numerals
 */
export function convertDevanagariDigits(text: string): string {
  let res = '';
  for (const ch of text) {
    res += DEVANAGARI_DIGITS[ch] || ch;
  }
  return res;
}

/**
 * Transliterates known Devanagari key medical and demographic words to Roman equivalents
 */
export function transliterateDevanagariWords(text: string): string {
  let cleaned = convertDevanagariDigits(text);
  for (const [dev, rom] of Object.entries(DEVANAGARI_WORD_MAP)) {
    const reg = new RegExp(dev, 'gu');
    cleaned = cleaned.replace(reg, rom);
  }
  return cleaned;
}

/**
 * Converts compound number words like "ek sau pachaas" -> "150", "chaubis" -> "24", "so pachas" -> "150"
 */
export function convertNumberWords(text: string): string {
  let output = text;

  // Multi-word patterns:
  // "ek sau pachaas" / "so pachas" -> 150
  // "ek sau chaalees" -> 140
  // "ek sau tees" -> 130
  // "ek sau sath" -> 160
  // "ek sau sattar" -> 170
  // "ek sau assi" -> 180
  // "ek sau nabbe" -> 190
  // "ek sau das" -> 110
  // "ek sau bees" -> 120
  // "do sau" -> 200, "teen sau" -> 300, "chaar sau" -> 400
  const hundreds: Record<string, number> = {
    'ek sau pachaas': 150,
    'ek sau pachas': 150,
    'so pachaas': 150,
    'so pachas': 150,
    'ek sau chalis': 140,
    'ek sau chaalees': 140,
    'so chalis': 140,
    'so chaalees': 140,
    'ek sau tees': 130,
    'so tees': 130,
    'ek sau sath': 160,
    'ek sau saath': 160,
    'so sath': 160,
    'ek sau sattar': 170,
    'so sattar': 170,
    'ek sau assi': 180,
    'so assi': 180,
    'ek sau nabbe': 190,
    'so nabbe': 190,
    'ek sau das': 110,
    'so das': 110,
    'ek sau bees': 120,
    'so bees': 120,
    'ek sau': 100,
    'do sau': 200,
    'teen sau': 300,
    'tin sau': 300,
    'chaar sau': 400,
    'char sau': 400,
    'paanch sau': 500,
    'iruvathi ettu': 28,
  };

  for (const [phrase, val] of Object.entries(hundreds)) {
    const reg = new RegExp(`\\b${phrase}\\b`, 'gi');
    output = output.replace(reg, val.toString());
  }

  // Single word numbers
  for (const [word, val] of Object.entries(HINDI_NUMBERS)) {
    const reg = new RegExp(`\\b${word}\\b`, 'gi');
    output = output.replace(reg, val.toString());
  }

  return output;
}

/**
 * Normalizes speech dictation slips, filler words, and medical acoustics
 */
export function normalizeTranscript(raw: string): string {
  if (!raw) return '';

  let text = transliterateDevanagariWords(raw);
  text = text.toLowerCase();

  // Strip common filler phrases and noise words
  const fillers = [
    /\bhaan ji\b/g,
    /\bhaanji\b/g,
    /\bumm+\b/g,
    /\buhh+\b/g,
    /\baaha\b/g,
    /\bji\b/g,
    /\bhai ji\b/g,
    /\baacha\b/g,
    /\btheek hai\b/g,
    /\bdekhiye\b/g,
    /\bsuno\b/g,
    /\bnamaste\b/g,
  ];

  for (const f of fillers) {
    text = text.replace(f, ' ');
  }

  // Common dictation acoustic slips
  text = text
    .replace(/\bbee\s*pee\b/g, 'bp ')
    .replace(/\bb\s*\.?\s*p\s*\.?\b/g, 'bp ')
    .replace(/\bblood\s*pressure\b/g, 'bp ')
    .replace(/\badge\s*bee\b/g, 'hb ')
    .replace(/\bh\s*\.?\s*b\s*\.?\b/g, 'hb ')
    .replace(/\bhemo\w*\b/g, 'hb ')
    .replace(/\bhemoglobin\b/g, 'hb ')
    .replace(/\bbp\s*([0-9])/g, 'bp $1')
    .replace(/\bhb\s*([0-9])/g, 'hb $1')
    .replace(/\bupar\s*([0-9]+)\s*neeche\s*([0-9]+)\b/g, '$1 by $2')
    .replace(/\b([0-9]+)\s*upar\s*([0-9]+)\s*neeche\b/g, '$1 by $2')
    .replace(/\b([0-9]+)\s*bata\s*([0-9]+)\b/g, '$1 by $2')
    .replace(/\b([0-9]+)\s*\/\s*([0-9]+)\b/g, '$1 by $2');

  // Convert number words
  text = convertNumberWords(text);

  // Clean punctuation while preserving decimal numbers like 10.5
  text = text.replace(/(?<=\D)[.,!?;:]+|[.,!?;:]+(?=\D)/g, ' ');
  // In case punctuation is at start or end
  text = text.replace(/^[.,!?;:]+|[.,!?;:]+$/g, ' ');
  text = text.replace(/\s+/g, ' ').trim();

  return text;
}

/**
 * Levenshtein Distance for fuzzy string matching (<= 2 errors)
 */
export function levenshteinDistance(a: string, b: string): number {
  const an = a ? a.length : 0;
  const bn = b ? b.length : 0;
  if (an === 0) return bn;
  if (bn === 0) return an;
  const matrix = Array.from({ length: bn + 1 }, () => new Array(an + 1).fill(0));
  for (let i = 0; i <= an; ++i) matrix[0][i] = i;
  for (let j = 0; j <= bn; ++j) matrix[j][0] = j;

  for (let j = 1; j <= bn; ++j) {
    for (let i = 1; i <= an; ++i) {
      if (a[i - 1] === b[j - 1]) {
        matrix[j][i] = matrix[j - 1][i - 1];
      } else {
        matrix[j][i] = Math.min(
          matrix[j - 1][i - 1] + 1, // substitution
          matrix[j][i - 1] + 1,     // insertion
          matrix[j - 1][i] + 1      // deletion
        );
      }
    }
  }
  return matrix[bn][an];
}

export function isFuzzyMatch(word: string, target: string, maxDist = 2): boolean {
  if (Math.abs(word.length - target.length) > maxDist) return false;
  return levenshteinDistance(word, target) <= maxDist;
}
