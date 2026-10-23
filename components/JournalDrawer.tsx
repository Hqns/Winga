import React, { useState } from 'react';
import { JournalEntry } from '../types';
import { BookOpen, X, Trash2, Plus, Sparkles } from 'lucide-react';

interface JournalDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  entries: JournalEntry[];
  onAddEntry: (contactId: string, contactName: string, type: any, title: string, content: string, mood: string, tags: string[]) => void;
  onDeleteEntry: (id: string) => void;
  activeContactName?: string;
}

export const JournalDrawer: React.FC<JournalDrawerProps> = ({
  isOpen,
  onClose,
  entries,
  onAddEntry,
  onDeleteEntry,
  activeContactName = 'General',
}) => {
  const [type, setType] = useState<JournalEntry['type']>('win');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-md bg-slate-950/80 backdrop-blur-2xl border-l border-white/10 h-full flex flex-col p-6 space-y-4 shadow-2xl z-10 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-400/30 flex items-center justify-center text-purple-400 shadow-inner">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight">
                Relationship Log & Debriefs
              </h2>
              <span className="text-[11px] text-slate-400">
                {entries.length} reflections recorded
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-slate-300 hover:text-white flex items-center justify-center transition-all"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Entry creation form */}
        <div className="bg-white/[0.03] p-4 rounded-2xl border border-white/10 space-y-3 shadow-inner">
          <div className="grid grid-cols-4 gap-1.5">
            {(['win', 'loss', 'lesson', 'reflection'] as JournalEntry['type'][]).map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`h-7 rounded-xl text-[11px] font-semibold capitalize transition-all ${
                  type === t
                    ? t === 'win'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                      : t === 'loss'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
                      : 'bg-sky-500/20 text-sky-300 border border-sky-400/40 shadow-sm'
                    : 'bg-white/[0.03] text-slate-400 border border-white/5 hover:bg-white/[0.06]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Headline (e.g. Great coffee date in Masaki)"
            className="w-full h-9 bg-black/30 border border-white/10 rounded-xl px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-400/50 shadow-inner"
          />

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Observations, what sparked attraction, lessons learned..."
            className="w-full h-20 bg-black/30 border border-white/10 rounded-xl p-3 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-400/50 resize-none leading-relaxed shadow-inner"
          />

          <button
            onClick={() => {
              if (title.trim()) {
                onAddEntry('general', activeContactName, type, title.trim(), content.trim(), 'Positive', ['journal']);
                setTitle('');
                setContent('');
              }
            }}
            disabled={!title.trim()}
            className="w-full h-9 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white rounded-xl text-xs font-bold uppercase tracking-wider disabled:opacity-40 transition-all shadow-sm active:scale-95"
          >
            Record Entry
          </button>
        </div>

        {/* Entries list */}
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5 py-1">
          {entries.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No journal reflections yet. Document wins, lessons, and observations.
            </div>
          ) : (
            entries.map((e) => (
              <div
                key={e.id}
                className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-white/20 transition-all space-y-1 relative group"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        e.type === 'win'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : e.type === 'loss'
                          ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                          : 'bg-sky-500/15 text-sky-300 border border-sky-400/30'
                      }`}
                    >
                      {e.type}
                    </span>
                    <span className="text-xs font-semibold text-slate-200">{e.title}</span>
                  </div>
                  <button
                    onClick={() => onDeleteEntry(e.id)}
                    className="text-slate-400 hover:text-rose-400 p-1 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                {e.content && <p className="text-xs text-slate-300 leading-relaxed pt-1">{e.content}</p>}
                <div className="text-[10px] text-slate-400 pt-1">
                  {e.contactName ? `${e.contactName} • ` : ''}
                  {e.createdAt ? new Date((e.createdAt as any).seconds ? (e.createdAt as any).seconds * 1000 : Date.now()).toLocaleDateString() : 'Today'}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
