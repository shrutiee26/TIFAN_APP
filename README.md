# TIFAN KrishiAI — Smart Precision Farming App

An innovative, farmer-friendly AI Smart Farming web application built for the **TIFAN Project**, tailored for non-technical farmers with **Marathi (`मराठी`)**, **Hindi (`हिंदी`)**, and **English** support, interactive farmland visuals, voice assistance, and plug-and-play hardware readiness for **Raspberry Pi + YOLO11n (`best.pt`)**, **DroidCam/Camera**, **Soil Sensors**, **GPS**, and **Cloud**.

## Features Included
1. **Interactive Animated Farmland (`InteractiveFarmBackground`)**: Cursor- and touch-responsive 60fps canvas where maize stalks, leaves, and wildflowers sway and bloom when the pointer passes over them.
2. **Multilingual & Voice Guidance (`mr`, `hi`, `en`)**: One-tap language switch in the top header plus Web Speech API text-to-speech (`Listen`) and voice input (`Speak`) on recommendations, alerts, and the AI Farmer Assistant.
3. **AI Crop Detection (`CropDetectorView`)**: Live Webcam / DroidCam capture, image upload, and 4 built-in TIFAN field samples with bounding boxes for maize stems, Fall Armyworm, leaf blight, and nitrogen stress.
4. **Smart Sensor Monitoring (`SensorMonitorView`)**: Colorful radial gauges and NPK/pH bars across 3 farm plots with live simulation pulse and dry-soil stress testing.
5. **Visual Dashboard & 3D Farm Twin (`DashboardView`, `VisualCharts`)**: 3D isometric plot map, living crop growth illustration, 24h moisture/temperature chart, and prioritized AI action cards.
6. **Hyper-Local Weather & Spray Window (`WeatherView`)**: Rain alerts, hourly good/avoid spraying schedule, 7-day outlook, and live Open-Meteo API sync.
7. **Smart Notifications (`NotificationsDrawer`)**: Urgency-coded alerts with voice readout and direct jump actions.
8. **AI Farmer Assistant (`AssistantView`)**: Context-aware **TIFAN Krishi Mitra** that answers questions using live sensor, weather, and crop scan data.
9. **Raspberry Pi / Hardware Bridge (`edge_bridge/pi_bridge.py`)**: FastAPI + WebSocket server ready to run `../best.pt` (YOLO11n) and stream sensor + GPS packets.

## Running the App

```bash
npm install
npm run dev
```

### Optional: Connect Real YOLO11n (`best.pt`) & Raspberry Pi Bridge
```bash
cd edge_bridge
pip install -r requirements.txt
python pi_bridge.py --model ../best.pt
```
Then open the **Pi & Devices** tab in the app and click **Connect Pi**.
