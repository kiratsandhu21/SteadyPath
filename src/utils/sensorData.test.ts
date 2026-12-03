import { describe, it, expect } from 'vitest';
import {
  calculateStabilityScore,
  getStabilityCategory,
  processSensorDataset,
  RawSensorRow,
} from './sensorData';

describe('Sensor Data Utilities', () => {
  it('calculates inverse standard deviation stability score correctly', () => {
    // 0 std dev means perfect rock solid stillness -> 100%
    const perfectScore = calculateStabilityScore(0, 0);
    expect(perfectScore).toBe(100);

    // Small std dev (low variance) -> high stability
    const highStability = calculateStabilityScore(2, 2);
    expect(highStability).toBeGreaterThan(80);

    // Large std dev (high tremor variance) -> lower stability
    const lowStability = calculateStabilityScore(35, 40);
    expect(lowStability).toBeLessThan(50);
    expect(highStability).toBeGreaterThan(lowStability);
  });

  it('correctly categorizes stability into bands', () => {
    expect(getStabilityCategory(85)).toBe('Stable');
    expect(getStabilityCategory(55)).toBe('Moderate');
    expect(getStabilityCategory(25)).toBe('Severe');
  });

  it('processes raw rows into sessions, spikes, and servo compensation', () => {
    const mockRows: RawSensorRow[] = [
      // Session 1: Calm
      { timestamp: '2026-10-07 10:00:00.000', roll: 1.0, pitch: 1.2, yaw: 0.1, servoX: 91, servoY: 89 },
      { timestamp: '2026-10-07 10:00:00.500', roll: 1.5, pitch: 1.0, yaw: 0.2, servoX: 90, servoY: 90 },
      { timestamp: '2026-10-07 10:00:01.000', roll: 1.2, pitch: 0.8, yaw: 0.1, servoX: 89, servoY: 92 },
      
      // Session 2 after 30s gap: Tremor spike
      { timestamp: '2026-10-07 10:01:00.000', roll: 52.0, pitch: 48.0, yaw: 10.0, servoX: 35, servoY: 130 },
      { timestamp: '2026-10-07 10:01:00.500', roll: 60.0, pitch: 55.0, yaw: 18.0, servoX: 25, servoY: 140 },
    ];

    const metrics = processSensorDataset(mockRows);
    expect(metrics.totalMealSessions).toBe(2);
    expect(metrics.sessions.length).toBe(2);
    
    // Check servo compensation deviation from 90
    // 35 has dev 55, 130 has dev 40 -> total servo comp sqrt(55^2+40^2) ~ 68
    expect(metrics.sessions[1].avgServoCompensation).toBeGreaterThan(50);

    // Check spikes (> 45 deg)
    expect(metrics.sessions[1].spikeEventsCount).toBe(2);
  });

  it('successfully processes the actual public/sensor_data.csv file', async () => {
    const fs = await import('fs');
    const { parseSensorCSVSync, processSensorDataset } = await import('./sensorData');
    const csv = fs.readFileSync('public/sensor_data.csv', 'utf8');
    const rows = parseSensorCSVSync(csv);
    expect(rows.length).toBe(1183);
    const m = processSensorDataset(rows);
    expect(m.totalSamples).toBe(1183);
    expect(m.sessions.length).toBeGreaterThan(0);
    expect(m.trendChartData.length).toBe(1183);

    console.log(JSON.stringify({
      totalSamples: m.totalSamples,
      overallStabilityScore: m.overallStabilityScore,
      totalMealSessions: m.totalMealSessions,
      tremorEventsToday: m.tremorEventsToday,
      avgTremorIntensity: m.avgTremorIntensity,
      avgServoCompensation: m.avgServoCompensation,
      sessionStatus: m.sessionStatus,
      timeOfDayProgress: m.timeOfDayProgress,
      sessionCount: m.sessions.length,
      first5Sessions: m.sessions.slice(0, 5).map(s => ({
        id: s.id,
        name: s.name,
        formattedRange: s.formattedRange,
        durationSec: s.durationSec,
        sampleCount: s.sampleCount,
        timeOfDay: s.timeOfDay,
        avgStabilityScore: s.avgStabilityScore,
        stabilityCategory: s.stabilityCategory,
        spikeEventsCount: s.spikeEventsCount
      }))
    }, null, 2));
  });
});
