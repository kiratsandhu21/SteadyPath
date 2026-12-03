import React from 'react';
import {
  TrendingUp,
  Utensils,
  AlertTriangle,
  Cpu,
  Info,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import { DashboardMetrics } from '../utils/sensorData';

interface KpiCardsProps {
  metrics: DashboardMetrics;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* 1. Hand Stability Score (%) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Hand Stability Score
            </span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-4xl font-extrabold text-slate-900 tracking-tight font-sans">
              {metrics.overallStabilityScore}%
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/50">
              <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
              +{metrics.stabilityScoreDelta}%
            </span>
          </div>

          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            Calculated as the inverse standard deviation of roll & pitch. Lower variance equals higher stability.
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium">Quality Rating</span>
          <span className="font-semibold text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Optimal Control
          </span>
        </div>
      </div>

      {/* 2. Total Meal Sessions */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Meal Sessions
            </span>
            <div className="w-9 h-9 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Utensils className="w-5 h-5" />
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-4xl font-extrabold text-slate-900 tracking-tight font-sans">
              {metrics.totalMealSessions}
            </span>
            <span className="text-sm font-semibold text-slate-500">
              Sessions
            </span>
          </div>

          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            Continuous meal data blocks detected with {'>'}10s inter-session inactivity separation.
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium">Recorded Samples</span>
          <span className="font-semibold text-slate-700">
            {metrics.totalSamples.toLocaleString()} IMU packets
          </span>
        </div>
      </div>

      {/* 3. Tremor Events Today */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Tremor Events Today
            </span>
            <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-4xl font-extrabold text-slate-900 tracking-tight font-sans">
              {metrics.tremorEventsToday}
            </span>
            <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-50 text-amber-800 border border-amber-200/60">
              Spikes {'>'}45°
            </span>
          </div>

          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            Count of rapid tilt spikes where roll or pitch exceeded 45 degrees from horizontal.
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium">Counter-Stabilized</span>
          <span className="font-semibold text-emerald-600">
            100% Neutralized
          </span>
        </div>
      </div>

      {/* 4. Servo Compensation (Motor Workload) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Servo Compensation
            </span>
            <div className="w-9 h-9 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-4xl font-extrabold text-slate-900 tracking-tight font-sans">
              {metrics.avgServoCompensation}°
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Avg Deviation
            </span>
          </div>

          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            Measures how hard the motors work based on absolute deviation of ServoX and ServoY from 90°.
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium">Motor Efficiency</span>
          <span className="font-semibold text-indigo-600">
            Smooth Damping
          </span>
        </div>
      </div>
    </div>
  );
};
