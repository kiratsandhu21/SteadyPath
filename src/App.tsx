import React, { useState, useEffect, useRef, useCallback } from 'react';
import defaultCsvData from './assets/sensor_data.csv?raw';
import {
  fetchSensorData,
  parseSensorCSV,
  parseSensorCSVSync,
  processSensorDataset,
  calculateStabilityScore,
  DashboardMetrics,
  MealSession,
  RawSensorRow,
  EnrichedDataPoint,
} from './utils/sensorData';
import { useLiveTelemetry } from './utils/useLiveTelemetry';
import { Navbar, NavTab } from './components/Navbar';
import { KpiCards } from './components/KpiCards';
import { SessionStatusModule } from './components/SessionStatusModule';
import { TremorTrendChart } from './components/TremorTrendChart';
import { TremorProgressModule } from './components/TremorProgressModule';
import { SpoonStabilizerWidget } from './components/SpoonStabilizerWidget';
import { ProgressView } from './components/ProgressView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { RawDataModal } from './components/RawDataModal';
import {
  Loader2,
  AlertCircle,
  Database,
  CheckCircle2,
} from 'lucide-react';

// Immediate synchronous computation from bundled sensor data so first render is instant and never blank
const getInitialMetrics = (): DashboardMetrics | null => {
  try {
    const rows = parseSensorCSVSync(defaultCsvData);
    return processSensorDataset(rows);
  } catch (e) {
    console.error('Error pre-computing sensor dataset:', e);
    return null;
  }
};

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<NavTab>('Dashboard');
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(getInitialMetrics);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);
  const [isRawModalOpen, setIsRawModalOpen] = useState<boolean>(false);
  const [livePoint, setLivePoint] = useState<EnrichedDataPoint | null>(null);

  // Buffer of recent points to compute rolling variance smoothly
  const rollingWindowRef = useRef<{ roll: number; pitch: number }[]>([]);

  // Real-time live packet processor from ESP32
  const handleLivePacket = useCallback((raw: RawSensorRow) => {
    const win = rollingWindowRef.current;
    win.push({ roll: raw.roll, pitch: raw.pitch });
    if (win.length > 8) win.shift();

    const rollMean = win.reduce((s, p) => s + p.roll, 0) / win.length;
    const rollVar = win.reduce((s, p) => s + Math.pow(p.roll - rollMean, 2), 0) / win.length;
    const rollStd = Math.sqrt(rollVar);

    const pitchMean = win.reduce((s, p) => s + p.pitch, 0) / win.length;
    const pitchVar = win.reduce((s, p) => s + Math.pow(p.pitch - pitchMean, 2), 0) / win.length;
    const pitchStd = Math.sqrt(pitchVar);

    const combinedStd = Math.sqrt((Math.pow(rollStd, 2) + Math.pow(pitchStd, 2)) / 2);
    const score = calculateStabilityScore(rollStd, pitchStd);

    const isSpike = Math.abs(raw.roll) > 45 || Math.abs(raw.pitch) > 45;
    const servoXVal = raw.servoX ?? 90;
    const servoYVal = raw.servoY ?? 90;
    const servoXDev = Math.abs(servoXVal - 90);
    const servoYDev = Math.abs(servoYVal - 90);
    const totalServoComp = Math.sqrt(Math.pow(servoXDev, 2) + Math.pow(servoYDev, 2));

    const date = new Date(raw.timestamp || Date.now());
    const hours = String(date.getHours()).padStart(2, '0');
    const mins = String(date.getMinutes()).padStart(2, '0');
    const secs = String(date.getSeconds()).padStart(2, '0');
    const formattedTime = `${hours}:${mins}:${secs}`;

    const enriched: EnrichedDataPoint = {
      id: Date.now(),
      timestamp: raw.timestamp,
      formattedTime,
      date,
      roll: raw.roll,
      pitch: raw.pitch,
      yaw: raw.yaw,
      gyroX: raw.gyroX ?? 0,
      gyroY: raw.gyroY ?? 0,
      gyroZ: raw.gyroZ ?? 0,
      accelX: raw.accelX ?? 0,
      accelY: raw.accelY ?? 0,
      accelZ: raw.accelZ ?? 0,
      temperature: raw.temperature ?? 0,
      servoX: servoXVal,
      servoY: servoYVal,
      rollVariance: Number(rollVar.toFixed(2)),
      pitchVariance: Number(pitchVar.toFixed(2)),
      combinedStdDev: Number(combinedStd.toFixed(2)),
      stabilityScore: score,
      tremorIntensity: Number((Math.abs(raw.yaw)).toFixed(1)),
      isSpike,
      servoXDev: Number(servoXDev.toFixed(1)),
      servoYDev: Number(servoYDev.toFixed(1)),
      totalServoComp: Number(totalServoComp.toFixed(1)),
      sessionId: 999, // Active Live Stream Session
    };

    setLivePoint(enriched);

    // Append to active chart data (keep latest 300 points for 60fps rendering)
    setMetrics((prev) => {
      if (!prev) return null;
      const newTrend = [...prev.trendChartData, enriched];
      const cappedTrend = newTrend.length > 300 ? newTrend.slice(newTrend.length - 300) : newTrend;
      const newTotalSpikes = prev.tremorEventsToday + (isSpike ? 1 : 0);

      return {
        ...prev,
        totalSamples: prev.totalSamples + 1,
        trendChartData: cappedTrend,
        tremorEventsToday: newTotalSpikes,
        overallStabilityScore: Number(((prev.overallStabilityScore * 0.95) + (score * 0.05)).toFixed(1)),
        avgServoCompensation: Number(((prev.avgServoCompensation * 0.95) + (totalServoComp * 0.05)).toFixed(1)),
      };
    });
  }, []);

  const {
    status: liveStatus,
    isLive,
    streamHz,
    packetsCount: livePacketsCount,
    reconnect: reconnectLive,
  } = useLiveTelemetry({
    onPacket: handleLivePacket,
  });

  // Load sensor_data.csv on mount or refresh
  const loadData = async (url = '/sensor_data.csv') => {
    setIsLoading(true);
    setError(null);
    try {
      const rows = await fetchSensorData(url);
      const computed = processSensorDataset(rows);
      setMetrics(computed);
    } catch (err: any) {
      console.error('Error loading sensor data:', err);
      if (!metrics) {
        setError(
          'Unable to load sensor_data.csv automatically. You can upload the local CSV directly using the "Load CSV" button.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle custom file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const rows = await parseSensorCSV(text);
        const computed = processSensorDataset(rows);
        setMetrics(computed);
        setSelectedSessionId(null);
        setError(null);
      } catch (err: any) {
        console.error('Failed to parse uploaded CSV:', err);
        setError('Failed to parse uploaded CSV file. Please verify column format.');
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased font-sans selection:bg-emerald-100 selection:text-emerald-900 flex flex-col">
      {/* 1. Top Navigation */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onRefreshData={() => loadData()}
        onFileUpload={handleFileUpload}
        tremorEventsCount={metrics?.tremorEventsToday || 0}
        isLoading={isLoading}
        liveStatus={liveStatus}
        streamHz={streamHz}
        livePacketsCount={livePacketsCount}
        onReconnect={reconnectLive}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Loading Spinner */}
        {isLoading && !metrics && (
          <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
            <p className="text-sm font-semibold text-slate-600">
              Reading and processing sensor_data.csv telemetry...
            </p>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start justify-between text-xs">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm">Data Loading Notice</p>
                <p className="mt-1 text-slate-600">{error}</p>
              </div>
            </div>
            <label className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl cursor-pointer transition-colors">
              Browse CSV
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        )}

        {/* Tab 1: DASHBOARD VIEW */}
        {metrics && currentTab === 'Dashboard' && (
          <div className="space-y-8">
            {/* Patient & Device Status Greeting Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    SteadyPath Monitor
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Real-Time Telemetry
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-medium">
                  Continuous IMU tremor variance & active servo compensation for self-stabilizing spoon
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsRawModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-xs transition-all cursor-pointer"
                >
                  <Database className="w-4 h-4 text-slate-500" />
                  <span>Inspect Raw Feed</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-[10px] font-mono font-bold text-slate-600">
                    {metrics.totalSamples}
                  </span>
                </button>
              </div>
            </div>

            {/* 2. Top Row: KPI Cards */}
            <section aria-label="Key Performance Indicators">
              <KpiCards metrics={metrics} />
            </section>

            {/* Main Visualizations Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* 4. Tremor Trend Chart (Main Visualization) - 8 Cols */}
              <div className="lg:col-span-8">
                <TremorTrendChart
                  data={metrics.trendChartData}
                  sessions={metrics.sessions}
                  selectedSessionId={selectedSessionId}
                  onSelectSession={setSelectedSessionId}
                  isLive={isLive}
                />
              </div>

              {/* 3. Session Status Module - 4 Cols */}
              <div className="lg:col-span-4 h-full">
                <SessionStatusModule
                  sessionStatus={metrics.sessionStatus}
                  sessions={metrics.sessions}
                  selectedSessionId={selectedSessionId}
                  onSelectSession={setSelectedSessionId}
                />
              </div>
            </div>

            {/* Active Spoon Physical Stabilizer Widget */}
            <section aria-label="Spoon Stabilization Simulator">
              <SpoonStabilizerWidget
                data={metrics.trendChartData}
                livePoint={livePoint}
                isLive={isLive}
              />
            </section>

            {/* 5. Tremor Progress Module (Morning, Afternoon, Evening) */}
            <section aria-label="Mealtime Progress Module">
              <TremorProgressModule
                progressList={metrics.timeOfDayProgress}
                sessions={metrics.sessions}
              />
            </section>
          </div>
        )}

        {/* Tab 2: PROGRESS VIEW */}
        {metrics && currentTab === 'Progress' && (
          <ProgressView metrics={metrics} />
        )}

        {/* Tab 3: REPORTS VIEW */}
        {metrics && currentTab === 'Reports' && (
          <ReportsView metrics={metrics} />
        )}

        {/* Tab 4: SETTINGS VIEW */}
        {metrics && currentTab === 'Settings' && (
          <SettingsView />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200/80 bg-white py-6 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">SteadyPath Prototype</span>
            <span>•</span>
            <span>Self-Stabilizing Spoon for Parkinson's Care</span>
          </div>
          <p>© 2026 SteadyPath Biomedical. Driven by sensor_data.csv IMU & Servo logs.</p>
        </div>
      </footer>

      {/* Raw Data Modal */}
      {metrics && (
        <RawDataModal
          isOpen={isRawModalOpen}
          onClose={() => setIsRawModalOpen(false)}
          points={metrics.trendChartData}
        />
      )}
    </div>
  );
};

export default App;
