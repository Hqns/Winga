import React, { useState } from 'react';
import { Contact } from '../types';
import { GeminiService } from '../services/geminiService';
import { MessageSquareCode, X, Send, Sparkles, Award } from 'lucide-react';

interface SimulatorModalProps {
  contact: Contact;
  onClose: () => void;
  userId: string;
}

export const SimulatorModal: React.FC<SimulatorModalProps> = ({ contact, onClose, userId }) => {
  const [operatorMsg, setOperatorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    simulatedReply: string;
    operatorCritique: string;
    perceivedFrameScore: number;
  } | null>(null);

  const handleSimulate = async () => {
    if (!operatorMsg.trim()) return;
    setLoading(true);
    try {
      const service = new GeminiService();
      const res = await service.simulateInteraction(contact, operatorMsg, contact.history || [], userId);
      setResult(res);
    } catch (err: any) {
      alert(err?.message || 'Simulation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-xl" onClick={onClose} />
      <div className="relative w-full max-w-[500px] rounded-3xl border border-white/15 bg-white/[0.05] backdrop-blur-3xl p-6 sm:p-7 space-y-4 my-auto shadow-[0_24px_64px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.3)]">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/15 border border-purple-400/30 flex items-center justify-center text-purple-400 shadow-inner">
              <MessageSquareCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Conversation Simulator: {contact.name}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Test how she would react to your draft before sending.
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

        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1.5">Your Draft Message</label>
          <textarea
            value={operatorMsg}
            onChange={(e) => setOperatorMsg(e.target.value)}
            placeholder={`Draft what you're thinking of sending to ${contact.name}...`}
            className="w-full h-24 bg-black/30 border border-white/15 rounded-xl p-3 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-400/60 resize-none leading-relaxed shadow-inner transition-all"
          />
        </div>

        <button
          onClick={handleSimulate}
          disabled={loading || !operatorMsg.trim()}
          className="w-full h-10 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white rounded-xl text-xs font-bold uppercase tracking-wider disabled:opacity-40 transition-all flex items-center justify-center gap-2 shadow-md shadow-purple-500/25 active:scale-[0.98]"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Simulating Reaction...
            </span>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Simulate Her Response</span>
            </>
          )}
        </button>

        {result && (
          <div className="space-y-3 pt-3 border-t border-white/10 animate-in fade-in">
            <div className="p-3.5 bg-white/[0.04] border border-white/10 rounded-2xl space-y-1 shadow-inner">
              <span className="text-[10px] font-semibold uppercase text-emerald-400 block">
                Her Likely Response
              </span>
              <p className="text-xs text-slate-200 italic leading-relaxed">"{result.simulatedReply}"</p>
            </div>

            <div className="p-3.5 bg-white/[0.04] border border-white/10 rounded-2xl space-y-1.5 shadow-inner">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-300">Tone & Frame Rating</span>
                <span className="text-sky-400 font-bold tabular-nums">
                  {result.perceivedFrameScore}/100
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{result.operatorCritique}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
