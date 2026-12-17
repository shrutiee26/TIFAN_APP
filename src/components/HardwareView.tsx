import React, { useState } from 'react';
import {
  Camera,
  Cloud,
  Cpu,
  MapPin,
  Radio,
  RefreshCw,
  Server,
  Wifi,
} from 'lucide-react';
import { UI_TEXT, t } from '../i18n/translations';
import { hardwareBridge } from '../services/hardwareBridge';
import { HardwareStatus, Language } from '../types/farm';

interface HardwareViewProps {
  lang: Language;
  hardware: HardwareStatus;
  onUpdateHardware: (patch: Partial<HardwareStatus>) => void;
  onConnectPi: (url: string) => void;
  onDisconnectPi: () => void;
}

export const HardwareView: React.FC<HardwareViewProps> = ({
  lang,
  hardware,
  onUpdateHardware,
  onConnectPi,
  onDisconnectPi,
}) => {
  const [piInput, setPiInput] = useState(hardware.raspberryPiUrl);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const testBrowserGps = async () => {
    setGpsStatus('Reading device GPS...');
    const coords = await hardwareBridge.requestBrowserGps();
    if (coords) {
      onUpdateHardware({ gpsCoords: coords, gpsConnected: true });
      setGpsStatus(`Locked: ${coords.lat}, ${coords.lng} (±${coords.accuracyM}m)`);
    } else {
      setGpsStatus('Browser GPS blocked/unavailable — using Baramati demo GPS.');
    }
  };

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              <Server className="h-3.5 w-3.5" />
              <span>TIFAN Edge + Cloud Architecture</span>
            </div>
            <h2 className="font-display mt-2 text-2xl font-extrabold text-slate-900">
              {t(UI_TEXT.hardware.title, lang)}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t(UI_TEXT.hardware.subtitle, lang)}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold ${
              hardware.raspberryPiConnected
                ? 'bg-emerald-600 text-white'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            <Wifi className="h-4 w-4" />
            {hardware.raspberryPiConnected ? 'Raspberry Pi LIVE' : 'Simulation / Demo Mode'}
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Raspberry Pi + YOLO11n Bridge Card */}
        <div className="glass-panel rounded-3xl p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Cpu className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                Raspberry Pi 4/5 Edge Bridge (YOLO11n)
              </h3>
              <p className="text-xs text-slate-500">
                Model: {hardware.yoloModel} • Runs `edge_bridge/pi_bridge.py`
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700">
              Edge WebSocket Endpoint
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={piInput}
                onChange={(e) => setPiInput(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-800"
              />
              {hardware.raspberryPiConnected ? (
                <button
                  type="button"
                  onClick={onDisconnectPi}
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  Disconnect
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onConnectPi(piInput)}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 cursor-pointer"
                >
                  Connect Pi
                </button>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 p-3.5 text-[11px] font-mono text-emerald-300">
            <div># Start real YOLO11n + Sensor Bridge on Laptop or Raspberry Pi:</div>
            <div className="mt-1 text-white">cd edge_bridge && pip install -r requirements.txt</div>
            <div className="text-white">python pi_bridge.py --model ../best.pt</div>
          </div>
        </div>

        {/* Camera, GPS, IoT Nodes & Cloud Sync */}
        <div className="glass-panel rounded-3xl p-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-white/85 p-3.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                <Camera className="h-4 w-4 text-emerald-600" />
                Camera Pipeline
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Supports Browser Webcam, DroidCam USB/Wi-Fi, & Pi CSI Camera.
              </p>
            </div>

            <div className="rounded-2xl border border-sky-200 bg-white/85 p-3.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
                <Radio className="h-4 w-4 text-sky-600" />
                IoT Sensor Nodes
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {hardware.nodesOnline}/{hardware.totalNodes} Nodes Online (Moisture, DHT22, NPK, pH)
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900">
                <MapPin className="h-4 w-4 text-amber-600" />
                Field GPS: {hardware.gpsCoords.lat}, {hardware.gpsCoords.lng}
              </div>
              <button
                type="button"
                onClick={() => void testBrowserGps()}
                className="inline-flex items-center gap-1 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Sync Live GPS
              </button>
            </div>
            {gpsStatus && (
              <div className="mt-1.5 text-xs font-semibold text-amber-900">{gpsStatus}</div>
            )}
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4 text-xs text-indigo-950">
            <div className="flex items-center gap-2 font-extrabold">
              <Cloud className="h-4 w-4 text-indigo-600" />
              Cloud MQTT & Firebase/REST Telemetry Ready
            </div>
            <p className="mt-1 text-indigo-900/80">
              Broker: <span className="font-mono">{hardware.mqttBroker}</span> — Telemetry
              schema matches `EdgeTelemetryPacket` in `src/services/hardwareBridge.ts`.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
