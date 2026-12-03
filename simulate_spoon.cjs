/**
 * SteadyPath Smart Spoon - Hardware Telemetry Simulator
 * 
 * Simulates an ESP32 sending real-time IMU and servo telemetry at 25 Hz.
 * Used to verify the live dashboard, chart streaming, visualizer, and CSV appending
 * without needing the physical ESP32 powered on.
 * 
 * Usage:
 *   node simulate_spoon.cjs
 */

const http = require('http');

const SERVER_HOST = '127.0.0.1';
const SERVER_PORT = 5001;
const TRANSMIT_RATE_HZ = 25; // 25 packets per second (every 40ms)
const INTERVAL_MS = 1000 / TRANSMIT_RATE_HZ;

let t = 0;
let packetCount = 0;
let spikeCountdown = 60; // Trigger a spike every ~15 seconds

console.log('====================================================');
console.log(' Starting SteadyPath ESP32 Spoon Hardware Simulator');
console.log(` Transmitting to: http://${SERVER_HOST}:${SERVER_PORT}/api/telemetry`);
console.log(` Rate: ${TRANSMIT_RATE_HZ} Hz (${INTERVAL_MS} ms interval)`);
console.log(' Press Ctrl+C to stop simulation.');
console.log('====================================================');

function generateTelemetry() {
  t += 0.04;
  spikeCountdown--;

  // Normal intentional feeding motion (slow 0.2 Hz tilt)
  const intentionalRoll = Math.sin(t * 0.4) * 8.0;
  const intentionalPitch = Math.cos(t * 0.3) * 6.0;

  // Parkinsonian tremor oscillation (4 - 6 Hz frequency)
  const tremorRoll = Math.sin(t * 5.2 * 2 * Math.PI) * 7.5 + (Math.random() - 0.5) * 3.0;
  const tremorPitch = Math.cos(t * 4.8 * 2 * Math.PI) * 6.0 + (Math.random() - 0.5) * 2.5;
  const yawRate = Math.sin(t * 5.0 * 2 * Math.PI) * 12.0;

  let totalRoll = intentionalRoll + tremorRoll;
  let totalPitch = intentionalPitch + tremorPitch;

  // Induce periodic severe tremor spike (> 45 deg)
  if (spikeCountdown <= 0) {
    totalRoll += (Math.random() > 0.5 ? 48.0 : -47.0);
    spikeCountdown = Math.floor(Math.random() * 80) + 100; // Reset countdown
    console.log(`\n[!] Generated Tremor Spike Excursion: Roll = ${totalRoll.toFixed(1)}°`);
  }

  // Dual-axis servo counter-rotation damping (closed loop 90 deg center)
  const servoX = Math.round(Math.max(20, Math.min(160, 90 - totalRoll * 0.95)));
  const servoY = Math.round(Math.max(20, Math.min(160, 90 + totalPitch * 0.95)));

  return {
    roll: Number(totalRoll.toFixed(2)),
    pitch: Number(totalPitch.toFixed(2)),
    yaw: Number(yawRate.toFixed(2)),
    servoX,
    servoY
  };
}

function sendPacket() {
  const telemetry = generateTelemetry();
  const payload = JSON.stringify(telemetry);

  const req = http.request(
    {
      hostname: SERVER_HOST,
      port: SERVER_PORT,
      path: '/api/telemetry',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    },
    (res) => {
      packetCount++;
      if (packetCount % 50 === 0) {
        process.stdout.write(`\r[+] Packets transmitted: ${packetCount} | Last Roll: ${telemetry.roll}° | ServoX: ${telemetry.servoX}°`);
      }
    }
  );

  req.on('error', (err) => {
    console.error('\n[-] Transmission error (Is server.cjs running?):', err.message);
  });

  req.write(payload);
  req.end();
}

// Start simulation loop
setInterval(sendPacket, INTERVAL_MS);
