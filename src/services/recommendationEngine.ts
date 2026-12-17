import {
  CropDetectionResult,
  PlotZone,
  Recommendation,
  SmartNotification,
  WeatherData,
} from '../types/farm';

/**
 * Fuses live soil/climate sensors, AI camera detections, and weather forecasts
 * into plain-language, farmer-friendly recommendations and alerts.
 */
export function generateRecommendations(
  plots: PlotZone[],
  weather: WeatherData,
  latestDetection: CropDetectionResult | null
): Recommendation[] {
  const recs: Recommendation[] = [];
  const rainTonight = weather.rainAlert.active || weather.current.rainNext24hMm >= 8;

  for (const plot of plots) {
    const { soilMoisture, nitrogen, temperature, soilPh } = plot.sensors;

    // 1. Irrigation intelligence
    if (soilMoisture < 32) {
      recs.push({
        id: `rec-water-${plot.id}`,
        category: 'irrigation',
        urgency: soilMoisture < 26 ? 'urgent' : 'attention',
        plotId: plot.id,
        plotName: plot.name,
        title: {
          en: rainTonight
            ? `Give Light Drip Water (15 min) to ${plot.name.en}`
            : `Irrigate ${plot.name.en} Now (25–30 min Drip)`,
          mr: rainTonight
            ? `${plot.name.mr} ला हलके ठिबक पाणी द्या (१५ मिनिटे)`
            : `${plot.name.mr} ला आत्ता पाणी द्या (२५–३० मिनिटे ठिबक)`,
          hi: rainTonight
            ? `${plot.name.hi} को हल्का ड्रिप पानी दें (15 मिनट)`
            : `${plot.name.hi} में अभी सिंचाई करें (25–30 मिनट ड्रिप)`,
        },
        reason: {
          en: `Soil moisture dropped to ${soilMoisture}% at ${temperature.toFixed(1)}°C. ${
            rainTonight ? 'Evening rain expected, so keep watering light.' : 'Dry root zone can stunt maize growth.'
          }`,
          mr: `जमिनीतील ओलावा ${soilMoisture}% वर आला आहे (तापमान ${temperature.toFixed(1)}°C). ${
            rainTonight ? 'रात्री पाऊस अपेक्षित असल्याने कमी पाणी द्या.' : 'मुळांना ओलावा मिळणे गरजेचे आहे.'
          }`,
          hi: `मिट्टी की नमी ${soilMoisture}% तक गिर गई है (तापमान ${temperature.toFixed(1)}°C)। ${
            rainTonight ? 'रात में बारिश की संभावना है, इसलिए हल्की सिंचाई ही करें।' : 'जड़ों को तुरंत नमी की जरूरत है।'
          }`,
        },
        actionSteps: {
          en: [
            `Open drip valve for ${plot.code} for ${rainTonight ? '15 minutes' : '25–30 minutes'}`,
            'Check emitter flow near dry rows',
            'Verify moisture rises above 45% on dashboard',
          ],
          mr: [
            `प्लॉट ${plot.code} चा ठिबक व्हॉल्व्ह ${rainTonight ? '१५ मिनिटे' : '२५–३० मिनिटे'} सुरू ठेवा`,
            'कोरड्या ओळींमधील ड्रीपर नीट चालू आहेत का पहा',
            'ओलावा ४५% वर गेल्याची खात्री करा',
          ],
          hi: [
            `प्लॉट ${plot.code} का ड्रिप वाल्व ${rainTonight ? '15 मिनट' : '25–30 मिनट'} चलाएं`,
            'सूखी कतारों के पास ड्रिपर की जांच करें',
            'डैशबोर्ड पर नमी 45% से ऊपर आने की पुष्टि करें',
          ],
        },
        impactBadge: {
          en: 'Saves 22% Water',
          mr: '२२% पाणी बचत',
          hi: '22% पानी की बचत',
        },
        completed: false,
        timestamp: 'Just now',
      });
    }

    // 2. Nutrient / Fertilizer intelligence
    if (nitrogen < 48) {
      recs.push({
        id: `rec-fert-${plot.id}`,
        category: 'fertilizer',
        urgency: 'attention',
        plotId: plot.id,
        plotName: plot.name,
        title: {
          en: `Nitrogen Boost Needed in ${plot.name.en}`,
          mr: `${plot.name.mr} मध्ये नत्र (Nitrogen) खत द्या`,
          hi: `${plot.name.hi} में नाइट्रोजन खाद दें`,
        },
        reason: {
          en: `Soil Nitrogen is ${nitrogen} ppm (ideal 55–80 ppm) and soil pH is ${soilPh}. Maize V6 stage needs nitrogen for strong stems.`,
          mr: `मातीतील नत्र ${nitrogen} ppm आहे (आदर्श ५५–८० ppm). मक्याच्या जोमदार वाढीसाठी खत गरजेचे आहे.`,
          hi: `मिट्टी में नाइट्रोजन ${nitrogen} ppm है (सही स्तर 55–80 ppm)। मक्का के मजबूत तने के लिए खाद जरूरी है।`,
        },
        actionSteps: {
          en: [
            'Irrigate soil lightly first before applying fertilizer',
            'Apply 3 kg/acre NPK 19:19:19 via drip OR 10 kg/acre Urea side-dressing',
            'Re-check leaf greenness after 4 days with AI Crop Scan',
          ],
          mr: [
            'खत देण्यापूर्वी जमिनीत थोडा ओलावा करून घ्या',
            'ठिबकमधून ३ किलो/एकर NPK १९:१९:१९ किंवा १० किलो/एकर युरिया द्या',
            '४ दिवसांनी AI पीक स्कॅनने पानांचा हिरवा रंग तपासा',
          ],
          hi: [
            'खाद देने से पहले मिट्टी में हल्की नमी कर लें',
            'ड्रिप से 3 किग्रा/एकड़ NPK 19:19:19 या 10 किग्रा/एकड़ यूरिया दें',
            '4 दिन बाद AI फसल स्कैन से पत्तियों का हरापन जांचें',
          ],
        },
        impactBadge: {
          en: '+18% Yield Vigor',
          mr: '+१८% पीक जोम',
          hi: '+18% फसल बढ़वार',
        },
        completed: false,
        timestamp: '10m ago',
      });
    }
  }

  // 3. Camera AI Detection-driven pesticide / disease recommendation
  if (latestDetection) {
    const activeIssue = latestDetection.issues.find((i) => i.type !== 'healthy');
    const targetPlot =
      plots.find((p) => p.id === latestDetection.plotId) || plots[0];

    if (activeIssue) {
      const safeSprayDay = weather.forecast7Day.find((d) => d.spraySuitable);
      recs.push({
        id: `rec-cam-${latestDetection.id}`,
        category: 'pesticide',
        urgency: activeIssue.severity,
        plotId: targetPlot.id,
        plotName: targetPlot.name,
        title: {
          en: `${activeIssue.title.en} — Action Plan`,
          mr: `${activeIssue.title.mr} — त्वरित उपाय`,
          hi: `${activeIssue.title.hi} — तुरंत उपाय`,
        },
        reason: {
          en: `${latestDetection.modelName} detected this on ${targetPlot.name.en} (${latestDetection.confidence}% confidence). ${
            rainTonight
              ? `Rain expected tonight — wait until ${safeSprayDay?.day.en ?? 'tomorrow morning'} calm window to spray.`
              : 'Weather is calm for targeted morning/evening spraying.'
          }`,
          mr: `AI कॅमेरा तपासणीत (${latestDetection.confidence}% अचूकता) ही समस्या दिसली. ${
            rainTonight
              ? `रात्री पाऊस असल्याने ${safeSprayDay?.day.mr ?? 'उद्या सकाळी'} वारा शांत असताना फवारणी करा.`
              : 'सकाळी किंवा संध्याकाळी फवारणीसाठी हवामान अनुकूल आहे.'
          }`,
          hi: `AI कैमरा जांच (${latestDetection.confidence}% सटीकता) में यह समस्या मिली। ${
            rainTonight
              ? `आज रात बारिश की संभावना है — ${safeSprayDay?.day.hi ?? 'कल सुबह'} शांत मौसम में छिड़काव करें।`
              : 'सुबह या शाम को छिड़काव के लिए मौसम ठीक है।'
          }`,
        },
        actionSteps: {
          en: [
            activeIssue.treatment.en,
            'Spray only when wind speed is below 12 km/h (check Weather tab)',
            'Wear protective gloves and mask while mixing',
          ],
          mr: [
            activeIssue.treatment.mr,
            'वारा १२ किमी/तास पेक्षा कमी असतानाच फवारणी करा',
            'औषध मिसळताना हातमोजे व मास्क वापरा',
          ],
          hi: [
            activeIssue.treatment.hi,
            'हवा 12 किमी/घंटा से कम होने पर ही छिड़काव करें',
            'दवा मिलाते समय दस्ताने और मास्क जरूर पहनें',
          ],
        },
        impactBadge: {
          en: 'Protects Harvest',
          mr: 'पीक संरक्षण',
          hi: 'फसल सुरक्षा',
        },
        completed: false,
        timestamp: 'From AI Scan',
      });
    }
  }

  // 4. Weather advisory
  if (weather.rainAlert.active) {
    recs.push({
      id: 'rec-weather-rain',
      category: 'weather',
      urgency: 'attention',
      plotId: plots[0]?.id ?? 'plot-a',
      plotName: {
        en: 'All Farm Plots',
        mr: 'सर्व शेत प्लॉट',
        hi: 'सभी खेत प्लॉट',
      },
      title: weather.rainAlert.headline,
      reason: weather.rainAlert.advice,
      actionSteps: {
        en: [
          'Pause pesticide/foliar spraying from 5 PM today',
          'Ensure field drainage channels are clear',
          'Save irrigation pump power in Plot B & Plot C',
        ],
        mr: [
          'आज संध्याकाळी ५ नंतर सर्व फवारणी थांबवा',
          'शेतातील पाण्याचा निचरा होणारे मार्ग मोकळे ठेवा',
          'प्लॉट ब व क मधील पंप बंद ठेवून वीज वाचवा',
        ],
        hi: [
          'आज शाम 5 बजे के बाद सभी छिड़काव रोक दें',
          'खेत से अतिरिक्त पानी निकलने की नालियां साफ रखें',
          'प्लॉट B और C में सिंचाई न चलाकर बिजली बचाएं',
        ],
      },
      impactBadge: {
        en: 'Rain Smart Plan',
        mr: 'पाऊस नियोजन',
        hi: 'बारिश स्मार्ट प्लान',
      },
      completed: false,
      timestamp: 'Weather Sync',
    });
  }

  return recs;
}

export function generateNotifications(
  plots: PlotZone[],
  weather: WeatherData,
  latestDetection: CropDetectionResult | null
): SmartNotification[] {
  const alerts: SmartNotification[] = [];

  const dryPlot = plots.find((p) => p.sensors.soilMoisture < 30);
  if (dryPlot) {
    alerts.push({
      id: `notif-dry-${dryPlot.id}`,
      urgency: 'urgent',
      category: 'irrigation',
      title: {
        en: `Low Moisture Alert: ${dryPlot.name.en} (${dryPlot.sensors.soilMoisture}%)`,
        mr: `कमी ओलावा सूचना: ${dryPlot.name.mr} (${dryPlot.sensors.soilMoisture}%)`,
        hi: `कम नमी अलर्ट: ${dryPlot.name.hi} (${dryPlot.sensors.soilMoisture}%)`,
      },
      message: {
        en: 'Root zone is getting dry. Turn on drip irrigation for 15–25 minutes.',
        mr: 'पिकाची मुळे कोरडी पडत आहेत. १५–२५ मिनिटे ठिबक पाणी सोडा.',
        hi: 'फसल की जड़ें सूख रही हैं। 15–25 मिनट के लिए ड्रिप सिंचाई चलाएं।',
      },
      actionLabel: {
        en: 'Check Sensors',
        mr: 'सेन्सर पहा',
        hi: 'सेंसर देखें',
      },
      targetTab: 'sensors',
      timestamp: '2 min ago',
      read: false,
    });
  }

  if (latestDetection && latestDetection.issues.some((i) => i.type !== 'healthy')) {
    const issue = latestDetection.issues[0];
    alerts.push({
      id: `notif-ai-${latestDetection.id}`,
      urgency: issue.severity,
      category: 'pesticide',
      title: issue.title,
      message: latestDetection.summary,
      actionLabel: {
        en: 'View AI Scan',
        mr: 'AI स्कॅन पहा',
        hi: 'AI स्कैन देखें',
      },
      targetTab: 'detector',
      timestamp: '5 min ago',
      read: false,
    });
  }

  if (weather.rainAlert.active) {
    alerts.push({
      id: 'notif-rain',
      urgency: 'attention',
      category: 'weather',
      title: weather.rainAlert.headline,
      message: weather.rainAlert.advice,
      actionLabel: {
        en: 'Spray Planner',
        mr: 'फवारणी वेळ पहा',
        hi: 'छिड़काव समय देखें',
      },
      targetTab: 'weather',
      timestamp: '12 min ago',
      read: false,
    });
  }

  const healthyPlot = plots.find((p) => p.healthScore >= 90);
  if (healthyPlot) {
    alerts.push({
      id: `notif-good-${healthyPlot.id}`,
      urgency: 'good',
      category: 'sensor',
      title: {
        en: `${healthyPlot.name.en} Thriving (${healthyPlot.healthScore}%)`,
        mr: `${healthyPlot.name.mr} उत्तम स्थितीत (${healthyPlot.healthScore}%)`,
        hi: `${healthyPlot.name.hi} बेहतरीन स्थिति में (${healthyPlot.healthScore}%)`,
      },
      message: {
        en: 'Soil moisture, NPK, and stem growth are all in the ideal green zone.',
        mr: 'ओलावा, खत व खोड वाढ सर्व काही उत्तम हिरव्या पातळीवर आहे.',
        hi: 'मिट्टी की नमी, खाद और तने की बढ़वार सब एकदम सही है।',
      },
      actionLabel: {
        en: 'View Farm',
        mr: 'शेत पहा',
        hi: 'खेत देखें',
      },
      targetTab: 'dashboard',
      timestamp: '30 min ago',
      read: true,
    });
  }

  return alerts;
}
