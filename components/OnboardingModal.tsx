import React, { useState } from 'react';
import { ThemeName } from '../types';
import { Sparkles, Shield, Check, ArrowRight, Zap, Heart } from 'lucide-react';

interface OnboardingModalProps {
  onComplete: () => void;
  onThemeChange: (theme: ThemeName) => void;
  onQuickCreateDemoContact: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  onComplete,
  onThemeChange,
  onQuickCreateDemoContact,
}) => {
  const [step, setStep] = useState(1);

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
      <div className="relative w-full max-w-[480px] rounded-3xl border border-white/15 bg-white/[0.05] backdrop-blur-3xl p-6 sm:p-8 space-y-6 shadow-[0_24px_64px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.3)]">
        {/* Top Segmented Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400 font-semibold">
            <span>GETTING STARTED • STEP {step}/4</span>
            <button
              onClick={onComplete}
              className="text-slate-400 hover:text-white transition-colors"
            >
              Skip
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2 h-1.5">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-full rounded-full transition-all duration-300 ${
                  s <= step ? 'bg-gradient-to-r from-sky-400 to-cyan-400' : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step 1: Welcome & Philosophy */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold tracking-wider uppercase">
                <Sparkles className="w-4 h-4" />
                <span>Relationship Intelligence</span>
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Confidence & High-Value Banter
              </h2>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Wingman OS helps you calibrate your messages, understand female subtext, avoid needy over-explaining, and lead conversations toward memorable dates.
            </p>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 text-xs text-slate-300 shadow-inner">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <Check className="w-4 h-4 shrink-0" />
                <span>Playful tension over polite small-talk</span>
              </div>
              <div className="flex items-center gap-2 text-sky-400 font-semibold">
                <Check className="w-4 h-4 shrink-0" />
                <span>Subtext decoding to know what she really means</span>
              </div>
              <div className="flex items-center gap-2 text-purple-400 font-semibold">
                <Check className="w-4 h-4 shrink-0" />
                <span>Controlled pacing without impulsive replies</span>
              </div>
            </div>
            <button
              onClick={() => setStep(2)}
              className="w-full h-11 bg-gradient-to-r from-sky-400 to-cyan-400 hover:from-sky-300 hover:to-cyan-300 text-slate-950 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md shadow-sky-500/25 active:scale-95"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Theme Selection */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-sky-400 uppercase tracking-wider">
                Personalize Aesthetics
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Select Your Ambient Glass Theme
              </h2>
            </div>
            <p className="text-xs text-slate-300">
              Pick the glow palette that feels right for you:
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => onThemeChange('midnight')}
                className="h-11 px-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-sky-400/50 rounded-2xl text-left text-xs text-white flex items-center gap-2.5 transition-all"
              >
                <span className="w-3 h-3 rounded-full bg-sky-400 shadow-sm" />
                Midnight Ice
              </button>
              <button
                onClick={() => onThemeChange('lust')}
                className="h-11 px-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-rose-400/50 rounded-2xl text-left text-xs text-white flex items-center gap-2.5 transition-all"
              >
                <span className="w-3 h-3 rounded-full bg-rose-400 shadow-sm" />
                Velvet Rose
              </button>
              <button
                onClick={() => onThemeChange('neon')}
                className="h-11 px-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-emerald-400/50 rounded-2xl text-left text-xs text-white flex items-center gap-2.5 transition-all"
              >
                <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-sm" />
                Neon Aurora
              </button>
              <button
                onClick={() => onThemeChange('glassmorphism')}
                className="h-11 px-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-indigo-400/50 rounded-2xl text-left text-xs text-white flex items-center gap-2.5 transition-all"
              >
                <span className="w-3 h-3 rounded-full bg-indigo-400 shadow-sm" />
                Crystal Glow
              </button>
            </div>
            <button
              onClick={() => setStep(3)}
              className="w-full h-11 bg-gradient-to-r from-sky-400 to-cyan-400 hover:from-sky-300 hover:to-cyan-300 text-slate-950 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md shadow-sky-500/25 active:scale-95"
            >
              <span>Looks Great</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 3: First Profile */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-sky-400 uppercase tracking-wider">
                Quick Setup
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Add Your First Connection
              </h2>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Start with a sample profile to see how the triple-option advice matrix works:
            </p>
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-pink-500/20 to-purple-500/20 border border-white/20 flex items-center justify-center font-bold text-xs text-pink-300">
                  F
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white">Fatuma (Designer)</h4>
                  <p className="text-[11px] text-slate-400">Oysterbay • High banter receptivity</p>
                </div>
              </div>
              <p className="text-xs text-slate-300 italic pt-1 border-t border-white/10">
                "You look like trouble. The good kind or the Masaki kind?"
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  onQuickCreateDemoContact();
                  setStep(4);
                }}
                className="flex-1 h-11 bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-slate-100 rounded-xl text-xs font-semibold transition-all"
              >
                Load Demo Contact
              </button>
              <button
                onClick={() => setStep(4)}
                className="flex-1 h-11 bg-gradient-to-r from-sky-400 to-cyan-400 hover:from-sky-300 text-slate-950 rounded-xl text-xs font-bold uppercase transition-all shadow-md"
              >
                Create My Own
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Policy Agreement */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-4 h-4" />
                <span>Ethical Guidelines</span>
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                18+ Authentic Connection Agreement
              </h2>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Wingman OS empowers respectful, confident, and captivating communication. It rejects manipulation, surveillance, and deceit.
            </p>
            <div className="p-3.5 rounded-2xl bg-black/30 border border-white/10 text-xs text-slate-400 space-y-1 shadow-inner">
              <div>✓ I am 18 years of age or older.</div>
              <div>✓ I use this for consensual, authentic dating and personal growth.</div>
              <div>✓ I will not use this tool for harassment or deceptive coercion.</div>
            </div>
            <button
              onClick={onComplete}
              className="w-full h-11 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/25 active:scale-95"
            >
              <span>Agree & Launch Console</span>
              <Check className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
