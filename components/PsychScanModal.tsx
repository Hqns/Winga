import React, { useState } from 'react';
import { Contact, PsychProfile } from '../types';
import { GeminiService } from '../services/geminiService';
import { Brain, X, ShieldAlert, Check, AlertCircle, Sparkles } from 'lucide-react';

interface PsychScanModalProps {
  contact: Contact;
  onClose: () => void;
  onSaveProfile: (profile: PsychProfile) => void;
  userId: string;
}

export const PsychScanModal: React.FC<PsychScanModalProps> = ({
  contact,
  onClose,
  onSaveProfile,
  userId,
}) => {
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<PsychProfile | null>(contact.psychProfile || null);
  const [error, setError] = useState<string | null>(null);

  const handleRunScan = async () => {
    setLoading(true);
    setError(null);
    try {
      const service = new GeminiService();
      const res = await service.runPsychScan(contact, userId);
      setProfile(res);
      onSaveProfile(res);
    } catch (err: any) {
      setError(err?.message || 'Psych scan request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-xl" onClick={onClose} />
      <div className="relative w-full max-w-xl rounded-3xl border border-white/15 bg-white/[0.05] backdrop-blur-3xl p-6 sm:p-7 space-y-5 my-auto shadow-[0_24px_64px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.3)]">
        {/* Header */}
        <div className="flex justify-between items-start border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-inner">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Psychological Analysis: {contact.name}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Coaching estimate based on observed text exchange and conversational velocity.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-slate-300 hover:text-white flex items-center justify-center transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/15 border border-rose-500/30 text-rose-300 rounded-xl text-xs">
            {error}
          </div>
        )}

        {!profile && !loading && (
          <div className="py-8 text-center space-y-4">
            <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
              Evaluate messaging cadence, emotional investment, and language patterns to estimate attachment style, value indicators, and communication traits.
            </p>
            <button
              onClick={handleRunScan}
              className="h-10 px-5 bg-gradient-to-r from-sky-400 to-cyan-400 hover:from-sky-300 hover:to-cyan-300 text-slate-950 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-sky-500/20 active:scale-95 flex items-center gap-2 mx-auto"
            >
              <Sparkles className="w-4 h-4" />
              <span>Run Behavioral Analysis</span>
            </button>
          </div>
        )}

        {loading && (
          <div className="py-12 text-center space-y-3">
            <div className="w-8 h-8 border-2 border-sky-400 border-t-transparent rounded-full animate-spin mx-auto shadow-[0_0_15px_rgba(56,189,248,0.5)]" />
            <p className="text-xs text-sky-400 font-semibold tracking-wider">
              Synthesizing psychological profile...
            </p>
          </div>
        )}

        {profile && !loading && (
          <div className="space-y-4">
            {/* Attachment Style & Confidence Bar */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/[0.03] p-3.5 rounded-2xl border border-white/10 space-y-1">
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">Attachment Tendency</span>
                <span className="text-sm font-bold text-white capitalize">{profile.attachmentStyle}</span>
              </div>

              <div className="bg-white/[0.03] p-3.5 rounded-2xl border border-white/10 space-y-1">
                <div className="flex justify-between items-center text-[10px] uppercase font-semibold">
                  <span className="text-slate-400">Confidence Score</span>
                  <span className="text-emerald-400 font-bold tabular-nums">{profile.confidenceScore}%</span>
                </div>
                {/* Luminous Confidence Bar */}
                <div className="w-full bg-black/40 h-2 rounded-full overflow-hidden p-0.5 border border-white/10">
                  <div
                    className="bg-gradient-to-r from-sky-400 to-emerald-400 h-full rounded-full transition-all duration-500 shadow-sm"
                    style={{ width: `${profile.confidenceScore}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Interpretation */}
            <div className="bg-white/[0.03] p-3.5 rounded-2xl border border-white/10 text-xs text-slate-200 leading-relaxed italic shadow-inner">
              <span className="text-[10px] font-semibold text-sky-400 uppercase block mb-1 not-italic">Behavioral Synthesis</span>
              "{profile.interpretationNotes}"
            </div>

            {/* Green & Red Flags */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-white/[0.03] p-3.5 rounded-2xl border border-white/10 space-y-2">
                <span className="text-[10px] font-semibold uppercase text-emerald-400 block">Observed Green Flags</span>
                <div className="space-y-1.5 text-xs text-slate-300">
                  {profile.greenFlags?.map((f, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white/[0.03] p-3.5 rounded-2xl border border-white/10 space-y-2">
                <span className="text-[10px] font-semibold uppercase text-rose-400 block">Risk Flags & Friction</span>
                <div className="space-y-1.5 text-xs text-slate-300">
                  {profile.redFlags?.map((f, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Dark Patterns Section (Self-Protection) */}
            {profile.darkPatterns && profile.darkPatterns.length > 0 && (
              <div className="p-3.5 bg-amber-500/10 border border-amber-500/25 rounded-2xl space-y-1 text-xs">
                <span className="text-[10px] font-semibold uppercase text-amber-300 block">
                  Self-Protection Alerts (Manipulation Defense)
                </span>
                {profile.darkPatterns.map((dp, i) => (
                  <div key={i} className="flex justify-between items-center text-slate-200 pt-1 border-t border-white/5">
                    <span className="capitalize">{dp.type.replace('_', ' ')}</span>
                    <span className="text-[10px] uppercase text-amber-400 font-semibold">
                      Severity: {dp.severity}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Footer Buttons */}
            <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
              <button
                onClick={handleRunScan}
                className="h-9 px-4 bg-white/[0.08] hover:bg-white/[0.14] text-xs text-slate-300 hover:text-white rounded-xl transition-all"
              >
                Re-analyze
              </button>
              <button
                onClick={onClose}
                className="h-9 px-5 bg-gradient-to-r from-sky-400 to-cyan-400 hover:from-sky-300 hover:to-cyan-300 text-slate-950 text-xs font-bold rounded-xl transition-all shadow-md shadow-sky-500/20 active:scale-95"
              >
                Save & Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
