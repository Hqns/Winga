import { Contact, Intensity, UserState, WingmanAdvice, IntelligenceModule, VibeMode, PsychProfile, AppLanguage } from '../types';
import { SandboxService } from '../src/services/sandboxService';

export class GeminiService {
  private isSandbox(): boolean {
    return localStorage.getItem('wingman_sandbox_mode') === 'true';
  }

  private getEffectiveLanguage(explicitLanguage?: AppLanguage): AppLanguage {
    if (explicitLanguage) return explicitLanguage;
    const stored = localStorage.getItem('wingman_language') as AppLanguage | null;
    return stored || 'sw_tz';
  }

  private safeParse<T>(rawText: string, fallback: T): T {
    if (!rawText || !rawText.trim()) return fallback;
    try {
      return JSON.parse(rawText);
    } catch {
      try {
        // Try cleaning markdown quotes and brackets
        const start = rawText.indexOf('{') !== -1 ? rawText.indexOf('{') : rawText.indexOf('[');
        const end = rawText.lastIndexOf('}') !== -1 ? rawText.lastIndexOf('}') : rawText.lastIndexOf(']');
        if (start !== -1 && end > start) {
          const slice = rawText.substring(start, end + 1);
          return JSON.parse(slice);
        }
      } catch (err) {
        console.warn('Frontend client safeParse fallback activated:', err);
      }
      return fallback;
    }
  }

  async processRequest(
    module: IntelligenceModule,
    contact: Contact,
    intensity: Intensity,
    userState: UserState,
    vibeMode: VibeMode,
    context: string,
    userId?: string,
    language?: AppLanguage
  ): Promise<WingmanAdvice> {
    const lang = this.getEffectiveLanguage(language);

    if (this.isSandbox()) {
      return SandboxService.getDeterministicAdvice(contact.name, module, lang);
    }

    try {
      const res = await fetch('/api/gemini/advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          module,
          contact,
          intensity,
          userState,
          vibeMode,
          context,
          userId,
          language: lang,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Advice generation failed' }));
        console.warn('Server advice error, utilizing calibrated sandbox fallback:', err);
        return SandboxService.getDeterministicAdvice(contact.name, module, lang);
      }

      const rawText = await res.text();
      return this.safeParse<WingmanAdvice>(
        rawText,
        SandboxService.getDeterministicAdvice(contact.name, module, lang)
      );
    } catch (err) {
      console.warn('Network or advice processing error, using safe fallback:', err);
      return SandboxService.getDeterministicAdvice(contact.name, module, lang);
    }
  }

  async generateProfileSummary(contact: Contact, language?: AppLanguage): Promise<Partial<Contact>> {
    const lang = this.getEffectiveLanguage(language);

    if (this.isSandbox()) {
      const deterministic = SandboxService.getDeterministicStarters(contact.name, lang);
      return {
        summary: lang === 'sw_tz' || lang === 'sheng'
          ? `${contact.name} anapima msimamo wako kitaa. Anavutiwa na utani na mbwembwe za kijanja, ila usimpe shobo za kitoto.`
          : `${contact.name} exhibits dynamic conversational pacing. Highly receptive to playful teasing; guarded when probed prematurely.`,
        suggestion: lang === 'sw_tz' || lang === 'sheng'
          ? 'Kaza nati, usikurupuke kujibu haraka. Vuta stori kuelekea kupiga kahawa au juice jioni.'
          : 'Maintain 1.5:1 response velocity ratio. Transition banter toward a concrete evening drink.',
        starters: deterministic.starters.slice(0, 3),
        forbiddenWords: deterministic.forbiddenWords,
        peakHours: '8:30 PM - 11:00 PM',
      };
    }

    try {
      const res = await fetch('/api/gemini/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact, language: lang }),
      });

      if (!res.ok) {
        const det = SandboxService.getDeterministicStarters(contact.name, lang);
        return {
          summary: `${contact.name} anaangalia kama una frame imara. Anapenda utani wa kijanja bila papara.`,
          suggestion: 'Weka utulivu wa msela, usitume jumbe nyingi mfululizo.',
          starters: det.starters.slice(0, 3),
          forbiddenWords: det.forbiddenWords,
          peakHours: '8:30 PM - 11:00 PM',
        };
      }

      const text = await res.text();
      return this.safeParse<Partial<Contact>>(text, {
        summary: `${contact.name} anapima mikato yako. Mcheki kwa utulivu na utani wa kiume.`,
        suggestion: 'Mwalike location ya maana ukiona stori zimenoga.',
        starters: SandboxService.getDeterministicStarters(contact.name, lang).starters.slice(0, 3),
        forbiddenWords: ['Tafadhali naomba', 'Mbona ukinya?', 'Kwanini umenuna?'],
        peakHours: '8:30 PM - 11:00 PM',
      });
    } catch (err) {
      console.error('Summary error:', err);
      const det = SandboxService.getDeterministicStarters(contact.name, lang);
      return {
        summary: `${contact.name} anaheshimu watu wenye msimamo na stori za maana.`,
        suggestion: 'Dumisha utulivu wako na uongoze mazungumzo.',
        starters: det.starters.slice(0, 3),
        forbiddenWords: det.forbiddenWords,
        peakHours: '8:30 PM - 11:00 PM',
      };
    }
  }

  async refreshStarters(contact: Contact, context?: string, userId?: string, language?: AppLanguage) {
    const lang = this.getEffectiveLanguage(language);

    if (this.isSandbox()) {
      return SandboxService.getDeterministicStarters(contact.name, lang);
    }

    try {
      const res = await fetch('/api/gemini/starters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact, context, userId, language: lang }),
      });

      if (!res.ok) {
        return SandboxService.getDeterministicStarters(contact.name, lang);
      }

      const raw = await res.text();
      return this.safeParse(raw, SandboxService.getDeterministicStarters(contact.name, lang));
    } catch (err) {
      console.warn('Starters refresh error, served calibrated starters:', err);
      return SandboxService.getDeterministicStarters(contact.name, lang);
    }
  }

  async runPsychScan(contact: Contact, userId?: string, language?: AppLanguage): Promise<PsychProfile> {
    const lang = this.getEffectiveLanguage(language);

    if (this.isSandbox()) {
      return SandboxService.getDeterministicPsych(contact.name, lang);
    }

    try {
      const res = await fetch('/api/gemini/psych-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact, userId, language: lang }),
      });

      if (!res.ok) {
        return SandboxService.getDeterministicPsych(contact.name, lang);
      }

      const text = await res.text();
      return this.safeParse<PsychProfile>(text, SandboxService.getDeterministicPsych(contact.name, lang));
    } catch (err) {
      console.warn('Psych scan network error, utilizing deterministic scan:', err);
      return SandboxService.getDeterministicPsych(contact.name, lang);
    }
  }

  async executeSOS(contact: Contact, emergencyType: string, lastMessage?: string, userId?: string, language?: AppLanguage) {
    const lang = this.getEffectiveLanguage(language);

    if (this.isSandbox()) {
      return SandboxService.getDeterministicSOS(contact.name, emergencyType, lang);
    }

    try {
      const res = await fetch('/api/gemini/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact, emergencyType, lastMessage, userId, language: lang }),
      });

      if (!res.ok) {
        return SandboxService.getDeterministicSOS(contact.name, emergencyType, lang);
      }

      const text = await res.text();
      return this.safeParse(text, SandboxService.getDeterministicSOS(contact.name, emergencyType, lang));
    } catch (err) {
      console.warn('SOS call error, utilizing tactical drill recovery:', err);
      return SandboxService.getDeterministicSOS(contact.name, emergencyType, lang);
    }
  }

  async simulateInteraction(contact: Contact, operatorMessage: string, conversationHistory: any[] = [], userId?: string, language?: AppLanguage) {
    const lang = this.getEffectiveLanguage(language);

    if (this.isSandbox()) {
      if (lang === 'sw_tz' || lang === 'sheng') {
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

    const res = await fetch('/api/gemini/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contact, operatorMessage, conversationHistory, userId, language: lang }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Simulation failed' }));
      throw new Error(err.error || 'Simulation could not be executed');
    }

    const text = await res.text();
    return this.safeParse(text, {
      simulatedReply: lang === 'sw_tz' || lang === 'sheng'
        ? `Nimekupata mwanangu, ila una maneno mengi sana. Tuone kama vitendo vyako vinalingana na soundi yako.`
        : `Haha okay, you have my attention. Don't ruin it now.`,
      operatorCritique: 'Ujumbe wako ulikuwa dhabiti. Dumisha hadhi ya kiume.',
      perceivedFrameScore: 85,
    });
  }
}
