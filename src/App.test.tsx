import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { processSensorDataset, RawSensorRow } from './utils/sensorData';
import { KpiCards } from './components/KpiCards';
import { Navbar } from './components/Navbar';
import { SessionStatusModule } from './components/SessionStatusModule';
import { TremorTrendChart } from './components/TremorTrendChart';
import { SpoonStabilizerWidget } from './components/SpoonStabilizerWidget';
import { TremorProgressModule } from './components/TremorProgressModule';
import { ProgressView } from './components/ProgressView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import fs from 'fs';
import Papa from 'papaparse';

describe('App and Components Rendering', () => {
  it('renders initial App state without throwing', () => {
    const html = renderToString(<App />);
    expect(html).toContain('SteadyPath');
  });

  it('renders all components with processed sensor data', () => {
    const csv = fs.readFileSync('public/sensor_data.csv', 'utf8');
    const parsed = Papa.parse(csv, { header: true, dynamicTyping: true, skipEmptyLines: true });
    const rows = parsed.data as RawSensorRow[];
    const metrics = processSensorDataset(rows);

    expect(metrics).toBeDefined();

    // Test rendering each component
    const kpiHtml = renderToString(<KpiCards metrics={metrics} />);
    expect(kpiHtml).toBeDefined();

    const sessionHtml = renderToString(
      <SessionStatusModule
        sessionStatus={metrics.sessionStatus}
        sessions={metrics.sessions}
        selectedSessionId={null}
        onSelectSession={() => {}}
      />
    );
    expect(sessionHtml).toBeDefined();

    const chartHtml = renderToString(
      <TremorTrendChart
        data={metrics.trendChartData}
        sessions={metrics.sessions}
        selectedSessionId={null}
        onSelectSession={() => {}}
      />
    );
    expect(chartHtml).toBeDefined();

    const spoonHtml = renderToString(<SpoonStabilizerWidget data={metrics.trendChartData} />);
    expect(spoonHtml).toBeDefined();

    const progressModHtml = renderToString(
      <TremorProgressModule progressList={metrics.timeOfDayProgress} sessions={metrics.sessions} />
    );
    expect(progressModHtml).toBeDefined();

    const progressViewHtml = renderToString(<ProgressView metrics={metrics} />);
    expect(progressViewHtml).toBeDefined();

    const reportsHtml = renderToString(<ReportsView metrics={metrics} />);
    expect(reportsHtml).toBeDefined();

    const settingsHtml = renderToString(<SettingsView />);
    expect(settingsHtml).toBeDefined();
  });
});
