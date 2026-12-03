import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Compass,
  Zap,
  Sparkles,
  Shield,
  Gauge,
  Sliders,
} from 'lucide-react';
import { EnrichedDataPoint } from '../utils/sensorData';

interface SpoonStabilizerWidgetProps {
  data: EnrichedDataPoint[];
  livePoint?: EnrichedDataPoint | null;
  isLive?: boolean;
}

export const SpoonStabilizerWidget: React.FC<SpoonStabilizerWidgetProps> = ({
  data,
  livePoint,
  isLive = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPausedLive, setIsPausedLive] = useState(false);

  // Playback timer for historical scrubbing demo
  useEffect(() => {
    let timer: any;
    if (isPlaying && data.length > 0 && !isLive) {
      timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1 >= data.length ? 0 : prev + 1));
      }, 100);
    }
    return () => clearInterval(timer);
  }, [isPlaying, data, isLive]);

  // Use real-time livePoint if actively streaming and not paused; otherwise use scrubbed index
  const currentPoint =
    isLive && livePoint && !isPausedLive
      ? livePoint
      : data[currentIndex] || data[data.length - 1] || data[0] || {
          id: 0,
          roll: 0,
          pitch: 0,
          yaw: 0,
          servoX: 90,
          servoY: 90,
          stabilityScore: 92,
          servoXDev: 0,
          servoYDev: 0,
          formattedTime: '12:00:00',
        };

  // Motor compensation offset from 90° center
  const motorXCorrection = currentPoint.servoX - 90;
  const motorYCorrection = currentPoint.servoY - 90;

  // The stabilized spoon bowl net tilt is hand tilt minus motor compensation
  const netBowlRoll = Number((currentPoint.roll + motorXCorrection * 0.9).toFixed(1));

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-base">Active Stabilization Visualizer</h3>
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                ESP32 Live Feed
              </span>
            ) : (
              <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/50">
                Closed-Loop Control
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            {isLive
              ? 'Real-time wireless IMU tremor packets vs active servo counter-rotation'
              : 'Real-time IMU tremor input vs dual-servo counter-rotation'}
          </p>
        </div>

        {/* Live / Demo Player Controls */}
        <div className="flex items-center gap-2">
          {isLive ? (
            <button
              onClick={() => setIsPausedLive(!isPausedLive)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-xs cursor-pointer ${
                isPausedLive
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-amber-500 hover:bg-amber-600 text-white'
              }`}
            >
              {isPausedLive ? (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Resume Live View</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Live View</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-xs cursor-pointer ${
                isPlaying
                  ? 'bg-amber-500 hover:bg-amber-600 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Demo</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Live Stream Demo</span>
                </>
              )}
            </button>
          )}
          <button
            onClick={() => {
              setIsPlaying(false);
              setCurrentIndex(0);
            }}
            title="Reset Stream"
            className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Visualizer Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4 items-center">
        {/* Spoon Graphic Representation */}
        <div className="lg:col-span-7 bg-gradient-to-b from-slate-50 to-slate-100/60 rounded-2xl p-6 border border-slate-200/60 relative overflow-hidden flex flex-col items-center justify-center min-h-[220px]">
          {/* Horizon Reference Grid */}
          <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-slate-300 pointer-events-none flex justify-between text-[10px] text-slate-400 px-2 font-mono">
            <span>LEVEL 0°</span>
            <span>LEVEL 0°</span>
          </div>

          {/* Spoon Handle (Follows Hand Roll) and Spoon Head (Stabilized) */}
          <div className="relative w-full max-w-[360px] h-32 flex items-center justify-center">
            {/* Hand & Handle */}
            <div
              className="absolute left-6 h-4 w-44 rounded-full bg-gradient-to-r from-slate-700 to-slate-900 shadow-md origin-right transition-transform duration-100 flex items-center justify-start pl-3"
              style={{
                transform: `rotate(${Math.max(-45, Math.min(45, currentPoint.roll))}deg)`,
              }}
            >
              <span className="text-[9px] font-bold text-white tracking-widest uppercase">
                Hand Handle
              </span>
            </div>

            {/* Motor Pivot Joint */}
            <div className="relative z-10 w-9 h-9 rounded-full bg-emerald-600 ring-4 ring-white shadow-lg flex items-center justify-center text-white text-xs font-bold">
              <Zap className="w-4 h-4 fill-white" />
            </div>

            {/* Spoon Bowl (Active Counter-Stabilized to remain level) */}
            <div
              className="absolute right-6 origin-left transition-transform duration-100 flex items-center"
              style={{
                transform: `rotate(${Math.max(-15, Math.min(15, netBowlRoll))}deg)`,
              }}
            >
              <div className="h-3 w-16 bg-slate-400 rounded-l-md"></div>
              {/* Spoon Head Bowl */}
              <div className="w-16 h-10 rounded-r-full rounded-l-2xl bg-gradient-to-tr from-emerald-100 via-teal-50 to-white border-2 border-emerald-500 shadow-md flex items-center justify-center relative">
                {/* Food contents remaining level */}
                <div className="w-8 h-3 rounded-full bg-amber-400/80 shadow-inner"></div>
                <span className="absolute -top-5 text-[10px] font-bold text-emerald-700 bg-white px-1.5 py-0.5 rounded-full border border-emerald-200 shadow-xs">
                  Stable Bowl
                </span>
              </div>
            </div>
          </div>

          {/* Real-time Angle Indicators */}
          <div className="flex items-center justify-between w-full mt-4 pt-3 border-t border-slate-200/80 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
              <span className="text-slate-500">Hand Tilt:</span>
              <span className="font-bold text-slate-800">{currentPoint.roll}°</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span className="text-slate-500">Servo Correction:</span>
              <span className="font-bold text-emerald-600">
                {motorXCorrection > 0 ? `+${motorXCorrection}` : motorXCorrection}°
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
              <span className="text-slate-500">Residual Bowl Tilt:</span>
              <span className="font-bold text-teal-700">{netBowlRoll}°</span>
            </div>
          </div>
        </div>

        {/* Telemetry Telemetry Gauges */}
        <div className="lg:col-span-5 space-y-3">
          {/* Servo Motor Status */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-emerald-600" />
                Servo Motors Telemetry
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                Packet #{currentPoint.id} • {currentPoint.formattedTime}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <div className="p-2.5 bg-white rounded-xl border border-slate-200/60 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span>Motor X:</span>
                  <span className="font-bold text-slate-900">{currentPoint.servoX}°</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{ width: `${(currentPoint.servoX / 180) * 100}%` }}
                  />
                </div>
                <span className="text-[9px] text-slate-400 block mt-1">
                  Deviation: {currentPoint.servoXDev}°
                </span>
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-slate-200/60 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span>Motor Y:</span>
                  <span className="font-bold text-slate-900">{currentPoint.servoY}°</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all"
                    style={{ width: `${(currentPoint.servoY / 180) * 100}%` }}
                  />
                </div>
                <span className="text-[9px] text-slate-400 block mt-1">
                  Deviation: {currentPoint.servoYDev}°
                </span>
              </div>
            </div>
          </div>

          {/* Quick Slider for scrubbing */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-slate-600">
                Scrub Sensor Timeline
              </span>
              <span className="text-[11px] font-mono text-emerald-600 font-bold">
                {currentIndex + 1} / {data.length}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max={Math.max(0, data.length - 1)}
              value={currentIndex}
              onChange={(e) => {
                setIsPlaying(false);
                setCurrentIndex(Number(e.target.value));
              }}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
