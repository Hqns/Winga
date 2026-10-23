import React, { useState, useEffect, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebaseConfig';
import { ContactList } from './components/ContactList';
import { AdviceOutput } from './components/AdviceOutput';
import { AddProfileModal } from './components/AddProfileModal';
import { PsychScanModal } from './components/PsychScanModal';
import { RemindersDrawer } from './components/RemindersDrawer';
import { JournalDrawer } from './components/JournalDrawer';
import { AnalyticsDrawer } from './components/AnalyticsDrawer';
import { SimulatorModal } from './components/SimulatorModal';
import { SettingsModal } from './components/SettingsModal';
import { OnboardingModal } from './components/OnboardingModal';
import { AmbientMeshBackground } from './components/AmbientMeshBackground';
import { Glass3DCard } from './components/Glass3DCard';
import { GeminiService } from './services/geminiService';
import {
  AppState,
  Contact,
  ThemeName,
  TimelineMessage,
  ModuleType,
  VibeMode,
  AdviceOption,
  UserProfile,
  ReminderItem,
  JournalEntry,
  AppLanguage,
} from './types';
import {
  ShieldAlert,
  Send,
  Mic,
  Clock,
  BookOpen,
  BarChart2,
  Settings as SettingsIcon,
  LogOut,
  Brain,
  MessageSquareCode,
  AlertTriangle,
  RotateCw,
  Copy,
  Menu,
  Sparkles,
  Zap,
  Sliders,
  Check,
} from 'lucide-react';

const MODULES: { id: ModuleType; label: string; desc: string }[] = [
  { id: 'reply_craft', label: 'Reply Calibration', desc: 'Real-time high-status response' },
  { id: 'first_move', label: 'First Move', desc: 'High-curiosity opener & hook' },
  { id: 'escalation', label: 'Escalation', desc: 'Transition to in-person date' },
  { id: 'recovery', label: 'Recovery', desc: 'De-escalate tension or awkward moment' },
  { id: 'ghost_recovery', label: 'Re-engagement', desc: 'Re-ignite spark after silence' },
  { id: 'friend_zone_escape', label: 'Frame Flip', desc: 'Re-establish romantic tension' },
  { id: 'maintenance', label: 'Momentum', desc: 'Keep chemistry high between dates' },
  { id: 'argument_repair', label: 'Conflict De-escalation', desc: 'Re-align without needy capitulation' },
  { id: 'sos', label: 'Emergency Defusal', desc: 'Instant damage containment' },
];

const VIBE_MODES: { id: VibeMode; label: string }[] = [
  { id: 'smooth', label: 'Smooth & Calibrated' },
  { id: 'direct', label: 'Direct & Grounded' },
  { id: 'mysterious', label: 'Playful & Unpredictable' },
  { id: 'humorous', label: 'Witty & Teasing' },
  { id: 'intellectual', label: 'Thoughtful & Deep' },
  { id: 'romantic', label: 'Warm & Flirtatious' },
];

const SOS_PRESETS = [
  { id: 'damage_control', title: 'Left on Read 24h+', badge: 'Radio Silence', desc: 'Sudden silence after an active banter exchange' },
  { id: 're_engagement', title: 'Dry "k" or 1-word reply', badge: 'Low Investment', desc: 'Testing your emotional reaction under pressure' },
  { id: 'argument_repair', title: 'Awkward joke or misread tone', badge: 'Friction', desc: 'De-escalate quickly without over-apologizing' },
  { id: 'ghost_recovery', title: 'Sudden cold freeze', badge: 'Pattern Reset', desc: 'Flip the dynamic without sounding needy' },
  { id: 'nuclear_option', title: 'Late night text containment', badge: 'Damage Control', desc: 'Neutralize an impulsive or late-night text' },
];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [state, setState] = useState<AppState>({
    contacts: [],
    activeContactId: null,
    intensity: 5,
    userState: 'confident',
    vibeMode: 'smooth',
    activeModule: 'reply_craft',
    activeTheme: 'midnight',
    isGenerating: false,
    advice: null,
  });

  const [inputMessage, setInputMessage] = useState('');
  const [contextNote, setContextNote] = useState('');
  const [intensityValue, setIntensityValue] = useState<number>(5);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showPsychModal, setShowPsychModal] = useState(false);
  const [showRemindersDrawer, setShowRemindersDrawer] = useState(false);
  const [showJournalDrawer, setShowJournalDrawer] = useState(false);
  const [showAnalyticsDrawer, setShowAnalyticsDrawer] = useState(false);
  const [showSimulatorModal, setShowSimulatorModal] = useState(false);
  const [showSOSModal, setShowSOSModal] = useState(false);
  const [sosResult, setSosResult] = useState<any | null>(null);
  const [isSosLoading, setIsSosLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isRefreshingStarters, setIsRefreshingStarters] = useState(false);
  const [sandboxMode, setSandboxMode] = useState<boolean>(
    () => localStorage.getItem('wingman_sandbox_mode') === 'true'
  );
  const [currentLanguage, setCurrentLanguage] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem('wingman_language') as AppLanguage | null;
    return saved === 'sheng' ? 'sw_tz' : saved || 'sw_tz';
  });

  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);

  const geminiService = useRef<GeminiService | null>(null);
  const recognitionRef = useRef<any>(null);
  const abortFlagRef = useRef<boolean>(false);

  useEffect(() => {
    geminiService.current = new GeminiService();

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const snap = await getDoc(userDocRef);
          if (snap.exists()) {
            const data = snap.data() as UserProfile;
            setProfile(data);
            if (data.settings?.theme) {
              setState((prev) => ({ ...prev, activeTheme: data.settings.theme }));
            }
            if (data.settings?.language) {
              const lang = data.settings.language === 'sheng' ? 'sw_tz' : data.settings.language;
              setCurrentLanguage(lang);
              localStorage.setItem('wingman_language', lang);
            }
            if (data.settings?.sandboxMode !== undefined) {
              setSandboxMode(data.settings.sandboxMode);
              localStorage.setItem('wingman_sandbox_mode', String(data.settings.sandboxMode));
            }
          } else {
            const newProfile: UserProfile = {
              userId: currentUser.uid,
              email: currentUser.email || '',
              displayName: currentUser.displayName || 'Operator',
              photoURL: currentUser.photoURL || null,
              createdAt: serverTimestamp(),
              lastLoginAt: serverTimestamp(),
              onboardingComplete: false,
              tier: 'free',
              settings: {
                theme: 'midnight',
                language: 'sw_tz',
                defaultModule: 'reply_craft',
                defaultIntensity: 5,
                defaultVibeMode: 'smooth',
                voiceEnabled: true,
                notificationsEnabled: false,
                soundEffects: false,
                compactMode: false,
                clipboardMonitor: false,
                sandboxMode: false,
              },
              stats: {
                totalContacts: 0,
                totalInteractions: 0,
                totalSOSUsed: 0,
                avgSuccessRate: 0,
              },
              rank: {
                current: 'Rising Charisma',
                xp: 50,
                level: 1,
              },
            };
            await setDoc(userDocRef, newProfile);
            setProfile(newProfile);
          }
        } catch (err) {
          console.error('Profile fetch failed:', err);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Real-time listener on contacts
  useEffect(() => {
    if (!user) {
      setState((prev) => ({ ...prev, contacts: [], activeContactId: null, advice: null }));
      return;
    }

    const contactsRef = collection(db, 'users', user.uid, 'contacts');
    const q = query(contactsRef, orderBy('updatedAt', 'desc'), limit(50));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetched: Contact[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            ownerId: user.uid,
            name: d.name || 'Contact',
            nickname: d.nickname || '',
            avatarUrl: d.avatarUrl || null,
            platform: d.platform || 'whatsapp',
            notes: d.notes || '',
            relationshipStage: d.relationshipStage || 'talking',
            exclusivityStatus: d.exclusivityStatus || 'unknown',
            priority: d.priority || 'medium',
            starters: d.starters || [],
            forbiddenWords: d.forbiddenWords || [],
            stats: d.stats || {
              interestLevel: 50,
              investmentLevel: 50,
              vibeStatus: 'green',
              overallScore: 50,
              successRate: 0,
              totalInteractions: 0,
              avgResponseTime: '15m',
              longestStreak: 0,
              currentStreak: 0,
              ghostCount: 0,
              recoveryCount: 0,
            },
            psychProfile: d.psychProfile || null,
            lastAdvice: d.lastAdvice || null,
            rollingSummary: d.rollingSummary || null,
            summary: d.summary || '',
            suggestion: d.suggestion || '',
            history: d.history || [],
            version: d.version || 1,
            createdAt: d.createdAt,
            updatedAt: d.updatedAt,
          };
        });

        setState((prev) => ({
          ...prev,
          contacts: fetched,
          activeContactId: prev.activeContactId || (fetched.length > 0 ? fetched[0].id : null),
        }));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/contacts`);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Real-time listener on reminders
  useEffect(() => {
    if (!user) return;
    const remindersRef = collection(db, 'users', user.uid, 'reminders');
    const q = query(remindersRef, orderBy('createdAt', 'desc'), limit(50));
    const unsub = onSnapshot(q, (snap) => {
      const items: ReminderItem[] = snap.docs.map((d) => ({
        id: d.id,
        contactId: d.data().contactId,
        contactName: d.data().contactName,
        type: d.data().type,
        message: d.data().message,
        scheduledAt: d.data().scheduledAt,
        isCompleted: d.data().isCompleted || false,
        isAIGenerated: d.data().isAIGenerated || false,
        createdAt: d.data().createdAt,
      }));
      setReminders(items);
    });
    return () => unsub();
  }, [user]);

  // Real-time listener on journal
  useEffect(() => {
    if (!user) return;
    const journalRef = collection(db, 'users', user.uid, 'journal');
    const q = query(journalRef, orderBy('createdAt', 'desc'), limit(50));
    const unsub = onSnapshot(q, (snap) => {
      const items: JournalEntry[] = snap.docs.map((d) => ({
        id: d.id,
        contactId: d.data().contactId,
        contactName: d.data().contactName,
        type: d.data().type,
        title: d.data().title,
        content: d.data().content,
        mood: d.data().mood,
        tags: d.data().tags || [],
        aiInsight: d.data().aiInsight || null,
        createdAt: d.data().createdAt,
      }));
      setJournalEntries(items);
    });
    return () => unsub();
  }, [user]);

  const activeContact = state.contacts.find((c) => c.id === state.activeContactId) || null;

  const handleToggleSandbox = (val: boolean) => {
    setSandboxMode(val);
    localStorage.setItem('wingman_sandbox_mode', String(val));
    if (user) {
      updateDoc(doc(db, 'users', user.uid), {
        'settings.sandboxMode': val,
      }).catch(() => {});
    }
  };

  const handleThemeChange = (themeName: ThemeName) => {
    setState((prev) => ({ ...prev, activeTheme: themeName }));
    if (user) {
      updateDoc(doc(db, 'users', user.uid), {
        'settings.theme': themeName,
      }).catch(() => {});
    }
  };

  const handleLanguageChange = (lang: AppLanguage) => {
    const target = lang === 'sheng' ? 'sw_tz' : lang;
    setCurrentLanguage(target);
    localStorage.setItem('wingman_language', target);
    if (user) {
      updateDoc(doc(db, 'users', user.uid), {
        'settings.language': target,
      }).catch(() => {});
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setAuthError(err?.message || 'Google sign-in was cancelled.');
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const handleExecute = async () => {
    if (!activeContact || !geminiService.current || !user) return;

    abortFlagRef.current = false;
    setState((prev) => ({ ...prev, isGenerating: true }));

    try {
      const advice = await geminiService.current.processRequest(
        state.activeModule,
        activeContact,
        intensityValue,
        state.userState,
        state.vibeMode,
        `OBJECTIVE: ${contextNote}\n\nHER_INPUT: ${inputMessage}`,
        user.uid,
        currentLanguage
      );

      if (abortFlagRef.current) return;

      setState((prev) => ({ ...prev, advice, isGenerating: false }));

      const newMsg: TimelineMessage = {
        role: 'user_input',
        content: inputMessage,
        timestamp: Date.now(),
      };
      const updatedHistory = [...(activeContact.history || []), newMsg].slice(-50);

      const contactDocRef = doc(db, 'users', user.uid, 'contacts', activeContact.id);
      await updateDoc(contactDocRef, {
        lastAdvice: advice,
        history: updatedHistory,
        version: (activeContact.version || 1) + 1,
        updatedAt: serverTimestamp(),
      });

      if (profile) {
        updateDoc(doc(db, 'users', user.uid), {
          'rank.xp': (profile.rank.xp || 50) + 15,
          'stats.totalInteractions': (profile.stats.totalInteractions || 0) + 1,
        }).catch(() => {});
      }

      if (window.innerWidth < 1024) {
        document.getElementById('advice-output')?.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err: any) {
      if (abortFlagRef.current) return;
      console.warn('Advice generation warning:', err?.message);
      setState((prev) => ({ ...prev, isGenerating: false }));
    }
  };

  const handleLogOutcome = async (
    option: AdviceOption,
    outcome: 'positive' | 'dry' | 'ghost' | 'enthusiastic'
  ) => {
    if (!activeContact || !user) return;

    const sentMessage: TimelineMessage = {
      role: 'model',
      content: option.message,
      timestamp: Date.now(),
      tone: option.tone,
      optionId: option.id,
      responseQuality: outcome,
      wasSelected: true,
    };

    const updatedHistory = [...(activeContact.history || []), sentMessage].slice(-50);
    const scoreBoost = outcome === 'enthusiastic' ? 6 : outcome === 'positive' ? 3 : outcome === 'dry' ? -2 : -5;
    const currentScore = activeContact.stats?.interestLevel || 50;
    const newInterest = Math.min(100, Math.max(10, currentScore + scoreBoost));

    const contactDocRef = doc(db, 'users', user.uid, 'contacts', activeContact.id);
    await updateDoc(contactDocRef, {
      history: updatedHistory,
      'stats.interestLevel': newInterest,
      'stats.vibeStatus': newInterest > 65 ? 'green' : newInterest > 40 ? 'yellow' : 'red',
      version: (activeContact.version || 1) + 1,
      updatedAt: serverTimestamp(),
    });

    await addDoc(collection(db, 'users', user.uid, 'journal'), {
      contactId: activeContact.id,
      contactName: activeContact.name,
      type: outcome === 'enthusiastic' || outcome === 'positive' ? 'win' : 'lesson',
      title: `Sent ${option.label} strike to ${activeContact.name}`,
      content: `Sent: "${option.message}". Outcome observed: ${outcome}.`,
      mood: outcome === 'enthusiastic' ? 'Triumphant' : 'Calculated',
      tags: ['advice_strike', option.tone, outcome],
      createdAt: serverTimestamp(),
    });

    if (profile) {
      updateDoc(doc(db, 'users', user.uid), {
        'rank.xp': (profile.rank.xp || 50) + 25,
      }).catch(() => {});
    }
  };

  const handleTriggerSOS = async (preset: typeof SOS_PRESETS[0]) => {
    if (!activeContact || !geminiService.current || !user) return;
    setIsSosLoading(true);
    setSosResult(null);
    try {
      const lastMessage =
        activeContact.history && activeContact.history.length > 0
          ? activeContact.history[activeContact.history.length - 1].content
          : inputMessage;

      const res = await geminiService.current.executeSOS(activeContact, preset.title, lastMessage, user.uid, currentLanguage);
      setSosResult(res);

      updateDoc(doc(db, 'users', user.uid), {
        'stats.totalSOSUsed': (profile?.stats.totalSOSUsed || 0) + 1,
      }).catch(() => {});
    } catch (err: any) {
      console.warn('SOS protocol warning:', err?.message);
    } finally {
      setIsSosLoading(false);
    }
  };

  const handleRefreshStarters = async () => {
    if (!activeContact || !geminiService.current || !user) return;
    setIsRefreshingStarters(true);
    try {
      const res = await geminiService.current.refreshStarters(activeContact, contextNote, user.uid, currentLanguage);
      const contactDocRef = doc(db, 'users', user.uid, 'contacts', activeContact.id);
      await updateDoc(contactDocRef, {
        starters: res.starters,
        forbiddenWords: res.forbiddenWords,
        version: (activeContact.version || 1) + 1,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Starters refresh failed:', err);
    } finally {
      setIsRefreshingStarters(false);
    }
  };

  const handleAddProfile = async (name: string, notes: string, historyText: string) => {
    if (!user) return;
    const newContact: Partial<Contact> = {
      ownerId: user.uid,
      name,
      notes,
      relationshipStage: 'talking',
      exclusivityStatus: 'unknown',
      priority: 'high',
      starters: [],
      forbiddenWords: ['Please', 'Can I?', 'Sorry to bother you'],
      stats: {
        interestLevel: 55,
        investmentLevel: 50,
        vibeStatus: 'green',
        overallScore: 60,
        successRate: 0,
        totalInteractions: historyText ? 1 : 0,
        avgResponseTime: '15m',
        longestStreak: 0,
        currentStreak: 0,
        ghostCount: 0,
        recoveryCount: 0,
      },
      history: historyText
        ? [
            {
              role: 'user',
              content: historyText,
              timestamp: Date.now(),
            },
          ]
        : [],
      version: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const docRef = await addDoc(collection(db, 'users', user.uid, 'contacts'), newContact);
      setState((prev) => ({ ...prev, activeContactId: docRef.id }));
      setIsAddModalOpen(false);

      if (profile) {
        updateDoc(doc(db, 'users', user.uid), {
          'stats.totalContacts': (profile.stats.totalContacts || 0) + 1,
          'rank.xp': (profile.rank.xp || 50) + 50,
        }).catch(() => {});
      }
    } catch (err) {
      console.error('Error adding contact:', err);
      alert('Could not save profile. Check Firestore permission.');
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (!user) return;
    if (!confirm('Are you sure you want to delete this contact dossier?')) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'contacts', id));
      if (state.activeContactId === id) {
        const remaining = state.contacts.filter((c) => c.id !== id);
        setState((prev) => ({
          ...prev,
          activeContactId: remaining.length > 0 ? remaining[0].id : null,
          advice: null,
        }));
      }
    } catch (err) {
      console.error('Delete contact failed:', err);
    }
  };

  const handleAddReminder = async (contactId: string, contactName: string, type: any, message: string, scheduledAt: any) => {
    if (!user) return;
    await addDoc(collection(db, 'users', user.uid, 'reminders'), {
      contactId,
      contactName,
      type,
      message,
      scheduledAt,
      isCompleted: false,
      isAIGenerated: false,
      createdAt: serverTimestamp(),
    });
  };

  const handleAddJournalEntry = async (contactId: string, contactName: string, type: any, title: string, content: string, mood: string, tags: string[]) => {
    if (!user) return;
    await addDoc(collection(db, 'users', user.uid, 'journal'), {
      contactId,
      contactName,
      type,
      title,
      content,
      mood,
      tags,
      createdAt: serverTimestamp(),
    });
  };

  const handleExportData = () => {
    const payload = {
      user: { uid: user?.uid, email: user?.email, profile },
      contacts: state.contacts,
      reminders,
      journal: journalEntries,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wingman_os_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleListening = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return alert('Browser speech recognition not supported.');
    if (!recognitionRef.current) {
      recognitionRef.current = new SpeechRec();
      recognitionRef.current.continuous = true;
      recognitionRef.current.lang = 'en-US';
      recognitionRef.current.onresult = (e: any) => {
        let text = '';
        for (let i = e.resultIndex; i < e.results.length; i++) text += e.results[i][0].transcript;
        setInputMessage((prev) => (prev ? prev + ' ' + text : text));
      };
      recognitionRef.current.onend = () => setIsListening(false);
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full bg-[#07090e] flex flex-col items-center justify-center space-y-4 relative overflow-hidden">
        <AmbientMeshBackground theme={state.activeTheme} />
        <div className="relative z-10 flex flex-col items-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-white/[0.08] backdrop-blur-2xl border border-white/20 flex items-center justify-center shadow-xl">
            <Sparkles className="w-6 h-6 text-sky-400 animate-spin" />
          </div>
          <div className="text-xs font-semibold text-slate-300 tracking-wider uppercase">
            Loading Wingman OS
          </div>
        </div>
      </div>
    );
  }

  // SCREEN 1: AUTHENTICATION (PURE GLASS & LUXURY LIQUID MORPHISM)
  if (!user) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#07090e] text-slate-100 p-6 relative overflow-hidden">
        <AmbientMeshBackground theme={state.activeTheme} />

        <div className="w-full max-w-[420px] rounded-3xl border border-white/15 bg-white/[0.05] backdrop-blur-3xl p-8 space-y-6 shadow-[0_16px_48px_0_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.3)] relative z-10">
          {/* Logo & Headline */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-sky-400/20 via-indigo-500/20 to-pink-500/20 border border-white/20 flex items-center justify-center shadow-inner">
              <Zap className="w-7 h-7 text-sky-400" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Wingman OS
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
              Modern relationship intelligence console. High-status reply calibration and behavioral psychology.
            </p>
          </div>

          {/* Primary Action: Google Sign In with Glass Elevation */}
          <button
            onClick={handleGoogleSignIn}
            className="w-full h-11 bg-white/[0.08] hover:bg-white/[0.14] border border-white/20 rounded-2xl text-xs font-semibold text-slate-100 flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-md backdrop-blur-md"
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-[1px] bg-white/10" />
            <span className="text-[11px] text-slate-500 uppercase tracking-wider font-medium">or email</span>
            <div className="flex-1 h-[1px] bg-white/10" />
          </div>

          <form onSubmit={handleAuth} className="space-y-3.5">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full h-10 bg-black/30 border border-white/15 rounded-xl px-3.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/60 shadow-inner transition-all"
                placeholder="name@example.com"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full h-10 bg-black/30 border border-white/15 rounded-xl px-3.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/60 shadow-inner transition-all"
                placeholder="••••••••"
              />
            </div>

            {authError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-xs">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-gradient-to-r from-sky-400 to-cyan-400 hover:from-sky-300 hover:to-cyan-300 text-slate-950 rounded-xl text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-40 shadow-lg shadow-sky-500/25 active:scale-[0.98]"
            >
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="flex justify-between items-center pt-3 border-t border-white/10 text-xs text-slate-400">
            <button
              onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
              className="hover:text-sky-400 transition-colors"
            >
              {authMode === 'login' ? 'Need an account? Register' : 'Already have an account? Sign in'}
            </button>
            <span className="text-[11px] text-slate-500">18+ Coaching</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row h-screen h-[100dvh] w-full bg-[#07090e] text-slate-100 overflow-hidden font-sans relative">
      {/* Background Animated Gradient Mesh */}
      <AmbientMeshBackground theme={state.activeTheme} />

      {/* Offline Sandbox Warning Header */}
      {sandboxMode && (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-emerald-400 text-slate-950 px-4 py-1 text-xs font-semibold tracking-wider flex justify-between items-center shadow-md">
          <span>● Sandbox Mode Active — Local simulation without consuming Gemini quota</span>
          <button
            onClick={() => handleToggleSandbox(false)}
            className="underline text-[11px] uppercase font-bold"
          >
            Disable
          </button>
        </div>
      )}

      {/* Onboarding Briefing */}
      {profile && !profile.onboardingComplete && (
        <OnboardingModal
          onComplete={() => {
            updateDoc(doc(db, 'users', user.uid), { onboardingComplete: true }).catch(() => {});
            setProfile((prev) => (prev ? { ...prev, onboardingComplete: true } : null));
          }}
          onThemeChange={handleThemeChange}
          onQuickCreateDemoContact={() => {
            handleAddProfile(
              'Fatuma',
              'Fashion designer from Oysterbay. Witty banter receptivity, likes direct plans.',
              'You look like trouble. The good kind or the Masaki kind?'
            );
          }}
        />
      )}

      {/* Modals & Drawers */}
      {isAddModalOpen && (
        <AddProfileModal
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleAddProfile}
          theme={state.activeTheme}
        />
      )}

      {showSettingsModal && (
        <SettingsModal
          onClose={() => setShowSettingsModal(false)}
          currentTheme={state.activeTheme}
          onThemeChange={handleThemeChange}
          currentLanguage={currentLanguage}
          onLanguageChange={handleLanguageChange}
          sandboxMode={sandboxMode}
          onToggleSandbox={handleToggleSandbox}
          onExportData={handleExportData}
        />
      )}

      {showPsychModal && activeContact && (
        <PsychScanModal
          contact={activeContact}
          onClose={() => setShowPsychModal(false)}
          onSaveProfile={(p) => {
            updateDoc(doc(db, 'users', user.uid, 'contacts', activeContact.id), {
              psychProfile: p,
              version: (activeContact.version || 1) + 1,
              updatedAt: serverTimestamp(),
            }).catch(() => {});
          }}
          userId={user.uid}
        />
      )}

      {showRemindersDrawer && (
        <RemindersDrawer
          isOpen={showRemindersDrawer}
          onClose={() => setShowRemindersDrawer(false)}
          reminders={reminders}
          onAddReminder={handleAddReminder}
          onToggleComplete={(id, isCompleted) => {
            updateDoc(doc(db, 'users', user.uid, 'reminders', id), { isCompleted }).catch(() => {});
          }}
          onDeleteReminder={(id) => {
            deleteDoc(doc(db, 'users', user.uid, 'reminders', id)).catch(() => {});
          }}
          activeContactName={activeContact?.name}
        />
      )}

      {showJournalDrawer && (
        <JournalDrawer
          isOpen={showJournalDrawer}
          onClose={() => setShowJournalDrawer(false)}
          entries={journalEntries}
          onAddEntry={handleAddJournalEntry}
          onDeleteEntry={(id) => {
            deleteDoc(doc(db, 'users', user.uid, 'journal', id)).catch(() => {});
          }}
          activeContactName={activeContact?.name}
        />
      )}

      {showAnalyticsDrawer && (
        <AnalyticsDrawer
          isOpen={showAnalyticsDrawer}
          onClose={() => setShowAnalyticsDrawer(false)}
          contacts={state.contacts}
        />
      )}

      {showSimulatorModal && activeContact && (
        <SimulatorModal
          contact={activeContact}
          onClose={() => setShowSimulatorModal(false)}
          userId={user.uid}
        />
      )}

      {/* SOS Quick Recovery Modal */}
      {showSOSModal && activeContact && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-xl" onClick={() => setShowSOSModal(false)} />
          <div className="relative w-full max-w-xl rounded-3xl border border-rose-500/30 bg-rose-950/20 backdrop-blur-3xl p-6 sm:p-8 space-y-6 shadow-[0_24px_64px_rgba(244,63,94,0.25)]">
            <div className="flex justify-between items-start border-b border-white/10 pb-4">
              <div>
                <div className="text-xs font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Instant Recovery Protocol</span>
                </div>
                <h2 className="text-2xl font-bold text-white mt-1">
                  SOS: {activeContact.name}
                </h2>
              </div>
              <button
                onClick={() => setShowSOSModal(false)}
                className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-slate-300 hover:text-white flex items-center justify-center transition-all"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SOS_PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleTriggerSOS(p)}
                  disabled={isSosLoading}
                  className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-rose-400/50 hover:bg-rose-500/10 text-left transition-all active:scale-[0.98] group"
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-slate-200 group-hover:text-rose-300 transition-colors">
                      {p.title}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 font-medium">
                      {p.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{p.desc}</p>
                </button>
              ))}
            </div>

            {isSosLoading && (
              <div className="py-8 text-center space-y-2">
                <div className="w-6 h-6 border-2 border-rose-400 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs text-rose-300 font-medium">Synthesizing containment steps...</p>
              </div>
            )}

            {sosResult && !isSosLoading && (
              <div className="space-y-3.5 pt-2 border-t border-white/10">
                <div className="p-4 rounded-2xl bg-white/[0.04] border border-rose-500/30 space-y-1">
                  <span className="text-[11px] font-semibold uppercase text-rose-400 block">Psychological Frame</span>
                  <p className="text-xs text-slate-200 leading-relaxed italic">"{sosResult.tacticalMindset}"</p>
                  <div className="text-xs text-slate-400 pt-1">
                    Cooling Period: <span className="text-sky-400 font-semibold">{sosResult.coolingPeriod}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-2 shadow-inner">
                  <span className="text-[11px] font-semibold uppercase text-emerald-400 block">Recommended Defusal Text</span>
                  <div className="text-sm sm:text-base text-white font-normal italic leading-relaxed">
                    "{sosResult.singleStrikeMessage}"
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(sosResult.singleStrikeMessage);
                      alert('Recovery message copied to clipboard');
                    }}
                    className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1.5 pt-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy Defusal Text
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Operatives Left Rail */}
      <ContactList
        contacts={state.contacts}
        activeId={state.activeContactId}
        onSelect={(id) => setState((prev) => ({ ...prev, activeContactId: id, advice: null }))}
        onDelete={handleDeleteContact}
        onAdd={() => setIsAddModalOpen(true)}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        theme={state.activeTheme}
      />

      {/* Primary Workspace Shell */}
      <div className="flex-1 flex flex-col relative z-10 overflow-hidden h-full">
        {/* Navigation Toolbar with Frosted Glass */}
        <header className="h-14 border-b border-white/10 flex items-center justify-between px-4 lg:px-6 bg-white/[0.03] backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-white/[0.08]"
              aria-label="Open navigation rail"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs font-bold tracking-wider text-slate-100 flex items-center gap-2">
              <span className="p-1 rounded-lg bg-sky-500/20 text-sky-400 border border-sky-400/30">
                <Sparkles className="w-3.5 h-3.5" />
              </span>
              <span>WINGMAN OS</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.08] text-slate-300 font-mono">
                v2.0
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowRemindersDrawer(true)}
              className="h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-slate-300 flex items-center gap-1.5 transition-all shadow-sm"
            >
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">Reminders</span>
              <span className="tabular-nums text-slate-400">[{reminders.filter((r) => !r.isCompleted).length}]</span>
            </button>
            <button
              onClick={() => setShowJournalDrawer(true)}
              className="h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-slate-300 flex items-center gap-1.5 transition-all shadow-sm"
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-400" />
              <span className="hidden sm:inline">Journal</span>
              <span className="tabular-nums text-slate-400">[{journalEntries.length}]</span>
            </button>
            <button
              onClick={() => setShowAnalyticsDrawer(true)}
              className="h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-slate-300 flex items-center gap-1.5 transition-all shadow-sm"
            >
              <BarChart2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Analytics</span>
            </button>
            <button
              onClick={() => setShowSettingsModal(true)}
              className="h-8 w-8 flex items-center justify-center rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white transition-all shadow-sm"
              title="Settings & Themes"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
            <button
              onClick={handleLogout}
              className="h-8 px-2.5 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Workspace Deck */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 max-w-7xl mx-auto w-full no-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Center Operations Deck */}
            <div className="lg:col-span-5 space-y-4">
              {/* Active Contact Dossier Header (3D Glass Card) */}
              {activeContact && (
                <Glass3DCard className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500/20 via-indigo-500/20 to-pink-500/20 border border-white/20 flex items-center justify-center font-bold text-sm text-white shadow-inner">
                        {activeContact.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-sm font-bold text-white">{activeContact.name}</h2>
                          <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-white/[0.08] text-slate-300 border border-white/10">
                            {activeContact.relationshipStage}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Dynamic Vibe: <span className="text-emerald-400 font-semibold">{activeContact.stats?.interestLevel || 50}%</span> •{' '}
                          Platform: <span className="text-slate-300 capitalize">{activeContact.platform || 'whatsapp'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setShowPsychModal(true)}
                        className="h-7 px-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs text-sky-400 font-medium flex items-center gap-1 transition-all active:scale-95 shadow-sm"
                        title="Psychology Scan"
                      >
                        <Brain className="w-3.5 h-3.5" />
                        <span>Scan</span>
                      </button>
                      <button
                        onClick={() => setShowSimulatorModal(true)}
                        className="h-7 px-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs text-purple-300 font-medium flex items-center gap-1 transition-all active:scale-95 shadow-sm"
                        title="Conversation Simulator"
                      >
                        <MessageSquareCode className="w-3.5 h-3.5" />
                        <span>Sim</span>
                      </button>
                      <button
                        onClick={() => setShowSOSModal(true)}
                        className="h-7 px-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs text-rose-300 font-medium flex items-center gap-1 transition-all active:scale-95 shadow-sm"
                        title="Emergency Defusal"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>SOS</span>
                      </button>
                    </div>
                  </div>

                  {activeContact.notes && (
                    <p className="text-xs text-slate-300 bg-black/25 p-3 rounded-xl leading-relaxed italic border border-white/5 shadow-inner">
                      "{activeContact.notes}"
                    </p>
                  )}

                  {/* Curated Openers Bar */}
                  <div className="space-y-1.5 pt-2 border-t border-white/10">
                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span className="font-semibold text-slate-300">Curated Openers</span>
                      <button
                        onClick={handleRefreshStarters}
                        disabled={isRefreshingStarters}
                        className="text-sky-400 hover:text-sky-300 flex items-center gap-1 transition-colors"
                      >
                        <RotateCw className={`w-3 h-3 ${isRefreshingStarters ? 'animate-spin' : ''}`} />
                        <span>{isRefreshingStarters ? 'Calculating...' : 'Generate New'}</span>
                      </button>
                    </div>
                    {activeContact.starters && activeContact.starters.length > 0 ? (
                      <div className="space-y-1.5">
                        {activeContact.starters.slice(0, 2).map((st, i) => (
                          <div
                            key={i}
                            onClick={() => {
                              navigator.clipboard.writeText(st);
                              alert('Opener copied to clipboard');
                            }}
                            className="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-xs text-slate-200 cursor-pointer transition-all italic truncate flex justify-between items-center active:scale-[0.99]"
                          >
                            <span className="truncate">"{st}"</span>
                            <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 italic">Click generate to calculate openers.</div>
                    )}
                  </div>
                </Glass3DCard>
              )}

              {/* Module & Operations Control Deck (Liquid Glass Panel) */}
              <div className="rounded-3xl border border-white/15 bg-white/[0.04] backdrop-blur-2xl p-5 space-y-4 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
                {/* Module Selector */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    Interaction Goal
                  </label>
                  <select
                    value={state.activeModule}
                    onChange={(e) => setState((prev) => ({ ...prev, activeModule: e.target.value as ModuleType }))}
                    className="w-full h-10 bg-black/30 border border-white/15 rounded-xl px-3 text-xs text-slate-100 focus:outline-none focus:border-sky-400/60 shadow-inner transition-all"
                  >
                    {MODULES.map((m) => (
                      <option key={m.id} value={m.id} className="bg-slate-900 text-slate-100">
                        {m.label} — {m.desc}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Vibe Mode & Intensity Slider */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">Tone & Vibe</label>
                    <select
                      value={state.vibeMode}
                      onChange={(e) => setState((prev) => ({ ...prev, vibeMode: e.target.value as VibeMode }))}
                      className="w-full h-10 bg-black/30 border border-white/15 rounded-xl px-3 text-xs text-slate-100 focus:outline-none focus:border-sky-400/60 shadow-inner transition-all capitalize"
                    >
                      {VIBE_MODES.map((v) => (
                        <option key={v.id} value={v.id} className="bg-slate-900 text-slate-100">
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-300 mb-1.5">
                      <span>Intensity</span>
                      <span className="text-sky-400 font-bold tabular-nums">[{intensityValue}/10]</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={intensityValue}
                      onChange={(e) => setIntensityValue(parseInt(e.target.value, 10))}
                      className="w-full accent-sky-400 cursor-pointer mt-1"
                    />
                  </div>
                </div>

                {/* Desired Objective */}
                <div>
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-300 mb-1.5">
                    <span>Desired Outcome / Subtext Goal</span>
                    <span className="text-slate-400 font-mono text-[11px]">{contextNote.length}/300</span>
                  </div>
                  <input
                    type="text"
                    maxLength={300}
                    value={contextNote}
                    onChange={(e) => setContextNote(e.target.value)}
                    placeholder="e.g. Set up weekend coffee, playfully tease her..."
                    className="w-full h-10 bg-black/30 border border-white/15 rounded-xl px-3.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/60 shadow-inner transition-all"
                  />
                </div>

                {/* Input Text Area with Dictation */}
                <div>
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-300 mb-1.5">
                    <span>Her Latest Message / Context</span>
                    <span className="text-slate-400 font-mono text-[11px]">{inputMessage.length}/800</span>
                  </div>
                  <div className="relative">
                    <textarea
                      maxLength={800}
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder="Paste her message or the conversation exchange here..."
                      className="w-full h-28 bg-black/30 border border-white/15 rounded-2xl p-3 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/60 resize-none pr-10 leading-relaxed shadow-inner transition-all"
                    />
                    <button
                      onClick={toggleListening}
                      className={`absolute right-3 bottom-3 p-1.5 rounded-xl transition-all ${
                        isListening
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'text-slate-400 hover:text-white hover:bg-white/[0.1]'
                      }`}
                      title="Voice dictation"
                      aria-label="Dictate message"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Primary Action Button: Luminous Glass Glow */}
                <button
                  onClick={handleExecute}
                  disabled={state.isGenerating || !inputMessage.trim() || !activeContact}
                  className="w-full h-11 bg-gradient-to-r from-sky-400 via-cyan-400 to-indigo-400 hover:from-sky-300 hover:to-indigo-300 text-slate-950 rounded-2xl text-xs font-bold uppercase tracking-wider disabled:opacity-40 transition-all flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(56,189,248,0.35)] active:scale-[0.98]"
                >
                  {state.isGenerating ? (
                    <span className="flex items-center gap-2 text-slate-950 font-bold">
                      <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      Synthesizing Response...
                    </span>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate Calibrated Advice</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Output Deck */}
            <div className="lg:col-span-7" id="advice-output">
              <AdviceOutput
                advice={state.advice}
                isGenerating={state.isGenerating}
                theme={state.activeTheme}
                onAbort={() => {
                  abortFlagRef.current = true;
                  setState((prev) => ({ ...prev, isGenerating: false }));
                }}
                onLogOutcome={handleLogOutcome}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
