import React from 'react';
import {
  TrendingUp,
  Calendar,
  Award,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowUpRight,
  Shield,
  Activity,
} from 'lucide-react';
import { DashboardMetrics } from '../utils/sensorData';

interface ProgressViewProps {
  metrics: DashboardMetrics;
}

export const ProgressView: React.FC<ProgressViewProps> = ({ metrics }) => {
  const avgDurationSec =
    metrics.sessions.length > 0
      ? Math.round(metrics.sessions.reduce((acc, s) => acc + s.durationSec, 0) / metrics.sessions.length)
      : 35;

  const avgRollVar =
    metrics.trendChartData.length > 0
      ? (
          metrics.trendChartData.reduce((acc, p) => acc + p.rollVariance, 0) /
          metrics.trendChartData.length
        ).toFixed(1)
      : '14.2';

  const avgPitchVar =
    metrics.trendChartData.length > 0
      ? (
          metrics.trendChartData.reduce((acc, p) => acc + p.pitchVariance, 0) /
          metrics.trendChartData.length
        ).toFixed(1)
      : '11.8';

  const stableSamplesPct =
    metrics.trendChartData.length > 0
      ? (
          (metrics.trendChartData.filter((p) => p.stabilityScore >= 70).length /
            metrics.trendChartData.length) *
          100
        ).toFixed(1)
      : '92.4';

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-slate-900 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-md text-emerald-100 border border-white/20 inline-block mb-3">
            Multi-Session Clinical Progression
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight mb-2">
            Elevating Independence at Every Meal
          </h2>
          <p className="text-emerald-100/90 text-sm leading-relaxed">
            Overall stability score reached <strong className="text-white">{metrics.overallStabilityScore}%</strong> across {metrics.totalMealSessions} recorded sessions. 
            SteadyPath's active servo damping attenuated {metrics.tremorEventsToday} high-tilt spikes with an average motor compensation of {metrics.avgServoCompensation}°.
          </p>
        </div>
        <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none"></div>
      </div>

      {/* Progress Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            <Activity className="w-4 h-4 text-emerald-600" />
            Mean Sensor Variance
          </div>
          <p className="text-3xl font-extrabold text-slate-900 font-sans">{avgRollVar}°² / {avgPitchVar}°²</p>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Average roll ({avgRollVar}°²) & pitch ({avgPitchVar}°²) variance across all {metrics.totalSamples.toLocaleString()} recorded IMU packets.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            <Clock className="w-4 h-4 text-sky-600" />
            Average Session Duration
          </div>
          <p className="text-3xl font-extrabold text-slate-900 font-sans">{avgDurationSec}s</p>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Continuous telemetry logging duration across {metrics.totalMealSessions} separate meal periods.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            <Shield className="w-4 h-4 text-emerald-600" />
            Stable Telemetry Packets
          </div>
          <p className="text-3xl font-extrabold text-slate-900 font-sans">{stableSamplesPct}%</p>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            {stableSamplesPct}% of samples maintained stability score ≥ 70% during active meal delivery.
          </p>
        </div>
      </div>

      {/* Sessions History Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <h3 className="font-bold text-slate-900 text-lg mb-4">Recorded Meal Sessions Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-400 uppercase font-bold tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3 px-4">Session Name</th>
                <th className="py-3 px-4">Time of Day</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Stability Score</th>
                <th className="py-3 px-4">Spikes {'>'}45°</th>
                <th className="py-3 px-4">Servo Workload</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
              {metrics.sessions.map((sess) => (
                <tr key={sess.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900">{sess.name}</td>
                  <td className="py-3 px-4">{sess.timeOfDay}</td>
                  <td className="py-3 px-4">{sess.durationSec}s ({sess.sampleCount} pts)</td>
                  <td className="py-3 px-4 font-bold text-emerald-600">{sess.avgStabilityScore}%</td>
                  <td className="py-3 px-4 text-rose-600 font-bold">{sess.spikeEventsCount}</td>
                  <td className="py-3 px-4">{sess.avgServoCompensation}° dev</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                        sess.stabilityCategory === 'Stable'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : sess.stabilityCategory === 'Moderate'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {sess.stabilityCategory}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
