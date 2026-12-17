import React from 'react';
import { Droplets, Sparkles, ThermometerSun, Wind } from 'lucide-react';
import { t } from '../i18n/translations';
import { Language, PlotZone, UrgencyLevel } from '../types/farm';

export const RadialGauge: React.FC<{
  value: number;
  max?: number;
  label: string;
  unit?: string;
  colorClass?: string;
  strokeColor?: string;
  size?: number;
}> = ({
  value,
  max = 100,
  label,
  unit = '%',
  strokeColor = '#10b981',
  size = 112,
}) => {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const r = 40;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ - (pct / 100) * circ;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="rgba(16, 185, 129, 0.14)"
            strokeWidth="10"
          />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-xl font-extrabold text-slate-800">
            {Math.round(value * 10) / 10}
            <span className="text-xs font-semibold text-slate-500">{unit}</span>
          </span>
        </div>
      </div>
      <span className="mt-1.5 text-center text-xs font-semibold text-slate-600">
        {label}
      </span>
    </div>
  );
};

export const LivingCropIllustration: React.FC<{
  healthScore: number;
  moisture: number;
  lang: Language;
}> = ({ healthScore, moisture, lang }) => {
  const isDry = moisture < 32;
  const isGreat = healthScore >= 85 && !isDry;
  const leafColor = isGreat ? '#16a34a' : isDry ? '#ca8a04' : '#22c55e';
  const leafLight = isGreat ? '#4ade80' : isDry ? '#facc15' : '#86efac';

  const statusText = isDry
    ? {
        en: 'Leaves thirsty — give drip water',
        mr: 'पाने तहानलेली आहेत — पाणी द्या',
        hi: 'पत्तियां प्यासी हैं — सिंचाई करें',
      }
    : isGreat
      ? {
          en: 'Thriving lush green growth!',
          mr: 'पीक टवटवीत व जोमदार आहे!',
          hi: 'फसल हरी-भरी और स्वस्थ है!',
        }
      : {
          en: 'Growing well — keep watching',
          mr: 'पीक चांगले वाढत आहे',
          hi: 'फसल अच्छी बढ़ रही है',
        };

  return (
    <div className="relative flex flex-col items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-sky-100/80 via-emerald-50/70 to-amber-900/20 p-4 border border-emerald-200/70">
      <div className="flex w-full items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-emerald-800 shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          {healthScore}%
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-sky-100/90 px-2.5 py-1 text-xs font-semibold text-sky-800">
          <Droplets className="h-3.5 w-3.5 text-sky-600" />
          {moisture}%
        </span>
      </div>

      <svg viewBox="0 0 220 170" className="my-1 h-40 w-full max-w-[230px]">
        {/* Sun */}
        <circle cx="182" cy="30" r="16" fill="#fde047" opacity="0.9" />
        {/* Soil mound */}
        <path d="M15 148 Q110 132 205 148 L205 168 L15 168 Z" fill="#78350f" opacity="0.88" />
        {/* Water droplets if hydrated */}
        {!isDry && (
          <g fill="#38bdf8" opacity="0.85">
            <circle cx="65" cy="142" r="3" />
            <circle cx="152" cy="144" r="3" />
          </g>
        )}
        {/* Maize Plant */}
        <g className="animate-sway-leaf">
          <path
            d="M110 144 Q112 95 110 35"
            stroke="#15803d"
            strokeWidth="9"
            strokeLinecap="round"
            fill="none"
          />
          {/* Left lower leaf */}
          <path
            d={isDry ? 'M108 112 Q65 110 46 132' : 'M108 112 Q65 88 42 108'}
            stroke={leafColor}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
          {/* Right lower leaf */}
          <path
            d={isDry ? 'M112 106 Q155 104 176 128' : 'M112 106 Q155 82 178 102'}
            stroke={leafColor}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
          {/* Left upper leaf */}
          <path
            d="M109 76 Q70 52 50 72"
            stroke={leafLight}
            strokeWidth="7.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Right upper leaf */}
          <path
            d="M111 66 Q150 44 170 64"
            stroke={leafLight}
            strokeWidth="7.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Tassel / bloom top */}
          <path d="M110 36 L100 18 M110 36 L110 14 M110 36 L120 18" stroke="#facc15" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      </svg>

      <div className="w-full rounded-xl bg-white/85 px-3 py-2 text-center text-xs font-bold text-slate-800 shadow-sm">
        {t(statusText, lang)}
      </div>
    </div>
  );
};

export const MoistureTempChart: React.FC<{
  data: PlotZone['history24h'];
  lang: Language;
}> = ({ data, lang }) => {
  const width = 460;
  const height = 165;
  const padX = 28;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const moisturePts = data.map((d, i) => {
    const x = padX + (i / Math.max(1, data.length - 1)) * innerW;
    const y = padY + innerH - (Math.min(100, Math.max(0, d.moisture)) / 100) * innerH;
    return { x, y, val: d.moisture, time: d.time };
  });

  const tempPts = data.map((d, i) => {
    const x = padX + (i / Math.max(1, data.length - 1)) * innerW;
    const y = padY + innerH - (Math.min(45, Math.max(10, d.temp)) / 45) * innerH;
    return { x, y, val: d.temp, time: d.time };
  });

  const toPath = (pts: { x: number; y: number }[]) =>
    pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  const areaPath = `${toPath(moisturePts)} L ${moisturePts[moisturePts.length - 1].x} ${height - padY} L ${moisturePts[0].x} ${height - padY} Z`;

  return (
    <div className="w-full">
      <div className="mb-2 flex flex-wrap items-center gap-4 text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5 text-sky-700">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
          <Droplets className="h-3.5 w-3.5" />
          {lang === 'mr' ? 'जमिनीतील ओलावा (%)' : lang === 'hi' ? 'मिट्टी की नमी (%)' : 'Soil Moisture (%)'}
        </span>
        <span className="inline-flex items-center gap-1.5 text-amber-700">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          <ThermometerSun className="h-3.5 w-3.5" />
          {lang === 'mr' ? 'तापमान (°C)' : lang === 'hi' ? 'तापमान (°C)' : 'Temperature (°C)'}
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        <defs>
          <linearGradient id="moistureFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {/* Horizontal guide lines */}
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={padX}
            y1={padY + innerH * f}
            x2={width - padX}
            y2={padY + innerH * f}
            stroke="rgba(16, 185, 129, 0.16)"
            strokeDasharray="4 4"
          />
        ))}
        <path d={areaPath} fill="url(#moistureFill)" />
        <path
          d={toPath(moisturePts)}
          fill="none"
          stroke="#0284c7"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d={toPath(tempPts)}
          fill="none"
          stroke="#f59e0b"
          strokeWidth="2.8"
          strokeDasharray="6 4"
          strokeLinecap="round"
        />
        {moisturePts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#fff" stroke="#0284c7" strokeWidth="2.5" />
            <text
              x={p.x}
              y={p.y - 9}
              textAnchor="middle"
              className="fill-sky-900 text-[10px] font-bold"
            >
              {p.val}%
            </text>
            <text
              x={p.x}
              y={height - 4}
              textAnchor="middle"
              className="fill-slate-500 text-[10px] font-semibold"
            >
              {p.time}
            </text>
          </g>
        ))}
        {tempPts.map((p, i) => (
          <circle key={`t-${i}`} cx={p.x} cy={p.y} r="3.5" fill="#f59e0b" />
        ))}
      </svg>
    </div>
  );
};

export const Farm3DPlotMap: React.FC<{
  plots: PlotZone[];
  selectedPlotId: string;
  onSelectPlot: (id: string) => void;
  lang: Language;
}> = ({ plots, selectedPlotId, onSelectPlot, lang }) => {
  const statusPalette: Record<
    UrgencyLevel,
    { bg: string; border: string; glow: string; badge: string }
  > = {
    urgent: {
      bg: 'from-amber-200 via-amber-100 to-orange-200',
      border: 'border-amber-500',
      glow: 'shadow-amber-500/30',
      badge: 'bg-red-600 text-white',
    },
    attention: {
      bg: 'from-lime-200 via-emerald-100 to-yellow-100',
      border: 'border-emerald-500',
      glow: 'shadow-emerald-500/25',
      badge: 'bg-amber-500 text-white',
    },
    good: {
      bg: 'from-emerald-300 via-green-200 to-teal-200',
      border: 'border-emerald-600',
      glow: 'shadow-emerald-600/35',
      badge: 'bg-emerald-600 text-white',
    },
  };

  return (
    <div className="farm-3d-stage relative flex min-h-[240px] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950/90 via-emerald-900/85 to-teal-950/90 p-5 text-white">
      {/* Subtle 3D grid horizon */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, #34d399 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      <div className="farm-3d-board relative grid w-full max-w-[460px] grid-cols-2 gap-3 py-3 sm:grid-cols-2">
        {plots.map((plot) => {
          const isSelected = plot.id === selectedPlotId;
          const style = statusPalette[plot.status];
          return (
            <button
              key={plot.id}
              type="button"
              onClick={() => onSelectPlot(plot.id)}
              className={`group relative flex flex-col justify-between rounded-2xl border-2 bg-gradient-to-br p-3 text-left text-slate-900 transition-all duration-300 cursor-pointer ${
                style.bg
              } ${style.border} ${
                isSelected
                  ? `-translate-y-3 scale-105 ring-4 ring-white/80 shadow-2xl ${style.glow}`
                  : 'opacity-90 hover:-translate-y-1.5 hover:opacity-100 shadow-lg'
              }`}
              style={{ minHeight: '142px' }}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="rounded-lg bg-slate-900/85 px-2 py-0.5 text-xs font-extrabold text-white">
                  {plot.code}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${style.badge}`}>
                  {plot.healthScore}%
                </span>
              </div>

              {/* Stylized 3D crop furrows */}
              <div className="my-2 flex flex-col gap-1.5">
                {[0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className="flex items-center justify-around rounded-full bg-amber-900/20 py-0.5"
                  >
                    {[0, 1, 2, 3].map((leaf) => (
                      <span
                        key={leaf}
                        className={`h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-125 ${
                          plot.status === 'urgent'
                            ? 'bg-amber-600'
                            : plot.status === 'attention'
                              ? 'bg-lime-600'
                              : 'bg-emerald-600'
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>

              <div>
                <div className="truncate text-xs font-extrabold text-slate-900">
                  {t(plot.name, lang)}
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-[11px] font-semibold text-slate-700">
                  <span>💧 {plot.sensors.soilMoisture}%</span>
                  <span>🌡️ {Math.round(plot.sensors.temperature)}°</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Compass & Wind indicator */}
      <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-emerald-100 backdrop-blur-md">
        <Wind className="h-3.5 w-3.5 text-emerald-300" />
        <span>3D Live Twin</span>
      </div>
    </div>
  );
};
