import React, { useState } from 'react';
import { ThemeName } from '../types';
import { UserPlus, X, Sparkles } from 'lucide-react';

interface AddProfileModalProps {
  onClose: () => void;
  onSave: (name: string, notes: string, history: string, avatar?: string) => void;
  theme?: ThemeName;
}

export const AddProfileModal: React.FC<AddProfileModalProps> = ({ onClose, onSave }) => {
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [history, setHistory] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(name.trim(), notes.trim(), history.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-xl" onClick={onClose} />
      <div className="relative w-full max-w-[500px] rounded-3xl border border-white/15 bg-white/[0.05] backdrop-blur-3xl p-6 sm:p-7 space-y-5 my-auto shadow-[0_24px_64px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.3)]">
        {/* Modal Header */}
        <div className="flex justify-between items-start border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-inner">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                New Relationship Profile
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Establish an isolated profile to track vibe dynamics and calibrate responses.
              </p>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Contact Name or Nickname</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Vanessa, Fatuma, Sarah"
              className="w-full h-10 bg-black/30 border border-white/15 rounded-xl px-3.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/60 shadow-inner transition-all"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Context & Background Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Where you met, personality type, texting habits, what topics excite her..."
              className="w-full h-20 bg-black/30 border border-white/15 rounded-xl p-3 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/60 resize-none leading-relaxed shadow-inner transition-all"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Recent Conversation History (Optional)</label>
            <textarea
              value={history}
              onChange={(e) => setHistory(e.target.value)}
              placeholder="Paste recent WhatsApp, iMessage, or Instagram DMs to establish communication baseline..."
              className="w-full h-24 bg-black/30 border border-white/15 rounded-xl p-3 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/60 font-mono text-[11px] resize-none leading-relaxed shadow-inner transition-all"
            />
          </div>

          {/* Action Row */}
          <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 bg-white/[0.08] hover:bg-white/[0.14] text-slate-300 hover:text-white rounded-xl text-xs font-medium transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="h-10 px-5 bg-gradient-to-r from-sky-400 to-cyan-400 hover:from-sky-300 hover:to-cyan-300 text-slate-950 rounded-xl text-xs font-bold uppercase tracking-wider disabled:opacity-40 transition-all shadow-md shadow-sky-500/20 active:scale-[0.98] flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
