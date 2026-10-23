import React, { useState } from 'react';
import { ReminderItem } from '../types';
import { Clock, Plus, Trash2, X, CheckSquare, Square, BellRing } from 'lucide-react';

interface RemindersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  reminders: ReminderItem[];
  onAddReminder: (contactId: string, contactName: string, type: any, message: string, scheduledAt: any) => void;
  onToggleComplete: (id: string, isCompleted: boolean) => void;
  onDeleteReminder: (id: string) => void;
  activeContactName?: string;
}

export const RemindersDrawer: React.FC<RemindersDrawerProps> = ({
  isOpen,
  onClose,
  reminders,
  onAddReminder,
  onToggleComplete,
  onDeleteReminder,
  activeContactName = 'General',
}) => {
  const [newMsg, setNewMsg] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-slate-950/80 backdrop-blur-2xl border-l border-white/10 h-full flex flex-col p-6 space-y-4 shadow-2xl z-10 animate-in slide-in-from-right duration-200">
        <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-inner">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight">
                Follow-up Anchors
              </h2>
              <span className="text-[11px] text-slate-400">
                {reminders.filter((r) => !r.isCompleted).length} pending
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

        {/* Input form with Glass Inset */}
        <div className="bg-white/[0.03] p-3.5 rounded-2xl border border-white/10 space-y-2.5 shadow-inner">
          <input
            type="text"
            value={newMsg}
            onChange={(e) => setNewMsg(e.target.value)}
            placeholder={`Anchor topic for ${activeContactName}...`}
            className="w-full h-9 bg-black/30 border border-white/10 rounded-xl px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/50 shadow-inner"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              placeholder="When (e.g. Tomorrow 6 PM)"
              className="flex-1 h-9 bg-black/30 border border-white/10 rounded-xl px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
            <button
              onClick={() => {
                if (newMsg.trim()) {
                  onAddReminder('general', activeContactName, 'follow_up', newMsg.trim(), scheduledAt || 'Tomorrow');
                  setNewMsg('');
                  setScheduledAt('');
                }
              }}
              disabled={!newMsg.trim()}
              className="px-3.5 bg-gradient-to-r from-sky-400 to-cyan-400 hover:from-sky-300 hover:to-cyan-300 text-slate-950 rounded-xl text-xs font-bold disabled:opacity-40 transition-all shadow-sm active:scale-95"
            >
              Add
            </button>
          </div>
        </div>

        {/* List of Reminders */}
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 py-1">
          {reminders.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No follow-up reminders set. Add an anchor above to remember callbacks.
            </div>
          ) : (
            reminders.map((r) => (
              <div
                key={r.id}
                className={`p-3 rounded-2xl border transition-all flex items-start justify-between gap-2.5 ${
                  r.isCompleted
                    ? 'bg-white/[0.01] border-white/5 opacity-50'
                    : 'bg-white/[0.04] border-white/10 hover:border-white/20'
                }`}
              >
                <button
                  onClick={() => onToggleComplete(r.id, !r.isCompleted)}
                  className="mt-0.5 text-sky-400 hover:text-sky-300 shrink-0"
                >
                  {r.isCompleted ? <CheckSquare className="w-4 h-4 text-emerald-400" /> : <Square className="w-4 h-4 text-slate-400" />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className={`text-xs font-medium text-slate-200 ${r.isCompleted ? 'line-through text-slate-400' : ''}`}>
                    {r.message}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {r.contactName} • {r.scheduledAt || 'Upcoming'}
                  </div>
                </div>
                <button
                  onClick={() => onDeleteReminder(r.id)}
                  className="text-slate-400 hover:text-rose-400 p-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
