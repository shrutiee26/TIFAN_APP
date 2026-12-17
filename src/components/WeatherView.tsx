import React, { useState } from 'react';
import {
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  RefreshCw,
  ShieldCheck,
  Sun,
  Volume2,
  Wind,
} from 'lucide-react';
import { UI_TEXT, t } from '../i18n/translations';
import { DailyForecast, Language, WeatherData } from '../types/farm';

interface WeatherViewProps {
  lang: Language;
  weather: WeatherData;
  onRefreshWeather: () => Promise<void>;
  onSpeak: (text: string) => void;
}

function WeatherIcon({
  condition,
  className = 'h-7 w-7',
}: {
  condition: DailyForecast['condition'];
  className?: string;
}) {
  switch (condition) {
    case 'sunny':
      return <Sun className={`${className} text-amber-500`} />;
    case 'rain':
      return <CloudRain className={`${className} text-sky-600`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-indigo-600`} />;
    case 'breezy':
      return <Wind className={`${className} text-teal-600`} />;
    default:
      return <CloudSun className={`${className} text-amber-500`} />;
  }
}

export const WeatherView: React.FC<WeatherViewProps> = ({
  lang,
  weather,
  onRefreshWeather,
  onSpeak,
}) => {
  const [loading, setLoading] = useState(false);

  const handleRefresh = async () => {
    setLoading(true);
    await onRefreshWeather();
    setLoading(false);
  };

  const speakForecast = () => {
    onSpeak(
      `${t(weather.rainAlert.headline, lang)}. ${t(weather.rainAlert.advice, lang)}`
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Weather Hero + Rain Alert */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-800">
              <span>📍 {t(weather.location, lang)}</span>
              <span>•</span>
              <span>{weather.isLiveApi ? 'Open-Meteo Live' : 'Agro Demo Sync'}</span>
            </div>
            <h2 className="font-display mt-2 text-2xl font-extrabold text-slate-900">
              {t(UI_TEXT.weather.title, lang)}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t(UI_TEXT.weather.subtitle, lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={speakForecast}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-emerald-500 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              {t(UI_TEXT.common.listen, lang)}
            </button>
            <button
              type="button"
              onClick={() => void handleRefresh()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-2xl border border-sky-300 bg-white px-4 py-2.5 text-xs font-bold text-sky-800 shadow-sm hover:bg-sky-50 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              {t(UI_TEXT.weather.fetchLiveWeather, lang)}
            </button>
          </div>
        </div>

        {/* Current Snapshot + Rain Alert Banner */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex items-center justify-between rounded-2xl bg-gradient-to-br from-sky-500 to-emerald-600 p-5 text-white shadow-lg lg:col-span-5">
            <div>
              <div className="text-xs font-bold uppercase tracking-wide text-sky-100">
                Now • {weather.updatedAt}
              </div>
              <div className="font-display mt-1 text-4xl font-extrabold">
                {weather.current.temp}°C
              </div>
              <div className="mt-1 text-xs font-semibold text-sky-100">
                💧 {weather.current.humidity}% • 💨 {weather.current.windKmh} km/h • 🌧️{' '}
                {weather.current.rainNext24hMm} mm
              </div>
            </div>
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/20 backdrop-blur">
              <WeatherIcon condition={weather.current.condition} className="h-12 w-12 text-yellow-200" />
            </div>
          </div>

          <div
            className={`flex flex-col justify-center rounded-2xl border p-5 lg:col-span-7 ${
              weather.rainAlert.active
                ? 'border-amber-300 bg-amber-50/95 text-amber-950'
                : 'border-emerald-300 bg-emerald-50/95 text-emerald-950'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-extrabold">
              <CloudRain className="h-5 w-5 text-amber-600" />
              <span>{t(weather.rainAlert.headline, lang)}</span>
            </div>
            <p className="mt-1.5 text-sm font-medium opacity-90">
              {t(weather.rainAlert.advice, lang)}
            </p>
          </div>
        </div>
      </section>

      {/* Hourly Spray Window Advisor */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <h3 className="font-display text-lg font-extrabold text-slate-900">
            {t(UI_TEXT.weather.sprayAdvisor, lang)}
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {weather.hourlySpray.map((slot) => (
            <div
              key={slot.hour}
              className={`rounded-2xl border p-3.5 text-center transition ${
                slot.suitable
                  ? 'border-emerald-300 bg-emerald-50/90'
                  : 'border-rose-200 bg-rose-50/80'
              }`}
            >
              <div className="text-xs font-extrabold text-slate-800">{slot.hour}</div>
              <div className="font-display mt-1 text-xl font-extrabold text-slate-900">
                {slot.temp}°C
              </div>
              <div className="mt-1 text-[11px] font-semibold text-slate-600">
                💨 {slot.windKmh} km/h • 🌧️ {slot.rainChance}%
              </div>
              <div
                className={`mt-2 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  slot.suitable
                    ? 'bg-emerald-600 text-white'
                    : 'bg-rose-600 text-white'
                }`}
              >
                {slot.suitable
                  ? t(UI_TEXT.weather.goodToSpray, lang)
                  : t(UI_TEXT.weather.avoidSpray, lang)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7-Day Farm Outlook */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <h3 className="font-display mb-4 text-lg font-extrabold text-slate-900">
          {t(UI_TEXT.weather.forecast7Day, lang)}
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {weather.forecast7Day.map((d, idx) => (
            <div
              key={idx}
              className="glass-card-hover flex flex-col items-center justify-between rounded-2xl border border-white/80 bg-white/85 p-3.5 text-center"
            >
              <div className="text-xs font-extrabold text-slate-800">
                {t(d.day, lang)}
              </div>
              <div className="my-2.5">
                <WeatherIcon condition={d.condition} className="h-9 w-9" />
              </div>
              <div className="font-display text-base font-extrabold text-slate-900">
                {d.tempMax}° <span className="text-xs font-semibold text-slate-400">/ {d.tempMin}°</span>
              </div>
              <div className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-sky-700">
                <Droplets className="h-3 w-3" />
                {d.rainChance}% ({d.rainMm}mm)
              </div>
              <span
                className={`mt-2 w-full rounded-full py-0.5 text-[10px] font-bold ${
                  d.spraySuitable
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {d.spraySuitable ? '✅ Spray OK' : '⚠️ No Spray'}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
