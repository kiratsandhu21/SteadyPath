import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import {
  Maximize2,
  SlidersHorizontal,
  Layers,
  Activity,
  Cpu,
  Info,
  ChevronDown,
} from 'lucide-react';
import { EnrichedDataPoint, MealSession } from '../utils/sensorData';

interface TremorTrendChartProps {
  data: EnrichedDataPoint[];
  sessions: MealSession[];
  selectedSessionId: number | null;
  onSelectSession: (id: number | null) => void;
  isLive?: boolean;
}

// Custom Tooltip component displaying exact IMU and Servo angles on hover
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload || !payload.length) return null;

  const dataPoint: EnrichedDataPoint = payload[0]?.payload;
  if (!dataPoint) return null;

  return (
    <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-200/90 text-xs text-slate-800 min-w-[270px] z-50">
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
        <div>
          <span className="font-bold text-slate-900 text-sm">{dataPoint.formattedTime}</span>
          <p className="text-[10px] text-slate-400 font-mono">{dataPoint.timestamp.split(' ')[0]}</p>
        </div>
        {dataPoint.isSpike && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            Spike {'>'}45°
          </span>
        )}
      </div>

      {/* Hand IMU Metrics */}
      <div className="mb-3">
        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1 flex items-center gap-1">
          <Activity className="w-3 h-3 text-indigo-500" />
          Hand IMU Orientation & Variance
        </p>
        <div className="grid grid-cols-3 gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-100">
          <div>
            <span className="text-[10px] text-slate-400 block">Roll</span>
            <span className="font-bold text-slate-800">{dataPoint.roll}°</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">Pitch</span>
            <span className="font-bold text-slate-800">{dataPoint.pitch}°</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">Yaw</span>
            <span className="font-bold text-slate-800">{dataPoint.yaw}°</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-1.5 px-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Roll Variance:</span>
            <span className="font-bold text-indigo-600">{dataPoint.rollVariance}°²</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Pitch Variance:</span>
            <span className="font-bold text-teal-600">{dataPoint.pitchVariance}°²</span>
          </div>
        </div>
      </div>

      {/* Spoon Active Servo Compensation */}
      <div>
        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1 flex items-center gap-1">
          <Cpu className="w-3 h-3 text-emerald-500" />
          Active Servo Counter-Stabilization
        </p>
        <div className="grid grid-cols-2 gap-2 bg-emerald-50/50 p-2 rounded-xl border border-emerald-100">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-emerald-800">Servo X:</span>
              <span className="font-bold text-emerald-700">{dataPoint.servoX}°</span>
            </div>
            <span className="text-[9px] text-slate-400">Δ {dataPoint.servoXDev}° from center</span>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-amber-800">Servo Y:</span>
              <span className="font-bold text-amber-700">{dataPoint.servoY}°</span>
            </div>
            <span className="text-[9px] text-slate-400">Δ {dataPoint.servoYDev}° from center</span>
          </div>
        </div>
      </div>

      {/* Stability Score Footer */}
      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
        <span className="text-slate-500">Stability Score:</span>
        <span className="font-extrabold text-emerald-600">{dataPoint.stabilityScore}%</span>
      </div>
    </div>
  );
};

export const TremorTrendChart: React.FC<TremorTrendChartProps> = ({
  data,
  sessions,
  selectedSessionId,
  onSelectSession,
  isLive = false,
}) => {
  // Toggle states for visible series
  const [showRollVar, setShowRollVar] = useState(true);
  const [showPitchVar, setShowPitchVar] = useState(true);
  const [showServoX, setShowServoX] = useState(true);
  const [showServoY, setShowServoY] = useState(true);

  // Filter by session if selected
  const activeData = useMemo(() => {
    let filtered = selectedSessionId
      ? data.filter((p) => p.sessionId === selectedSessionId)
      : data;

    // Downsample if dataset is very large to maintain 60 FPS animation smoothness
    if (filtered.length > 250) {
      const step = Math.ceil(filtered.length / 250);
      return filtered.filter((_, idx) => idx % step === 0);
    }
    return filtered;
  }, [data, selectedSessionId]);

  const activeSessionObj = sessions.find((s) => s.id === selectedSessionId);

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all duration-200">
      {/* Chart Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-lg">Tremor Trend & Servo Compensation</h3>
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                ESP32 Live Stream
              </span>
            ) : (
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">
                Dual-Axis IMU / Motor Overlay
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Roll & pitch variance overlaid with active servo responses (centered at 90°)
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Session Dropdown Selector */}
          <div className="relative">
            <select
              value={selectedSessionId || ''}
              onChange={(e) => onSelectSession(e.target.value ? Number(e.target.value) : null)}
              className="appearance-none bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 pr-8 text-xs font-semibold text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="">All Meal Sessions ({sessions.length})</option>
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  Session #{s.id} • {s.timeOfDay} ({s.avgStabilityScore}%)
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Series Visibility Toggles */}
          <div className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-medium">
            <button
              onClick={() => setShowRollVar(!showRollVar)}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                showRollVar
                  ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Roll Var
            </button>
            <button
              onClick={() => setShowPitchVar(!showPitchVar)}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                showPitchVar
                  ? 'bg-teal-600 text-white font-semibold shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Pitch Var
            </button>
            <button
              onClick={() => setShowServoX(!showServoX)}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                showServoX
                  ? 'bg-emerald-600 text-white font-semibold shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Servo X
            </button>
            <button
              onClick={() => setShowServoY(!showServoY)}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                showServoY
                  ? 'bg-amber-500 text-white font-semibold shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Servo Y
            </button>
          </div>
        </div>
      </div>

      {/* Selected Session Info Pill if filtered */}
      {activeSessionObj && (
        <div className="mt-3 px-4 py-2 rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <span className="font-bold text-slate-800">
              {activeSessionObj.name} ({activeSessionObj.timeOfDay})
            </span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-600">{activeSessionObj.formattedRange}</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-600">{activeSessionObj.durationSec}s continuous data</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Stability:</span>
            <span className="font-bold text-emerald-600">{activeSessionObj.avgStabilityScore}%</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-500">Spikes:</span>
            <span className="font-bold text-rose-600">{activeSessionObj.spikeEventsCount}</span>
          </div>
        </div>
      )}

      {/* Chart Canvas */}
      {activeData.length === 0 ? (
        <div className="h-88 w-full flex items-center justify-center text-slate-400 text-sm">
          No telemetry data points available for this selection.
        </div>
      ) : (
        <div className="w-full mt-4" style={{ width: '100%', height: '380px', minHeight: '380px' }}>
          <ResponsiveContainer width="100%" height={380} minHeight={380}>
            <LineChart
              data={activeData}
              margin={{ top: 20, right: 20, left: -10, bottom: 0 }}
            >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />

            {/* X Axis: Time */}
            <XAxis
              dataKey="formattedTime"
              stroke="#94a3b8"
              tickLine={false}
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              minTickGap={30}
            />

            {/* Left Y Axis: IMU Variance (°²) */}
            <YAxis
              yAxisId="left"
              stroke="#6366f1"
              orientation="left"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: '#64748b' }}
              unit="°²"
            />

            {/* Right Y Axis: Servo Angles (Degrees, centered around 90) */}
            <YAxis
              yAxisId="right"
              stroke="#10b981"
              orientation="right"
              domain={[20, 160]}
              ticks={[30, 60, 90, 120, 150]}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: '#64748b' }}
              unit="°"
            />

            {/* Center Reference Line for Neutral Servo Position at 90 degrees */}
            <ReferenceLine
              yAxisId="right"
              y={90}
              stroke="#94a3b8"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{
                value: 'Neutral Servo Center (90°)',
                position: 'insideTopRight',
                fill: '#94a3b8',
                fontSize: 10,
              }}
            />

            <Tooltip content={<CustomTooltip />} />

            <Legend
              verticalAlign="top"
              align="right"
              wrapperStyle={{ paddingBottom: '12px', fontSize: '12px' }}
              iconType="circle"
            />

            {/* IMU Roll Variance Line */}
            {showRollVar && (
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="rollVariance"
                name="Roll Variance (°²)"
                stroke="#6366f1"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }}
                isAnimationActive={true}
                animationDuration={1200}
                animationEasing="ease-out"
              />
            )}

            {/* IMU Pitch Variance Line */}
            {showPitchVar && (
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="pitchVariance"
                name="Pitch Variance (°²)"
                stroke="#0d9488"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, fill: '#0d9488', stroke: '#fff', strokeWidth: 2 }}
                isAnimationActive={true}
                animationDuration={1400}
                animationEasing="ease-out"
              />
            )}

            {/* Servo X Counter-Stabilization Line */}
            {showServoX && (
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="servoX"
                name="Servo X Response (°)"
                stroke="#10b981"
                strokeWidth={2.2}
                dot={false}
                activeDot={{ r: 6, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }}
                isAnimationActive={true}
                animationDuration={1500}
                animationEasing="ease-out"
              />
            )}

            {/* Servo Y Counter-Stabilization Line */}
            {showServoY && (
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="servoY"
                name="Servo Y Response (°)"
                stroke="#f59e0b"
                strokeWidth={2.2}
                dot={false}
                activeDot={{ r: 6, fill: '#f59e0b', stroke: '#fff', strokeWidth: 2 }}
                isAnimationActive={true}
                animationDuration={1600}
                animationEasing="ease-out"
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
      )}

      {/* Legend & Explanation Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
            Roll Variance (Left Axis)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
            Pitch Variance (Left Axis)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            Servo X (Right Axis, 90° center)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            Servo Y (Right Axis, 90° center)
          </span>
        </div>
        <span className="text-[11px] font-medium text-slate-500">
          Showing {activeData.length} data samples
        </span>
      </div>
    </div>
  );
};
