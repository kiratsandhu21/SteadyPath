import React from 'react';
import { Activity, ShieldCheck, AlertCircle, Info, Sparkles } from 'lucide-react';
import { SessionStatusBreakdown, MealSession } from '../utils/sensorData';

interface SessionStatusModuleProps {
  sessionStatus: SessionStatusBreakdown;
  sessions: MealSession[];
  selectedSessionId: number | null;
  onSelectSession: (id: number | null) => void;
}

export const SessionStatusModule: React.FC<SessionStatusModuleProps> = ({
  sessionStatus,
  sessions,
  selectedSessionId,
  onSelectSession,
}) => {
  const categories = [
    {
      label: 'Stable',
      count: sessionStatus.stableCount,
      pct: sessionStatus.stablePct,
      color: 'bg-emerald-500',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
      borderColor: 'border-emerald-200/60',
      dotColor: 'bg-emerald-500',
      description: 'Variance < 15° • Smooth spoonful delivery',
    },
    {
      label: 'Moderate',
      count: sessionStatus.moderateCount,
      pct: sessionStatus.moderatePct,
      color: 'bg-amber-400',
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-800',
      borderColor: 'border-amber-200/60',
      dotColor: 'bg-amber-400',
      description: 'Variance 15°–40° • Active servo dampening',
    },
    {
      label: 'Severe',
      count: sessionStatus.severeCount,
      pct: sessionStatus.severePct,
      color: 'bg-rose-500',
      bgColor: 'bg-rose-50',
      textColor: 'text-rose-700',
      borderColor: 'border-rose-200/60',
      dotColor: 'bg-rose-500',
      description: 'Variance > 40° • Maximum motor correction',
    },
  ];

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all duration-200 flex flex-col justify-between h-full">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Session Status Breakdown</h3>
              <p className="text-xs text-slate-400 font-medium">Distribution across meal sessions</p>
            </div>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200/60">
            {sessionStatus.totalSessions} Total Sessions
          </span>
        </div>

        {/* Horizontal Progress Bars */}
        <div className="space-y-4 my-3">
          {categories.map((cat) => (
            <div key={cat.label} className="group">
              {/* Category Info Header */}
              <div className="flex items-center justify-between text-xs mb-1.5">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${cat.dotColor}`}></span>
                  <span className="font-bold text-slate-800">{cat.label}</span>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">
                    ({cat.description})
                  </span>
                </div>
                <div className="flex items-center gap-2 font-semibold">
                  <span className="text-slate-500">
                    {cat.count} / {sessionStatus.totalSessions}
                  </span>
                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${cat.bgColor} ${cat.textColor}`}>
                    {cat.pct}%
                  </span>
                </div>
              </div>

              {/* Progress Bar Track & Fill */}
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden p-0.5 relative">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ease-out ${cat.color}`}
                  style={{ width: `${Math.max(4, cat.pct)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Session Quick Tags */}
      <div className="mt-5 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500">Filter By Session</span>
          {selectedSessionId !== null && (
            <button
              onClick={() => onSelectSession(null)}
              className="text-[11px] text-emerald-600 hover:text-emerald-700 font-semibold cursor-pointer"
            >
              Reset to All
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => onSelectSession(null)}
            className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-colors ${
              selectedSessionId === null
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Sessions
          </button>
          {sessions.map((s) => {
            const isSelected = selectedSessionId === s.id;
            let badgeBg = 'bg-slate-50 text-slate-700 border-slate-200/80';
            if (s.stabilityCategory === 'Stable') {
              badgeBg = isSelected
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100';
            } else if (s.stabilityCategory === 'Moderate') {
              badgeBg = isSelected
                ? 'bg-amber-500 text-white border-amber-500'
                : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100';
            } else {
              badgeBg = isSelected
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100';
            }

            return (
              <button
                key={s.id}
                onClick={() => onSelectSession(isSelected ? null : s.id)}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all ${badgeBg}`}
                title={`${s.name} (${s.timeOfDay}) - Stability: ${s.avgStabilityScore}%`}
              >
                #{s.id} {s.timeOfDay.substring(0, 4)} ({s.avgStabilityScore}%)
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
