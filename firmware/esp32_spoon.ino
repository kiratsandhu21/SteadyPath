/*
 * SteadyPath Smart Spoon - ESP32 Wireless Telemetry Firmware
 * 
 * Hardware Setup:
 * - Microcontroller: ESP32 DevKit v1
 * - IMU Sensor: MPU-6050 (I2C: SDA -> GPIO 21, SCL -> GPIO 22)
 * - Dual Axis Servos:
 *     - Servo X (Roll Counter-Stabilization): GPIO 18
 *     - Servo Y (Pitch Counter-Stabilization): GPIO 19
 * - Status LED: GPIO 2 (Built-in Blue LED)
 * 
 * Required Arduino Libraries:
 * - Wire.h (Built-in)
 * - WiFi.h (Built-in)
 * - HTTPClient.h (Built-in)
 * - ESP32Servo.h (Install via Arduino Library Manager)
 * - Adafruit_MPU6050.h + Adafruit_Sensor.h (Install via Arduino Library Manager)
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <ESP32Servo.h>

// ---------------- USER CONFIGURATION ----------------
const char* WIFI_SSID     = "YOUR_WIFI_NAME";       // Replace with your Wi-Fi or Mobile Hotspot
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";   // Replace with your Wi-Fi Password

// Laptop IP address running server.cjs (detected from your active Wi-Fi connection)
const char* SERVER_HOST   = "10.83.14.221";
const int   SERVER_PORT   = 5001;

// Servo Calibration Center Points
const int SERVO_X_CENTER  = 90; // Mechanical center horizontal (Roll)
const int SERVO_Y_CENTER  = 90; // Mechanical center horizontal (Pitch)
const float DAMPING_GAIN  = 0.95; // Motor counter-rotation gain

// Telemetry Stream Rate (25 Hz = every 40 ms)
const unsigned long TRANSMIT_INTERVAL_MS = 40;
// ---------------------------------------------------

Adafruit_MPU6050 mpu;
Servo servoX;
Servo servoY;

const int SERVO_X_PIN = 18;
const int SERVO_Y_PIN = 19;
const int LED_PIN     = 2;

unsigned long lastTransmitTime = 0;
String serverUrl;

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("\n=== SteadyPath Smart Spoon Initializing ===");

  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);

  // 1. Initialize Servos
  ESP32PWM::allocateTimer(0);
  ESP32PWM::allocateTimer(1);
  servoX.setPeriodHertz(50);
  servoY.setPeriodHertz(50);
  servoX.attach(SERVO_X_PIN, 500, 2400);
  servoY.attach(SERVO_Y_PIN, 500, 2400);

  // Set initial neutral alignment
  servoX.write(SERVO_X_CENTER);
  servoY.write(SERVO_Y_CENTER);

  // 2. Initialize MPU-6050 IMU
  Wire.begin(21, 22);
  if (!mpu.begin()) {
    Serial.println("[-] MPU-6050 not detected! Check wiring.");
    while (1) {
      digitalWrite(LED_PIN, !digitalRead(LED_PIN));
      delay(200);
    }
  }
  Serial.println("[+] MPU-6050 IMU detected.");
  mpu.setAccelerometerRange(MPU6050_RANGE_4_G);
  mpu.setGyroRange(MPU6050_RANGE_500_DEG);
  mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);

  // 3. Connect to Wi-Fi
  Serial.print("[*] Connecting to Wi-Fi: ");
  Serial.println(WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
    digitalWrite(LED_PIN, !digitalRead(LED_PIN));
  }

  digitalWrite(LED_PIN, HIGH); // Solid LED indicates Wi-Fi connected
  Serial.println("\n[+] Wi-Fi Connected!");
  Serial.print("[+] Spoon IP Address: ");
  Serial.println(WiFi.localIP());

  serverUrl = "http://" + String(SERVER_HOST) + ":" + String(SERVER_PORT) + "/api/telemetry";
  Serial.println("[+] Streaming Telemetry to: " + serverUrl);
}

void loop() {
  // Read Accelerometer & Gyroscope
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);

  // Calculate Roll & Pitch angles in degrees from accelerometer
  // Roll: rotation around X axis, Pitch: rotation around Y axis
  float roll  = atan2(a.acceleration.y, a.acceleration.z) * 180.0 / PI;
  float pitch = atan2(-a.acceleration.x, sqrt(a.acceleration.y * a.acceleration.y + a.acceleration.z * a.acceleration.z)) * 180.0 / PI;
  float yaw   = g.gyro.z * 180.0 / PI; // Gyro Z rate

  // Closed-loop active counter-rotation for self-stabilizing spoon bowl
  // Counteract hand roll with Servo X, pitch with Servo Y
  int targetServoX = constrain(SERVO_X_CENTER - (int)(roll * DAMPING_GAIN), 20, 160);
  int targetServoY = constrain(SERVO_Y_CENTER + (int)(pitch * DAMPING_GAIN), 20, 160);

  // Update physical servo motors
  servoX.write(targetServoX);
  servoY.write(targetServoY);

  // Wireless transmission to SteadyPath website
  unsigned long now = millis();
  if (now - lastTransmitTime >= TRANSMIT_INTERVAL_MS) {
    lastTransmitTime = now;

    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      http.begin(serverUrl);
      http.addHeader("Content-Type", "application/json");

      // Construct compact JSON telemetry payload
      String json = "{\"roll\":" + String(roll, 2) +
                    ",\"pitch\":" + String(pitch, 2) +
                    ",\"yaw\":" + String(yaw, 2) +
                    ",\"servoX\":" + String(targetServoX) +
                    ",\"servoY\":" + String(targetServoY) + "}";

      int httpResponseCode = http.POST(json);
      if (httpResponseCode <= 0) {
        Serial.println("[-] Transmit error: " + http.errorToString(httpResponseCode));
      }
      http.end();
    } else {
      Serial.println("[-] Wi-Fi disconnected. Reconnecting...");
      WiFi.reconnect();
    }
  }

  delay(5); // Small yield for RTOS scheduler
}
