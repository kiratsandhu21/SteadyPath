import { describe, it, expect } from 'vitest';
import { processSessions, aggregateDaily, THRESHOLDS, CONFIG } from './tremor';

describe('Tremor Data Pipeline', () => {
  it('processes samples correctly into bands', () => {
    const t = new Date('2024-01-01T10:00:00Z').getTime();
    
    const samples = [];
    
    // Stable samples
    for (let i = 0; i < 5; i++) {
      samples.push({ timestamp: new Date(t + i*200).toISOString(), roll: 10, pitch: 0, yaw: 0, servoX: 90, servoY: 90 });
    }
    // Moderate samples
    for (let i = 0; i < 5; i++) {
      samples.push({ timestamp: new Date(t + 1000 + i*200).toISOString(), roll: 30, pitch: 0, yaw: 0, servoX: 90, servoY: 90 });
    }
    // Severe samples
    for (let i = 0; i < 5; i++) {
      samples.push({ timestamp: new Date(t + 2000 + i*200).toISOString(), roll: 60, pitch: 0, yaw: 0, servoX: 90, servoY: 90 });
    }

    const sessions = processSessions(samples);
    expect(sessions.length).toBe(1);
    
    const sess = sessions[0];
    expect(sess.maxTilt).toBeCloseTo(60);
    expect(sess.eventsCount).toBeGreaterThanOrEqual(1);
    expect(sess.timeOfDay).toBe('Morning');
  });

  it('splits sessions correctly based on SESSION_GAP_MS', () => {
    const t = new Date().getTime();
    const samples = [
      { timestamp: new Date(t).toISOString(), roll: 60, pitch: 0, yaw: 0, servoX: 90, servoY: 90 },
      { timestamp: new Date(t + 200).toISOString(), roll: 60, pitch: 0, yaw: 0, servoX: 90, servoY: 90 },
      { timestamp: new Date(t + 15000).toISOString(), roll: 60, pitch: 0, yaw: 0, servoX: 90, servoY: 90 },
      { timestamp: new Date(t + 15200).toISOString(), roll: 60, pitch: 0, yaw: 0, servoX: 90, servoY: 90 },
    ];

    const sessions = processSessions(samples);
    expect(sessions.length).toBe(2);
  });

  it('drops calibration sessions with max tilt < 5', () => {
    const t = new Date().getTime();
    const samples = [];
    for (let i = 0; i < 10; i++) {
      samples.push({ timestamp: new Date(t + i*200).toISOString(), roll: 3, pitch: 3, yaw: 0, servoX: 90, servoY: 90 }); 
    }

    const sessions = processSessions(samples);
    expect(sessions.length).toBe(0);
  });
});
