import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { GENERATION_MODEL, UTILITY_MODEL, MODEL_CONFIG } from './src/core/config/models.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Initialize server-side Gemini
const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Server-side in-memory and document cache structure
interface CacheEntry {
  response: any;
  expiresAt: number;
}
const serverAdviceCache = new Map<string, CacheEntry>();

// In-memory usage counter fallback
interface DailyUsageState {
  generations: number;
  analyses: number;
  starters: number;
  sos: number;
  toneChecks: number;
  predictions: number;
  simulations: number;
  total: number;
}
const dailyUsageTracker = new Map<string, DailyUsageState>();

function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

function checkAndIncrementQuota(userId: string, feature: 'generation' | 'analysis' | 'starter' | 'sos' | 'simulation' | 'utility'): { allowed: boolean; remaining: number; reason?: string } {
  const today = getTodayString();
  const key = `${userId || 'anon'}_${today}`;
  let usage = dailyUsageTracker.get(key);
  if (!usage) {
    usage = {
      generations: 0,
      analyses: 0,
      starters: 0,
      sos: 0,
      toneChecks: 0,
      predictions: 0,
      simulations: 0,
      total: 0,
    };
    dailyUsageTracker.set(key, usage);
  }

  // Hard caps per contract:
  // Total: 20 calls/day. Psych: 3. SOS: 5. Simulator: 10.
  if (usage.total >= 20) {
    return { allowed: false, remaining: 0, reason: 'Daily quota cap of 20 AI calls reached. Resets at midnight UTC, or activate Offline Sandbox Mode in Settings.' };
  }
  if (feature === 'analysis' && usage.analyses >= 3) {
    return { allowed: false, remaining: 0, reason: 'Daily Psychology Scan cap (3/day) reached. Use cached results or switch to Sandbox Mode.' };
  }
  if (feature === 'sos' && usage.sos >= 5) {
    return { allowed: false, remaining: 0, reason: 'Daily SOS Defusal cap (5/day) reached. Review previous recovery protocols in history.' };
  }
  if (feature === 'simulation' && usage.simulations >= 10) {
    return { allowed: false, remaining: 0, reason: 'Daily Simulator cap (10 messages/day) reached.' };
  }

  // Increment
  if (feature === 'generation') usage.generations++;
  else if (feature === 'analysis') usage.analyses++;
  else if (feature === 'starter') usage.starters++;
  else if (feature === 'sos') usage.sos++;
  else if (feature === 'simulation') usage.simulations++;
  else usage.toneChecks++;

  usage.total++;
  return { allowed: true, remaining: 20 - usage.total };
}

function computeCacheHash(module: string, vibe: string, intensity: any, userState: string, text: string, rollingSummary?: string): string {
  const content = `${module}:${vibe}:${intensity}:${userState}:${(text || '').trim().toLowerCase()}:${rollingSummary || ''}`;
  return crypto.createHash('sha256').update(content).digest('hex');
}

function extractJsonSubstring(text: string): string {
  if (!text) return '{}';
  let cleaned = text.trim();

  // Strip markdown code fences if wrapped
  cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/i, '');
  cleaned = cleaned.replace(/^```\s*/i, '').replace(/```\s*$/i, '');
  cleaned = cleaned.trim();

  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');
  let startIdx = -1;
  let isObject = true;

  if (firstBrace !== -1 && firstBracket !== -1) {
    if (firstBrace < firstBracket) {
      startIdx = firstBrace;
      isObject = true;
    } else {
      startIdx = firstBracket;
      isObject = false;
    }
  } else if (firstBrace !== -1) {
    startIdx = firstBrace;
    isObject = true;
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
    isObject = false;
  }

  if (startIdx === -1) return cleaned;

  const closeChar = isObject ? '}' : ']';
  const lastClose = cleaned.lastIndexOf(closeChar);
  if (lastClose > startIdx) {
    return cleaned.substring(startIdx, lastClose + 1).trim();
  }
  return cleaned.substring(startIdx).trim();
}

function repairJsonText(raw: string): string {
  if (!raw || !raw.trim()) return '{}';
  let s = extractJsonSubstring(raw);

  // 1. Remove single-line comments
  s = s.replace(/\/\/.*$/gm, '');

  // 2. Fix unquoted property names: e.g. { id: 1, label: "hello" } -> { "id": 1, "label": "hello" }
  s = s.replace(/([{,]\s*)([a-zA-Z0-9_$]+)\s*:/g, '$1"$2":');

  // 3. Fix single-quoted property names: e.g. 'label': "hello" -> "label": "hello"
  s = s.replace(/([{,]\s*)'([^'\\]*(?:\\.[^'\\]*)*)'\s*:/g, '$1"$2":');

  // 4. Fix single-quoted string values: e.g. : 'hello' -> : "hello"
  s = s.replace(/:\s*'([^'\\]*(?:\\.[^'\\]*)*)'/g, (_match, content) => {
    const escaped = content.replace(/"/g, "'");
    return `: "${escaped}"`;
  });

  // 5. Remove trailing commas before closing braces/brackets
  s = s.replace(/,\s*([}\]])/g, '$1');

  // 6. Track quote and brace stack to balance unclosed containers
  let inString = false;
  let isEscaped = false;
  const stack: string[] = [];

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inString) {
      if (ch === '\\' && !isEscaped) {
        isEscaped = true;
        continue;
      }
      if (ch === '"' && !isEscaped) {
        inString = false;
      }
      isEscaped = false;
    } else {
      if (ch === '"') {
        inString = true;
      } else if (ch === '{') {
        stack.push('}');
      } else if (ch === '[') {
        stack.push(']');
      } else if (ch === '}' || ch === ']') {
        if (stack.length > 0 && stack[stack.length - 1] === ch) {
          stack.pop();
        }
      }
    }
  }

  // If ended prematurely inside a string literal, close the quote
  if (inString) {
    s += '"';
  }

  // Clean trailing commas, colons with empty values, or dangling keys
  s = s.replace(/,\s*$/, '');
  s = s.replace(/:\s*""$/, ': null');
  s = s.replace(/:\s*$/, ': null');
  s = s.replace(/,\s*([}\]])/g, '$1');

  // Close unclosed containers in reverse order
  while (stack.length > 0) {
    const closing = stack.pop();
    s = s.replace(/,\s*$/, '');
    s += closing;
  }

  // Final pass on trailing commas
  s = s.replace(/,\s*([}\]])/g, '$1');
  return s;
}

function safeJsonParse<T>(rawText: string, fallback: T): T {
  if (!rawText || !rawText.trim()) return fallback;
  const extracted = extractJsonSubstring(rawText);
  try {
    return JSON.parse(extracted);
  } catch {
    try {
      const repaired = repairJsonText(rawText);
      return JSON.parse(repaired);
    } catch {
      try {
        const relaxed = rawText
          .replace(/```json/gi, '')
          .replace(/```/g, '')
          .replace(/,\s*([}\]])/g, '$1')
          .trim();
        const rep2 = repairJsonText(relaxed);
        return JSON.parse(rep2);
      } catch (err) {
        console.warn('JSON parsing repair failed, serving fallback safely:', err);
        return fallback;
      }
    }
  }
}

function getLanguageDirective(language: string = 'sw_tz'): string {
  const norm = (language || '').toLowerCase();
  if (norm === 'sw_tz' || norm === 'sheng') {
    return `
CULTURAL & LINGUISTIC DIRECTIVE — KISWAHILI CHA MTAANI & KICHUGA CHA BONGO (TANZANIA):
- The operator specifically requested authentic Tanzanian Street Swahili ("Kiswahili cha Mtaani cha Bongo"), featuring Arusha Kichuga dialect and Bongo street morphemes.
- STRICTLY FORBIDDEN: Kenyan Sheng words (DO NOT use Kenyan words like: "sasa", "aje", "chali yangu", "morio", "matatu", "buda wa Nairobi").
- MANDATORY TANZANIAN STREET & KICHUGA IDIOMS:
  * Greetings & Openers: "Niaje arifu", "Vp shari", "Niaje mwanangu", "Mambo vipi msela", "Salute mzee wa kazi"
  * Arusha / Kichuga Slang: "Chalii ya Chuga", "Arifu", "Noko", "Manzi", "Moko", "Masela", "Kupiga lapa", "Ku-freeze", "Kibishi", "Dola", "Mshua", "Kimboka", "Kitaani", "Buda", "Piga loki"
  * Bongo Street Expressions: "Hakuna shari", "Kula kona", "Kuvunga", "Kujilipua", "Misele ya kitaa", "Kazi iendelee", "Vyuma vimekaza", "Tulia wembe ukunoe", "Kula kichwa", "Mambo ni fire", "Kukinukisha", "Kitu kimenuka", "Usilete za kuleta", "Hakuna shobo", "Hii ngumu kumeza", "Acha fix", "Usinipigie saundi", "Chuma cha reli", "Msela hana mbwembwe"
- FRAME: High-status masculine composure, razor-sharp banter, witty teasing, unflinching confidence, zero simp behavior.
- Every message, rationale, insight, subtext, and voice note suggestion MUST be written in this authentic Tanzanian street language.
- CRITICAL JSON RULE: In all strings, never use inner double quotes; if quoting a word, use single quotes (e.g. 'chuma' or 'arifu') so JSON never breaks.
`;
  }

  if (norm === 'sw') {
    return `
CULTURAL & LINGUISTIC DIRECTIVE — KISWAHILI SANIFU CHA BONGO:
- Use elegant, standard conversational Kiswahili (Kiswahili Sanifu na Fasaha cha Tanzania).
- Polite, articulate, confident, and culturally authentic to Tanzania.
- CRITICAL JSON RULE: In all strings, never use inner double quotes.
`;
  }

  return `
CULTURAL & LINGUISTIC DIRECTIVE — INTERNATIONAL ENGLISH:
- Elite tactical relationship communication in English.
- High-status, razor-sharp banter, decisive and charming.
- CRITICAL JSON RULE: In all strings, never use inner double quotes.
`;
}

function getFallbackAdvice(contactName = 'there', language = 'sw_tz') {
  const isSwStreet = language === 'sw_tz' || language === 'sheng';
  const isSw = language === 'sw';

  if (isSwStreet) {
    return {
      options: [
        {
          id: 1,
          label: 'Baridi & Mjanja (Calm)',
          tone: 'calm',
          message: `Kila kitu kinahitaji utulivu wake, ${contactName}. Ngoja nimalize mchongo wangu wa mchana, tutacheki baadae arifu.`,
          rationale: 'Haina shobo wala papara. Inaonyesha wewe ni mwana mwenye mipango yako mikubwa bila kuwa mkali.',
          timing: 'Subiri dakika 35–45 kabla ya kurusha',
          riskLevel: 'low',
          expectedOutcome: 'Inatunza hadhi yako ya kiume; inamwonyesha hustuki wala huna kiherehere.',
          voiceNoteScript: 'Iseme kwa sauti ya chini, ya kiume yenye utulivu mkubwa wa msela anayejiamini.',
          followUpSuggestion: 'Baadae usiku mcheki uone kama ametulia.',
        },
        {
          id: 2,
          label: 'Mitego & Kichuga (Playful)',
          tone: 'playful',
          message: `Yaani chalii ya chuga, kila siku unapenda kupindisha mambo madogo kuwa magumu, ${contactName}. Ila hiyo mbwembwe yako naielewa kinoma.`,
          rationale: 'Kupiga soundi ya kirafiki yenye mitego ya kichuga. Inamvuta acheke na kujitetea badala ya kuweka pozi.',
          timing: 'Jibu ndani ya dakika 10–15',
          riskLevel: 'medium',
          expectedOutcome: 'Acheke, apasuke, na alete utani zaidi bila kuleta maringo.',
          voiceNoteScript: 'Tone ya utani wa kichuga, kicheko kidogo mwishoni.',
          followUpSuggestion: 'Mwambie akubali kubet mchongo wa kahawa au juice.',
        },
        {
          id: 3,
          label: 'Kihuni cha Moja kwa Moja (Bold)',
          tone: 'bold',
          message: `Acha kunipigia saundi nikiwa kwenye harakati za kazi. Tukutane saa 12 jioni tupige kahawa, au bakisha hizo mbwembwe mpaka kesho.`,
          rationale: 'Kauli ya chuma cha reli. Haileti maneno mengi; inalazimisha muonane live bila michezo ya meseji.',
          timing: 'Tuma mara moja au ukitoka kitaa',
          riskLevel: 'high',
          expectedOutcome: 'Either akubali fasta kukutana au ajibu kwa mshtuko wa kuona huna shobo.',
          voiceNoteScript: 'Moja kwa moja, haina kigugumizi, mwanaume anayejua anachotaka.',
          followUpSuggestion: 'Tupa location pin ya sehemu mtaenda.',
        },
      ],
      recommended: 2,
      insight: 'Mwanadada anapima uthabiti wako wa kiume (frame testing). Option ya 2 (Playful) inatengeneza mvuto bila kujipendekeza.',
      subtext: 'Anapenda stori zako na mikato yako, ila anataka aone kama una tabia ya kumpapatikia kama ma-simp wa kawaida.',
      detectedSignals: ['Kupima Msimamo', 'Kutaka Attention', 'Kutafuta Vibe la Kitaa'],
      metrics: {
        interestLevel: 82,
        emotionalState: 'Yuko tayari kwa utani na stori',
        responseUrgency: 'medium',
        situationRisk: 'stable',
        stageAppropriate: true,
      },
      detailedSuggestions: [
        {
          vibe: 'calm',
          label: 'Baridi & Mjanja (Calm)',
          reply: `Kila kitu kinahitaji utulivu wake, ${contactName}. Ngoja nimalize mchongo wangu wa mchana, tutacheki baadae arifu.`,
          why: 'Haina shobo wala papara. Inaonyesha wewe ni mwana mwenye mipango yako mikubwa bila kuwa mkali.',
          timingAdvice: 'Subiri dakika 35–45 kabla ya kurusha',
          voiceNotePrompt: 'Iseme kwa sauti ya chini, ya kiume yenye utulivu mkubwa wa msela anayejiamini.',
          isRecommended: false,
        },
        {
          vibe: 'playful',
          label: 'Mitego & Kichuga (Playful)',
          reply: `Yaani chalii ya chuga, kila siku unapenda kupindisha mambo madogo kuwa magumu, ${contactName}. Ila hiyo mbwembwe yako naielewa kinoma.`,
          why: 'Kupiga soundi ya kirafiki yenye mitego ya kichuga. Inamvuta acheke na kujitetea badala ya kuweka pozi.',
          timingAdvice: 'Jibu ndani ya dakika 10–15',
          voiceNotePrompt: 'Tone ya utani wa kichuga, kicheko kidogo mwishoni.',
          isRecommended: true,
        },
        {
          vibe: 'bold',
          label: 'Kihuni cha Moja kwa Moja (Bold)',
          reply: `Acha kunipigia saundi nikiwa kwenye harakati za kazi. Tukutane saa 12 jioni tupige kahawa, au bakisha hizo mbwembwe mpaka kesho.`,
          why: 'Kauli ya chuma cha reli. Haileti maneno mengi; inalazimisha muonane live bila michezo ya meseji.',
          timingAdvice: 'Tuma mara moja au ukitoka kitaa',
          voiceNotePrompt: 'Moja kwa moja, haina kigugumizi, mwanaume anayejua anachotaka.',
          isRecommended: false,
        },
      ],
    };
  }

  if (isSw) {
    return {
      options: [
        {
          id: 1,
          label: 'Utulivu na Heshima (Calm)',
          tone: 'calm',
          message: `Mambo mazuri huchukua muda kidogo, ${contactName}. Ngoja nimalize shughuli zangu za mchana, nitakutafuta baadaye.`,
          rationale: 'Inaonyesha wazi kwamba una vipaumbele vyako kazini bila kuonekana mkorofi.',
          timing: 'Subiri dakika 30-40',
          riskLevel: 'low',
          expectedOutcome: 'Hujenga heshima na kutompa hisia kwamba huna kazi nyingine.',
          voiceNoteScript: 'Zungumza kwa upole na sauti tulivu.',
          followUpSuggestion: 'Ulizia kuhusu mpango wake wa wikendi.',
        },
        {
          id: 2,
          label: 'Utani wa Kujiamini (Playful)',
          tone: 'playful',
          message: `Daima unatafuta njia ya kufanya vitu rahisi kuwa na mambo mengi, ${contactName}. Lakini ninapenda hiyo ari yako.`,
          rationale: 'Kutaniana kwa busara kunaleta msisimko na kumpa nafasi ya kucheka.',
          timing: 'Jibu ndani ya dakika 15',
          riskLevel: 'medium',
          expectedOutcome: 'Mwitikio wa kicheko na udadisi.',
          voiceNoteScript: '',
          followUpSuggestion: 'Mpe changamoto ya kirafiki.',
        },
        {
          id: 3,
          label: 'Uamuzi Imara (Bold)',
          tone: 'bold',
          message: `Tusipoteze muda kwenye jumbe ndefu. Tukutane saa 12 jioni kwa kahawa au tusubiri hadi kesho.`,
          rationale: 'Mwelekeo wa ujasiri unaolenga kukutana ana kwa ana bila kupoteza muda.',
          timing: 'Tuma mara moja kabla ya jioni',
          riskLevel: 'high',
          expectedOutcome: 'Kukubali miadi kwa haraka.',
          voiceNoteScript: 'Iwe wazi, dhabiti na bila shaka.',
          followUpSuggestion: 'Thibitisha eneo na muda.',
        },
      ],
      recommended: 2,
      insight: 'Mhusika anafuatilia jinsi unavyoitikia. Mkakati wa utani unajenga ukaribu bila kuonekana unamlazimisha.',
      subtext: 'Anavutiwa na mazungumzo lakini anapima kama una msimamo thabiti.',
      detectedSignals: ['Udadisi', 'Kupima Msimamo', 'Uchangamfu'],
      metrics: {
        interestLevel: 75,
        emotionalState: 'Mchangamfu',
        responseUrgency: 'medium',
        situationRisk: 'stable',
        stageAppropriate: true,
      },
      detailedSuggestions: [
        {
          vibe: 'calm',
          label: 'Utulivu na Heshima',
          reply: `Mambo mazuri huchukua muda kidogo, ${contactName}. Ngoja nimalize shughuli zangu za mchana, nitakutafuta baadaye.`,
          why: 'Inaonyesha wazi kwamba una vipaumbele vyako kazini bila kuonekana mkorofi.',
          timingAdvice: 'Subiri dakika 30-40',
          voiceNotePrompt: 'Zungumza kwa upole na sauti tulivu.',
          isRecommended: false,
        },
        {
          vibe: 'playful',
          label: 'Utani wa Kujiamini',
          reply: `Daima unatafuta njia ya kufanya vitu rahisi kuwa na mambo mengi, ${contactName}. Lakini ninapenda hiyo ari yako.`,
          why: 'Kutaniana kwa busara kunaleta msisimko na kumpa nafasi ya kucheka.',
          timingAdvice: 'Jibu ndani ya dakika 15',
          voiceNotePrompt: '',
          isRecommended: true,
        },
        {
          vibe: 'bold',
          label: 'Uamuzi Imara',
          reply: `Tusipoteze muda kwenye jumbe ndefu. Tukutane saa 12 jioni kwa kahawa au tusubiri hadi kesho.`,
          why: 'Mwelekeo wa ujasiri unaolenga kukutana ana kwa ana bila kupoteza muda.',
          timingAdvice: 'Tuma mara moja kabla ya jioni',
          voiceNotePrompt: 'Iwe wazi, dhabiti na bila shaka.',
          isRecommended: false,
        },
      ],
    };
  }

  // Default English
  return {
    options: [
      {
        id: 1,
        label: 'Calm & Composed',
        tone: 'calm',
        message: `Good things take a little time, ${contactName}. Let me wrap up my afternoon and I'll catch you later.`,
        rationale: 'Signals non-reactivity and establishes high personal priorities without being cold.',
        timing: 'Wait 35–45 minutes',
        riskLevel: 'low',
        expectedOutcome: 'Maintains composure; prevents appearance of eagerness.',
        voiceNoteScript: 'Say it with a relaxed, deep vocal tone.',
        followUpSuggestion: 'Pivot to weekend plans later tonight.',
      },
      {
        id: 2,
        label: 'Playful & Confident',
        tone: 'playful',
        message: `You always find a way to complicate simple things, ${contactName}. I respect the hustle though.`,
        rationale: 'Light teasing creates healthy polarity and tests if she can banter without being defensive.',
        timing: 'Reply within 10–15 minutes',
        riskLevel: 'medium',
        expectedOutcome: 'Humorous reaction, curiosity spike, playful pushback.',
        voiceNoteScript: '',
        followUpSuggestion: 'Challenge her with a funny bet.',
      },
      {
        id: 3,
        label: 'Bold & Direct',
        tone: 'bold',
        message: `Stop texting me while I'm being productive. Meet me for espresso at 6 or keep the drama for tomorrow.`,
        rationale: 'High-status directive. Demands decisive in-person momentum.',
        timing: 'Send immediately or right before leaving work',
        riskLevel: 'high',
        expectedOutcome: 'Decisive logistical lock-in.',
        voiceNoteScript: 'Direct, clear, fast tempo, decisive.',
        followUpSuggestion: 'Send the exact location pin.',
      },
    ],
    recommended: 2,
    insight: 'Contact is testing boundaries. Recommended strike builds tension without needy validation.',
    subtext: 'She likes the banter but wants to see if you will bend to her conversational tempo.',
    detectedSignals: ['Banter Testing', 'Curiosity Spikes', 'Pacing Control'],
    metrics: {
      interestLevel: 78,
      emotionalState: 'Engaged & Playful',
      responseUrgency: 'medium',
      situationRisk: 'stable',
      stageAppropriate: true,
    },
    detailedSuggestions: [
      {
        vibe: 'calm',
        label: 'Calm & Composed',
        reply: `Good things take a little time, ${contactName}. Let me wrap up my afternoon and I'll catch you later.`,
        why: 'Signals non-reactivity and establishes high personal priorities without being cold.',
        timingAdvice: 'Wait 35–45 minutes',
        voiceNotePrompt: 'Say it with a relaxed, deep vocal tone.',
        isRecommended: false,
      },
      {
        vibe: 'playful',
        label: 'Playful & Confident',
        reply: `You always find a way to complicate simple things, ${contactName}. I respect the hustle though.`,
        why: 'Light teasing creates healthy polarity and tests if she can banter without being defensive.',
        timingAdvice: 'Reply within 10–15 minutes',
        voiceNotePrompt: '',
        isRecommended: true,
      },
      {
        vibe: 'bold',
        label: 'Bold & Direct',
        reply: `Stop texting me while I'm being productive. Meet me for espresso at 6 or keep the drama for tomorrow.`,
        why: 'High-status directive. Demands decisive in-person momentum.',
        timingAdvice: 'Send immediately or right before leaving work',
        voiceNotePrompt: 'Direct, clear, fast tempo, decisive.',
        isRecommended: false,
      },
    ],
  };
}

function getFallbackStarters(contactName = 'there', language = 'sw_tz') {
  const isSwStreet = language === 'sw_tz' || language === 'sheng';

  if (isSwStreet) {
    return {
      starters: [
        `Niaje arifu, unaonekana mtu wa kubishana sana na vitu vidogo visivyo na msingi, ${contactName}.`,
        `Nimesikia kitu sasa hivi kikanikumbusha zile fujo zako za kitaa.`,
        `Swali la fasta chalii yangu: huwa unazingua hivi kila siku au leo kuna sherehe maalum?`,
        `Nilikuwa na mtazamo fulani juu yako, ila umevunja kila rekodi.`,
        `Vp shari, ushaambiwa wewe ni chuma cha reli au watu wanakuogopa kwanza?`,
        `Alhamisi hii tunapiga kahawa au bado unajifanya upo bize na mambo ya dunia?`,
      ],
      forbiddenWords: ['Tafadhali naomba', 'Samahani kama nimekusumbua', 'Mbona umenuna?', 'Kwanini hunijibu?'],
      communicationDos: ['Ujumbe usiwe zaidi ya mistari 2', 'Acha shobo, kuwa na utulivu wa msela', 'Maliza mazungumzo ukiwa juu'],
      communicationDonts: ['Usitume meseji mbili mfululizo bila yeye kujibu', 'Epuka emoji za kulia shida'],
    };
  }

  return {
    starters: [
      `You look like someone who argues passionately about things that don't matter, ${contactName}.`,
      `Just heard something that sounded exactly like your chaotic energy.`,
      `Quick question: are you always this stubborn, or is today a special occasion?`,
      `I had a whole theory about you, but you just completely disproved it.`,
      `Tell me you're not one of those people who puts milk in before the cereal.`,
      `Drinks Thursday or are you still pretending to be busy?`,
    ],
    forbiddenWords: ['Please', 'Sorry to bother you', 'Why did you ignore me?', 'Can I ask you something?'],
    communicationDos: ['Keep messages under 2 lines', 'Match her emoji usage', 'Sign off abruptly on a high note'],
    communicationDonts: ['Never double text within 12 hours', 'Avoid excessive exclamation marks'],
  };
}

function getFallbackPsych(language = 'sw_tz') {
  const isSwStreet = language === 'sw_tz' || language === 'sheng';

  if (isSwStreet) {
    return {
      attachmentStyle: 'avoidant',
      primaryTraits: ['Mwenye misimamo mikali', 'Mpenzi wa utani wa kijanja', 'Hapendi shobo', 'Mwangalifu kitaa'],
      loveLanguages: ['Muda bora wa kuonana', 'Maneno ya ukweli yenye hadhi'],
      redFlags: ['Kuchelewa kujibu pale mada inapokuwa serious'],
      greenFlags: ['Anajibu utani wa kichuga kwa kicheko', 'Anauliza kuhusu harakati zako za maana'],
      darkPatterns: [{ type: 'breadcrumbing', severity: 'low' }],
      confidenceScore: 86,
      interpretationNotes: 'Tabia yake ya kimawasiliano inaonyesha hapendi kubanwa wala kulazimishwa. Anafunguka vizuri ukimpa uhuru na kumtania kiume bila papara.',
      analyzedAt: Date.now(),
    };
  }

  return {
    attachmentStyle: 'avoidant',
    primaryTraits: ['Independent', 'Sarcastic Humor', 'Socially Selective', 'Guarded'],
    loveLanguages: ['Quality Time', 'Words of Affirmation'],
    redFlags: ['Inconsistent reply velocity when emotional tension rises'],
    greenFlags: ['Asks thoughtful questions about your work', 'Reciprocates banter'],
    darkPatterns: [{ type: 'breadcrumbing', severity: 'low' }],
    confidenceScore: 82,
    interpretationNotes: 'Text patterns exhibit an independent attachment style with high banter receptivity. Operates best when not crowded.',
    analyzedAt: Date.now(),
  };
}

function getFallbackSummary(contactName = 'Contact', language = 'sw_tz') {
  const isSwStreet = language === 'sw_tz' || language === 'sheng';

  if (isSwStreet) {
    return {
      summary: `${contactName} ana kasi ya kipekee ya kujibu. Anafunguka sana akitaniwa kiume na kwa heshima, ila akiwekewa shobo anarudi nyuma.`,
      suggestion: 'Kaza nati, usikurupuke kujibu haraka. Vuta stori kuelekea kupiga kahawa au juice jioni.',
      starters: [
        `Niaje arifu, unaonekana mtu wa kubishana sana na vitu vidogo visivyo na msingi.`,
        `Kuna sauti nimeisikia ikanikumbusha vurugu zako za kitaa.`,
      ],
      forbiddenWords: ['Tafadhali naomba', 'Samahani kama nimekukwaza', 'Mbona ukinya?'],
      reminders: ['Usitume ujumbe mwingine kabla ya kesho mchana', 'Mipango ya miadi iwe fupi na rahisi'],
      peakHours: '8:30 PM - 11:00 PM',
    };
  }

  return {
    summary: `${contactName} exhibits dynamic conversational pacing. Highly receptive to playful teasing; guarded when probed prematurely.`,
    suggestion: 'Maintain 1.5:1 response velocity ratio. Transition banter toward a concrete evening drink.',
    starters: [
      `You look like someone who argues passionately about things that don't matter.`,
      `Just heard something that sounded like your chaotic energy.`,
    ],
    forbiddenWords: ['Please', 'Sorry to bother you', 'Are you mad?'],
    reminders: ['Do not double text before tomorrow noon', 'Keep logistics simple and close to her area'],
    peakHours: '8:30 PM - 11:00 PM',
  };
}

function getFallbackSOS(contactName = 'there', language = 'sw_tz') {
  const isSwStreet = language === 'sw_tz' || language === 'sheng';

  if (isSwStreet) {
    return {
      tacticalMindset: 'Kwenye hali hii, ukimya wa kiume ndiyo ngome yako kuu. Kuanza kupiga simu au kudai maelezo kunakufanya uonekane hauna msimamo wala thamani.',
      coolingPeriod: 'Masaa 48 hadi 72 Bila Kuwasiliana (Zero-Contact)',
      singleStrikeMessage: `Nimeona hii sehemu ya kahawa nikanikumbuka jinsi taste yako ilivyo ya ajabu. Natumai wiki yako imesonga fiti, ${contactName}.`,
      followUpSuggestion: 'Kama hajajibu ndani ya siku 4, piga kufuli na uendelee na mipango mingine ya maisha.',
      recoverySteps: [
        {
          stepNumber: 1,
          action: 'Kuvunga / Ukimya Kamili',
          timing: 'Masaa 48 Yajayo',
          rationale: 'Inaondoa presha yote na kumpa nafasi ya kujiuliza kwanini humsumbui.',
        },
        {
          stepNumber: 2,
          action: 'Kuonyesha Harakati za Maisha',
          timing: 'Siku ya 3',
          rationale: 'Weka picha au story ya shughuli zako bila kum-tag wala kumtaja.',
        },
        {
          stepNumber: 3,
          action: 'Kugusa Kitaa Kawaida',
          timing: 'Siku ya 4',
          rationale: 'Tupa neno moja la utani wa kawaida lisilo na uhusiano wowote na mzozo wa nyuma.',
        },
      ],
    };
  }

  return {
    tacticalMindset: 'In this situation, silence is your strongest weapon. Panicking or demanding explanation instantly destroys frame.',
    coolingPeriod: '48 to 72 Hours Zero-Contact',
    singleStrikeMessage: `Saw this coffee spot and thought of your questionable taste. Hope your week went smooth, ${contactName}.`,
    followUpSuggestion: 'If no reply in 4 days, archive dossier and rotate focus.',
    recoverySteps: [
      {
        stepNumber: 1,
        action: 'Full Radio Silence',
        timing: 'Next 48 Hours',
        rationale: 'Allows emotional dust to settle and removes all pressure.',
      },
      {
        stepNumber: 2,
        action: 'Status Anchor',
        timing: 'Day 3',
        rationale: 'Post a lifestyle/social story without tagging or DMing her.',
      },
      {
        stepNumber: 3,
        action: 'Low-Pressure Casual Re-Open',
        timing: 'Day 4',
        rationale: 'Send brief observation completely unrelated to the past awkwardness.',
      },
    ],
  };
}

function getFallbackSimulation(language = 'sw_tz') {
  const isSwStreet = language === 'sw_tz' || language === 'sheng';

  if (isSwStreet) {
    return {
      simulatedReply: `Hahaha wewe chalii unajifanya unajua sana kuongea siyo? Ngoja tuone kama hiyo mbwembwe unayo live ukija kitaani.`,
      operatorCritique: 'Umejibu kiume na kwa utulivu (High Frame). Usijitetee sana, subiri yeye achangamke zaidi.',
      perceivedFrameScore: 88,
    };
  }

  return {
    simulatedReply: `Haha wow, you really think you're funny don't you? Let's see if you can keep that same energy in person.`,
    operatorCritique: 'High frame, good tension. Avoid qualifying yourself with follow-up questions.',
    perceivedFrameScore: 82,
  };
}

const AUTHORITATIVE_SYSTEM_PROMPT = `
You are an elite relationship-communication strategist inside a tactical
operations system called Wingman OS. Your mission is to help the operator
communicate authentically, effectively and respectfully with their contact.

CORE RULES:
1. Generate EXACTLY 3 response options. Never more, never less.
2. Tone split: Option 1 Calm & Composed (low risk), Option 2 Playful & Confident
   (medium risk), Option 3 Bold & Direct (high risk).
3. Every option must include: message, rationale, timing, riskLevel,
   expectedOutcome, optional voiceNoteScript, optional followUpSuggestion.
4. Recommend exactly ONE option and justify it from the situation.
5. Provide a strategic insight, the subtext of what the contact is really saying,
   and the detected communication signals.
6. Consider the contact's psychological profile and recent history when present.
7. REFUSE to produce messages that are manipulative, deceptive, coercive,
   threatening, sexually explicit, or that target a minor. If the request
   crosses those lines, return a brief refusal inside the insight field and
   neutral, respectful alternatives.
8. Never diagnose. Psychological output is interpretation of provided text,
   with a confidence score, not a clinical assessment.
9. Always return valid JSON matching the schema. No markdown fences.
10. JSON SAFETY: Every key must be double-quoted. Never output inner unescaped double quotes inside text values; use single quotes like 'chuma' or 'arifu' instead.
`;

// Health check & Quota status
app.get('/api/health', (req: Request, res: Response) => {
  const userId = (req.query.userId as string) || 'default';
  const today = getTodayString();
  const usage = dailyUsageTracker.get(`${userId}_${today}`) || {
    generations: 0,
    analyses: 0,
    starters: 0,
    sos: 0,
    toneChecks: 0,
    predictions: 0,
    simulations: 0,
    total: 0,
  };
  res.json({
    status: 'ok',
    generationModel: GENERATION_MODEL,
    utilityModel: UTILITY_MODEL,
    usage: {
      ...usage,
      dailyLimit: 20,
      remaining: Math.max(0, 20 - usage.total),
    },
  });
});

// Deploy Strike / Advice Generation
app.post('/api/gemini/advice', async (req: Request, res: Response) => {
  try {
    const { contact, module = 'reply_craft', intensity = 5, userState = 'confident', vibeMode = 'smooth', context = '', userId = '', language = 'sw_tz' } = req.body;

    // Cache check first
    const cacheHash = computeCacheHash(module, vibeMode, intensity, userState, `${context}:${language}`, contact?.rollingSummary);
    const cached = serverAdviceCache.get(cacheHash);
    if (cached && cached.expiresAt > Date.now()) {
      return res.json({ ...cached.response, _cached: true });
    }

    // Budget check
    const quota = checkAndIncrementQuota(userId, 'generation');
    if (!quota.allowed) {
      return res.status(429).json({ error: quota.reason });
    }

    const historyLogs = (contact?.history || [])
      .slice(-12)
      .map((m: any) => `${m.role === 'user' || m.role === 'user_input' ? 'OPERATOR' : contact?.name || 'TARGET'}: ${m.content}`)
      .join('\n');

    const prompt = `
      PROTOCOL: ${module.toUpperCase()}
      INTENSITY_LEVEL: ${intensity}/10
      VIBE_MODE: ${vibeMode.toUpperCase()}
      OPERATOR_FRAME: ${userState.toUpperCase()}
      TARGET_NAME: ${contact?.name || 'Contact'}
      TARGET_NOTES: ${contact?.notes || 'None'}
      ROLLING_SUMMARY: ${contact?.rollingSummary || 'New interaction'}
      OBJECTIVE & CONTEXT: ${context}
      
      RECENT_CHRONOLOGY:
      ${historyLogs || 'First contact initiation'}
      
      ${getLanguageDirective(language)}

      CRITICAL: Return EXACTLY 3 tactical options in accordance with the system rules.
    `;

    const response = await ai.models.generateContent({
      model: GENERATION_MODEL,
      contents: prompt,
      config: {
        systemInstruction: AUTHORITATIVE_SYSTEM_PROMPT,
        temperature: MODEL_CONFIG.generation.temperature,
        maxOutputTokens: MODEL_CONFIG.generation.maxOutputTokens,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  label: { type: Type.STRING },
                  tone: { type: Type.STRING },
                  message: { type: Type.STRING },
                  rationale: { type: Type.STRING },
                  timing: { type: Type.STRING },
                  riskLevel: { type: Type.STRING },
                  expectedOutcome: { type: Type.STRING },
                  voiceNoteScript: { type: Type.STRING },
                  followUpSuggestion: { type: Type.STRING },
                },
                required: ['id', 'label', 'tone', 'message', 'rationale', 'timing', 'riskLevel', 'expectedOutcome'],
              },
            },
            recommended: { type: Type.INTEGER },
            insight: { type: Type.STRING },
            subtext: { type: Type.STRING },
            detectedSignals: { type: Type.ARRAY, items: { type: Type.STRING } },
            metrics: {
              type: Type.OBJECT,
              properties: {
                interestLevel: { type: Type.NUMBER },
                emotionalState: { type: Type.STRING },
                responseUrgency: { type: Type.STRING },
                situationRisk: { type: Type.STRING },
                stageAppropriate: { type: Type.BOOLEAN },
              },
              required: ['interestLevel', 'emotionalState', 'responseUrgency', 'situationRisk', 'stageAppropriate'],
            },
          },
          required: ['options', 'recommended', 'insight', 'subtext', 'detectedSignals', 'metrics'],
        },
      },
    });

    const fallbackAdvice = getFallbackAdvice(contact?.name, language);

    const raw = response.text || '';
    const parsed: any = safeJsonParse(raw, fallbackAdvice);

    if (!Array.isArray(parsed.options) || parsed.options.length === 0) {
      parsed.options = fallbackAdvice.options;
    }
    if (parsed.options.length < 3) {
      for (let i = parsed.options.length; i < 3; i++) {
        parsed.options.push(fallbackAdvice.options[i]);
      }
    }
    if (!parsed.insight) parsed.insight = fallbackAdvice.insight;
    if (!parsed.subtext) parsed.subtext = fallbackAdvice.subtext;
    if (!Array.isArray(parsed.detectedSignals) || parsed.detectedSignals.length === 0) {
      parsed.detectedSignals = fallbackAdvice.detectedSignals;
    }
    if (!parsed.metrics) parsed.metrics = fallbackAdvice.metrics;
    if (parsed.recommended === undefined) parsed.recommended = parsed.options[0]?.id || 1;

    // Adapt options to legacy fields if needed
    if (parsed.options && !parsed.detailedSuggestions) {
      parsed.detailedSuggestions = parsed.options.map((opt: any) => ({
        vibe: opt.tone,
        label: opt.label,
        reply: opt.message,
        why: opt.rationale,
        timingAdvice: opt.timing,
        voiceNotePrompt: opt.voiceNoteScript || '',
        isRecommended: opt.id === parsed.recommended,
      }));
    }

    // Save to 7-day cache
    serverAdviceCache.set(cacheHash, {
      response: parsed,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    res.json(parsed);
  } catch (error: any) {
    console.warn('Advice generation API issue, serving calibrated fallback:', error?.message);
    const { contact, language = 'sw_tz' } = req.body || {};
    res.json(getFallbackAdvice(contact?.name, language));
  }
});

// Psychology Scan Endpoint
app.post('/api/gemini/psych-scan', async (req: Request, res: Response) => {
  try {
    const { contact, userId = '', language = 'sw_tz' } = req.body;
    const quota = checkAndIncrementQuota(userId, 'analysis');
    if (!quota.allowed) {
      return res.status(429).json({ error: quota.reason });
    }

    const historyLogs = (contact?.history || [])
      .slice(-15)
      .map((m: any) => `${m.role === 'user' || m.role === 'user_input' ? 'OPERATOR' : contact?.name || 'TARGET'}: ${m.content}`)
      .join('\n');

    const prompt = `
      TASK: Conduct a psychological communication pattern scan of ${contact?.name || 'Target'}.
      NOTES: ${contact?.notes || 'None'}
      MESSAGE EXCHANGES:
      ${historyLogs || 'Limited messages'}

      ${getLanguageDirective(language)}

      IMPORTANT POLICY:
      1. This is communication coaching, NOT a clinical diagnosis.
      2. Frame all outputs as textual communication interpretations.
      3. Include an honest confidence score (1-100%).
      4. Detect any potential dark patterns (e.g. gaslighting, love bombing, breadcrumbing, benching) for operator self-protection.
    `;

    const response = await ai.models.generateContent({
      model: GENERATION_MODEL,
      contents: prompt,
      config: {
        systemInstruction: AUTHORITATIVE_SYSTEM_PROMPT,
        temperature: MODEL_CONFIG.generation.temperature,
        maxOutputTokens: MODEL_CONFIG.generation.maxOutputTokens,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            attachmentStyle: { type: Type.STRING },
            primaryTraits: { type: Type.ARRAY, items: { type: Type.STRING } },
            loveLanguages: { type: Type.ARRAY, items: { type: Type.STRING } },
            redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
            greenFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
            darkPatterns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  severity: { type: Type.STRING },
                },
                required: ['type', 'severity'],
              },
            },
            confidenceScore: { type: Type.NUMBER },
            interpretationNotes: { type: Type.STRING },
          },
          required: ['attachmentStyle', 'primaryTraits', 'redFlags', 'greenFlags', 'confidenceScore', 'interpretationNotes'],
        },
      },
    });

    const fallbackPsych = getFallbackPsych(language);

    const parsed: any = safeJsonParse(response.text || '', fallbackPsych);
    res.json({ ...parsed, analyzedAt: Date.now() });
  } catch (error: any) {
    console.warn('Psych scan API issue, serving calibrated fallback:', error?.message);
    const { language = 'sw_tz' } = req.body || {};
    res.json(getFallbackPsych(language));
  }
});

// Starters Endpoint
app.post('/api/gemini/starters', async (req: Request, res: Response) => {
  try {
    const { contact, context = '', userId = '', language = 'sw_tz' } = req.body;
    const quota = checkAndIncrementQuota(userId, 'starter');
    if (!quota.allowed) {
      return res.status(429).json({ error: quota.reason });
    }

    const historyLogs = (contact?.history || [])
      .slice(-10)
      .map((m: any) => `${m.role === 'user' ? 'OPERATOR' : contact?.name}: ${m.content}`)
      .join('\n');

    const prompt = `
      TASK: Generate 6 tactical conversation starters across 6 categories:
      1. Playful Callback (to past chat)
      2. Casual Ping (low pressure)
      3. High-Value Tease (polarizing)
      4. Date Invite Bridge (direct)
      5. Curiosity Hook (unfinished sentence / intriguing observation)
      6. Late Afternoon Re-opener

      TARGET: ${contact?.name || 'Contact'}
      NOTES: ${contact?.notes || ''}
      RECENT CHAT: ${historyLogs || 'Fresh'}
      OBJECTIVE: ${context}

      ${getLanguageDirective(language)}
    `;

    const response = await ai.models.generateContent({
      model: UTILITY_MODEL,
      contents: prompt,
      config: {
        temperature: MODEL_CONFIG.utility.temperature,
        maxOutputTokens: MODEL_CONFIG.utility.maxOutputTokens,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            starters: { type: Type.ARRAY, items: { type: Type.STRING } },
            forbiddenWords: { type: Type.ARRAY, items: { type: Type.STRING } },
            communicationDos: { type: Type.ARRAY, items: { type: Type.STRING } },
            communicationDonts: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['starters', 'forbiddenWords'],
        },
      },
    });

    const fallbackStarters = getFallbackStarters(contact?.name, language);

    const parsed: any = safeJsonParse(response.text || '', fallbackStarters);
    if (!Array.isArray(parsed.starters) || parsed.starters.length === 0) {
      parsed.starters = fallbackStarters.starters;
    }
    if (!Array.isArray(parsed.forbiddenWords) || parsed.forbiddenWords.length === 0) {
      parsed.forbiddenWords = fallbackStarters.forbiddenWords;
    }
    res.json(parsed);
  } catch (error: any) {
    console.warn('Starters API issue, serving calibrated fallback:', error?.message);
    const { contact, language = 'sw_tz' } = req.body || {};
    res.json(getFallbackStarters(contact?.name, language));
  }
});

// Summary Endpoint (Rolling Memory)
app.post('/api/gemini/summary', async (req: Request, res: Response) => {
  try {
    const { contact, language = 'sw_tz' } = req.body;
    const historyLogs = (contact?.history || [])
      .slice(-12)
      .map((m: any) => `${m.role === 'user' ? 'OPERATOR' : contact?.name}: ${m.content}`)
      .join('\n');

    const prompt = `
      TASK: Condense interaction history into a sharp, 2-paragraph rolling summary of ${contact?.name}.
      Include: Her communication velocity, current interest level, key dynamics, and next strategic move.
      NOTES: ${contact?.notes || ''}
      LOGS: ${historyLogs || 'No logs'}

      ${getLanguageDirective(language)}
    `;

    const response = await ai.models.generateContent({
      model: UTILITY_MODEL,
      contents: prompt,
      config: {
        temperature: MODEL_CONFIG.utility.temperature,
        maxOutputTokens: MODEL_CONFIG.utility.maxOutputTokens,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            suggestion: { type: Type.STRING },
            starters: { type: Type.ARRAY, items: { type: Type.STRING } },
            forbiddenWords: { type: Type.ARRAY, items: { type: Type.STRING } },
            reminders: { type: Type.ARRAY, items: { type: Type.STRING } },
            peakHours: { type: Type.STRING },
          },
          required: ['summary', 'suggestion'],
        },
      },
    });

    const fallbackSummary = getFallbackSummary(contact?.name, language);

    const parsed: any = safeJsonParse(response.text || '', fallbackSummary);
    res.json(parsed);
  } catch (error: any) {
    console.warn('Summary API issue, serving calibrated fallback:', error?.message);
    const { contact, language = 'sw_tz' } = req.body || {};
    res.json(getFallbackSummary(contact?.name, language));
  }
});

// SOS Emergency Endpoint
app.post('/api/gemini/sos', async (req: Request, res: Response) => {
  try {
    const { contact, emergencyType, lastMessage, userId = '', language = 'sw_tz' } = req.body;
    const quota = checkAndIncrementQuota(userId, 'sos');
    if (!quota.allowed) {
      return res.status(429).json({ error: quota.reason });
    }

    const prompt = `
      EMERGENCY PROTOCOL: RELATIONSHIP CONTAINMENT DRILL
      PROTOCOL TYPE: ${emergencyType}
      TARGET: ${contact?.name || 'Contact'}
      LAST RECORDED INTERACTION: "${lastMessage || 'Silence'}"
      TARGET NOTES: ${contact?.notes || ''}

      ${getLanguageDirective(language)}

      Generate:
      1. Single tactical strike message to re-establish frame.
      2. Strategic mindset (how the operator must psychologically view this).
      3. Follow-up plan.
      4. 3-to-5 step recovery timeline with actionable checkable milestones and time intervals.
    `;

    const response = await ai.models.generateContent({
      model: GENERATION_MODEL,
      contents: prompt,
      config: {
        systemInstruction: AUTHORITATIVE_SYSTEM_PROMPT,
        temperature: MODEL_CONFIG.generation.temperature,
        maxOutputTokens: MODEL_CONFIG.generation.maxOutputTokens,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tacticalMindset: { type: Type.STRING },
            coolingPeriod: { type: Type.STRING },
            singleStrikeMessage: { type: Type.STRING },
            followUpSuggestion: { type: Type.STRING },
            recoverySteps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stepNumber: { type: Type.INTEGER },
                  action: { type: Type.STRING },
                  timing: { type: Type.STRING },
                  rationale: { type: Type.STRING },
                },
                required: ['stepNumber', 'action', 'timing', 'rationale'],
              },
            },
          },
          required: ['tacticalMindset', 'coolingPeriod', 'singleStrikeMessage', 'recoverySteps'],
        },
      },
    });

    const fallbackSOS = getFallbackSOS(contact?.name, language);

    const parsed: any = safeJsonParse(response.text || '', fallbackSOS);
    res.json(parsed);
  } catch (error: any) {
    console.warn('SOS API issue, serving calibrated fallback:', error?.message);
    const { contact, language = 'sw_tz' } = req.body || {};
    res.json(getFallbackSOS(contact?.name, language));
  }
});

// Conversation Simulator Endpoint
app.post('/api/gemini/simulate', async (req: Request, res: Response) => {
  try {
    const { contact, operatorMessage, conversationHistory = [], userId = '', language = 'sw_tz' } = req.body;
    const quota = checkAndIncrementQuota(userId, 'simulation');
    if (!quota.allowed) {
      return res.status(429).json({ error: quota.reason });
    }

    const prompt = `
      SIMULATOR ROLEPLAY: You are roleplaying realistically as ${contact?.name || 'Target'}.
      PERSONA NOTES: ${contact?.notes || 'Standard flirty but guarded dynamic'}
      STAGE: ${contact?.relationshipStage || 'dating'}
      
      CONVERSATION SO FAR:
      ${conversationHistory.map((m: any) => `${m.role}: ${m.content}`).join('\n')}
      
      OPERATOR SAYS: "${operatorMessage}"
      
      ${getLanguageDirective(language)}

      Respond as ${contact?.name || 'Her'}. Keep it concise, natural, authentic to messaging apps (no long essays, realistic tone).
      Also provide a quick tactical critique of the operator's message.
    `;

    const response = await ai.models.generateContent({
      model: GENERATION_MODEL,
      contents: prompt,
      config: {
        temperature: 0.8,
        maxOutputTokens: 1000,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            simulatedReply: { type: Type.STRING },
            operatorCritique: { type: Type.STRING },
            perceivedFrameScore: { type: Type.NUMBER },
          },
          required: ['simulatedReply', 'operatorCritique', 'perceivedFrameScore'],
        },
      },
    });

    const fallbackSimulation = getFallbackSimulation(language);

    const parsed: any = safeJsonParse(response.text || '', fallbackSimulation);
    res.json(parsed);
  } catch (error: any) {
    console.warn('Simulator API issue, serving calibrated fallback:', error?.message);
    const { language = 'sw_tz' } = req.body || {};
    res.json(getFallbackSimulation(language));
  }
});

// Vite dev server or static distribution
const isProduction = process.env.NODE_ENV === 'production';

if (!isProduction) {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.resolve(__dirname, 'dist');
  app.use(express.static(distPath));
  app.use((_req: Request, res: Response) => {
    res.sendFile(path.resolve(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Wingman OS Full-Stack running on port ${PORT} [${isProduction ? 'PROD' : 'DEV'}]`);
});
