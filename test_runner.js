import fs from 'fs';
import Papa from 'papaparse';

// Manually copy the logic since we want to run in raw Node (no TS setup required for quick test)

export const THRESHOLDS = {
  stableMax: 20,
  moderateMax: 50,
};

export const CONFIG = {
  EXCLUDE_CALIBRATION: true,
  SESSION_GAP_MS: 10000,
  SMOOTHING_WINDOW: 5,
};

function getBand(tilt) {
  if (tilt <= THRESHOLDS.stableMax) return 'stable';
  if (tilt <= THRESHOLDS.moderateMax) return 'moderate';
  return 'severe';
}

function getTimeOfDay(hour) {
  if (hour >= 5 && hour < 12) return 'Morning';
  if (hour >= 12 && hour < 17) return 'Afternoon';
  return 'Evening';
}

function mean(arr) {
  if (arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function p90(arr) {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.floor(sorted.length * 0.9);
  return sorted[idx];
}

function smoothData(data, windowSize) {
  const result = [];
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const window = data.slice(start, i + 1);
    result.push(mean(window));
  }
  return result;
}

function processSessions(raw) {
  if (raw.length === 0) return [];
  const sorted = [...raw].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const sessions = [];
  let currentSession = [];
  let lastTime = 0;

  for (const row of sorted) {
    if (!row.timestamp || isNaN(row.roll) || isNaN(row.pitch)) continue;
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

  const result = [];
  let totalSamples = 0;
  let stableTotal = 0;
  let moderateTotal = 0;
  let severeTotal = 0;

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
        stableTotal++;
        consecutiveModerateSevere = 0;
      } else {
        if (sess[j].band === 'moderate') moderateTotal++;
        if (sess[j].band === 'severe') severeTotal++;
        consecutiveModerateSevere++;
        if (consecutiveModerateSevere === 2) {
          eventsCount++;
        }
      }
    }

    if (CONFIG.EXCLUDE_CALIBRATION && maxTilt < 5) {
      continue;
    }

    totalSamples += sess.length;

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
      timeOfDay: getTimeOfDay(sess[0].date.getHours()),
      eventsCount
    });
  }

  return { sessions: result, totalSamples, stableTotal, moderateTotal, severeTotal, rawSessionsCount: sessions.length };
}

const csvString = fs.readFileSync('public/sensor_data.csv', 'utf8');
Papa.parse(csvString, {
  header: true,
  dynamicTyping: true,
  skipEmptyLines: true,
  complete: (results) => {
    const data = processSessions(results.data);
    console.log("Raw Sessions Count:", data.rawSessionsCount);
    console.log("Filtered Sessions:", data.sessions.length);
    console.log("Total Samples (Filtered):", data.totalSamples);
    console.log("Stable %:", (data.stableTotal / data.totalSamples) * 100);
    console.log("Moderate %:", (data.moderateTotal / data.totalSamples) * 100);
    console.log("Severe %:", (data.severeTotal / data.totalSamples) * 100);
  }
});
