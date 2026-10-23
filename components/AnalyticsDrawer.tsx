import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Contact } from '../types';
import { BarChart2, X, Sparkles, TrendingUp, Users } from 'lucide-react';

interface AnalyticsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  contacts: Contact[];
}

export const AnalyticsDrawer: React.FC<AnalyticsDrawerProps> = ({ isOpen, onClose, contacts }) => {
  if (!isOpen) return null;

  const totalInteractions = contacts.reduce((sum, c) => sum + (c.history?.length || 0), 0);
  const avgInterest =
    contacts.length > 0
      ? Math.round(contacts.reduce((sum, c) => sum + (c.stats?.interestLevel || 50), 0) / contacts.length)
      : 50;

  const interestData = contacts.map((c) => ({
    name: c.name.length > 8 ? `${c.name.slice(0, 8)}...` : c.name,
    interest: c.stats?.interestLevel || 50,
  }));

  const stageMap: Record<string, number> = {};
  contacts.forEach((c) => {
    const stage = c.relationshipStage || 'talking';
    stageMap[stage] = (stageMap[stage] || 0) + 1;
  });
  const stageData = Object.entries(stageMap).map(([stage, count]) => ({
    stage: stage.replace('_', ' '),
    count,
  }));

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-slate-950/85 backdrop-blur-2xl border-l border-white/10 h-full flex flex-col p-6 space-y-5 shadow-2xl z-10 animate-in slide-in-from-right duration-200 overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shadow-inner">
              <BarChart2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight">
                Relationship Dynamics & Analytics
              </h2>
              <span className="text-[11px] text-slate-400">
                Calculated from real interactions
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

        {/* Metric small multiples */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white/[0.04] p-3.5 rounded-2xl border border-white/10 space-y-1 shadow-inner">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">Profiles</span>
            <span className="text-lg font-bold tabular-nums text-white">{contacts.length}</span>
          </div>
          <div className="bg-white/[0.04] p-3.5 rounded-2xl border border-white/10 space-y-1 shadow-inner">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">Interactions</span>
            <span className="text-lg font-bold tabular-nums text-sky-400">{totalInteractions}</span>
          </div>
          <div className="bg-white/[0.04] p-3.5 rounded-2xl border border-white/10 space-y-1 shadow-inner">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">Average Vibe</span>
            <span className="text-lg font-bold tabular-nums text-emerald-400">{avgInterest}%</span>
          </div>
        </div>

        {contacts.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs leading-relaxed">
            Not enough interaction data yet. Add contacts and exchange messages to compute trends.
          </div>
        ) : (
          <div className="space-y-4 pt-1">
            {/* Chart 1: Interest Level Index */}
            <div className="bg-white/[0.03] p-4 rounded-2xl border border-white/10 space-y-3 shadow-inner">
              <span className="text-xs font-semibold text-slate-200 block">
                Contact Vibe & Interest Score (0–100)
              </span>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={interestData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        borderColor: 'rgba(255,255,255,0.15)',
                        fontSize: '12px',
                        borderRadius: '12px',
                        backdropFilter: 'blur(12px)',
                      }}
                    />
                    <Bar dataKey="interest" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Pipeline Stages */}
            <div className="bg-white/[0.03] p-4 rounded-2xl border border-white/10 space-y-3 shadow-inner">
              <span className="text-xs font-semibold text-slate-200 block">
                Relationship Pipeline Breakdown
              </span>
              <div className="h-40 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stageData} layout="vertical" margin={{ top: 5, right: 15, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis type="number" stroke="#94a3b8" fontSize={10} />
                    <YAxis type="category" dataKey="stage" stroke="#94a3b8" fontSize={10} width={80} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        borderColor: 'rgba(255,255,255,0.15)',
                        fontSize: '12px',
                        borderRadius: '12px',
                        backdropFilter: 'blur(12px)',
                      }}
                    />
                    <Bar dataKey="count" fill="#818cf8" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
