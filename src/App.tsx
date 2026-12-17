import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  Bot,
  Camera,
  CloudSun,
  Cpu,
  LayoutDashboard,
  Pause,
  Play,
  Sprout,
  VolumeX,
} from 'lucide-react';
import { AssistantView } from './components/AssistantView';
import { CropDetectorView } from './components/CropDetectorView';
import { DashboardView } from './components/DashboardView';
import { HardwareView } from './components/HardwareView';
import { InteractiveFarmBackground } from './components/InteractiveFarmBackground';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { SensorMonitorView } from './components/SensorMonitorView';
import { WeatherView } from './components/WeatherView';
import {
  DEMO_DETECTIONS,
  INITIAL_HARDWARE,
  INITIAL_PLOTS,
  INITIAL_WEATHER,
} from './data/demoFarmData';
import { LANGUAGE_LABELS, UI_TEXT, t } from './i18n/translations';
import { generateAssistantReply } from './services/assistantEngine';
import { hardwareBridge } from './services/hardwareBridge';
import {
  generateNotifications,
  generateRecommendations,
} from './services/recommendationEngine';
import { fetchLiveWeather } from './services/weatherService';
import {
  AppTab,
  AssistantMessage,
  CropDetectionResult,
  HardwareStatus,
  Language,
  LocalizedText,
  PlotZone,
  WeatherData,
} from './types/farm';
import { speakText, stopSpeaking } from './utils/voice';

const GREETING_BY_LANG: Record<Language, string> = {
  en: 'Namaste! I am TIFAN Krishi Mitra. Ask me anything about watering, soil health, pests, or spraying times in your preferred language.',
  mr: 'नमस्कार शेतकरी दादा! मी तुमचा टिफान कृषी मित्र आहे. पाणी, खत, कीड किंवा हवामानाबद्दल मला मराठीत प्रश्न विचारा.',
  hi: 'नमस्ते किसान भाई! मैं आपका टिफान कृषि मित्र हूँ। आप मुझसे सिंचाई, खाद, कीट या मौसम के बारे में हिंदी में कुछ भी पूछ सकते हैं।',
};

export function App() {
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');

  const [plots, setPlots] = useState<PlotZone[]>(INITIAL_PLOTS);
  const [selectedPlotId, setSelectedPlotId] = useState<string>(INITIAL_PLOTS[0].id);
  const [weather, setWeather] = useState<WeatherData>(INITIAL_WEATHER);
  const [latestDetection, setLatestDetection] = useState<CropDetectionResult>(
    DEMO_DETECTIONS[3]
  );
  const [hardware, setHardware] = useState<HardwareStatus>(INITIAL_HARDWARE);

  const [liveSimOn, setLiveSimOn] = useState(true);
  const [completedRecIds, setCompletedRecIds] = useState<string[]>([]);
  const [readNotifIds, setReadNotifIds] = useState<string[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      text: GREETING_BY_LANG.en,
      timestamp: 'Now',
      actions: [
        {
          label: { en: 'Farm Home', mr: 'शेत डॅशबोर्ड', hi: 'खेत होम' },
          tab: 'dashboard',
        },
        {
          label: { en: 'AI Crop Scan', mr: 'AI पीक तपासणी', hi: 'AI फसल जांच' },
          tab: 'detector',
        },
      ],
    },
  ]);

  const disconnectWsRef = useRef<(() => void) | null>(null);

  // Live sensor simulation pulse (or paused when Raspberry Pi is streaming)
  useEffect(() => {
    if (!liveSimOn || hardware.raspberryPiConnected) return;
    const timer = setInterval(() => {
      setPlots((prev) =>
        prev.map((p) => {
          const deltaM = (Math.random() - 0.5) * 1.2;
          const deltaT = (Math.random() - 0.5) * 0.4;
          const deltaH = (Math.random() - 0.5) * 1.4;
          const nextMoisture = Math.max(15, Math.min(82, Math.round(p.sensors.soilMoisture + deltaM)));
          const nextTemp = Number(
            Math.max(18, Math.min(41, p.sensors.temperature + deltaT)).toFixed(1)
          );
          const nextHum = Math.max(25, Math.min(92, Math.round(p.sensors.humidity + deltaH)));
          const status =
            nextMoisture < 28 ? 'urgent' : nextMoisture < 40 || p.sensors.nitrogen < 48 ? 'attention' : 'good';

          return {
            ...p,
            status,
            sensors: {
              ...p.sensors,
              soilMoisture: nextMoisture,
              temperature: nextTemp,
              humidity: nextHum,
              timestamp: new Date().toISOString(),
            },
          };
        })
      );
    }, 4000);
    return () => clearInterval(timer);
  }, [liveSimOn, hardware.raspberryPiConnected]);

  // Update assistant greeting when language switches if user hasn't chatted yet
  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    stopSpeaking();
    setIsSpeaking(false);
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome-1'
        ? [{ ...prev[0], text: GREETING_BY_LANG[nextLang] }]
        : prev
    );
  };

  const handleSpeak = (text: string) => {
    speakText(text, lang, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleStopSpeaking = () => {
    stopSpeaking();
    setIsSpeaking(false);
  };

  const recommendations = useMemo(
    () => generateRecommendations(plots, weather, latestDetection),
    [plots, weather, latestDetection]
  );

  const notifications = useMemo(
    () => generateNotifications(plots, weather, latestDetection),
    [plots, weather, latestDetection]
  );

  const unreadCount = notifications.filter(
    (n) => !n.read && !readNotifIds.includes(n.id)
  ).length;

  const activePlot = plots.find((p) => p.id === selectedPlotId) ?? plots[0];

  const handleSendAssistantMessage = (userText: string) => {
    const now = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const reply = generateAssistantReply(userText, lang, {
      plots,
      activePlot,
      weather,
      latestDetection,
      recommendations,
    });

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: userText, timestamp: now },
      {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: reply.text,
        timestamp: now,
        actions: reply.actions,
      },
    ]);
  };

  const handleAskAboutScan = () => {
    const prompt =
      lang === 'mr'
        ? 'ताज्या AI पीक तपासणीवर काय उपाय करावा?'
        : lang === 'hi'
          ? 'ताज़ा AI फसल जांच पर क्या उपाय करें?'
          : 'What should I do about my latest AI crop scan?';
    setActiveTab('assistant');
    handleSendAssistantMessage(prompt);
  };

  const handleSimulateDryStress = (plotId: string) => {
    setPlots((prev) =>
      prev.map((p) =>
        p.id === plotId
          ? {
              ...p,
              healthScore: 62,
              status: 'urgent',
              sensors: {
                ...p.sensors,
                soilMoisture: 21,
                temperature: 34.5,
                nitrogen: 36,
              },
            }
          : p
      )
    );
  };

  const handleRestoreNormal = (plotId: string) => {
    setPlots((prev) =>
      prev.map((p) =>
        p.id === plotId
          ? {
              ...p,
              healthScore: 92,
              status: 'good',
              sensors: {
                ...p.sensors,
                soilMoisture: 56,
                temperature: 28.4,
                nitrogen: 72,
              },
            }
          : p
      )
    );
  };

  const handleRefreshWeather = async () => {
    const fresh = await fetchLiveWeather(
      hardware.gpsCoords.lat,
      hardware.gpsCoords.lng
    );
    setWeather(fresh);
  };

  const handleConnectPi = (url: string) => {
    disconnectWsRef.current?.();
    setHardware((prev) => ({ ...prev, raspberryPiUrl: url }));
    disconnectWsRef.current = hardwareBridge.connectEdgeWebSocket(
      url,
      (packet) => {
        if (packet.sensors) {
          setPlots((prev) =>
            prev.map((p) =>
              p.id === (packet.plotId ?? selectedPlotId)
                ? { ...p, sensors: { ...p.sensors, ...packet.sensors } }
                : p
            )
          );
        }
        if (packet.gps) {
          setHardware((prev) => ({
            ...prev,
            gpsCoords: {
              lat: packet.gps!.lat,
              lng: packet.gps!.lng,
              accuracyM: packet.gps!.accuracyM ?? 3,
            },
          }));
        }
      },
      (connected) => {
        setHardware((prev) => ({
          ...prev,
          raspberryPiConnected: connected,
          mode: connected ? 'edge-ws' : 'demo',
          lastHeartbeat: new Date().toLocaleTimeString(),
        }));
      }
    );
  };

  const handleDisconnectPi = () => {
    disconnectWsRef.current?.();
    setHardware((prev) => ({
      ...prev,
      raspberryPiConnected: false,
      mode: 'demo',
    }));
  };

  const navItems: { id: AppTab; label: LocalizedText; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: UI_TEXT.nav.dashboard, icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'detector', label: UI_TEXT.nav.detector, icon: <Camera className="h-4 w-4" /> },
    { id: 'sensors', label: UI_TEXT.nav.sensors, icon: <Activity className="h-4 w-4" /> },
    { id: 'weather', label: UI_TEXT.nav.weather, icon: <CloudSun className="h-4 w-4" /> },
    { id: 'assistant', label: UI_TEXT.nav.assistant, icon: <Bot className="h-4 w-4" /> },
    { id: 'hardware', label: UI_TEXT.nav.hardware, icon: <Cpu className="h-4 w-4" /> },
  ];

  return (
    <div className="relative min-h-screen pb-24">
      {/* 1. Interactive Cursor-Responsive Animated Farmland */}
      <InteractiveFarmBackground />

      {/* Main Content Shell */}
      <div className="relative z-10 mx-auto max-w-7xl px-3 pt-3 sm:px-6 sm:pt-5">
        {/* Top Futuristic Glass Header */}
        <header className="glass-panel rounded-3xl px-4 py-3.5 sm:px-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-green-700 text-white shadow-lg shadow-emerald-600/30 animate-float-slow">
                <Sprout className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                    {t(UI_TEXT.appName, lang)}
                  </h1>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                    TIFAN AI
                  </span>
                </div>
                <p className="text-[11px] font-medium text-slate-600 sm:text-xs">
                  {t(UI_TEXT.appTagline, lang)}
                </p>
              </div>
            </div>

            {/* Right Controls: Language Switcher, Live Pulse, Voice Stop, Alerts */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Language Pills (EN / मराठी / हिंदी) */}
              <div
                role="group"
                aria-label="Language switcher"
                className="flex items-center rounded-2xl bg-emerald-950/10 p-1"
              >
                {(['en', 'mr', 'hi'] as Language[]).map((code) => {
                  const active = lang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleLanguageChange(code)}
                      className={`rounded-xl px-2.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                        active
                          ? 'bg-emerald-600 text-white shadow'
                          : 'text-slate-700 hover:bg-white/70'
                      }`}
                    >
                      {LANGUAGE_LABELS[code].flag} {LANGUAGE_LABELS[code].native}
                    </button>
                  );
                })}
              </div>

              {/* Live Sensor Pulse Toggle */}
              <button
                type="button"
                onClick={() => setLiveSimOn((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
                  liveSimOn
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {liveSimOn ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">
                  {liveSimOn
                    ? t(UI_TEXT.common.liveStreamOn, lang)
                    : t(UI_TEXT.common.liveStreamOff, lang)}
                </span>
              </button>

              {/* Stop Voice Button if speaking */}
              {isSpeaking && (
                <button
                  type="button"
                  onClick={handleStopSpeaking}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-red-600 px-3 py-2 text-xs font-bold text-white shadow animate-pulse cursor-pointer"
                >
                  <VolumeX className="h-3.5 w-3.5" />
                  {t(UI_TEXT.common.stopListening, lang)}
                </button>
              )}

              {/* Smart Notifications Bell */}
              <button
                type="button"
                onClick={() => setNotifOpen(true)}
                aria-label="Open Smart Notifications"
                className="relative inline-flex items-center gap-1.5 rounded-2xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-emerald-700 cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                <span className="hidden sm:inline">{t(UI_TEXT.common.notifications, lang)}</span>
                {unreadCount > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-extrabold text-slate-950">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Simple Farmer-Friendly Navigation Tabs */}
          <nav className="mt-3.5 flex items-center gap-1.5 overflow-x-auto pb-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold transition cursor-pointer sm:text-sm ${
                    active
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/25'
                      : 'bg-white/75 text-slate-700 hover:bg-white hover:text-emerald-800'
                  }`}
                >
                  {item.icon}
                  <span>{t(item.label, lang)}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Active View */}
        <main className="mt-5">
          {activeTab === 'dashboard' && (
            <DashboardView
              lang={lang}
              plots={plots}
              selectedPlotId={selectedPlotId}
              onSelectPlot={setSelectedPlotId}
              weather={weather}
              recommendations={recommendations}
              completedRecIds={completedRecIds}
              onToggleRecDone={(id) =>
                setCompletedRecIds((prev) =>
                  prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                )
              }
              onSpeak={handleSpeak}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'detector' && (
            <CropDetectorView
              lang={lang}
              plots={plots}
              selectedPlotId={selectedPlotId}
              onSelectPlot={setSelectedPlotId}
              latestDetection={latestDetection}
              onNewDetection={(res) => setLatestDetection(res)}
              onSpeak={handleSpeak}
              onAskAboutScan={handleAskAboutScan}
              piUrl={hardware.raspberryPiUrl}
              piConnected={hardware.raspberryPiConnected}
            />
          )}

          {activeTab === 'sensors' && (
            <SensorMonitorView
              lang={lang}
              plots={plots}
              selectedPlotId={selectedPlotId}
              onSelectPlot={setSelectedPlotId}
              onSimulateDryStress={handleSimulateDryStress}
              onRestoreNormal={handleRestoreNormal}
              onSpeak={handleSpeak}
            />
          )}

          {activeTab === 'weather' && (
            <WeatherView
              lang={lang}
              weather={weather}
              onRefreshWeather={handleRefreshWeather}
              onSpeak={handleSpeak}
            />
          )}

          {activeTab === 'assistant' && (
            <AssistantView
              lang={lang}
              messages={messages}
              onSendMessage={handleSendAssistantMessage}
              onSpeak={handleSpeak}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'hardware' && (
            <HardwareView
              lang={lang}
              hardware={hardware}
              onUpdateHardware={(patch) =>
                setHardware((prev) => ({ ...prev, ...patch }))
              }
              onConnectPi={handleConnectPi}
              onDisconnectPi={handleDisconnectPi}
            />
          )}
        </main>
      </div>

      {/* Floating Quick AI Farmer Assistant Button (when not already on assistant tab) */}
      {activeTab !== 'assistant' && (
        <button
          type="button"
          onClick={() => setActiveTab('assistant')}
          className="fixed bottom-5 right-5 z-30 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-2xl shadow-emerald-950/40 ring-4 ring-white/75 transition hover:scale-105 cursor-pointer"
        >
          <Bot className="h-5 w-5" />
          <span>{t(UI_TEXT.nav.assistant, lang)}</span>
        </button>
      )}

      {/* Smart Notifications Drawer */}
      <NotificationsDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        lang={lang}
        notifications={notifications}
        readIds={readNotifIds}
        onMarkAllRead={() =>
          setReadNotifIds(notifications.map((n) => n.id))
        }
        onAction={(tab, id) => {
          setReadNotifIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
          setActiveTab(tab);
          setNotifOpen(false);
        }}
        onSpeak={handleSpeak}
      />
    </div>
  );
}

export default App;
