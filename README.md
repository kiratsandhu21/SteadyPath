# SteadyPath — Self-Stabilizing Smart Spoon Platform

SteadyPath is a real-time clinical monitoring dashboard, Node.js telemetry bridge, and ESP32 firmware suite for a self-stabilizing smart spoon prototype designed to help manage hand tremors (such as in Parkinson's care).

It streams live IMU orientation, gyroscope, accelerometer, temperature, and dual-axis servo compensation telemetry from an ESP32 (or the included hardware simulator) to a React + TypeScript dashboard while persisting incoming samples to CSV logs on disk.

---

## Key Features

- **Real-Time Clinical Dashboard (`src/App.tsx`)**
  - **KPI Summary (`KpiCards.tsx`)**: Displays stability score, tremor variance/intensity, servo compensation metrics, and sample/spike counts.
  - **Tremor Trend Visualization (`TremorTrendChart.tsx`)**: Interactive Recharts time-series view supporting historical CSV sessions and live 300-point streaming.
  - **Active Spoon Stabilizer Widget (`SpoonStabilizerWidget.tsx`)**: Live dual-axis roll/pitch and servo counter-rotation visualizer.
  - **Session & Mealtime Analytics (`SessionStatusModule.tsx`, `TremorProgressModule.tsx`)**: Breaks down meal sessions by stability category (`Stable`, `Moderate`, `Severe`) and time of day (`Morning`, `Afternoon`, `Evening`).
  - **Additional Views**: **Progress** (`ProgressView.tsx`), **Reports** (`ReportsView.tsx`), **Settings** (`SettingsView.tsx`), and **Inspect Raw Feed** (`RawDataModal.tsx`), plus custom CSV upload in the navigation bar (`Navbar.tsx`).
- **Zero-Dependency Telemetry Bridge (`server.cjs`)**
  - Built purely with Node.js standard modules (`http`, `fs`, `path`, `crypto`).
  - Custom RFC 6455 WebSocket server (`ws://localhost:5001/ws`) for low-latency live browser streaming.
  - HTTP REST endpoints (`POST /api/telemetry`, `GET /api/status`) with CORS enabled.
  - Automatically appends incoming telemetry packets to `sensor_data.csv`, `public/sensor_data.csv`, and `src/assets/sensor_data.csv`.
- **Hardware Telemetry Simulator (`simulate_spoon.cjs`)**
  - Simulates an ESP32 streaming at **25 Hz** (40 ms interval) with intentional feeding motion, 4–6 Hz tremor oscillations, periodic severe tremor spikes (>45°), and closed-loop servo damping.
- **ESP32 Firmware (`firmware/esp32_spoon.ino` & `smart_spoon_final_with_temp_power.ino`)**
  - Dual-axis active counter-stabilization and Wi-Fi telemetry transmission.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Recharts, Lucide React, PapaParse
- **Backend Bridge**: Node.js (`server.cjs`)
- **Testing**: Vitest (`src/App.test.tsx`, `src/lib/tremor.test.ts`, `src/utils/sensorData.test.ts`)
- **Firmware**: Arduino / ESP32 (`Adafruit_MPU6050`, `Adafruit_BNO08x`, `ESP32Servo`, `U8g2lib`)

---

## Project Structure

```text
SteadyPath-main/
├── firmware/
│   └── esp32_spoon.ino                  # ESP32 + MPU-6050 + dual servo firmware (streams to :5001)
├── pages/                               # Static HTML portal pages (marketing, auth, doctor, patient, legal)
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── sensor_data.csv                  # Public CSV copy synced by server.cjs
├── src/
│   ├── assets/
│   │   └── sensor_data.csv              # Bundled initial dataset for instant first render
│   ├── components/
│   │   ├── KpiCards.tsx
│   │   ├── Navbar.tsx
│   │   ├── ProgressView.tsx
│   │   ├── RawDataModal.tsx
│   │   ├── ReportsView.tsx
│   │   ├── SessionStatusModule.tsx
│   │   ├── SettingsView.tsx
│   │   ├── SpoonStabilizerWidget.tsx
│   │   ├── TremorProgressModule.tsx
│   │   └── TremorTrendChart.tsx
│   ├── lib/
│   │   ├── tremor.ts
│   │   └── tremor.test.ts
│   ├── utils/
│   │   ├── sensorData.ts                # CSV parsing, rolling variance, stability score & session grouping
│   │   ├── sensorData.test.ts
│   │   └── useLiveTelemetry.ts          # WebSocket hook connecting to ws://<host>:5001/ws
│   ├── App.tsx
│   ├── App.test.tsx
│   └── main.tsx
├── index.html
├── package.json
├── sensor_data.csv                      # Root telemetry CSV log
├── server.cjs                           # HTTP + WebSocket telemetry bridge (port 5001)
├── simulate_spoon.cjs                   # 25 Hz ESP32 hardware telemetry simulator
├── smart_spoon_final_with_temp_power.ino # Extended ESP32 + BNO08x + SH1106 OLED + temp firmware
├── tsconfig.json
└── vite.config.js                       # Vite config (dev server on port 5173)
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Telemetry Bridge Server

```bash
npm run server
```

This starts `server.cjs` on port `5001` (configurable via the `PORT` environment variable):
- WebSocket stream: `ws://localhost:5001/ws`
- Telemetry ingestion: `POST http://localhost:5001/api/telemetry`
- Server status: `GET http://localhost:5001/api/status`

### 3. Start the Frontend Dashboard

In a second terminal:

```bash
npm run dev
```

Open **http://localhost:5173/** in your browser. The dashboard loads immediately using the bundled `src/assets/sensor_data.csv` dataset and automatically connects to `ws://localhost:5001/ws` for live updates.

### 4. (Optional) Run the Hardware Simulator

If you don't have a physical ESP32 connected, simulate live 25 Hz spoon telemetry in a third terminal:

```bash
npm run simulate
```

> **Note:** Running `simulate_spoon.cjs` while `server.cjs` is active appends simulated telemetry rows to `sensor_data.csv`, `public/sensor_data.csv`, and `src/assets/sensor_data.csv`.

---

## Available Scripts

| Command | Script | Description |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Starts the Vite development server on port `5173`. |
| `npm run build` | `vite build` | Builds the production bundle. |
| `npm run preview` | `vite preview` | Previews the production build locally. |
| `npm run server` | `node server.cjs` | Starts the HTTP + WebSocket telemetry bridge on port `5001`. |
| `npm run simulate` | `node simulate_spoon.cjs` | Streams simulated 25 Hz IMU/servo packets to `http://127.0.0.1:5001/api/telemetry`. |

To run the Vitest test suite:

```bash
npx vitest run
```

---

## Telemetry API & Data Format

### HTTP Endpoints (`server.cjs`)

- **`GET /api/status`** — Returns server health, active WebSocket client count, total packets received, last packet timestamp, and CSV log path:
  ```json
  {
    "status": "online",
    "activeClients": 1,
    "totalPacketsReceived": 250,
    "lastPacketTime": "2026-12-04T06:00:00.000Z",
    "csvPath": ".../sensor_data.csv"
  }
  ```
- **`POST /api/telemetry`** — Accepts a JSON telemetry packet, appends it to the CSV logs, and broadcasts `{ "type": "telemetry", "data": ..., "totalPackets": ... }` to all connected WebSocket clients.

### Packet / CSV Fields

```csv
timestamp,roll,pitch,yaw,gyroX,gyroY,gyroZ,accelX,accelY,accelZ,temperature
```

Live JSON packets may also include `servoX` and `servoY` (0–180°, centered at `90°`).

---

## ESP32 Hardware Setup

### Primary Telemetry Sketch (`firmware/esp32_spoon.ino`)

- **Microcontroller**: ESP32 DevKit v1
- **IMU Sensor**: MPU-6050 via I2C (`SDA` → `GPIO 21`, `SCL` → `GPIO 22`)
- **Servos**:
  - Servo X (Roll stabilization): `GPIO 18`
  - Servo Y (Pitch stabilization): `GPIO 19`
- **Status LED**: `GPIO 2`
- **Libraries**: `WiFi`, `HTTPClient`, `Wire`, `ESP32Servo`, `Adafruit_MPU6050`, `Adafruit_Sensor`
- Update `WIFI_SSID`, `WIFI_PASSWORD`, and `SERVER_HOST` (your machine's local IPv4 address running `server.cjs` on port `5001`) before flashing.

### Extended Hardware Sketch (`smart_spoon_final_with_temp_power.ino`)

- **IMU Sensor**: Adafruit BNO08x (`0x4A`, I2C `GPIO 21` / `GPIO 22`)
- **OLED Display**: 128×64 SH1106 I2C (`U8g2lib`)
- **Servos**: Pitch (`GPIO 26`), Roll (`GPIO 27`)
- **Status LEDs**: `GPIO 5` (Green), `GPIO 15` (Red), `GPIO 0` (Blue), `GPIO 16` (GND)
- **Temperature Sensor Pins**: `GPIO 18` (Power), `GPIO 19` (Data)
