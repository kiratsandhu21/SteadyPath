#include <Wire.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <Adafruit_BNO08x.h>
#include <U8g2lib.h>
#include <ESP32Servo.h>
#include <math.h>

// ======================== WIFI ================================
// Replace these with your phone hotspot credentials.
const char* WIFI_SSID = "Harpuneet";
const char* WIFI_PASSWORD = "Harpuneet";

// Replace the IP with the laptop's CURRENT hotspot IPv4 address.
const char* SERVER_URL = "http://YOUR_LAPTOP_IP:5000/predict";

// ======================== PINS ================================
#define SDA_PIN 21
#define SCL_PIN 22
#define SERVO_X_PIN 26  // Pitch axis
#define SERVO_Y_PIN 27  // Roll axis
#define BNO08X_RESET -1
#define BNO_ADDRESS 0x4A

// Status LEDs (as requested)
#define LED_GND_PIN 16
#define GREEN_LED_PIN 5
#define RED_LED_PIN 15
#define BLUE_LED_PIN 0

// Temperature sensor wiring (sensor type not yet specified)
#define TEMP_POWER_PIN 18  // Set HIGH continuously to power sensor
#define TEMP_DATA_PIN 19   // Temperature sensor data signal

// ======================== DISPLAY =============================
U8G2_SH1106_128X64_NONAME_F_HW_I2C display(
  U8G2_R0, U8X8_PIN_NONE
);

// ======================== SENSOR ==============================
Adafruit_BNO08x bno08x(BNO08X_RESET);
sh2_SensorValue_t sensorValue;

struct EulerAngles {
  float yaw;
  float pitch;
  float roll;
};

EulerAngles currentOrientation = {0, 0, 0};

float gyroX_dps = 0.0f;
float gyroY_dps = 0.0f;
float gyroZ_dps = 0.0f;

float accelX_g = 0.0f;
float accelY_g = 0.0f;
float accelZ_g = 0.0f;

float rollZero = 0.0f;
float pitchZero = 0.0f;
float yawZero = 0.0f;

float smoothRoll = 0.0f;
float smoothPitch = 0.0f;
const float FILTER_ALPHA = 0.15f;

// ======================== SERVOS ==============================
Servo servoX;
Servo servoY;

const int SERVO_CENTER = 90;
const int SERVO_MIN = 85;  // Conservative unloaded bench-test limits
const int SERVO_MAX = 95;

// Safety: leave signs at 0 until each correction direction is verified.
// Set each to +1 or -1 after checking the physical gimbal response.
const float ROLL_SERVO_SIGN = 0.0f;   // GPIO 27
const float PITCH_SERVO_SIGN = 0.0f;  // GPIO 26

// Enable only after verifying both signs with the spoon unloaded.
const bool ENABLE_LOCAL_PD = true;
// Keep server code available, but don't send requests by default.
const bool ENABLE_SERVER_LOGGING = false;

const float ROLL_KP = 0.30f;
const float ROLL_KD = 0.02f;
const float PITCH_KP = 0.30f;
const float PITCH_KD = 0.02f;
const float MAX_CORRECTION_DEG = 5.0f;
const unsigned long CONTROL_INTERVAL_MS = 20;  // 50 Hz
const float MAX_SERVO_STEP_DEG = 0.5f;
unsigned long lastControlUpdate = 0;
float previousRollForPD = 0.0f;
float previousPitchForPD = 0.0f;
float rollServoCommand = 90.0f;   // GPIO 27
float pitchServoCommand = 90.0f;  // GPIO 26

int currentServoX = SERVO_CENTER;
int currentServoY = SERVO_CENTER;

// ======================== TIMING ==============================
unsigned long lastServerRequest = 0;
const unsigned long SERVER_INTERVAL_MS = 100;  // 10 HTTP requests/second

// ======================== FUNCTION DECLARATIONS ===============
void connectWiFi();
void setReports();
bool readSensorReports();
void quaternionToEuler(float qr, float qi, float qj, float qk,
                       EulerAngles* angles);
float normalizeAngle(float angle);
float angleDifference(float current, float reference);
void sendToServer(float roll, float pitch, float yaw);
void showOLED(float roll, float pitch, float yaw, int sx, int sy);
void updateLocalPD(float rollDeg, float pitchDeg);
void updateStatusLEDs(bool systemReady, bool sensorError);

// ======================== SETUP ===============================
void setup() {
  Serial.begin(115200);
  delay(1000);

  // LEDs: assumed active-HIGH wiring (GPIO -> resistor -> LED -> GND).
  pinMode(LED_GND_PIN, OUTPUT);
  pinMode(GREEN_LED_PIN, OUTPUT);
  pinMode(RED_LED_PIN, OUTPUT);
  pinMode(BLUE_LED_PIN, OUTPUT);
  digitalWrite(LED_GND_PIN, LOW);
  digitalWrite(GREEN_LED_PIN, LOW);
  digitalWrite(RED_LED_PIN, LOW);
  digitalWrite(BLUE_LED_PIN, LOW);

  // Temperature sensor power: GPIO 18 held HIGH continuously.
  // NOTE: Only do this if the sensor current draw is within GPIO limits.
  pinMode(TEMP_POWER_PIN, OUTPUT);
  digitalWrite(TEMP_POWER_PIN, HIGH);
  pinMode(TEMP_DATA_PIN, INPUT);  // Sensor-specific interface to be added

  Serial.println("Temperature sensor power enabled on GPIO 18; data on GPIO 19.");
  Serial.println();
  Serial.println("======================================");
  Serial.println("BNO085 + ESP32 + Flask Sensor Client");
  Serial.println("======================================");

  Wire.begin(SDA_PIN, SCL_PIN);
  Wire.setClock(400000);

  display.begin();
  display.clearBuffer();
  display.setFont(u8g2_font_6x10_tf);
  display.drawStr(0, 15, "Starting system...");
  display.sendBuffer();

  Serial.println("Starting BNO085...");
  if (!bno08x.begin_I2C(BNO_ADDRESS, &Wire)) {
    Serial.println("ERROR: BNO085 not found at 0x4A.");
    display.clearBuffer();
    display.drawStr(0, 15, "BNO085 ERROR!");
    display.drawStr(0, 32, "Check wiring");
    display.sendBuffer();
    digitalWrite(RED_LED_PIN, HIGH);
    while (true) delay(1000);
  }

  Serial.println("BNO085 found.");
  setReports();
  delay(300);

  if (ENABLE_SERVER_LOGGING) {
    connectWiFi();
  } else {
    Serial.println("Server logging disabled; running local stabilization only.");
    WiFi.mode(WIFI_OFF);
  }

  // Attach servos and start centered. Use an appropriate external
  // servo supply and connect its ground to ESP32 ground.
  servoX.setPeriodHertz(50);
  servoY.setPeriodHertz(50);
  servoX.attach(SERVO_X_PIN, 500, 2400);
  servoY.attach(SERVO_Y_PIN, 500, 2400);
  servoX.write(SERVO_CENTER);
  servoY.write(SERVO_CENTER);

  // Calibrate orientation reference. Keep the sensor still and level.
  Serial.println("Keep sensor still and level: calibrating...");
  display.clearBuffer();
  display.drawStr(0, 15, "Keep sensor level");
  display.drawStr(0, 32, "Calibrating...");
  display.sendBuffer();

  float rollSum = 0.0f;
  float pitchSum = 0.0f;
  float yawSinSum = 0.0f;
  float yawCosSum = 0.0f;
  int samples = 0;
  unsigned long calibrationStart = millis();

  while (samples < 50 && millis() - calibrationStart < 15000) {
    if (readSensorReports()) {
      rollSum += currentOrientation.roll;
      pitchSum += currentOrientation.pitch;
      float yawRad = currentOrientation.yaw * DEG_TO_RAD;
      yawSinSum += sinf(yawRad);
      yawCosSum += cosf(yawRad);
      samples++;
      delay(10);
    }
    delay(2);
  }

  if (samples > 0) {
    rollZero = rollSum / samples;
    pitchZero = pitchSum / samples;
    yawZero = atan2f(yawSinSum, yawCosSum) * RAD_TO_DEG;
  } else {
    Serial.println("WARNING: No orientation samples during calibration.");
  }

  Serial.printf("Calibration samples: %d\n", samples);
  Serial.printf("Zero roll=%.2f pitch=%.2f yaw=%.2f\n",
                rollZero, pitchZero, yawZero);

  display.clearBuffer();
  display.drawStr(0, 18, "SYSTEM READY");
  display.drawStr(0, 36, "Local PD ready");
  display.drawStr(0, 52, "Server logging OFF");
  display.sendBuffer();

  updateStatusLEDs(true, false);
  Serial.println("Ready. Open Serial Monitor at 115200 baud.");
}

// ======================== MAIN LOOP ===========================
void loop() {
  if (bno08x.wasReset()) {
    Serial.println("BNO085 reset; re-enabling reports.");
    setReports();
  }

  // Read all queued reports and update cached orientation, gyro,
  // and linear acceleration values.
  bool gotOrientation = readSensorReports();

  if (!gotOrientation) {
    delay(2);
    return;
  }

  updateStatusLEDs(true, false);

  float relativeRoll = angleDifference(currentOrientation.roll, rollZero);
  float relativePitch = angleDifference(currentOrientation.pitch, pitchZero);
  float relativeYaw = angleDifference(currentOrientation.yaw, yawZero);

  smoothRoll += FILTER_ALPHA * (relativeRoll - smoothRoll);
  smoothPitch += FILTER_ALPHA * (relativePitch - smoothPitch);

  // Local stabilization always runs independently of Wi-Fi/server.
  if (ENABLE_LOCAL_PD) {
    updateLocalPD(smoothRoll, smoothPitch);
  }

  // Server code remains available for later sensor logging, but is disabled
  // by default so blocking HTTP requests cannot interrupt the control loop.
  if (ENABLE_SERVER_LOGGING &&
      millis() - lastServerRequest >= SERVER_INTERVAL_MS) {
    lastServerRequest = millis();
    sendToServer(smoothRoll, smoothPitch, relativeYaw);
  }

  showOLED(smoothRoll, smoothPitch, relativeYaw,
           currentServoX, currentServoY);
  delay(5);
}

// ======================== REPORT CONFIG =======================
void setReports() {
  bool okRotation = bno08x.enableReport(SH2_ROTATION_VECTOR, 10000);
  bool okGyro = bno08x.enableReport(SH2_GYROSCOPE_CALIBRATED, 10000);
  bool okAccel = bno08x.enableReport(SH2_LINEAR_ACCELERATION, 10000);

  Serial.printf("Rotation vector: %s\n", okRotation ? "enabled" : "FAILED");
  Serial.printf("Calibrated gyro: %s\n", okGyro ? "enabled" : "FAILED");
  Serial.printf("Linear accel:    %s\n", okAccel ? "enabled" : "FAILED");
}

// ======================== READ SENSOR EVENTS ==================
bool readSensorReports() {
  bool orientationUpdated = false;

  // Drain currently available events; sensorValue contains one report
  // at a time. Cache the latest value from each report type.
  while (bno08x.getSensorEvent(&sensorValue)) {
    switch (sensorValue.sensorId) {
      case SH2_ROTATION_VECTOR:
        quaternionToEuler(
          sensorValue.un.rotationVector.real,
          sensorValue.un.rotationVector.i,
          sensorValue.un.rotationVector.j,
          sensorValue.un.rotationVector.k,
          &currentOrientation
        );
        orientationUpdated = true;
        break;

      case SH2_GYROSCOPE_CALIBRATED:
        // BNO08x calibrated gyro values are radians/second.
        gyroX_dps = sensorValue.un.gyroscope.x * RAD_TO_DEG;
        gyroY_dps = sensorValue.un.gyroscope.y * RAD_TO_DEG;
        gyroZ_dps = sensorValue.un.gyroscope.z * RAD_TO_DEG;
        break;

      case SH2_LINEAR_ACCELERATION:
        // BNO08x linear acceleration values are m/s^2; convert to g.
        accelX_g = sensorValue.un.linearAcceleration.x / 9.80665f;
        accelY_g = sensorValue.un.linearAcceleration.y / 9.80665f;
        accelZ_g = sensorValue.un.linearAcceleration.z / 9.80665f;
        break;

      default:
        break;
    }
  }

  return orientationUpdated;
}

// ======================== QUATERNION TO EULER =================
void quaternionToEuler(float qr, float qi, float qj, float qk,
                       EulerAngles* angles) {
  float sqr = qr * qr;
  float sqi = qi * qi;
  float sqj = qj * qj;
  float sqk = qk * qk;

  angles->yaw = atan2f(
    2.0f * (qi * qj + qk * qr),
    sqi - sqj - sqk + sqr
  );

  float pitchValue =
    -2.0f * (qi * qk - qj * qr) /
    (sqi + sqj + sqk + sqr);

  pitchValue = constrain(pitchValue, -1.0f, 1.0f);
  angles->pitch = asinf(pitchValue);

  angles->roll = atan2f(
    2.0f * (qj * qk + qi * qr),
    -sqi - sqj + sqk + sqr
  );

  angles->yaw *= RAD_TO_DEG;
  angles->pitch *= RAD_TO_DEG;
  angles->roll *= RAD_TO_DEG;
}

// ======================== ANGLE HELPERS =======================
float normalizeAngle(float angle) {
  while (angle > 180.0f) angle -= 360.0f;
  while (angle < -180.0f) angle += 360.0f;
  return angle;
}

float angleDifference(float current, float reference) {
  return normalizeAngle(current - reference);
}

// ======================== WIFI =================================
void connectWiFi() {
  Serial.printf("Connecting to hotspot: %s\n", WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 40) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("WiFi CONNECTED");
    Serial.print("ESP32 IP: ");
    Serial.println(WiFi.localIP());
    Serial.print("Gateway: ");
    Serial.println(WiFi.gatewayIP());
    Serial.print("Flask URL: ");
    Serial.println(SERVER_URL);
  } else {
    Serial.println("WiFi CONNECTION FAILED");
  }
}

// ======================== SEND TO FLASK ========================
void sendToServer(float roll, float pitch, float yaw) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected; attempting reconnect.");
    WiFi.reconnect();
    return;
  }

  HTTPClient http;
  http.setConnectTimeout(1500);
  http.setTimeout(1500);

  if (!http.begin(SERVER_URL)) {
    Serial.println("HTTP begin failed.");
    return;
  }

  http.addHeader("Content-Type", "application/json");

  // Keys match read_sensor_data() in the updated server.py.
  String json;
  json.reserve(220);
  json = "{";
  json += "\"roll\":" + String(roll, 4);
  json += ",\"pitch\":" + String(pitch, 4);
  json += ",\"yaw\":" + String(yaw, 4);
  json += ",\"gyroX\":" + String(gyroX_dps, 4);
  json += ",\"gyroY\":" + String(gyroY_dps, 4);
  json += ",\"gyroZ\":" + String(gyroZ_dps, 4);
  json += ",\"accelX\":" + String(accelX_g, 5);
  json += ",\"accelY\":" + String(accelY_g, 5);
  json += ",\"accelZ\":" + String(accelZ_g, 5);
  json += "}";

  Serial.print("POST ");
  Serial.println(json);

  int httpCode = http.POST(json);

  if (httpCode > 0) {
    String response = http.getString();
    Serial.printf("HTTP %d: %s\n", httpCode, response.c_str());

    // Deliberately ignore servoX/servoY in the server response.
    // Servo commands are generated only by updateLocalPD().
  } else {
    Serial.printf("HTTP request failed: %s\n",
                  http.errorToString(httpCode).c_str());
  }

  http.end();
}

// ======================== LOCAL TWO-AXIS PD ===================
// GPIO 27 (servoY object) controls roll; GPIO 26 (servoX object) controls pitch.
// Signs intentionally default to 0 until the correction directions are
// physically verified on the unloaded gimbal.
void updateLocalPD(float rollDeg, float pitchDeg) {
  unsigned long now = millis();
  if (now - lastControlUpdate < CONTROL_INTERVAL_MS) return;

  float dt = (now - lastControlUpdate) / 1000.0f;
  lastControlUpdate = now;
  if (dt <= 0.0f || dt > 0.1f) {
    previousRollForPD = rollDeg;
    previousPitchForPD = pitchDeg;
    return;
  }

  float rollRate = (rollDeg - previousRollForPD) / dt;
  float pitchRate = (pitchDeg - previousPitchForPD) / dt;
  previousRollForPD = rollDeg;
  previousPitchForPD = pitchDeg;

  // Hold the spoon-head reference at level (0 degrees relative to startup).
  float rollCorrection = ROLL_KP * (-rollDeg) - ROLL_KD * rollRate;
  float pitchCorrection = PITCH_KP * (-pitchDeg) - PITCH_KD * pitchRate;

  rollCorrection = constrain(rollCorrection,
                             -MAX_CORRECTION_DEG, MAX_CORRECTION_DEG);
  pitchCorrection = constrain(pitchCorrection,
                               -MAX_CORRECTION_DEG, MAX_CORRECTION_DEG);

  // ServoY is the physical roll servo (GPIO 27).
  // ServoX is the physical pitch servo (GPIO 26).
  float targetRoll = SERVO_CENTER + ROLL_SERVO_SIGN * rollCorrection;
  float targetPitch = SERVO_CENTER + PITCH_SERVO_SIGN * pitchCorrection;
  targetRoll = constrain(targetRoll, SERVO_MIN, SERVO_MAX);
  targetPitch = constrain(targetPitch, SERVO_MIN, SERVO_MAX);

  // Slew limit to reduce abrupt motion during initial bench testing.
  rollServoCommand += constrain(targetRoll - rollServoCommand,
                                -MAX_SERVO_STEP_DEG, MAX_SERVO_STEP_DEG);
  pitchServoCommand += constrain(targetPitch - pitchServoCommand,
                                 -MAX_SERVO_STEP_DEG, MAX_SERVO_STEP_DEG);

  currentServoY = (int)roundf(rollServoCommand);
  currentServoX = (int)roundf(pitchServoCommand);
  servoY.write(currentServoY);  // GPIO 27 = roll
  servoX.write(currentServoX);  // GPIO 26 = pitch

  Serial.printf("R=%.2f P=%.2f | rollServo(GPIO27)=%d pitchServo(GPIO26)=%d\n",
                rollDeg, pitchDeg, currentServoY, currentServoX);
}

// ======================== STATUS LEDs ===========================
// White = system ready; Green = Wi-Fi connected;
// Red = sensor/system fault; Blue = local PD controller enabled.
void updateStatusLEDs(bool systemReady, bool sensorError) {
  digitalWrite(LED_GND_PIN, systemReady ? HIGH : LOW);
  digitalWrite(GREEN_LED_PIN,
               (ENABLE_SERVER_LOGGING && WiFi.status() == WL_CONNECTED)
                 ? HIGH : LOW);
  digitalWrite(RED_LED_PIN, sensorError ? HIGH : LOW);
  digitalWrite(BLUE_LED_PIN,
               (systemReady && ENABLE_LOCAL_PD) ? HIGH : LOW);
}

// ======================== OLED =================================
void showOLED(float roll, float pitch, float yaw, int sx, int sy) {
  display.clearBuffer();
  display.setFont(u8g2_font_6x10_tf);

  display.drawStr(0, 10, "ESP32 WIFI STATUS");
  display.drawHLine(0, 13, 128);

  if (WiFi.status() == WL_CONNECTED) {
    display.drawStr(0, 27, "WiFi: CONNECTED");
    display.setCursor(0, 40);
    display.print("IP: ");
    display.print(WiFi.localIP());

    display.setCursor(0, 53);
    display.print("Signal: ");
    display.print(WiFi.RSSI());
    display.print(" dBm");
  } else {
    display.drawStr(0, 27, "WiFi: NOT CONNECTED");
    display.drawStr(0, 40, "ERROR: Check hotspot");
    display.drawStr(0, 53, "SSID/password/2.4GHz");
  }

  display.sendBuffer();
}
