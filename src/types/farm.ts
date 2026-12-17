export type Language = 'en' | 'mr' | 'hi';

export type LocalizedText = Record<Language, string>;

export type AppTab =
  | 'dashboard'
  | 'detector'
  | 'sensors'
  | 'weather'
  | 'assistant'
  | 'hardware';

export type UrgencyLevel = 'urgent' | 'attention' | 'good';

export type RecommendationCategory =
  | 'irrigation'
  | 'fertilizer'
  | 'pesticide'
  | 'weather'
  | 'harvest';

export interface SensorReading {
  soilMoisture: number; // % (0-100)
  temperature: number; // °C
  soilTemperature: number; // °C
  humidity: number; // % (0-100)
  soilPh: number; // 4.0 - 9.0
  nitrogen: number; // ppm
  phosphorus: number; // ppm
  potassium: number; // ppm
  ec: number; // dS/m
  leafWetness: number; // %
  lightIntensity: number; // lux
  timestamp: string;
}

export interface PlotZone {
  id: string;
  code: string;
  name: LocalizedText;
  crop: LocalizedText;
  variety: string;
  growthStage: LocalizedText;
  areaAcres: number;
  healthScore: number; // 0-100
  status: UrgencyLevel;
  sensors: SensorReading;
  history24h: {
    time: string;
    moisture: number;
    temp: number;
    humidity: number;
  }[];
  gps: {
    lat: number;
    lng: number;
  };
  lastIrrigated: LocalizedText;
}

export interface DetectionBox {
  id: string;
  label: LocalizedText;
  confidence: number;
  severity: 'healthy' | 'warning' | 'critical';
  x: number; // % 0-100
  y: number; // % 0-100
  w: number; // % 0-100
  h: number; // % 0-100
}

export interface CropDetectionIssue {
  id: string;
  type: 'disease' | 'pest' | 'nutrient' | 'weed' | 'healthy';
  title: LocalizedText;
  severity: UrgencyLevel;
  description: LocalizedText;
  treatment: LocalizedText;
}

export type CropType = 'maize' | 'wheat' | 'sorghum' | 'gram' | 'auto';

export interface CropDetectionResult {
  id: string;
  timestamp: string;
  source: 'demo' | 'camera' | 'upload' | 'raspberry-pi';
  modelName: string;
  imageUrl: string;
  plotId: string;
  isPlantDetected?: boolean;
  detectedCropType?: Exclude<CropType, 'auto'> | 'none';
  cropName: LocalizedText;
  growthStage: LocalizedText;
  stemCount: number;
  healthScore: number;
  confidence: number;
  boxes: DetectionBox[];
  issues: CropDetectionIssue[];
  summary: LocalizedText;
}

export interface Recommendation {
  id: string;
  category: RecommendationCategory;
  urgency: UrgencyLevel;
  plotId: string;
  plotName: LocalizedText;
  title: LocalizedText;
  reason: LocalizedText;
  actionSteps: Record<Language, string[]>;
  impactBadge: LocalizedText;
  completed: boolean;
  timestamp: string;
}

export interface SmartNotification {
  id: string;
  urgency: UrgencyLevel;
  category: RecommendationCategory | 'sensor';
  title: LocalizedText;
  message: LocalizedText;
  actionLabel: LocalizedText;
  targetTab: AppTab;
  timestamp: string;
  read: boolean;
}

export interface DailyForecast {
  day: LocalizedText;
  dateLabel: string;
  condition: 'sunny' | 'partly-cloudy' | 'rain' | 'storm' | 'breezy';
  tempMax: number;
  tempMin: number;
  rainChance: number; // %
  rainMm: number;
  windKmh: number;
  humidity: number;
  spraySuitable: boolean;
}

export interface HourlySpraySlot {
  hour: string;
  temp: number;
  windKmh: number;
  rainChance: number;
  suitable: boolean;
}

export interface WeatherData {
  location: LocalizedText;
  isLiveApi: boolean;
  updatedAt: string;
  current: {
    temp: number;
    feelsLike: number;
    humidity: number;
    windKmh: number;
    condition: 'sunny' | 'partly-cloudy' | 'rain' | 'storm' | 'breezy';
    uvIndex: number;
    rainNext24hMm: number;
  };
  rainAlert: {
    active: boolean;
    severity: UrgencyLevel;
    headline: LocalizedText;
    advice: LocalizedText;
  };
  hourlySpray: HourlySpraySlot[];
  forecast7Day: DailyForecast[];
}

export interface AssistantActionChip {
  label: LocalizedText;
  tab: AppTab;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  actions?: AssistantActionChip[];
}

export interface HardwareStatus {
  mode: 'demo' | 'edge-ws' | 'cloud-mqtt';
  raspberryPiUrl: string;
  raspberryPiConnected: boolean;
  cameraSource: 'browser-cam' | 'droidcam' | 'pi-csi';
  cameraReady: boolean;
  gpsConnected: boolean;
  gpsCoords: { lat: number; lng: number; accuracyM: number };
  mqttBroker: string;
  nodesOnline: number;
  totalNodes: number;
  yoloModel: string;
  lastHeartbeat: string;
}
