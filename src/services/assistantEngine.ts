import {
  AssistantActionChip,
  CropDetectionResult,
  Language,
  PlotZone,
  Recommendation,
  WeatherData,
} from '../types/farm';

export interface AssistantReply {
  text: string;
  actions: AssistantActionChip[];
}

export interface FarmContextSnapshot {
  plots: PlotZone[];
  activePlot: PlotZone;
  weather: WeatherData;
  latestDetection: CropDetectionResult | null;
  recommendations: Recommendation[];
}

export const QUICK_FARMER_PROMPTS: Record<Language, string[]> = {
  en: [
    'Should I water my crops today?',
    'Is there any pest or disease?',
    'When is the best time to spray?',
    'Which fertilizer does Plot A need?',
    'Give me today’s full farm summary',
  ],
  mr: [
    'आज पिकाला पाणी द्यायचे का?',
    'पिकावर रोग किंवा कीड आहे का?',
    'फवारणी कधी करावी?',
    'प्लॉट अ ला कोणते खत द्यावे?',
    'आजचा संपूर्ण शेत अहवाल सांगा',
  ],
  hi: [
    'क्या आज फसल को पानी देना चाहिए?',
    'क्या मेरी फसल में कोई रोग या कीट है?',
    'दवा छिड़काव का सही समय कब है?',
    'प्लॉट A को कौन-सी खाद दें?',
    'आज की पूरी खेत रिपोर्ट बताएं',
  ],
};

function matches(query: string, keywords: string[]): boolean {
  return keywords.some((k) => query.includes(k));
}

export function generateAssistantReply(
  rawQuery: string,
  lang: Language,
  ctx: FarmContextSnapshot
): AssistantReply {
  const q = rawQuery.toLowerCase().trim();
  const dryPlot =
    ctx.plots.find((p) => p.sensors.soilMoisture < 32) ?? ctx.activePlot;
  const rainSoon = ctx.weather.rainAlert.active;

  // 1. Irrigation / Watering query
  if (
    matches(q, [
      'water',
      'irrigat',
      'moisture',
      'drip',
      'पाणी',
      'सिंचन',
      'ओलावा',
      'पानी',
      'सिंचाई',
      'नमी',
      'pani',
      'paani',
    ])
  ) {
    if (lang === 'mr') {
      return {
        text: `सध्या ${dryPlot.name.mr} मध्ये जमिनीचा ओलावा ${dryPlot.sensors.soilMoisture}% आहे. ${
          dryPlot.sensors.soilMoisture < 32
            ? rainSoon
              ? `रात्री ${ctx.weather.current.rainNext24hMm} मिमी पावसाचा अंदाज आहे, त्यामुळे आत्ता फक्त १५ मिनिटे हलके ठिबक पाणी द्या.`
              : `ओलावा कमी असल्याने लगेच २५–३० मिनिटे ठिबक पाणी सुरू करा.`
            : `ओलावा उत्तम (${dryPlot.sensors.soilMoisture}%) आहे! आज पाणी देण्याची गरज नाही, वीज व पाणी वाचवा.`
        } इतर प्लॉटमध्ये ओलावा ५०% पेक्षा जास्त आहे.`,
        actions: [
          { label: { en: 'Open Soil Sensors', mr: 'माती सेन्सर पहा', hi: 'मिट्टी सेंसर देखें' }, tab: 'sensors' },
          { label: { en: 'Check Rain Forecast', mr: 'पाऊस अंदाज पहा', hi: 'बारिश अनुमान देखें' }, tab: 'weather' },
        ],
      };
    }
    if (lang === 'hi') {
      return {
        text: `अभी ${dryPlot.name.hi} में मिट्टी की नमी ${dryPlot.sensors.soilMoisture}% है। ${
          dryPlot.sensors.soilMoisture < 32
            ? rainSoon
              ? `आज रात ${ctx.weather.current.rainNext24hMm} मिमी बारिश का अनुमान है, इसलिए अभी केवल 15 मिनट हल्का ड्रिप पानी दें।`
              : `नमी कम है, इसलिए तुरंत 25–30 मिनट ड्रिप सिंचाई चालू करें।`
            : `नमी बिल्कुल सही (${dryPlot.sensors.soilMoisture}%) है! आज पानी देने की जरूरत नहीं है।`
        }`,
        actions: [
          { label: { en: 'Open Soil Sensors', mr: 'माती सेन्सर पहा', hi: 'मिट्टी सेंसर देखें' }, tab: 'sensors' },
          { label: { en: 'Check Rain Forecast', mr: 'पाऊस अंदाज पहा', hi: 'बारिश अनुमान देखें' }, tab: 'weather' },
        ],
      };
    }
    return {
      text: `${dryPlot.name.en} currently has ${dryPlot.sensors.soilMoisture}% soil moisture at ${dryPlot.sensors.temperature.toFixed(1)}°C. ${
        dryPlot.sensors.soilMoisture < 32
          ? rainSoon
            ? `Because ${ctx.weather.current.rainNext24hMm} mm rain is expected tonight, run drip irrigation for just 15 minutes now instead of a full cycle.`
            : `Moisture is in the dry zone — irrigate for 25–30 minutes via drip now.`
          : `Moisture is healthy (${dryPlot.sensors.soilMoisture}%), so no irrigation is needed today!`
      }`,
      actions: [
        { label: { en: 'View Soil Sensors', mr: 'माती सेन्सर पहा', hi: 'मिट्टी सेंसर देखें' }, tab: 'sensors' },
        { label: { en: 'Weather & Rain', mr: 'हवामान पहा', hi: 'मौसम देखें' }, tab: 'weather' },
      ],
    };
  }

  // 2. Pest / Disease / Camera scan query
  if (
    matches(q, [
      'pest',
      'disease',
      'worm',
      'blight',
      'scan',
      'leaf',
      'stem',
      'रोग',
      'कीड',
      'अळी',
      'तपासणी',
      'पान',
      'कीट',
      'पत्ती',
      'बीमारी',
      'rog',
      'kida',
    ])
  ) {
    const det = ctx.latestDetection;
    const issue = det?.issues[0];
    if (det && issue) {
      if (lang === 'mr') {
        return {
          text: `ताज्या AI कॅमेरा तपासणीत (${det.confidence}% अचूकता): "${issue.title.mr}" दिसून आले आहे. उपाय: ${issue.treatment.mr}`,
          actions: [
            { label: { en: 'Open AI Crop Scan', mr: 'AI पीक तपासणी पहा', hi: 'AI फसल जांच देखें' }, tab: 'detector' },
            { label: { en: 'Check Spray Time', mr: 'फवारणी वेळ पहा', hi: 'छिड़काव समय देखें' }, tab: 'weather' },
          ],
        };
      }
      if (lang === 'hi') {
        return {
          text: `ताज़ा AI कैमरा जांच (${det.confidence}% सटीकता) के अनुसार: "${issue.title.hi}" मिला है। उपाय: ${issue.treatment.hi}`,
          actions: [
            { label: { en: 'Open AI Crop Scan', mr: 'AI पीक तपासणी पहा', hi: 'AI फसल जांच देखें' }, tab: 'detector' },
            { label: { en: 'Check Spray Time', mr: 'फवारणी वेळ पहा', hi: 'छिड़काव समय देखें' }, tab: 'weather' },
          ],
        };
      }
      return {
        text: `From your latest AI Crop Scan (${det.confidence}% confidence, ${det.stemCount} maize stems detected): "${issue.title.en}". Recommended action: ${issue.treatment.en}`,
        actions: [
          { label: { en: 'Open AI Crop Scan', mr: 'AI पीक तपासणी पहा', hi: 'AI फसल जांच देखें' }, tab: 'detector' },
          { label: { en: 'Spray Window', mr: 'फवारणी वेळ', hi: 'छिड़काव समय' }, tab: 'weather' },
        ],
      };
    }
  }

  // 3. Spraying / Weather query
  if (
    matches(q, [
      'spray',
      'weather',
      'rain',
      'wind',
      'फवारणी',
      'हवामान',
      'पाऊस',
      'वारा',
      'छिड़काव',
      'मौसम',
      'बारिश',
      'favarni',
      'mausam',
    ])
  ) {
    const safeDay = ctx.weather.forecast7Day.find((d) => d.spraySuitable);
    if (lang === 'mr') {
      return {
        text: `सध्या तापमान ${ctx.weather.current.temp}°C आणि वारा ${ctx.weather.current.windKmh} किमी/तास आहे. ${
          rainSoon
            ? `आज रात्री पावसाची शक्यता असल्याने संध्याकाळी ५ नंतर फवारणी टाळा. सर्वोत्तम वेळ: ${safeDay?.day.mr ?? 'उद्या'} सकाळी ६ ते १० वाजेपर्यंत.`
            : `सकाळी ६ ते १० दरम्यान वारा शांत असल्याने फवारणीसाठी उत्तम वेळ आहे.`
        }`,
        actions: [
          { label: { en: 'Weather & Spray Tab', mr: 'हवामान व फवारणी पहा', hi: 'मौसम व छिड़काव देखें' }, tab: 'weather' },
        ],
      };
    }
    if (lang === 'hi') {
      return {
        text: `अभी तापमान ${ctx.weather.current.temp}°C और हवा ${ctx.weather.current.windKmh} किमी/घंटा है। ${
          rainSoon
            ? `आज रात बारिश की संभावना है, इसलिए शाम 5 बजे के बाद छिड़काव न करें। सबसे सही समय: ${safeDay?.day.hi ?? 'कल'} सुबह 6 से 10 बजे।`
            : `सुबह 6 से 10 बजे के बीच हवा शांत है — छिड़काव के लिए बढ़िया समय है।`
        }`,
        actions: [
          { label: { en: 'Weather & Spray Tab', mr: 'हवामान पहा', hi: 'मौसम व छिड़काव देखें' }, tab: 'weather' },
        ],
      };
    }
    return {
      text: `Current temperature is ${ctx.weather.current.temp}°C with ${ctx.weather.current.windKmh} km/h wind. ${
        rainSoon
          ? `Avoid spraying after 5 PM today due to ${ctx.weather.current.rainNext24hMm} mm rain risk. Next best spray window is ${safeDay?.day.en ?? 'Tomorrow'} morning (6–10 AM).`
          : `6–10 AM has calm wind and no rain — great for spraying!`
      }`,
      actions: [
        { label: { en: 'Open Spray Planner', mr: 'फवारणी नियोजन पहा', hi: 'छिड़काव योजना देखें' }, tab: 'weather' },
      ],
    };
  }

  // 4. Fertilizer / NPK / Soil query
  if (
    matches(q, [
      'fert',
      'urea',
      'npk',
      'nitrogen',
      'soil',
      'ph',
      'खत',
      'युरिया',
      'माती',
      'नत्र',
      'खाद',
      'यूरिया',
      'मिट्टी',
      'khat',
    ])
  ) {
    const p = ctx.activePlot;
    if (lang === 'mr') {
      return {
        text: `${p.name.mr} मध्ये मातीचा pH ${p.sensors.soilPh} आणि नत्र (N) ${p.sensors.nitrogen} ppm आहे. ${
          p.sensors.nitrogen < 50
            ? `नत्र कमी असल्याने प्रथम हलके पाणी देऊन ठिबकमधून ३ किलो/एकर NPK १९:१९:१९ किंवा १० किलो/एकर युरिया द्या.`
            : `मातीतील NPK संतुलित आहे! पुढच्या आठवड्यापर्यंत अतिरिक्त खताची गरज नाही.`
        }`,
        actions: [
          { label: { en: 'View NPK Meters', mr: 'NPK मीटर पहा', hi: 'NPK मीटर देखें' }, tab: 'sensors' },
        ],
      };
    }
    if (lang === 'hi') {
      return {
        text: `${p.name.hi} की मिट्टी का pH ${p.sensors.soilPh} और नाइट्रोजन ${p.sensors.nitrogen} ppm है। ${
          p.sensors.nitrogen < 50
            ? `नाइट्रोजन कम है — पहले हल्की सिंचाई करके ड्रिप से 3 किग्रा/एकड़ NPK 19:19:19 या 10 किग्रा/एकड़ यूरिया दें।`
            : `मिट्टी में NPK संतुलित है! अगले सप्ताह तक अतिरिक्त खाद की जरूरत नहीं है।`
        }`,
        actions: [
          { label: { en: 'View NPK Meters', mr: 'NPK मीटर पहा', hi: 'NPK मीटर देखें' }, tab: 'sensors' },
        ],
      };
    }
    return {
      text: `${p.name.en} has soil pH ${p.sensors.soilPh}, Nitrogen ${p.sensors.nitrogen} ppm, Phosphorus ${p.sensors.phosphorus} ppm, and Potassium ${p.sensors.potassium} ppm. ${
        p.sensors.nitrogen < 50
          ? `Nitrogen is slightly low — irrigate lightly first, then apply 3 kg/acre NPK 19:19:19 via drip or 10 kg/acre Urea.`
          : `Nutrient balance looks healthy! No extra fertilizer needed this week.`
      }`,
      actions: [
        { label: { en: 'View Soil Health', mr: 'माती आरोग्य पहा', hi: 'मिट्टी स्वास्थ्य देखें' }, tab: 'sensors' },
      ],
    };
  }

  // 5. Default / Full Farm Summary
  const avgHealth = Math.round(
    ctx.plots.reduce((sum, p) => sum + p.healthScore, 0) / ctx.plots.length
  );
  const topRec = ctx.recommendations[0];

  if (lang === 'mr') {
    return {
      text: `आज तुमच्या तिन्ही शेत प्लॉटचे सरासरी आरोग्य ${avgHealth}% आहे. तापमान ${ctx.weather.current.temp}°C आहे. सर्वात महत्त्वाचे काम: ${
        topRec ? topRec.title.mr : 'सर्व प्लॉट उत्तम स्थितीत आहेत'
      }. तुम्हाला पाणी, खत किंवा कीड नियंत्रणाबद्दल विचारायचे असल्यास मला सांगा!`,
      actions: [
        { label: { en: 'Farm Dashboard', mr: 'शेत डॅशबोर्ड', hi: 'खेत होम' }, tab: 'dashboard' },
        { label: { en: 'AI Crop Scan', mr: 'AI पीक तपासणी', hi: 'AI फसल जांच' }, tab: 'detector' },
      ],
    };
  }
  if (lang === 'hi') {
    return {
      text: `आज आपके तीनों खेत प्लॉट का औसत स्वास्थ्य ${avgHealth}% है। तापमान ${ctx.weather.current.temp}°C है। सबसे जरूरी काम: ${
        topRec ? topRec.title.hi : 'सभी प्लॉट स्वस्थ हैं'
      }। आप सिंचाई, खाद या कीट के बारे में कुछ भी पूछ सकते हैं!`,
      actions: [
        { label: { en: 'Farm Dashboard', mr: 'शेत डॅशबोर्ड', hi: 'खेत होम' }, tab: 'dashboard' },
        { label: { en: 'AI Crop Scan', mr: 'AI पीक तपासणी', hi: 'AI फसल जांच' }, tab: 'detector' },
      ],
    };
  }
  return {
    text: `Your overall farm vigor today is ${avgHealth}% across ${ctx.plots.length} monitored plots (${ctx.weather.current.temp}°C outside). Top priority right now: ${
      topRec ? topRec.title.en : 'All plots are thriving!'
    }. Ask me anything about irrigation, pests, NPK, or spraying times.`,
    actions: [
      { label: { en: 'Farm Dashboard', mr: 'शेत डॅशबोर्ड', hi: 'खेत होम' }, tab: 'dashboard' },
      { label: { en: 'AI Crop Scan', mr: 'AI पीक तपासणी', hi: 'AI फसल जांच' }, tab: 'detector' },
    ],
  };
}
