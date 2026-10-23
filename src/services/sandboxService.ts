import { WingmanAdvice, PsychProfile, AppLanguage } from '../../types';

export class SandboxService {
  static getDeterministicAdvice(contactName: string, module: string, language: AppLanguage = 'sw_tz'): WingmanAdvice {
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
            voiceNoteScript: null,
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
          voiceNoteScript: 'Say it with a relaxed, deep vocal tone, slight smirk at the end.',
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
          voiceNoteScript: null,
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
          expectedOutcome: 'Either instant compliance / logistical lock-in or an objection you can easily handle.',
          voiceNoteScript: 'Direct, clear, fast tempo, decisive.',
          followUpSuggestion: 'Send the exact location pin.',
        },
      ],
      recommended: 2,
      insight: 'Deterministic Sandbox Simulation: Contact is testing boundaries. Recommended strike builds tension without needy validation.',
      subtext: 'She likes the banter but wants to see if you will bend to her conversational tempo.',
      detectedSignals: ['Banter Testing', 'Curiosity Spikes', 'Pacing Control'],
      metrics: {
        interestLevel: 78,
        emotionalState: 'Engaged & Playful',
        responseUrgency: 'medium',
        situationRisk: 'stable',
        stageAppropriate: true,
      },
    };
  }

  static getDeterministicPsych(contactName: string, language: AppLanguage = 'sw_tz'): PsychProfile {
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
      confidenceScore: 84,
      interpretationNotes: 'Text patterns exhibit an independent attachment style with high banter receptivity. Operates best when not crowded.',
      analyzedAt: Date.now(),
    };
  }

  static getDeterministicStarters(contactName: string, language: AppLanguage = 'sw_tz') {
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

  static getDeterministicSOS(contactName: string, protocolType: string, language: AppLanguage = 'sw_tz') {
    const isSwStreet = language === 'sw_tz' || language === 'sheng';

    if (isSwStreet) {
      return {
        tacticalMindset: `Kwenye hali ya ${protocolType}, ukimya wa kiume ndiyo ngome yako kuu. Kuanza kupiga simu au kudai maelezo kunakufanya uonekane hauna msimamo wala thamani.`,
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
      tacticalMindset: `In a ${protocolType} situation, silence is your strongest weapon. Panicking or demanding explanation instantly destroys frame.`,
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
}
