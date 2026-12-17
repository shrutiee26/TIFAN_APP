import React from 'react';
import {
  CheckCircle2,
  CloudRain,
  Droplets,
  Flame,
  Leaf,
  MessageCircle,
  Sparkles,
  Sprout,
  Thermometer,
  Volume2,
  Wind,
} from 'lucide-react';
import { UI_TEXT, t } from '../i18n/translations';
import {
  AppTab,
  Language,
  PlotZone,
  Recommendation,
  UrgencyLevel,
  WeatherData,
} from '../types/farm';
import {
  Farm3DPlotMap,
  LivingCropIllustration,
  MoistureTempChart,
} from './VisualCharts';

interface DashboardViewProps {
  lang: Language;
  plots: PlotZone[];
  selectedPlotId: string;
  onSelectPlot: (id: string) => void;
  weather: WeatherData;
  recommendations: Recommendation[];
  completedRecIds: string[];
  onToggleRecDone: (id: string) => void;
  onSpeak: (text: string) => void;
  onNavigate: (tab: AppTab) => void;
}

const URGENCY_BADGE: Record<UrgencyLevel, string> = {
  urgent: 'bg-red-100 text-red-700 border-red-300',
  attention: 'bg-amber-100 text-amber-800 border-amber-300',
  good: 'bg-emerald-100 text-emerald-800 border-emerald-300',
};

const CATEGORY_ICON: Record<Recommendation['category'], React.ReactNode> = {
  irrigation: <Droplets className="h-5 w-5 text-sky-600" />,
  fertilizer: <Sprout className="h-5 w-5 text-emerald-600" />,
  pesticide: <Leaf className="h-5 w-5 text-amber-600" />,
  weather: <CloudRain className="h-5 w-5 text-indigo-600" />,
  harvest: <Sparkles className="h-5 w-5 text-yellow-600" />,
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  lang,
  plots,
  selectedPlotId,
  onSelectPlot,
  weather,
  recommendations,
  completedRecIds,
  onToggleRecDone,
  onSpeak,
  onNavigate,
}) => {
  const activePlot = plots.find((p) => p.id === selectedPlotId) ?? plots[0];
  const avgHealth = Math.round(
    plots.reduce((acc, p) => acc + p.healthScore, 0) / plots.length
  );

  const readFarmSummary = () => {
    const topRec = recommendations.find((r) => !completedRecIds.includes(r.id));
    if (lang === 'mr') {
      onSpeak(
        `नमस्कार शेतकरी दादा. तुमच्या संपूर्ण शेताचे आरोग्य ${avgHealth} टक्के आहे. ${activePlot.name.mr} मध्ये जमिनीचा ओलावा ${activePlot.sensors.soilMoisture} टक्के आणि तापमान ${Math.round(activePlot.sensors.temperature)} अंश आहे. ${
          topRec ? `आजचे महत्त्वाचे काम: ${topRec.title.mr}.` : 'सर्व कामे पूर्ण आहेत.'
        }`
      );
    } else if (lang === 'hi') {
      onSpeak(
        `नमस्ते किसान भाई। आज आपके खेत का कुल स्वास्थ्य ${avgHealth} प्रतिशत है। ${activePlot.name.hi} में मिट्टी की नमी ${activePlot.sensors.soilMoisture} प्रतिशत और तापमान ${Math.round(activePlot.sensors.temperature)} डिग्री है। ${
          topRec ? `आज की जरूरी सलाह: ${topRec.title.hi}।` : 'सभी काम पूरे हैं।'
        }`
      );
    } else {
      onSpeak(
        `Namaste! Overall farm health is ${avgHealth} percent. ${activePlot.name.en} has ${activePlot.sensors.soilMoisture} percent soil moisture and ${Math.round(activePlot.sensors.temperature)} degrees temperature. ${
          topRec ? `Top action today: ${topRec.title.en}.` : 'All farming tasks are up to date.'
        }`
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Greeting Banner */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              <span>{t(UI_TEXT.dashboard.overallHealth, lang)}: {avgHealth}%</span>
            </div>
            <h2 className="font-display mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {t(UI_TEXT.dashboard.welcomeTitle, lang)}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              {t(UI_TEXT.dashboard.welcomeSub, lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={readFarmSummary}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:scale-[1.02] hover:from-emerald-500 hover:to-teal-500 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              {t(UI_TEXT.dashboard.readSummaryBtn, lang)}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="inline-flex items-center gap-2 rounded-2xl border border-emerald-300 bg-white/90 px-4 py-3 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50 cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              {t(UI_TEXT.common.askAi, lang)}
            </button>
          </div>
        </div>

        {/* 4 Farmer-Friendly Quick Metric Cards */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="glass-card-hover rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50/90 to-white/90 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-800">
                {t(UI_TEXT.dashboard.quickMetrics.soilMoisture, lang)}
              </span>
              <Droplets className="h-5 w-5 text-sky-500" />
            </div>
            <div className="font-display mt-2 text-2xl font-extrabold text-slate-900">
              {activePlot.sensors.soilMoisture}%
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-sky-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  activePlot.sensors.soilMoisture < 32 ? 'bg-amber-500' : 'bg-sky-500'
                }`}
                style={{ width: `${activePlot.sensors.soilMoisture}%` }}
              />
            </div>
          </div>

          <div className="glass-card-hover rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/90 to-white/90 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-800">
                {t(UI_TEXT.dashboard.quickMetrics.temperature, lang)}
              </span>
              <Thermometer className="h-5 w-5 text-amber-500" />
            </div>
            <div className="font-display mt-2 text-2xl font-extrabold text-slate-900">
              {activePlot.sensors.temperature.toFixed(1)}°C
            </div>
            <div className="mt-1 text-xs font-semibold text-amber-700">
              Soil: {activePlot.sensors.soilTemperature.toFixed(1)}°C
            </div>
          </div>

          <div className="glass-card-hover rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/90 to-white/90 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-800">
                {t(UI_TEXT.dashboard.quickMetrics.humidity, lang)}
              </span>
              <Wind className="h-5 w-5 text-emerald-500" />
            </div>
            <div className="font-display mt-2 text-2xl font-extrabold text-slate-900">
              {activePlot.sensors.humidity}%
            </div>
            <div className="mt-1 text-xs font-semibold text-emerald-700">
              pH {activePlot.sensors.soilPh} • NPK {activePlot.sensors.nitrogen}
            </div>
          </div>

          <div className="glass-card-hover rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 to-white/90 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-800">
                {t(UI_TEXT.dashboard.quickMetrics.rainChance, lang)}
              </span>
              <CloudRain className="h-5 w-5 text-indigo-500" />
            </div>
            <div className="font-display mt-2 text-2xl font-extrabold text-slate-900">
              {weather.forecast7Day[0]?.rainChance ?? 20}%
            </div>
            <div className="mt-1 text-xs font-semibold text-indigo-700">
              {weather.current.rainNext24hMm} mm
            </div>
          </div>
        </div>
      </section>

      {/* Middle Visual Section: 3D Farm Twin + Living Crop Illustration + 24h Graph */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                {t(UI_TEXT.dashboard.activePlots, lang)}
              </h3>
              <p className="text-xs text-slate-500">
                {t(UI_TEXT.dashboard.tapPlotHint, lang)}
              </p>
            </div>
            <span className="rounded-xl bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
              {activePlot.code} • {activePlot.areaAcres} {t(UI_TEXT.common.acres, lang)}
            </span>
          </div>

          <Farm3DPlotMap
            plots={plots}
            selectedPlotId={activePlot.id}
            onSelectPlot={onSelectPlot}
            lang={lang}
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-emerald-50/90 px-4 py-2.5 text-xs font-semibold text-emerald-900">
            <span>🌱 {t(activePlot.crop, lang)}</span>
            <span>📍 {t(activePlot.growthStage, lang)}</span>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-5 lg:col-span-3">
          <h3 className="font-display mb-3 text-lg font-extrabold text-slate-900">
            {t(UI_TEXT.dashboard.cropStageTitle, lang)}
          </h3>
          <LivingCropIllustration
            healthScore={activePlot.healthScore}
            moisture={activePlot.sensors.soilMoisture}
            lang={lang}
          />
          <button
            type="button"
            onClick={() => onNavigate('detector')}
            className="mt-3 w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow transition hover:bg-emerald-500 cursor-pointer"
          >
            📷 {t(UI_TEXT.nav.detector, lang)}
          </button>
        </div>

        <div className="glass-panel rounded-3xl p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              {t(UI_TEXT.dashboard.trendTitle, lang)}
            </h3>
            <span className="text-xs font-bold text-emerald-700">
              {t(activePlot.name, lang)}
            </span>
          </div>
          <MoistureTempChart data={activePlot.history24h} lang={lang} />
        </div>
      </div>

      {/* AI Farming Recommendations */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-xl font-extrabold text-slate-900">
                {t(UI_TEXT.dashboard.aiActionsTitle, lang)}
              </h3>
              <p className="text-xs text-slate-500">
                {recommendations.length} AI insights from Camera + Soil Sensors + Weather
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {recommendations.map((rec) => {
            const isDone = completedRecIds.includes(rec.id);
            return (
              <div
                key={rec.id}
                className={`glass-card-hover flex flex-col justify-between rounded-2xl border p-4 transition ${
                  isDone
                    ? 'border-emerald-200 bg-emerald-50/60 opacity-75'
                    : 'border-white/80 bg-white/85'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100">
                        {CATEGORY_ICON[rec.category]}
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          URGENCY_BADGE[rec.urgency]
                        }`}
                      >
                        {t(UI_TEXT.common[rec.urgency], lang)}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        {t(rec.impactBadge, lang)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onSpeak(
                          `${t(rec.title, lang)}. ${t(rec.reason, lang)} ${rec.actionSteps[lang].join('. ')}`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      {t(UI_TEXT.common.listen, lang)}
                    </button>
                  </div>

                  <h4 className="font-display mt-3 text-base font-extrabold text-slate-900">
                    {t(rec.title, lang)}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    <strong className="text-slate-800">
                      {t(UI_TEXT.dashboard.whyAiSuggests, lang)}{' '}
                    </strong>
                    {t(rec.reason, lang)}
                  </p>

                  <ul className="mt-3 space-y-1.5">
                    {rec.actionSteps[lang].map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs font-medium text-slate-700"
                      >
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-[11px] font-semibold text-slate-500">
                    📍 {t(rec.plotName, lang)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleRecDone(rec.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                      isDone
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 text-white hover:bg-emerald-700'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isDone
                      ? t(UI_TEXT.common.completed, lang)
                      : t(UI_TEXT.common.markDone, lang)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
