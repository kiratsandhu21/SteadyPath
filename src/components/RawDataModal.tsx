import React, { useState } from 'react';
import { X, Download, Search, Filter, Database, Check } from 'lucide-react';
import { EnrichedDataPoint } from '../utils/sensorData';

interface RawDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  points: EnrichedDataPoint[];
}

export const RawDataModal: React.FC<RawDataModalProps> = ({ isOpen, onClose, points }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSpikesOnly, setFilterSpikesOnly] = useState(false);

  if (!isOpen) return null;

  const filtered = points.filter((p) => {
    if (filterSpikesOnly && !p.isSpike) return false;
    if (searchTerm && !p.timestamp.includes(searchTerm) && !p.formattedTime.includes(searchTerm)) {
      return false;
    }
    return true;
  });

  const exportCSV = () => {
    const headers = 'timestamp,roll,pitch,yaw,servoX,servoY,rollVariance,pitchVariance,stabilityScore,servoXDev,servoYDev\n';
    const rows = filtered
      .map(
        (p) =>
          `${p.timestamp},${p.roll},${p.pitch},${p.yaw},${p.servoX},${p.servoY},${p.rollVariance},${p.pitchVariance},${p.stabilityScore},${p.servoXDev},${p.servoYDev}`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'steadypath_processed_metrics.csv';
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-700">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Raw IMU & Servo Sensor Feed</h3>
              <p className="text-xs text-slate-400 font-medium">
                Showing {filtered.length} of {points.length} samples parsed from sensor_data.csv
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Action Bar */}
        <div className="p-4 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-1 max-w-sm">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search timestamp or time (HH:MM:SS)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterSpikesOnly(!filterSpikesOnly)}
              className={`px-3 py-1.5 rounded-xl font-semibold border transition-all cursor-pointer ${
                filterSpikesOnly
                  ? 'bg-rose-50 text-rose-700 border-rose-300'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Filter Spikes ({'>'}45°) Only
            </button>
            <button
              onClick={exportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Table
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-auto flex-1 p-4">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-50 text-slate-500 font-semibold sticky top-0 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Roll (°)</th>
                <th className="py-2.5 px-3">Pitch (°)</th>
                <th className="py-2.5 px-3">Yaw (°)</th>
                <th className="py-2.5 px-3">ServoX (°)</th>
                <th className="py-2.5 px-3">ServoY (°)</th>
                <th className="py-2.5 px-3">Roll Var</th>
                <th className="py-2.5 px-3">Pitch Var</th>
                <th className="py-2.5 px-3">Stability</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filtered.slice(0, 150).map((pt) => (
                <tr key={pt.id} className="hover:bg-slate-50/80">
                  <td className="py-2 px-3 text-slate-400">{pt.id}</td>
                  <td className="py-2 px-3 font-sans text-slate-900 font-medium">
                    {pt.timestamp}
                  </td>
                  <td className="py-2 px-3">{pt.roll}</td>
                  <td className="py-2 px-3">{pt.pitch}</td>
                  <td className="py-2 px-3">{pt.yaw}</td>
                  <td className="py-2 px-3 text-emerald-600 font-bold">{pt.servoX}</td>
                  <td className="py-2 px-3 text-amber-600 font-bold">{pt.servoY}</td>
                  <td className="py-2 px-3 text-indigo-600">{pt.rollVariance}</td>
                  <td className="py-2 px-3 text-teal-600">{pt.pitchVariance}</td>
                  <td className="py-2 px-3 font-sans font-bold text-emerald-600">
                    {pt.stabilityScore}%
                  </td>
                  <td className="py-2 px-3">
                    {pt.isSpike ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        Spike
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[10px]">Normal</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length > 150 && (
            <p className="text-center text-xs text-slate-400 py-3 italic">
              Showing first 150 rows in view. Use Export Table to download complete {filtered.length} rows.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
