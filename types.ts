import { z } from 'zod';

export type Platform = 'whatsapp' | 'instagram' | 'telegram' | 'tiktok' | 'snapchat' | 'twitter' | 'irl' | 'other';
export type RelationshipStage =
  | 'stranger'
  | 'acquaintance'
  | 'talking'
  | 'flirting'
  | 'dating'
  | 'situationship'
  | 'exclusive'
  | 'relationship'
  | 'complicated'
  | 'cooling_off'
  | 'broken_up'
  | 'reconnecting';
export type ExclusivityStatus = 'unknown' | 'single' | 'complicated' | 'talking_to_others' | 'exclusive';
export type Priority = 'high' | 'medium' | 'low' | 'archived';
export type ModuleType =
  | 'first_move'
  | 'reply_craft'
  | 'recovery'
  | 'escalation'
  | 'friend_zone_escape'
  | 'maintenance'
  | 'ghost_recovery'
  | 'argument_repair'
  | 'sos';
export type VibeMode = 'smooth' | 'direct' | 'mysterious' | 'humorous' | 'intellectual' | 'romantic';
export type ThemeName = 'midnight' | 'lust' | 'neon' | 'stealth' | 'phantom' | 'ember' | 'cyberpunk' | 'glassmorphism';
export type ToneType = 'calm' | 'playful' | 'bold';
export type EmergencyProtocol = 'damage_control' | 're_engagement' | 'nuclear_option' | 'ghost_recovery' | 'argument_repair';
export type AttachmentStyle = 'secure' | 'anxious' | 'avoidant' | 'fearful' | 'unknown';
export type DarkPatternType =
  | 'gaslighting'
  | 'love_bombing'
  | 'breadcrumbing'
  | 'benching'
  | 'future_faking'
  | 'manipulation'
  | 'guilt_tripping'
  | 'stonewalling'
  | 'none';

// Backwards compatibility aliases
export type Theme = ThemeName;
export type IntelligenceModule = ModuleType;
export type UserState = 'confident' | 'shy' | 'unsure' | 'frustrated' | 'anxious' | 'mind-game' | 'attraction' | 'chaos';
export type Intensity = number | 'soft' | 'medium' | 'bold';

export interface AdviceOption {
  id: number;
  label: string;
  tone: ToneType;
  message: string;
  rationale: string;
  timing: string;
  riskLevel: 'low' | 'medium' | 'high';
  expectedOutcome: string;
  voiceNoteScript?: string | null;
  followUpSuggestion?: string | null;
}

export interface AdviceMetrics {
  interestLevel: number;
  emotionalState: string;
  responseUrgency: 'low' | 'medium' | 'high' | 'critical';
  situationRisk: 'stable' | 'caution' | 'critical';
  stageAppropriate: boolean;
}

export interface WingmanAdvice {
  options: AdviceOption[];
  recommended: number;
  insight: string;
  subtext: string;
  detectedSignals: string[];
  metrics: AdviceMetrics;
  // Legacy optional properties for backward compatibility
  detailedSuggestions?: any[];
  latencyAdvice?: string;
  realTalk?: string;
  cringeCheck?: string;
  simpRadarStatus?: string;
}

export const AdviceSchema = z.object({
  options: z.array(
    z.object({
      id: z.number(),
      label: z.string(),
      tone: z.enum(['calm', 'playful', 'bold']),
      message: z.string(),
      rationale: z.string(),
      timing: z.string(),
      riskLevel: z.enum(['low', 'medium', 'high']),
      expectedOutcome: z.string(),
      voiceNoteScript: z.string().nullable().optional(),
      followUpSuggestion: z.string().nullable().optional(),
    })
  ).length(3),
  recommended: z.number(),
  insight: z.string(),
  subtext: z.string(),
  detectedSignals: z.array(z.string()),
  metrics: z.object({
    interestLevel: z.number(),
    emotionalState: z.string(),
    responseUrgency: z.enum(['low', 'medium', 'high', 'critical']),
    situationRisk: z.enum(['stable', 'caution', 'critical']),
    stageAppropriate: z.boolean(),
  }),
});

export type AppLanguage = 'en' | 'sw' | 'sw_tz' | 'sheng';

export interface UserSettings {
  theme: ThemeName;
  language: AppLanguage;
  defaultModule: ModuleType;
  defaultIntensity: number;
  defaultVibeMode: VibeMode;
  voiceEnabled: boolean;
  notificationsEnabled: boolean;
  soundEffects: boolean;
  compactMode: boolean;
  clipboardMonitor: boolean;
  sandboxMode: boolean;
}

export interface UserStats {
  totalContacts: number;
  totalInteractions: number;
  totalSOSUsed: number;
  avgSuccessRate: number;
}

export interface UserRank {
  current: string;
  xp: number;
  level: number;
}

export interface UserProfile {
  uid?: string;
  userId?: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
  createdAt: any;
  lastLoginAt: any;
  onboardingComplete: boolean;
  tier: 'free' | 'pro';
  settings: UserSettings;
  stats: UserStats;
  rank: UserRank;
}

export interface TimelineMessage {
  id?: string;
  role: 'user_input' | 'model' | 'target' | 'user';
  content: string;
  timestamp: number;
  toneAnalysis?: string | null;
  sentiment?: string | null;
  wasSelected?: boolean;
  optionId?: number;
  tone?: string;
  responseReceived?: boolean;
  responseTime?: string;
  responseQuality?: 'ghost' | 'dry' | 'positive' | 'enthusiastic';
}

export type Message = TimelineMessage;

export interface PsychProfile {
  attachmentStyle: AttachmentStyle;
  primaryTraits: string[];
  loveLanguages: string[];
  redFlags: string[];
  greenFlags: string[];
  darkPatterns: { type: DarkPatternType; severity: 'low' | 'moderate' | 'high' }[];
  confidenceScore: number;
  interpretationNotes: string;
  analyzedAt: number;
}

export interface ContactStats {
  interestLevel: number;
  investmentLevel: number;
  vibeStatus: 'green' | 'yellow' | 'red';
  overallScore: number;
  successRate: number;
  totalInteractions: number;
  avgResponseTime: string;
  longestStreak: number;
  currentStreak: number;
  ghostCount: number;
  recoveryCount: number;
  energyRatio?: string;
  investmentScore?: number;
  simpingRisk?: 'low' | 'moderate' | 'high' | 'critical';
}

export interface Contact {
  id: string;
  ownerId: string;
  userId?: string;
  name: string;
  nickname?: string;
  avatarUrl?: string | null;
  avatar?: string;
  age?: number;
  gender?: string;
  platform?: Platform;
  notes: string;
  interests?: string[];
  occupation?: string;
  location?: string;
  metWhere?: string;
  metDate?: string;
  relationshipStage: RelationshipStage;
  previousStage?: RelationshipStage;
  stageChangedAt?: any;
  exclusivityStatus: ExclusivityStatus;
  priority: Priority;
  tags?: string[];
  psychProfile?: PsychProfile | null;
  starters: string[];
  forbiddenWords: string[];
  communicationDos?: string[];
  communicationDonts?: string[];
  stats: ContactStats;
  responsePatterns?: any;
  lastAdvice?: WingmanAdvice | null;
  rollingSummary?: string | null;
  summary?: string;
  suggestion?: string;
  history: TimelineMessage[];
  emergencyLogs?: any[];
  reminders?: string[];
  peakHours?: string;
  personalityType?: string;
  version: number;
  createdAt: any;
  updatedAt: any;
  lastInteractionAt?: any;
  isArchived?: boolean;
}

export interface ReminderItem {
  id?: string;
  contactId: string;
  contactName: string;
  type: string;
  message: string;
  scheduledAt: string;
  isCompleted: boolean;
  completedAt?: any;
  isAIGenerated: boolean;
  createdAt: any;
}

export interface JournalEntry {
  id?: string;
  contactId?: string;
  contactName?: string;
  type: 'win' | 'loss' | 'lesson' | 'milestone' | 'reflection';
  title: string;
  content: string;
  mood: string;
  tags: string[];
  aiInsight?: string | null;
  createdAt: any;
}

export interface PlaybookStep {
  order: number;
  action: string;
  timing: string;
  aiPromptHint: string;
  isCompleted: boolean;
  completedAt?: any;
}

export interface Playbook {
  id?: string;
  name: string;
  description: string;
  category: string;
  steps: PlaybookStep[];
  isBuiltIn: boolean;
  isCustom: boolean;
  successRate?: number | null;
  timesUsed: number;
  createdAt: any;
}

export interface DailyUsage {
  generations: number;
  analyses: number;
  starters: number;
  sos: number;
  toneChecks: number;
  predictions: number;
  simulations: number;
  total: number;
}

export interface AppState {
  contacts: Contact[];
  activeContactId: string | null;
  intensity: Intensity;
  userState: UserState;
  vibeMode: VibeMode;
  activeModule: IntelligenceModule;
  activeTheme: ThemeName;
  isGenerating: boolean;
  advice: WingmanAdvice | null;
}
