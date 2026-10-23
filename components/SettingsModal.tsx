import React from 'react';
import { ThemeName, AppLanguage } from '../types';
import { Settings, X, Download, ShieldCheck, Globe, Palette, Sparkles, Check, Flame } from 'lucide-react';

interface SettingsModalProps {
  onClose: () => void;
  currentTheme: ThemeName;
  onThemeChange: (theme: ThemeName) => void;
  currentLanguage: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  sandboxMode: boolean;
  onToggleSandbox: (val: boolean) => void;
  onExportData: () => void;
}

const THEME_OPTIONS: { id: ThemeName; label: string; accent: string; preview: string }[] = [
  { id: 'midnight', label: 'Midnight Cyan', accent: '#38bdf8', preview: 'from-sky-500/20 via-slate-900 to-black' },
  { id: 'lust', label: 'Velvet Rose', accent: '#f43f5e', preview: 'from-rose-500/20 via-slate-900 to-black' },
  { id: 'neon', label: 'Neon Aurora', accent: '#10b981', preview: 'from-emerald-500/20 via-cyan-900 to-black' },
  { id: 'stealth', label: 'Smoked Quartz', accent: '#94a3b8', preview: 'from-slate-500/20 via-zinc-900 to-black' },
  { id: 'cyberpunk', label: 'Prismatic', accent: '#ec4899', preview: 'from-pink-500/20 via-yellow-900 to-black' },
  { id: 'glassmorphism', label: 'Crystal Ice', accent: '#818cf8', preview: 'from-indigo-500/20 via-sky-900 to-black' },
];

const LANGUAGE_OPTIONS: { id: AppLanguage; label: string; sub: string; badge: string; sample: string }[] = [
  {
    id: 'sw_tz',
    label: 'Mtaani & Kichuga (TZ)',
    sub: 'Tanzania Hood & Arusha Slang',
    badge: 'Kihuni cha Kitaa',
    sample: 'Niaje arifu • Vp shari • Chalii ya Chuga • Hakuna shobo • Chuma cha reli',
  },
  {
    id: 'sw',
    label: 'Kiswahili Sanifu',
    sub: 'Standard Bongo Charisma',
    badge: 'Fasaha',
    sample: 'Kiswahili rasmi cha Bongo • Mvuto wa kistaarabu na utulivu',
  },
  {
    id: 'en',
    label: 'English',
    sub: 'Global Tactical Charisma',
    badge: 'International',
    sample: 'High-status, playful banter & decisive directives',
  },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  onClose,
  currentTheme,
  onThemeChange,
  currentLanguage,
  onLanguageChange,
  sandboxMode,
  onToggleSandbox,
  onExportData,
}) => {
  const activeLang: AppLanguage = currentLanguage === 'sheng' ? 'sw_tz' : currentLanguage || 'sw_tz';

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-xl" onClick={onClose} />
      <div className="relative w-full max-w-[540px] rounded-3xl border border-white/15 bg-white/[0.05] backdrop-blur-3xl p-6 sm:p-7 space-y-5 my-auto shadow-[0_24px_64px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.3)]">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-inner">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Console Preferences
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Customize aesthetic theme, Tanzanian street language, and offline sandbox.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-slate-300 hover:text-white flex items-center justify-center transition-all"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section 1: Themes Swatch Strip */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Palette className="w-4 h-4 text-sky-400" />
            <span>Liquid Material Palette (6 Themes)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {THEME_OPTIONS.map((th) => {
              const isSelected = currentTheme === th.id;
              return (
                <button
                  key={th.id}
                  onClick={() => onThemeChange(th.id)}
                  className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all active:scale-95 ${
                    isSelected
                      ? 'border-sky-400/50 bg-white/[0.1] shadow-[0_4px_16px_rgba(56,189,248,0.2),inset_0_1px_1px_rgba(255,255,255,0.3)]'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <span
                      className="w-3.5 h-3.5 rounded-full shadow-sm shrink-0 border border-white/20"
                      style={{ backgroundColor: th.accent }}
                    />
                    <span className="text-xs font-semibold text-slate-200 truncate">{th.label}</span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0 ml-1" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Authentic Tanzanian Language & Dialect */}
        <div className="space-y-2.5 pt-3 border-t border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Globe className="w-4 h-4 text-purple-400" />
              <span>Lugha ya Mawasiliano / Dialect</span>
            </div>
            <span className="text-[10px] text-amber-300/90 font-medium px-2 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center gap-1">
              <Flame className="w-2.5 h-2.5 text-amber-400" /> Bongo & Kichuga
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {LANGUAGE_OPTIONS.map((opt) => {
              const isSelected = activeLang === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => onLanguageChange(opt.id)}
                  className={`p-3 rounded-2xl border text-left transition-all relative ${
                    isSelected
                      ? 'border-sky-400/60 bg-sky-500/15 text-white shadow-[0_4px_16px_rgba(56,189,248,0.25)]'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:text-white hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold truncate">{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">{opt.sub}</p>
                </button>
              );
            })}
          </div>

          {/* Dialect Sample Preview */}
          <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-sky-400 tracking-wider shrink-0">Sample:</span>
            <p className="text-[11px] text-slate-300 truncate font-mono">
              {LANGUAGE_OPTIONS.find((l) => l.id === activeLang)?.sample}
            </p>
          </div>
        </div>

        {/* Section 3: Offline Sandbox Toggle */}
        <div className="pt-3 border-t border-white/10">
          <div className="flex justify-between items-center py-2 px-3 rounded-2xl bg-white/[0.03] border border-white/10">
            <div>
              <span className="text-xs font-bold text-white block">Offline Sandbox Mode</span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                Deterministic demo responses with 0 Gemini API calls consumed.
              </span>
            </div>
            <button
              onClick={() => onToggleSandbox(!sandboxMode)}
              className={`w-12 h-6 rounded-full transition-all relative p-0.5 border shadow-inner ${
                sandboxMode
                  ? 'bg-emerald-500 border-emerald-400'
                  : 'bg-black/40 border-white/15'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-md transition-transform ${
                  sandboxMode ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Section 4: Data Export */}
        <div className="pt-2 border-t border-white/10">
          <button
            onClick={onExportData}
            className="w-full h-10 bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 border border-white/15 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.99] shadow-sm"
          >
            <Download className="w-4 h-4 text-sky-400" />
            <span>Export Backup Dossier (JSON)</span>
          </button>
        </div>

        {/* Section 5: Policy note */}
        <div className="pt-2 border-t border-white/10 text-[11px] text-slate-400 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            18+ Communication coaching only. Wingman OS is designed to foster genuine attraction, witty banter, and self-confidence. Harassment, coercion, and manipulation are strictly prohibited.
          </p>
        </div>
      </div>
    </div>
  );
};
