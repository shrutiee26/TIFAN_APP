import React from 'react';
import {
  Activity,
  Droplets,
  FlaskConical,
  MapPin,
  Sun,
  Thermometer,
  Volume2,
  Waves,
} from 'lucide-react';
import { UI_TEXT, t } from '../i18n/translations';
import { Language, PlotZone } from '../types/farm';
import { MoistureTempChart, RadialGauge } from './VisualCharts';

interface SensorMonitorViewProps {
  lang: Language;
  plots: PlotZone[];
  selectedPlotId: string;
  onSelectPlot: (id: string) => void;
  onSimulateDryStress: (plotId: string) => void;
  onRestoreNormal: (plotId: string) => void;
  onSpeak: (text: string) => void;
}

export const SensorMonitorView: React.FC<SensorMonitorViewProps> = ({
  lang,
  plots,
  selectedPlotId,
  onSelectPlot,
  onSimulateDryStress,
  onRestoreNormal,
  onSpeak,
}) => {
  const plot = plots.find((p) => p.id === selectedPlotId) ?? plots[0];
  const s = plot.sensors;

  const moistureTag =
    s.soilMoisture < 32
      ? UI_TEXT.sensors.moistureStatus.dry
      : s.soilMoisture <= 65
        ? UI_TEXT.sensors.moistureStatus.optimal
        : UI_TEXT.sensors.moistureStatus.wet;

  const speakSensors = () => {
    if (lang === 'mr') {
      onSpeak(
        `${plot.name.mr} मधील सेन्सर माहिती: जमिनीतील ओलावा ${s.soilMoisture} टक्के, तापमान ${s.temperature.toFixed(1)} अंश, आर्द्रता ${s.humidity} टक्के, मातीचा pH ${s.soilPh} आणि नत्र ${s.nitrogen} आहे.`
      );
    } else if (lang === 'hi') {
      onSpeak(
        `${plot.name.hi} के सेंसर आंकड़े: मिट्टी की नमी ${s.soilMoisture} प्रतिशत, तापमान ${s.temperature.toFixed(1)} डिग्री, हवा की नमी ${s.humidity} प्रतिशत, मिट्टी pH ${s.soilPh} और नाइट्रोजन ${s.nitrogen} है।`
      );
    } else {
      onSpeak(
        `${plot.name.en} sensors: Soil moisture is ${s.soilMoisture} percent, air temperature ${s.temperature.toFixed(1)} degrees, humidity ${s.humidity} percent, soil pH ${s.soilPh}, and nitrogen ${s.nitrogen} ppm.`
      );
    }
  };

  const nutrientBars = [
    {
      label: lang === 'mr' ? 'नत्र (Nitrogen - N)' : lang === 'hi' ? 'नाइट्रोजन (N)' : 'Nitrogen (N)',
      val: s.nitrogen,
      max: 100,
      idealMin: 50,
      unit: 'ppm',
      color: 'bg-emerald-500',
    },
    {
      label: lang === 'mr' ? 'स्फुरद (Phosphorus - P)' : lang === 'hi' ? 'फास्फोरस (P)' : 'Phosphorus (P)',
      val: s.phosphorus,
      max: 90,
      idealMin: 35,
      unit: 'ppm',
      color: 'bg-amber-500',
    },
    {
      label: lang === 'mr' ? 'पालाश (Potassium - K)' : lang === 'hi' ? 'पोटाश (K)' : 'Potassium (K)',
      val: s.potassium,
      max: 260,
      idealMin: 140,
      unit: 'ppm',
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Plot Tabs */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900">
              {t(UI_TEXT.sensors.title, lang)}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t(UI_TEXT.sensors.subtitle, lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={speakSensors}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-emerald-500 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              {t(UI_TEXT.common.listen, lang)}
            </button>
            <button
              type="button"
              onClick={() => onSimulateDryStress(plot.id)}
              className="rounded-2xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              🔥 {t(UI_TEXT.sensors.simulateSpike, lang)}
            </button>
            <button
              type="button"
              onClick={() => onRestoreNormal(plot.id)}
              className="rounded-2xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50 cursor-pointer"
            >
              💧 {t(UI_TEXT.sensors.restoreNormal, lang)}
            </button>
          </div>
        </div>

        {/* Plot Selector Pills */}
        <div className="mt-5 flex flex-wrap gap-2.5">
          {plots.map((p) => {
            const active = p.id === plot.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPlot(p.id)}
                className={`flex items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-left transition cursor-pointer ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                    : 'border-slate-200 bg-white/85 text-slate-800 hover:border-emerald-300'
                }`}
              >
                <span
                  className={`rounded-lg px-2 py-0.5 text-xs font-extrabold ${
                    active ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {p.code}
                </span>
                <div>
                  <div className="text-xs font-extrabold">{t(p.name, lang)}</div>
                  <div className={`text-[11px] ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                    💧 {p.sensors.soilMoisture}% • 🌡️ {p.sensors.temperature.toFixed(1)}°C
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Colorful Visual Gauges */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-600" />
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                {t(plot.name, lang)} — Live Sensor Dials
              </h3>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                s.soilMoisture < 32
                  ? 'bg-red-100 text-red-700'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {t(moistureTag, lang)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 py-2 sm:grid-cols-4">
            <RadialGauge
              value={s.soilMoisture}
              max={100}
              label={t(UI_TEXT.dashboard.quickMetrics.soilMoisture, lang)}
              strokeColor={s.soilMoisture < 32 ? '#ef4444' : '#0284c7'}
            />
            <RadialGauge
              value={s.temperature}
              max={50}
              unit="°C"
              label={t(UI_TEXT.dashboard.quickMetrics.temperature, lang)}
              strokeColor="#f59e0b"
            />
            <RadialGauge
              value={s.humidity}
              max={100}
              label={t(UI_TEXT.dashboard.quickMetrics.humidity, lang)}
              strokeColor="#10b981"
            />
            <RadialGauge
              value={s.soilPh}
              max={14}
              unit=" pH"
              label="Soil pH"
              strokeColor="#8b5cf6"
            />
          </div>

          {/* Secondary Microclimate Chips */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-sky-50/90 p-3 border border-sky-200">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-sky-800">
                <Waves className="h-3.5 w-3.5" />
                EC Salinity
              </div>
              <div className="font-display mt-1 text-lg font-extrabold text-slate-900">
                {s.ec} dS/m
              </div>
            </div>
            <div className="rounded-2xl bg-amber-50/90 p-3 border border-amber-200">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800">
                <Sun className="h-3.5 w-3.5" />
                Sunlight
              </div>
              <div className="font-display mt-1 text-lg font-extrabold text-slate-900">
                {Math.round(s.lightIntensity / 1000)}k lux
              </div>
            </div>
            <div className="rounded-2xl bg-emerald-50/90 p-3 border border-emerald-200">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800">
                <Droplets className="h-3.5 w-3.5" />
                Leaf Dew
              </div>
              <div className="font-display mt-1 text-lg font-extrabold text-slate-900">
                {s.leafWetness}%
              </div>
            </div>
            <div className="rounded-2xl bg-indigo-50/90 p-3 border border-indigo-200">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-800">
                <Thermometer className="h-3.5 w-3.5" />
                Root Temp
              </div>
              <div className="font-display mt-1 text-lg font-extrabold text-slate-900">
                {s.soilTemperature.toFixed(1)}°C
              </div>
            </div>
          </div>
        </div>

        {/* Right: Soil NPK Fertility Bars + GPS */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-5 lg:col-span-5">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <FlaskConical className="h-5 w-5 text-emerald-600" />
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                {t(UI_TEXT.sensors.soilHealthCard, lang)}
              </h3>
            </div>

            <div className="space-y-4">
              {nutrientBars.map((bar) => {
                const pct = Math.min(100, Math.round((bar.val / bar.max) * 100));
                const low = bar.val < bar.idealMin;
                return (
                  <div key={bar.label} className="rounded-2xl bg-white/80 p-3 border border-slate-100">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-800">{bar.label}</span>
                      <span className={low ? 'text-red-600' : 'text-emerald-700'}>
                        {bar.val} {bar.unit} {low ? '⚠️' : '✅'}
                      </span>
                    </div>
                    <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          low ? 'bg-amber-500' : bar.color
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-emerald-950/90 p-4 text-xs text-emerald-100">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-300">
                <MapPin className="h-4 w-4" />
                Plot GPS & Last Drip
              </span>
              <span className="font-mono text-[11px]">
                {plot.gps.lat}, {plot.gps.lng}
              </span>
            </div>
            <div className="mt-1.5 text-emerald-200/90">
              💧 {t(plot.lastIrrigated, lang)} • 🌱 {plot.variety}
            </div>
          </div>
        </div>
      </div>

      {/* 24-Hour History Chart */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <h3 className="font-display mb-3 text-lg font-extrabold text-slate-900">
          {t(UI_TEXT.dashboard.trendTitle, lang)} — {t(plot.name, lang)}
        </h3>
        <MoistureTempChart data={plot.history24h} lang={lang} />
      </section>
    </div>
  );
};
