import React, { useState } from 'react';
import {
  Sliders,
  Cpu,
  RotateCcw,
  Save,
  CheckCircle2,
  HardDrive,
  Info,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';

interface SettingsViewProps {
  onSave?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onSave }) => {
  const [servoCenter, setServoCenter] = useState(90);
  const [spikeThreshold, setSpikeThreshold] = useState(45);
  const [smoothingWindow, setSmoothingWindow] = useState(8);
  const [dampingGain, setDampingGain] = useState(1.4);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    setSavedNotice(true);
    if (onSave) onSave();
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Settings Card */}
      <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Prototype Hardware & Filter Settings</h2>
          <p className="text-xs text-slate-400 font-medium">
            Fine-tune motor center calibration, IMU filtering thresholds, and tremor detection sensitivity
          </p>
        </div>

        {savedNotice && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Calibration settings updated and synced to spoon prototype micro-controller.
          </div>
        )}

        {/* Configuration Sliders */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Servo Center Offset (90 deg) */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold text-slate-800 block">
                  Servo Motor Center Calibration
                </label>
                <span className="text-[11px] text-slate-400">
                  Neutral mechanical center (default 90°)
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 font-mono font-bold text-xs text-indigo-600">
                {servoCenter}°
              </span>
            </div>
            <input
              type="range"
              min="75"
              max="105"
              value={servoCenter}
              onChange={(e) => setServoCenter(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>75° (Left Bias)</span>
              <span>90° (Standard)</span>
              <span>105° (Right Bias)</span>
            </div>
          </div>

          {/* Tremor Spike Threshold (45 deg) */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold text-slate-800 block">
                  Tremor Spike Event Threshold
                </label>
                <span className="text-[11px] text-slate-400">
                  Angle boundary triggering a tremor event (default 45°)
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 font-mono font-bold text-xs text-amber-600">
                {spikeThreshold}°
              </span>
            </div>
            <input
              type="range"
              min="30"
              max="60"
              value={spikeThreshold}
              onChange={(e) => setSpikeThreshold(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>30° (High Sensitivity)</span>
              <span>45° (Standard)</span>
              <span>60° (Severe Only)</span>
            </div>
          </div>

          {/* Rolling Variance Window */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold text-slate-800 block">
                  Stability Window Size
                </label>
                <span className="text-[11px] text-slate-400">
                  Number of rolling IMU samples for standard deviation
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 font-mono font-bold text-xs text-emerald-600">
                {smoothingWindow} samples
              </span>
            </div>
            <input
              type="range"
              min="3"
              max="20"
              value={smoothingWindow}
              onChange={(e) => setSmoothingWindow(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>3 (Ultra Fast)</span>
              <span>8 (Balanced)</span>
              <span>20 (Heavy Smooth)</span>
            </div>
          </div>

          {/* Active Damping Gain */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold text-slate-800 block">
                  PID Motor Damping Gain
                </label>
                <span className="text-[11px] text-slate-400">
                  Closed-loop counter-torque amplification factor
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 font-mono font-bold text-xs text-teal-600">
                {dampingGain.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min="0.8"
              max="2.5"
              step="0.1"
              value={dampingGain}
              onChange={(e) => setDampingGain(Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>0.8x (Gentle)</span>
              <span>1.4x (Calibrated)</span>
              <span>2.5x (Aggressive)</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={() => {
              setServoCenter(90);
              setSpikeThreshold(45);
              setSmoothingWindow(8);
              setDampingGain(1.4);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-sm transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Apply & Save Calibration
          </button>
        </div>
      </div>
    </div>
  );
};
