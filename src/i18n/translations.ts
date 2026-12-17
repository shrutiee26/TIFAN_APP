import { Language } from '../types/farm';

export const LANGUAGE_LABELS: Record<Language, { native: string; short: string; flag: string }> = {
  en: { native: 'English', short: 'EN', flag: '🇬🇧' },
  mr: { native: 'मराठी', short: 'मराठी', flag: '🌾' },
  hi: { native: 'हिंदी', short: 'हिंदी', flag: '🇮🇳' },
};

export const UI_TEXT = {
  appName: {
    en: 'TIFAN KrishiAI',
    mr: 'टिफान कृषी-AI',
    hi: 'टिफान कृषि-AI',
  },
  appTagline: {
    en: 'Smart Farming Companion • Precision Crop & Soil Intelligence',
    mr: 'स्मार्ट शेती साथीदार • अचूक पीक व माती देखभाल',
    hi: 'स्मार्ट खेती साथी • सटीक फसल और मिट्टी देखभाल',
  },
  nav: {
    dashboard: { en: 'Farm Home', mr: 'शेत डॅशबोर्ड', hi: 'खेत होम' },
    detector: { en: 'AI Crop Scan', mr: 'AI पीक तपासणी', hi: 'AI फसल जांच' },
    sensors: { en: 'Soil & Sensors', mr: 'माती व सेन्सर', hi: 'मिट्टी व सेंसर' },
    weather: { en: 'Weather & Rain', mr: 'हवामान व पाऊस', hi: 'मौसम व बारिश' },
    assistant: { en: 'AI Farmer Help', mr: 'AI कृषी मित्र', hi: 'AI किसान मित्र' },
    hardware: { en: 'Pi & Devices', mr: 'डिव्हाइस व GPS', hi: 'डिवाइस व GPS' },
  },
  common: {
    listen: { en: 'Listen', mr: 'ऐका', hi: 'सुनें' },
    stopListening: { en: 'Stop Voice', mr: 'आवाज थांबवा', hi: 'आवाज रोकें' },
    voiceMode: { en: 'Voice Guide', mr: 'आवाज मार्गदर्शन', hi: 'वॉइस गाइड' },
    demoMode: { en: 'Live Demo Data', mr: 'डेमो डेटा सुरू', hi: 'लाइव डेमो डेटा' },
    liveStreamOn: { en: 'Live Sensor Pulse: ON', mr: 'लाइव्ह सेन्सर: सुरू', hi: 'लाइव सेंसर: चालू' },
    liveStreamOff: { en: 'Live Sensor Pulse: PAUSED', mr: 'लाइव्ह सेन्सर: थांबवले', hi: 'लाइव सेंसर: रुका' },
    urgent: { en: 'Urgent', mr: 'तातडीचे', hi: 'तुरंत करें' },
    attention: { en: 'Attention', mr: 'लक्ष द्या', hi: 'ध्यान दें' },
    good: { en: 'Healthy', mr: 'उत्तम', hi: 'स्वस्थ' },
    markDone: { en: 'Mark Done', mr: 'पूर्ण झाले', hi: 'पूरा हुआ' },
    completed: { en: 'Completed', mr: 'काम पूर्ण', hi: 'पूर्ण हो गया' },
    askAi: { en: 'Ask AI Helper', mr: 'AI ला विचारा', hi: 'AI से पूछें' },
    notifications: { en: 'Smart Alerts', mr: 'स्मार्ट सूचना', hi: 'स्मार्ट अलर्ट' },
    markAllRead: { en: 'Clear all', mr: 'सर्व पाहिले', hi: 'सभी पढ़ें' },
    acres: { en: 'Acres', mr: 'एकर', hi: 'एकड़' },
    selectPlot: { en: 'Select Farm Plot', mr: 'शेत प्लॉट निवडा', hi: 'खेत प्लॉट चुनें' },
    confidence: { en: 'AI Confidence', mr: 'AI अचूकता', hi: 'AI सटीकता' },
    healthScore: { en: 'Crop Health', mr: 'पीक आरोग्य', hi: 'फसल स्वास्थ्य' },
    speakPrompt: { en: 'Speak your question', mr: 'बोलून प्रश्न विचारा', hi: 'बोलकर सवाल पूछें' },
  },
  dashboard: {
    welcomeTitle: {
      en: 'Namaste Farmer! Your Farm Pulse Today',
      mr: 'नमस्कार शेतकरी दादा! आजची शेताची स्थिती',
      hi: 'नमस्ते किसान भाई! आज आपके खेत का हाल',
    },
    welcomeSub: {
      en: 'Hover or tap the fields below — live crops, soil sensors & AI weather combined for easy decisions.',
      mr: 'खालील शेतावर बोट किंवा माउस फिरवा — सेन्सर, कॅमेरा व हवामानानुसार सोपा सल्ला.',
      hi: 'नीचे खेत पर कर्सर ले जाएं — सेंसर, कैमरा और मौसम के आधार पर आसान सलाह।',
    },
    readSummaryBtn: {
      en: 'Hear Today’s Farm Summary',
      mr: 'आजचा शेत अहवाल ऐका',
      hi: 'आज की खेत रिपोर्ट सुनें',
    },
    overallHealth: {
      en: 'Overall Farm Vigor',
      mr: 'एकूण शेत आरोग्य',
      hi: 'कुल खेत स्वास्थ्य',
    },
    activePlots: {
      en: '3D Farm Plot Map',
      mr: '3D शेत नकाशा',
      hi: '3D खेत नक्शा',
    },
    tapPlotHint: {
      en: 'Click any plot block to inspect live soil & crop status',
      mr: 'माती व पिकाची माहिती पाहण्यासाठी प्लॉटवर क्लिक करा',
      hi: 'मिट्टी और फसल देखने के लिए किसी भी प्लॉट पर क्लिक करें',
    },
    aiActionsTitle: {
      en: 'Today’s AI Farming Actions',
      mr: 'आजची AI शेती कामे',
      hi: 'आज के AI खेती सुझाव',
    },
    whyAiSuggests: {
      en: 'Why AI suggests this:',
      mr: 'हा सल्ला का दिला आहे:',
      hi: 'AI ने यह सलाह क्यों दी:',
    },
    quickMetrics: {
      soilMoisture: { en: 'Soil Moisture', mr: 'जमिनीतील ओलावा', hi: 'मिट्टी की नमी' },
      temperature: { en: 'Field Temp', mr: 'शेतातील तापमान', hi: 'खेत तापमान' },
      humidity: { en: 'Air Humidity', mr: 'हवेतील आर्द्रता', hi: 'हवा की नमी' },
      rainChance: { en: 'Rain Next 24h', mr: 'पावसाची शक्यता', hi: 'बारिश की संभावना' },
    },
    trendTitle: {
      en: '24-Hour Moisture & Heat Rhythm',
      mr: '२४ तासांचा ओलावा व तापमान आलेख',
      hi: '24 घंटे नमी और तापमान ग्राफ',
    },
    cropStageTitle: {
      en: 'Living Crop Growth Illustration',
      mr: 'पीक वाढ आणि आरोग्य चित्र',
      hi: 'जीवित फसल विकास चित्र',
    },
  },
  detector: {
    title: {
      en: 'AI Crop & Stem Health Scanner',
      mr: 'AI पीक व खोड आरोग्य तपासणी',
      hi: 'AI फसल और तना स्वास्थ्य स्कैनर',
    },
    subtitle: {
      en: 'Powered by TIFAN YOLO11n Crop Vision — detect maize stems, leaf diseases, pests & nutrient gaps.',
      mr: 'TIFAN YOLO11n दृष्टी प्रणाली — मका खोड, पान रोग, कीड व अन्नद्रव्यांची कमतरता त्वरित ओळखा.',
      hi: 'TIFAN YOLO11n विज़न — मक्का तना, पत्ती रोग, कीट और पोषक तत्वों की कमी तुरंत पहचानें।',
    },
    startCamera: { en: 'Open Live Camera', mr: 'कॅमेरा सुरू करा', hi: 'लाइव कैमरा खोलें' },
    stopCamera: { en: 'Close Camera', mr: 'कॅमेरा बंद करा', hi: 'कैमरा बंद करें' },
    captureAndScan: { en: 'Capture & Analyze', mr: 'फोटो काढा व तपासा', hi: 'फोटो लें और जांचें' },
    uploadPhoto: { en: 'Upload Crop Photo', mr: 'पिकाचा फोटो निवडा', hi: 'फसल फोटो अपलोड करें' },
    piStream: { en: 'Connect Pi / DroidCam', mr: 'Pi / DroidCam जोडा', hi: 'Pi / DroidCam जोड़ें' },
    demoSamples: { en: 'Try TIFAN Field Samples', mr: 'डेमो पीक नमुने पहा', hi: 'डेमो फसल नमूने देखें' },
    scanningNow: { en: 'AI Inspecting Leaves & Stems...', mr: 'AI पाने आणि खोडांची तपासणी करत आहे...', hi: 'AI पत्तियों और तनों की जांच कर रहा है...' },
    stemsDetected: { en: 'Stems Detected', mr: 'मोजलेली खोडे', hi: 'पहचाने गए तने' },
    diagnosis: { en: 'AI Diagnosis & Treatment', mr: 'AI निदान आणि उपाय', hi: 'AI निदान और उपाय' },
    discussWithAi: { en: 'Discuss Scan with AI Mitra', mr: 'AI मित्राशी यावर बोला', hi: 'AI मित्र से इस पर बात करें' },
  },
  sensors: {
    title: {
      en: 'Smart Soil & Microclimate Sensors',
      mr: 'स्मार्ट माती व हवामान सेन्सर केंद्र',
      hi: 'स्मार्ट मिट्टी और मौसम सेंसर केंद्र',
    },
    subtitle: {
      en: 'Easy visual meters from field IoT nodes — green means ideal, yellow means watch, red means act now.',
      mr: 'शेतातील सेन्सरची सोपी मीटर माहिती — हिरवा म्हणजे उत्तम, पिवळा म्हणजे लक्ष द्या, लाल म्हणजे त्वरित कृती.',
      hi: 'खेत के सेंसर से आसान मीटर — हरा मतलब बढ़िया, पीला मतलब ध्यान दें, लाल मतलब तुरंत उपाय।',
    },
    soilHealthCard: { en: 'Soil Fertility (NPK & pH)', mr: 'मातीची सुपीकता (NPK व pH)', hi: 'मिट्टी उर्वरता (NPK और pH)' },
    moistureStatus: {
      dry: { en: 'Needs Water Soon', mr: 'पाण्याची गरज आहे', hi: 'पानी की जरूरत है' },
      optimal: { en: 'Ideal Moisture', mr: 'ओलावा उत्तम आहे', hi: 'नमी बिल्कुल सही' },
      wet: { en: 'Well Hydrated', mr: 'पुरेसा ओलावा', hi: 'पर्याप्त नमी' },
    },
    simulateSpike: {
      en: 'Simulate Dry Soil Test',
      mr: 'कोरडी माती चाचणी पहा',
      hi: 'सूखी मिट्टी परीक्षण देखें',
    },
    restoreNormal: {
      en: 'Restore Ideal Field',
      mr: 'सामान्य स्थिती करा',
      hi: 'सामान्य स्थिति करें',
    },
  },
  weather: {
    title: {
      en: 'Hyper-Local Weather & Spray Planner',
      mr: 'अचूक हवामान व फवारणी नियोजन',
      hi: 'सटीक मौसम और छिड़काव योजना',
    },
    subtitle: {
      en: 'Plan irrigation and pesticide spraying around real rain, wind, and temperature windows.',
      mr: 'पाऊस, वारा आणि तापमानानुसार सिंचन व फवारणीची योग्य वेळ ठरवा.',
      hi: 'बारिश, हवा और तापमान के अनुसार सिंचाई और छिड़काव का सही समय जानें।',
    },
    sprayAdvisor: {
      en: 'Today’s Spray Window',
      mr: 'आजची फवारणी वेळ',
      hi: 'आज का छिड़काव समय',
    },
    goodToSpray: { en: 'Good to Spray', mr: 'फवारणीसाठी योग्य', hi: 'छिड़काव के लिए सही' },
    avoidSpray: { en: 'Avoid Spraying', mr: 'फवारणी टाळा', hi: 'छिड़काव न करें' },
    forecast7Day: { en: '7-Day Farm Outlook', mr: '७ दिवसांचा हवामान अंदाज', hi: '7 दिनों का मौसम अनुमान' },
    fetchLiveWeather: { en: 'Refresh Live Weather', mr: 'ताजे हवामान पहा', hi: 'लाइव मौसम अपडेट करें' },
  },
  assistant: {
    title: {
      en: 'TIFAN Krishi Mitra — AI Farmer Assistant',
      mr: 'टिफान कृषी मित्र — AI शेतकरी सहाय्यक',
      hi: 'टिफान कृषि मित्र — AI किसान सहायक',
    },
    subtitle: {
      en: 'Ask in Marathi, Hindi, or English by voice or tap a quick question. I know your live soil, crop scans & weather!',
      mr: 'मराठी, हिंदी किंवा इंग्रजीत बोलून किंवा टाइप करून प्रश्न विचारा. मला तुमच्या शेतातील सेन्सर व हवामानाची माहिती आहे!',
      hi: 'मराठी, हिंदी या अंग्रेजी में बोलकर या टाइप करके पूछें। मुझे आपके खेत के सेंसर, फसल स्कैन और मौसम की पूरी जानकारी है!',
    },
    inputPlaceholder: {
      en: 'Ask about watering, pests, fertilizer, or today’s weather...',
      mr: 'पाणी, कीड, खत किंवा हवामानाबद्दल प्रश्न विचारा...',
      hi: 'सिंचाई, कीट, खाद या मौसम के बारे में पूछें...',
    },
    send: { en: 'Send', mr: 'पाठवा', hi: 'भेजें' },
  },
  hardware: {
    title: {
      en: 'Raspberry Pi, Camera, Sensors & Cloud Ready',
      mr: 'रास्पबेरी पाय, कॅमेरा, सेन्सर व क्लाउड जोडणी',
      hi: 'रास्पबेरी पाई, कैमरा, सेंसर और क्लाउड सेटअप',
    },
    subtitle: {
      en: 'Currently running realistic TIFAN farm simulation. Connect your Raspberry Pi YOLO11n edge bridge anytime with one URL.',
      mr: 'सध्या अचूक डेमो डेटा सुरू आहे. तुमचा रास्पबेरी पाय, कॅमेरा, GPS व सेन्सर एका क्लिकवर जोडा.',
      hi: 'अभी स्मार्ट डेमो डेटा चल रहा है। अपना रास्पबेरी पाई, कैमरा, GPS और सेंसर कभी भी जोड़ें।',
    },
  },
} as const;

export function t(
  obj: { en: string; mr: string; hi: string },
  lang: Language
): string {
  return obj[lang] || obj.en;
}
