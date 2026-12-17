import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Cpu,
  ImagePlus,
  MessageCircle,
  ScanLine,
  ShieldAlert,
  Sparkles,
  StopCircle,
  Volume2,
} from 'lucide-react';
import { DEMO_DETECTIONS } from '../data/demoFarmData';
import { UI_TEXT, t } from '../i18n/translations';
import { hardwareBridge } from '../services/hardwareBridge';
import {
  CropDetectionResult,
  CropType,
  Language,
  PlotZone,
} from '../types/farm';

interface CropDetectorViewProps {
  lang: Language;
  plots: PlotZone[];
  selectedPlotId: string;
  onSelectPlot: (id: string) => void;
  latestDetection: CropDetectionResult;
  onNewDetection: (res: CropDetectionResult) => void;
  onSpeak: (text: string) => void;
  onAskAboutScan: () => void;
  piUrl: string;
  piConnected: boolean;
}

const CROP_OPTIONS: { id: CropType; label: Record<Language, string> }[] = [
  { id: 'auto', label: { en: 'Auto Detect Crop', mr: 'पीक आपोआप ओळखा', hi: 'फसल अपने-आप पहचानें' } },
  { id: 'maize', label: { en: 'Maize (Corn)', mr: 'मका', hi: 'मक्का' } },
  { id: 'wheat', label: { en: 'Wheat', mr: 'गहू', hi: 'गेहूँ' } },
  { id: 'sorghum', label: { en: 'Sorghum (Jowar)', mr: 'ज्वारी', hi: 'ज्वार' } },
  { id: 'gram', label: { en: 'Gram (Chana)', mr: 'हरभरा', hi: 'चना' } },
];

export const CropDetectorView: React.FC<CropDetectorViewProps> = ({
  lang,
  plots,
  selectedPlotId,
  latestDetection,
  onNewDetection,
  onSpeak,
  onAskAboutScan,
  piUrl,
  piConnected,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [preferredCrop, setPreferredCrop] = useState<CropType>('auto');

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        lang === 'mr'
          ? 'या ब्राउझरमध्ये कॅमेरा उपलब्ध नाही. कृपया फोटो अपलोड करा किंवा डेमो नमुने पहा.'
          : lang === 'hi'
            ? 'इस ब्राउज़र में कैमरा उपलब्ध नहीं है। कृपया फोटो अपलोड करें या डेमो नमूने देखें।'
            : 'Camera API unavailable in this browser context. You can upload a crop photo or test TIFAN field samples below.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setCameraError(
        lang === 'mr'
          ? 'कॅमेरा परवानगी नाकारली किंवा कॅमेरा सापडला नाही. फोटो अपलोड करा.'
          : lang === 'hi'
            ? 'कैमरा अनुमति नहीं मिली या कैमरा नहीं मिला। कृपया फोटो अपलोड करें।'
            : 'Could not access webcam/DroidCam. Allow camera permission or upload an image file.'
      );
    }
  };

  const runAnalysis = async (
    imageUrl: string,
    source: CropDetectionResult['source']
  ) => {
    setScanning(true);
    await new Promise((r) => setTimeout(r, 650));
    const httpBase = piConnected
      ? piUrl.replace(/^ws/i, 'http').replace(/\/ws$/i, '')
      : undefined;
    const result = await hardwareBridge.analyzeCropImage(
      imageUrl,
      selectedPlotId,
      source,
      preferredCrop,
      httpBase
    );
    onNewDetection(result);
    setScanning(false);
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    stopCamera();
    void runAnalysis(dataUrl, 'camera');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        void runAnalysis(reader.result, 'upload');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const selectDemoSample = async (sample: CropDetectionResult) => {
    setScanning(true);
    await new Promise((r) => setTimeout(r, 450));
    onNewDetection({
      ...sample,
      timestamp: new Date().toISOString(),
    });
    setScanning(false);
  };

  const boxColor = {
    healthy: 'border-emerald-400 bg-emerald-400/15 text-emerald-950',
    warning: 'border-amber-400 bg-amber-400/20 text-amber-950',
    critical: 'border-red-500 bg-red-500/20 text-white',
  };

  const boxBadge = {
    healthy: 'bg-emerald-500 text-white',
    warning: 'bg-amber-500 text-slate-950',
    critical: 'bg-red-600 text-white',
  };

  const activePlot =
    plots.find((p) => p.id === latestDetection.plotId) ?? plots[0];
  const noPlant = latestDetection.isPlantDetected === false;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              <Cpu className="h-3.5 w-3.5" />
              <span>{latestDetection.modelName}</span>
            </div>
            <h2 className="font-display mt-2 text-2xl font-extrabold text-slate-900">
              {t(UI_TEXT.detector.title, lang)}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t(UI_TEXT.detector.subtitle, lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!cameraOpen ? (
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500 cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                {t(UI_TEXT.detector.startCamera, lang)}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={captureFromCamera}
                  className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-amber-400 cursor-pointer"
                >
                  <ScanLine className="h-4 w-4" />
                  {t(UI_TEXT.detector.captureAndScan, lang)}
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow transition hover:bg-red-500 cursor-pointer"
                >
                  <StopCircle className="h-4 w-4" />
                  {t(UI_TEXT.detector.stopCamera, lang)}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-2xl border border-emerald-300 bg-white/90 px-4 py-2.5 text-sm font-bold text-emerald-900 shadow-sm transition hover:bg-emerald-50 cursor-pointer"
            >
              <ImagePlus className="h-4 w-4" />
              {t(UI_TEXT.detector.uploadPhoto, lang)}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        </div>

        {/* Multi-Crop Filter Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-slate-600">
            {lang === 'mr' ? 'पीक प्रकार:' : lang === 'hi' ? 'फसल चुनें:' : 'Target Crop:'}
          </span>
          {CROP_OPTIONS.map((opt) => {
            const active = preferredCrop === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPreferredCrop(opt.id)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white shadow'
                    : 'bg-white/80 text-slate-700 border border-slate-200 hover:bg-emerald-50'
                }`}
              >
                {t(opt.label, lang)}
              </button>
            );
          })}
        </div>

        {cameraError && (
          <div className="mt-3 flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{cameraError}</span>
          </div>
        )}
      </section>

      {/* Main Split: Vision Viewport + AI Diagnosis */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Live Camera or Annotated AI Detection Image */}
        <div className="glass-panel rounded-3xl p-4 sm:p-5 lg:col-span-7">
          <div className="relative overflow-hidden rounded-2xl bg-slate-950 shadow-inner">
            {cameraOpen ? (
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-4 rounded-xl border-2 border-dashed border-emerald-400/70" />
                <div className="absolute bottom-3 left-3 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-emerald-300 backdrop-blur">
                  ● LIVE CAMERA / DROIDCAM FEED
                </div>
              </div>
            ) : (
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={latestDetection.imageUrl}
                  alt="AI Crop Detection Frame"
                  className="h-full w-full object-cover"
                />

                {/* Real AI Bounding Boxes */}
                {!scanning &&
                  !noPlant &&
                  latestDetection.boxes.map((box) => (
                    <div
                      key={box.id}
                      style={{
                        left: `${box.x}%`,
                        top: `${box.y}%`,
                        width: `${box.w}%`,
                        height: `${box.h}%`,
                      }}
                      className={`absolute rounded-lg border-2 transition-all duration-300 ${
                        boxColor[box.severity]
                      }`}
                    >
                      <span
                        className={`absolute -top-6 left-0 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] font-extrabold shadow ${
                          boxBadge[box.severity]
                        }`}
                      >
                        {t(box.label, lang)} {box.confidence}%
                      </span>
                    </div>
                  ))}

                {/* Non-Plant Badge Overlay */}
                {!scanning && noPlant && (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[1px]">
                    <div className="max-w-sm rounded-2xl border-2 border-amber-400 bg-slate-900/95 p-4 text-center text-white shadow-2xl">
                      <AlertTriangle className="mx-auto h-8 w-8 text-amber-400" />
                      <div className="font-display mt-2 text-base font-extrabold text-amber-300">
                        {t(latestDetection.cropName, lang)}
                      </div>
                      <p className="mt-1 text-xs text-slate-200">
                        {t(latestDetection.summary, lang)}
                      </p>
                    </div>
                  </div>
                )}

                {/* Scanning beam overlay */}
                {scanning && (
                  <div className="absolute inset-0 bg-emerald-950/45 backdrop-blur-[2px]">
                    <div className="animate-scan-beam absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_20px_#34d399]" />
                    <div className="flex h-full items-center justify-center">
                      <span className="rounded-2xl bg-slate-900/90 px-4 py-2 text-sm font-bold text-emerald-300 shadow-lg">
                        {t(UI_TEXT.detector.scanningNow, lang)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* TIFAN Field Demo Sample Switcher */}
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-600">
              <span>{t(UI_TEXT.detector.demoSamples, lang)}</span>
              <span className="text-emerald-700">Maize • Wheat • Sorghum • Pest Leaf</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {DEMO_DETECTIONS.map((sample) => {
                const isActive = latestDetection.id === sample.id;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => void selectDemoSample(sample)}
                    className={`group overflow-hidden rounded-2xl border p-1.5 text-left transition cursor-pointer ${
                      isActive
                        ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500/40'
                        : 'border-slate-200 bg-white/80 hover:border-emerald-300'
                    }`}
                  >
                    <img
                      src={sample.imageUrl}
                      alt={t(sample.cropName, lang)}
                      className="h-16 w-full rounded-xl object-cover"
                    />
                    <div className="mt-1.5 truncate px-1 text-[11px] font-bold text-slate-800">
                      {t(sample.cropName, lang)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Clear Farmer-Friendly Diagnosis & Treatment */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-5 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xl font-extrabold text-slate-900">
                {t(UI_TEXT.detector.diagnosis, lang)}
              </h3>
              <button
                type="button"
                onClick={() =>
                  onSpeak(
                    `${t(latestDetection.summary, lang)}. ${
                      latestDetection.issues[0]
                        ? t(latestDetection.issues[0].treatment, lang)
                        : ''
                    }`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow hover:bg-emerald-500 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                {t(UI_TEXT.common.listen, lang)}
              </button>
            </div>

            {/* 3 Quick Vision Score Pills */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-emerald-50 p-3 text-center border border-emerald-200">
                <div className="text-[11px] font-bold text-emerald-700">
                  {t(UI_TEXT.common.healthScore, lang)}
                </div>
                <div className="font-display mt-1 text-2xl font-extrabold text-emerald-900">
                  {noPlant ? '—' : `${latestDetection.healthScore}%`}
                </div>
              </div>
              <div className="rounded-2xl bg-sky-50 p-3 text-center border border-sky-200">
                <div className="text-[11px] font-bold text-sky-700">
                  {t(UI_TEXT.detector.stemsDetected, lang)}
                </div>
                <div className="font-display mt-1 text-2xl font-extrabold text-sky-900">
                  {latestDetection.stemCount}
                </div>
              </div>
              <div className="rounded-2xl bg-amber-50 p-3 text-center border border-amber-200">
                <div className="text-[11px] font-bold text-amber-700">
                  {t(UI_TEXT.common.confidence, lang)}
                </div>
                <div className="font-display mt-1 text-2xl font-extrabold text-amber-900">
                  {latestDetection.confidence}%
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white/90 p-3.5 border border-slate-200 text-xs font-semibold text-slate-700">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>🌱 {t(latestDetection.cropName, lang)}</span>
                <span>📍 {t(activePlot.name, lang)}</span>
              </div>
              <p className="mt-2 text-sm font-bold text-slate-900">
                {t(latestDetection.summary, lang)}
              </p>
            </div>

            {/* Issue & Prescription Cards */}
            <div className="space-y-3">
              {latestDetection.issues.map((issue) => {
                const isHealthy = issue.type === 'healthy' && !noPlant;
                return (
                  <div
                    key={issue.id}
                    className={`rounded-2xl border p-4 ${
                      isHealthy
                        ? 'border-emerald-300 bg-emerald-50/90'
                        : issue.severity === 'urgent'
                          ? 'border-red-300 bg-red-50/90'
                          : 'border-amber-300 bg-amber-50/90'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {isHealthy ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <ShieldAlert className="h-5 w-5 text-amber-600" />
                      )}
                      <h4 className="font-display text-base font-extrabold text-slate-900">
                        {t(issue.title, lang)}
                      </h4>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {t(issue.description, lang)}
                    </p>
                    <div className="mt-3 rounded-xl bg-white/90 p-3 text-xs font-semibold text-slate-900 shadow-sm">
                      <span className="inline-flex items-center gap-1 font-extrabold text-emerald-700">
                        <Sparkles className="h-3.5 w-3.5" />
                        {lang === 'mr'
                          ? 'उपाय:'
                          : lang === 'hi'
                            ? 'उपाय:'
                            : 'Recommended Action:'}
                      </span>{' '}
                      {t(issue.treatment, lang)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onAskAboutScan}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3 text-sm font-bold text-white shadow transition hover:bg-emerald-700 cursor-pointer"
          >
            <MessageCircle className="h-4 w-4" />
            {t(UI_TEXT.detector.discussWithAi, lang)}
          </button>
        </div>
      </div>
    </div>
  );
};
