import { INITIAL_WEATHER } from '../data/demoFarmData';
import { DailyForecast, WeatherData } from '../types/farm';

function mapWmoCodeToCondition(code: number): DailyForecast['condition'] {
  if (code === 0 || code === 1) return 'sunny';
  if (code === 2 || code === 3 || code === 45 || code === 48) return 'partly-cloudy';
  if (code >= 95) return 'storm';
  if (code >= 51) return 'rain';
  return 'partly-cloudy';
}

const DAY_NAMES = [
  { en: 'Sun', mr: 'रवि', hi: 'रवि' },
  { en: 'Mon', mr: 'सोम', hi: 'सोम' },
  { en: 'Tue', mr: 'मंगळ', hi: 'मंगल' },
  { en: 'Wed', mr: 'बुध', hi: 'बुध' },
  { en: 'Thu', mr: 'गुरु', hi: 'गुरु' },
  { en: 'Fri', mr: 'शुक्र', hi: 'शुक्र' },
  { en: 'Sat', mr: 'शनि', hi: 'शनि' },
];

export async function fetchLiveWeather(lat = 18.5204, lng = 73.8567): Promise<WeatherData> {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max` +
      `&timezone=auto&forecast_days=7`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error('Weather API unavailable');
    const json = await res.json();

    const cur = json.current;
    const daily = json.daily;

    const forecast7Day: DailyForecast[] = daily.time.map((dateStr: string, idx: number) => {
      const d = new Date(dateStr);
      const dayMeta = DAY_NAMES[d.getDay()] ?? DAY_NAMES[0];
      const rainChance = Math.round(daily.precipitation_probability_max?.[idx] ?? 15);
      const rainMm = Number((daily.precipitation_sum?.[idx] ?? 0).toFixed(1));
      const windKmh = Math.round(daily.wind_speed_10m_max?.[idx] ?? 10);
      const condition = mapWmoCodeToCondition(daily.weather_code?.[idx] ?? 1);

      return {
        day:
          idx === 0
            ? { en: 'Today', mr: 'आज', hi: 'आज' }
            : idx === 1
              ? { en: 'Tomorrow', mr: 'उद्या', hi: 'कल' }
              : dayMeta,
        dateLabel: d.toLocaleDateString('en-US', { weekday: 'short' }),
        condition,
        tempMax: Math.round(daily.temperature_2m_max?.[idx] ?? 30),
        tempMin: Math.round(daily.temperature_2m_min?.[idx] ?? 20),
        rainChance,
        rainMm,
        windKmh,
        humidity: Math.round(cur?.relative_humidity_2m ?? 55),
        spraySuitable: rainChance < 35 && windKmh <= 14,
      };
    });

    const todayRainMm = forecast7Day[0]?.rainMm ?? 0;
    const todayRainChance = forecast7Day[0]?.rainChance ?? 0;
    const rainActive = todayRainChance >= 45 || todayRainMm >= 4;

    return {
      ...INITIAL_WEATHER,
      isLiveApi: true,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      current: {
        temp: Math.round(cur.temperature_2m),
        feelsLike: Math.round(cur.apparent_temperature),
        humidity: Math.round(cur.relative_humidity_2m),
        windKmh: Math.round(cur.wind_speed_10m),
        condition: mapWmoCodeToCondition(cur.weather_code),
        uvIndex: 6,
        rainNext24hMm: todayRainMm,
      },
      rainAlert: {
        active: rainActive,
        severity: todayRainMm >= 15 ? 'urgent' : rainActive ? 'attention' : 'good',
        headline: rainActive
          ? {
              en: `Rain Alert Today (${todayRainChance}% chance • ${todayRainMm} mm)`,
              mr: `आज पावसाची शक्यता (${todayRainChance}% • ${todayRainMm} मिमी)`,
              hi: `आज बारिश की संभावना (${todayRainChance}% • ${todayRainMm} मिमी)`,
            }
          : {
              en: 'Clear Farming Weather Today — Good for Field Work',
              mr: 'आज हवामान स्वच्छ आहे — शेती कामांसाठी उत्तम दिवस',
              hi: 'आज मौसम साफ है — खेती के काम के लिए अच्छा दिन',
            },
        advice: rainActive
          ? {
              en: 'Hold pesticide spraying during rain hours and reduce drip irrigation.',
              mr: 'पावसाच्या वेळेत फवारणी टाळा आणि ठिबक सिंचन कमी करा.',
              hi: 'बारिश के समय छिड़काव रोकें और ड्रिप सिंचाई कम करें।',
            }
          : {
              en: 'Morning 6–10 AM has low wind and zero rain — ideal for foliar spray or weeding.',
              mr: 'सकाळी ६–१० दरम्यान वारा शांत आहे — फवारणी व खुरपणीसाठी उत्तम वेळ.',
              hi: 'सुबह 6–10 बजे हवा शांत है — छिड़काव व निराई के लिए बढ़िया समय।',
            },
      },
      forecast7Day,
    };
  } catch {
    return {
      ...INITIAL_WEATHER,
      isLiveApi: false,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  }
}
