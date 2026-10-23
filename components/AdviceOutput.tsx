import React, { useState, useEffect } from 'react';
import { WingmanAdvice, ThemeName, AdviceOption } from '../types';
import { Glass3DCard } from './Glass3DCard';
import { Sparkles, Copy, Check, ChevronDown, ChevronUp, Clock, Volume2, ShieldAlert, Award } from 'lucide-react';

interface AdviceOutputProps {
  advice: WingmanAdvice | null;
  isGenerating: boolean;
  theme?: ThemeName;
  onAbort?: () => void;
  onSelectOption?: (option: AdviceOption) => void;
  onLogOutcome?: (option: AdviceOption, outcome: 'positive' | 'dry' | 'ghost' | 'enthusiastic') => void;
}

export const AdviceOutput: React.FC<AdviceOutputProps> = ({
  advice,
  isGenerating,
  theme = 'midnight',
  onAbort,
  onSelectOption,
  onLogOutcome,
}) => {
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [showAbort, setShowAbort] = useState(false);
  const [focusedId, setFocusedId] = useState<number | null>(null);
  const [trackingOption, setTrackingOption] = useState<AdviceOption | null>(null);
  const [expandedRationale, setExpandedRationale] = useState<number | null>(null);

  useEffect(() => {
    let timer: number;
    if (isGenerating) {
      setShowAbort(false);
      setFocusedId(null);
      setTrackingOption(null);
      timer = window.setTimeout(() => setShowAbort(true), 4000);
    } else {
      setShowAbort(false);
    }
    return () => clearTimeout(timer);
  }, [isGenerating]);

  const copyToClipboard = async (text: string, id: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const getToneVisuals = (tone: string, index: number) => {
    switch (index) {
      case 0:
        return {
          badge: 'Calm & Composed',
          gradient: 'from-sky-500/15 via-cyan-500/10 to-transparent',
          borderColor: 'border-sky-400/30 hover:border-sky-400/60',
          accent: 'text-sky-400',
          glow: 'rgba(56, 189, 248, 0.25)',
        };
      case 1:
        return {
          badge: 'Playful & High-Value',
          gradient: 'from-purple-500/15 via-fuchsia-500/10 to-transparent',
          borderColor: 'border-purple-400/30 hover:border-purple-400/60',
          accent: 'text-purple-400',
          glow: 'rgba(192, 132, 252, 0.25)',
        };
      case 2:
      default:
        return {
          badge: 'Direct & Bold',
          gradient: 'from-rose-500/15 via-amber-500/10 to-transparent',
          borderColor: 'border-rose-400/30 hover:border-rose-400/60',
          accent: 'text-rose-400',
          glow: 'rgba(251, 113, 133, 0.25)',
        };
    }
  };

  if (isGenerating) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-2xl p-10 flex flex-col items-center justify-center space-y-6 min-h-[480px] shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        {/* Animated fluid glow rings */}
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-sky-500/30 via-indigo-500/20 to-pink-500/30 blur-xl animate-pulse-gentle" />
          <div className="absolute inset-0 w-24 h-24 border-2 border-white/10 border-t-sky-400 rounded-full animate-spin" />
          <div className="absolute inset-3 border border-white/20 border-b-pink-400 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '3s' }} />
        </div>

        <div className="text-center space-y-2 z-10">
          <div className="flex items-center justify-center gap-2 text-sky-400 text-xs font-semibold tracking-widest uppercase">
            <Sparkles className="w-4 h-4 animate-bounce" />
            <span>Formulating High-Status Options</span>
          </div>
          <p className="text-slate-400 text-xs max-w-sm">
            Evaluating psychological tension, subtext nuances, and conversational calibration...
          </p>
        </div>

        {showAbort && (
          <button
            onClick={onAbort}
            className="px-4 py-2 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-medium hover:bg-rose-500/20 transition-all backdrop-blur-md"
          >
            Cancel Generation
          </button>
        )}
      </div>
    );
  }

  if (!advice || !advice.options || advice.options.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-2xl p-10 flex flex-col items-center justify-center text-center min-h-[480px] shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div className="w-16 h-16 rounded-2xl bg-white/[0.06] border border-white/15 flex items-center justify-center mb-4 shadow-inner">
          <Sparkles className="w-8 h-8 text-sky-400" />
        </div>
        <h3 className="text-slate-100 font-semibold text-lg tracking-tight">Intelligence Ready</h3>
        <p className="text-slate-400 text-xs mt-2 max-w-md leading-relaxed">
          Provide your conversation context or paste her latest message. The engine will synthesize 3 calibrated tactical options with subtext breakdown.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-10">
      {/* Matrix Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-sky-400"></span>
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Calibrated Responses
          </span>
        </div>
        {focusedId !== null && (
          <button
            onClick={() => setFocusedId(null)}
            className="text-xs text-sky-400 hover:text-sky-300 transition-colors"
          >
            Show All Options
          </button>
        )}
      </div>

      {/* 3D Glass Strike Options Cards */}
      <div className="space-y-3.5">
        {advice.options.map((opt, idx) => {
          const isFocused = focusedId === opt.id;
          const isRecommended = opt.id === advice.recommended;
          const isDimmed = focusedId !== null && focusedId !== opt.id;
          const visuals = getToneVisuals(opt.tone, idx);

          return (
            <Glass3DCard
              key={opt.id}
              onClick={() => setFocusedId(opt.id)}
              className={`p-4 transition-all duration-300 ${visuals.borderColor} ${
                isRecommended ? 'ring-1 ring-sky-400/40 shadow-[0_0_25px_rgba(56,189,248,0.15)]' : ''
              } ${isDimmed ? 'opacity-30 scale-[0.98]' : 'opacity-100'}`}
            >
              {/* Recommendation Ribbon */}
              {isRecommended && (
                <div className="absolute top-0 right-4 px-3 py-1 bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950 text-[10px] font-bold uppercase tracking-wider rounded-b-lg shadow-md flex items-center gap-1">
                  <Award className="w-3 h-3" />
                  Recommended
                </div>
              )}

              {/* Card Header */}
              <div className="flex justify-between items-start mb-2 pt-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-slate-200">
                    {opt.label || visuals.badge}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-white/10 bg-white/[0.05] text-slate-300">
                    {opt.riskLevel} Risk
                  </span>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {opt.timing}
                  </span>
                </div>

                {/* Actions: Copy & Send */}
                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => copyToClipboard(opt.message, opt.id)}
                    className="px-2.5 py-1 rounded-lg border border-white/10 bg-white/[0.06] hover:bg-white/[0.12] text-[11px] font-medium text-slate-200 flex items-center gap-1.5 transition-all active:scale-95 shadow-sm"
                  >
                    {copiedId === opt.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-slate-300" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      setTrackingOption(opt);
                      if (onSelectOption) onSelectOption(opt);
                    }}
                    className="px-2.5 py-1 rounded-lg border border-sky-400/40 bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 text-[11px] font-semibold transition-all active:scale-95 shadow-sm"
                  >
                    I Sent This
                  </button>
                </div>
              </div>

              {/* Message Display in Frosted Glass Inset */}
              <div className="p-3 my-2 rounded-xl border border-white/10 bg-black/25 text-sm sm:text-base text-slate-100 font-normal leading-relaxed italic shadow-[inset_1px_1px_3px_rgba(0,0,0,0.4)]">
                "{opt.message}"
              </div>

              {!isDimmed && (
                <div className="mt-3 space-y-2 pt-2 border-t border-white/10">
                  {/* Tactical Rationale */}
                  <div className="rounded-xl p-3 border border-white/5 bg-white/[0.02] text-xs leading-relaxed space-y-1">
                    <div className="flex justify-between items-center text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-300">Strategic Rationale</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedRationale(expandedRationale === opt.id ? null : opt.id);
                        }}
                        className="text-sky-400 hover:text-sky-300 flex items-center gap-1"
                      >
                        <span>{expandedRationale === opt.id ? 'Hide' : 'Details'}</span>
                        {expandedRationale === opt.id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    </div>
                    <p className={`text-slate-300 leading-relaxed ${expandedRationale === opt.id ? '' : 'line-clamp-2'}`}>
                      {opt.rationale}
                    </p>
                    <div className="text-[11px] text-slate-400 pt-1">
                      Expected Outcome: <span className="text-slate-200">{opt.expectedOutcome}</span>
                    </div>
                  </div>

                  {/* Voice Note Script */}
                  {opt.voiceNoteScript && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-sky-400/20 bg-sky-500/10 text-xs text-slate-300">
                      <Volume2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span className="font-medium text-sky-400 text-[11px]">Audio script:</span>
                      <span className="italic truncate text-slate-200">"{opt.voiceNoteScript}"</span>
                    </div>
                  )}

                  {/* Outcome Tracking Inset Modal */}
                  {trackingOption?.id === opt.id && (
                    <div
                      className="p-3.5 rounded-xl border border-sky-400/30 bg-slate-900/90 backdrop-blur-xl mt-2 space-y-2 shadow-2xl animate-in fade-in"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-slate-100">Log Her Response</span>
                        <button
                          onClick={() => setTrackingOption(null)}
                          className="text-slate-400 hover:text-slate-200 text-xs"
                        >
                          ✕
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        How did she react? This updates the contact's dynamic vibe score and relationship memory.
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        <button
                          onClick={() => {
                            if (onLogOutcome) onLogOutcome(opt, 'enthusiastic');
                            setTrackingOption(null);
                          }}
                          className="px-2.5 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 rounded-lg text-[11px] font-medium transition-all"
                        >
                          🔥 Enthusiastic
                        </button>
                        <button
                          onClick={() => {
                            if (onLogOutcome) onLogOutcome(opt, 'positive');
                            setTrackingOption(null);
                          }}
                          className="px-2.5 py-1.5 bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 rounded-lg text-[11px] font-medium transition-all"
                        >
                          ✓ Positive / Banter
                        </button>
                        <button
                          onClick={() => {
                            if (onLogOutcome) onLogOutcome(opt, 'dry');
                            setTrackingOption(null);
                          }}
                          className="px-2.5 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 rounded-lg text-[11px] font-medium transition-all"
                        >
                          ⚠ Dry / Brief
                        </button>
                        <button
                          onClick={() => {
                            if (onLogOutcome) onLogOutcome(opt, 'ghost');
                            setTrackingOption(null);
                          }}
                          className="px-2.5 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 rounded-lg text-[11px] font-medium transition-all"
                        >
                          ✕ Left on Read
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </Glass3DCard>
          );
        })}
      </div>

      {/* Strategic Intelligence Footer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-4">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-4 space-y-1.5 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
          <div className="text-xs font-semibold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Subtext & Dynamics</span>
          </div>
          <p className="text-xs text-slate-200 italic leading-relaxed">"{advice.subtext}"</p>
          {advice.detectedSignals && advice.detectedSignals.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {advice.detectedSignals.map((sig, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-full border border-white/10 bg-white/[0.05] text-[10px] text-slate-300"
                >
                  #{sig}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-4 space-y-1.5 flex flex-col justify-center shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-sky-400" />
            <span>Core Strategic Takeaway</span>
          </div>
          <p className="text-xs text-slate-200 leading-relaxed italic">"{advice.insight}"</p>
        </div>
      </div>
    </div>
  );
};
