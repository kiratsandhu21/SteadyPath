import Papa from 'papaparse';
import defaultCsvData from '../assets/sensor_data.csv?raw';

export const THRESHOLDS = {
  stableMax: 20,
  moderateMax: 50,
};

export const CONFIG = {
  EXCLUDE_CALIBRATION: true,
  SESSION_GAP_MS: 10000,
  SMOOTHING_WINDOW: 5,
};

export type TremorBand = 'stable' | 'moderate' | 'severe';
export type TimeOfDay = 'Morning' | 'Afternoon' | 'Evening';

export interface RawSample {
  timestamp: string;
  roll: number;
  pitch: number;
  yaw: number;
  servoX: number;
  servoY: number;
}

export interface ProcessedSample {
  date: Date;
  tilt: number;
  tiltSmooth: number;
  band: TremorBand;
  score: number;
}

export interface Session {
  id: string;
  start: Date;
  end: Date;
  durationSec: number;
  meanTilt: number;
  p90Tilt: number;
  maxTilt: number;
  stabilityPct: number;
  label: TremorBand;
  timeOfDay: TimeOfDay;
  samples: ProcessedSample[];
  eventsCount: number;
}

export interface DailySummary {
  dateStr: string;
  sessions: Session[];
  eventsCount: number;
  meanIntensity: number;
  meanStability: number;
}

function getBand(tilt: number): TremorBand {
  if (tilt <= THRESHOLDS.stableMax) return 'stable';
  if (tilt <= THRESHOLDS.moderateMax) return 'moderate';
  return 'severe';
}

function getTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 12) return 'Morning';
  if (hour >= 12 && hour < 17) return 'Afternoon';
  return 'Evening';
}

function mean(arr: number[]): number {
  if (arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function p90(arr: number[]): number {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.floor(sorted.length * 0.9);
  return sorted[idx];
}

function smoothData(data: number[], windowSize: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const window = data.slice(start, i + 1);
    result.push(mean(window));
  }
  return result;
}

export function parseCSV(csvString: string): Promise<RawSample[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<RawSample>(csvString, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        let badCount = 0;
        const valid = results.data.filter(row => {
          if (!row.timestamp || isNaN(row.roll) || isNaN(row.pitch)) {
            badCount++;
            return false;
          }
          return true;
        });
        if (badCount > 0) {
          console.warn(`Skipped ${badCount} invalid rows.`);
        }
        resolve(valid);
      },
      error: (error: any) => reject(error)
    });
  });
}

export async function fetchAndParseCSV(url: string): Promise<RawSample[]> {
  try {
    const response = await fetch(url);
    if (response.ok) {
      const text = await response.text();
      const valid = await parseCSV(text);
      if (valid && valid.length > 0) return valid;
    }
  } catch (err) {
    console.warn(`Fetch from ${url} failed, using embedded fallback telemetry:`, err);
  }
  if (defaultCsvData) {
    return parseCSV(defaultCsvData);
  }
  return [];
}

export function processSessions(raw: RawSample[]): Session[] {
  if (raw.length === 0) return [];

  // Sort chronologically
  const sorted = [...raw].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const sessions: ProcessedSample[][] = [];
  let currentSession: ProcessedSample[] = [];
  let lastTime = 0;

  for (const row of sorted) {
    const time = new Date(row.timestamp).getTime();
    const tilt = Math.sqrt(row.roll ** 2 + row.pitch ** 2);

    if (currentSession.length > 0 && (time - lastTime) > CONFIG.SESSION_GAP_MS) {
      sessions.push(currentSession);
      currentSession = [];
    }

    currentSession.push({
      date: new Date(time),
      tilt,
      tiltSmooth: 0,
      band: 'stable',
      score: 0
    });
    lastTime = time;
  }
  if (currentSession.length > 0) sessions.push(currentSession);

  const result: Session[] = [];

  for (let i = 0; i < sessions.length; i++) {
    const sess = sessions[i];
    const tilts = sess.map(s => s.tilt);
    const smoothed = smoothData(tilts, CONFIG.SMOOTHING_WINDOW);

    let maxTilt = 0;
    let stableCount = 0;
    let eventsCount = 0;
    let consecutiveModerateSevere = 0;

    for (let j = 0; j < sess.length; j++) {
      const sm = smoothed[j];
      sess[j].tiltSmooth = sm;
      sess[j].band = getBand(sm);
      sess[j].score = Math.min(10, sm / 10);

      if (sm > maxTilt) maxTilt = sm;
      if (sess[j].band === 'stable') {
        stableCount++;
        consecutiveModerateSevere = 0;
      } else {
        consecutiveModerateSevere++;
        if (consecutiveModerateSevere === 2) {
          eventsCount++; // Register event on 2nd sample of run
        }
      }
    }

    if (CONFIG.EXCLUDE_CALIBRATION && maxTilt < 5) {
      continue;
    }

    const meanT = mean(smoothed);
    const p90T = p90(smoothed);
    const duration = (sess[sess.length - 1].date.getTime() - sess[0].date.getTime()) / 1000;

    result.push({
      id: `sess-${sess[0].date.getTime()}`,
      start: sess[0].date,
      end: sess[sess.length - 1].date,
      durationSec: duration,
      meanTilt: meanT,
      p90Tilt: p90T,
      maxTilt: maxTilt,
      stabilityPct: (stableCount / sess.length) * 100,
      label: getBand(meanT),
      timeOfDay: getTimeOfDay(sess[0].date.getUTCHours()),
      samples: sess,
      eventsCount
    });
  }

  return result;
}

export function aggregateDaily(sessions: Session[]): DailySummary[] {
  const map = new Map<string, Session[]>();
  for (const s of sessions) {
    const dateStr = s.start.toISOString().split('T')[0];
    if (!map.has(dateStr)) map.set(dateStr, []);
    map.get(dateStr)!.push(s);
  }

  const result: DailySummary[] = [];
  for (const [dateStr, daySessions] of Array.from(map.entries()).sort((a,b) => a[0].localeCompare(b[0]))) {
    const totalEvents = daySessions.reduce((acc, s) => acc + s.eventsCount, 0);
    const meanIntensity = mean(daySessions.map(s => Math.min(10, s.meanTilt / 10)));
    const meanStability = mean(daySessions.map(s => s.stabilityPct));

    result.push({
      dateStr,
      sessions: daySessions,
      eventsCount: totalEvents,
      meanIntensity,
      meanStability
    });
  }

  return result;
}

// Memoize state so SPA transitions don't re-fetch/re-parse unnecessarily
let _memoRaw: RawSample[] | null = null;
let _memoSessions: Session[] | null = null;
let _memoDaily: DailySummary[] | null = null;

export async function getDashboardData(csvUrl: string) {
  if (!_memoRaw) {
    _memoRaw = await fetchAndParseCSV(csvUrl);
    _memoSessions = processSessions(_memoRaw);
    _memoDaily = aggregateDaily(_memoSessions);
  }
  return {
    raw: _memoRaw,
    sessions: _memoSessions,
    daily: _memoDaily
  };
}
