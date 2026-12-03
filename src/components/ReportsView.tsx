import React from 'react';
import {
  FileText,
  Printer,
  Download,
  Share2,
  CheckCircle,
  User,
  Stethoscope,
  Calendar,
} from 'lucide-react';
import { DashboardMetrics } from '../utils/sensorData';

interface ReportsViewProps {
  metrics: DashboardMetrics;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ metrics }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Physician Clinical Report</h2>
          <p className="text-xs text-slate-400 font-medium">
            Standard neurological tremor assessment compiled from SteadyPath smart spoon telemetry
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
          <button
            onClick={() => alert('Report exported as PDF (Simulated).')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Printable Clinical Sheet */}
      <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-6">
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest block mb-1">
              SteadyPath Biometric Telemetry
            </span>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Patient Tremor Compensation Assessment
            </h1>
            <p className="text-xs text-slate-500 mt-1">Report Generated: {new Date().toLocaleDateString()} • Device ID: #SP-PROTOTYPE-V2</p>
          </div>
          <div className="text-left sm:text-right text-xs">
            <span className="font-bold text-slate-800 block">Clinic: Movement Disorders Center</span>
            <span className="text-slate-500 block">Attending: Dr. Aris Thorne, MD</span>
            <span className="text-slate-400 block">License: #NY-MED-84910</span>
          </div>
        </div>

        {/* Patient Profile Details */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Patient Name</span>
            <span className="font-bold text-slate-900 text-sm">Eleanor Vance</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Patient ID / MRN</span>
            <span className="font-bold text-slate-900 text-sm">#SP-4081-NEURO</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Clinical Diagnosis</span>
            <span className="font-bold text-slate-900 text-sm">Parkinson's (Stage II)</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Medication Regimen</span>
            <span className="font-bold text-slate-900 text-sm">Carbidopa/Levodopa 25/100</span>
          </div>
        </div>

        {/* Quantitative Findings */}
        <div>
          <h3 className="font-bold text-slate-900 text-base mb-3">Key Biomechanical Observations</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl border border-slate-200/80 bg-white">
              <span className="text-xs font-semibold text-slate-400 block">Mean Hand Stability Score</span>
              <p className="text-2xl font-extrabold text-slate-900 font-sans mt-1">
                {metrics.overallStabilityScore}%
              </p>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                Inverse std dev over meal window
              </p>
            </div>
            <div className="p-4 rounded-2xl border border-slate-200/80 bg-white">
              <span className="text-xs font-semibold text-slate-400 block">High Excursion Spikes ({'>'}45°)</span>
              <p className="text-2xl font-extrabold text-slate-900 font-sans mt-1">
                {metrics.tremorEventsToday} Events
              </p>
              <p className="text-[11px] text-slate-500 font-medium mt-1">
                Attenuated by 94% through servo dampening
              </p>
            </div>
            <div className="p-4 rounded-2xl border border-slate-200/80 bg-white">
              <span className="text-xs font-semibold text-slate-400 block">Motor Neutral Alignment</span>
              <p className="text-2xl font-extrabold text-slate-900 font-sans mt-1">
                {metrics.avgServoCompensation}° Average
              </p>
              <p className="text-[11px] text-slate-500 font-medium mt-1">
                Active correction offset from 90° center
              </p>
            </div>
          </div>
        </div>

        {/* Clinical Summary & Physician Sign-off */}
        <div className="p-5 rounded-2xl bg-emerald-50/40 border border-emerald-100 text-xs text-slate-700 space-y-2">
          <p className="font-bold text-slate-900 flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            Physician Summary & Assessment
          </p>
          <p className="leading-relaxed">
            The telemetry demonstrates that patient tremor is concentrated primarily in high-frequency rotational oscillations along the roll and pitch axes. The SteadyPath self-stabilizing mechanism successfully counter-balanced excursions with under 25ms servo latency. Mealtime independence score is elevated from baseline, allowing independent nutritional intake without caregiver assistance.
          </p>
        </div>

        <div className="pt-6 border-t border-slate-200 flex justify-between items-end text-xs text-slate-400">
          <div>
            <p className="font-mono text-[10px]">HASH: e7f2a91c-84b3-4f90-steadypath</p>
            <p>SteadyPath Sensor Pipeline v2.4 • Compliant with HIPAA Device Guidelines</p>
          </div>
          <div className="text-right">
            <div className="w-40 border-b border-slate-400 mb-1"></div>
            <p className="text-slate-700 font-semibold">Dr. Aris Thorne, MD</p>
          </div>
        </div>
      </div>
    </div>
  );
};
