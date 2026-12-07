export interface MeteoDayForecast {
  day: string;
  tempC: number;
  rainMm: number;
  condition: 'Sunny' | 'Partly Cloudy' | 'Light Rain' | 'Showers';
}

export interface MeteoRwandaStation {
  id: string;
  district: string;
  province: string;
  agroZone: string;
  elevationM: number;
  lat: number;
  lon: number;
  avgTempC: number;
  humidityPct: number;
  seasonalRainfallMm: number;
  plantingWindow: string;
  forecastSummary: string;
  fiveDay: MeteoDayForecast[];
}

export const METEO_RWANDA_STATIONS: MeteoRwandaStation[] = [
  {
    id: 'musanze',
    district: 'Musanze',
    province: 'Northern Province',
    agroZone: 'Birunga Volcanic Highlands',
    elevationM: 1850,
    lat: -1.4998,
    lon: 29.6349,
    avgTempC: 18,
    humidityPct: 76,
    seasonalRainfallMm: 1380,
    plantingWindow: 'Season A (Sep–Jan) · Season B (Feb–Jun)',
    forecastSummary: 'Cool highland air with afternoon mountain showers',
    fiveDay: [
      { day: 'Mon', tempC: 18, rainMm: 8, condition: 'Light Rain' },
      { day: 'Tue', tempC: 19, rainMm: 4, condition: 'Partly Cloudy' },
      { day: 'Wed', tempC: 17, rainMm: 14, condition: 'Showers' },
      { day: 'Thu', tempC: 18, rainMm: 6, condition: 'Light Rain' },
      { day: 'Fri', tempC: 20, rainMm: 2, condition: 'Partly Cloudy' },
    ],
  },
  {
    id: 'kigali',
    district: 'Kigali (Kanombe)',
    province: 'Kigali City',
    agroZone: 'Central Plateau',
    elevationM: 1490,
    lat: -1.9441,
    lon: 30.0619,
    avgTempC: 22,
    humidityPct: 68,
    seasonalRainfallMm: 1020,
    plantingWindow: 'Season A (Sep–Dec) · Season B (Feb–May)',
    forecastSummary: 'Warm daytime sun with moderate late-day clouds',
    fiveDay: [
      { day: 'Mon', tempC: 23, rainMm: 2, condition: 'Partly Cloudy' },
      { day: 'Tue', tempC: 24, rainMm: 0, condition: 'Sunny' },
      { day: 'Wed', tempC: 22, rainMm: 9, condition: 'Light Rain' },
      { day: 'Thu', tempC: 23, rainMm: 3, condition: 'Partly Cloudy' },
      { day: 'Fri', tempC: 24, rainMm: 1, condition: 'Sunny' },
    ],
  },
  {
    id: 'huye',
    district: 'Huye',
    province: 'Southern Province',
    agroZone: 'Southern Granite Plateau',
    elevationM: 1750,
    lat: -2.5969,
    lon: 29.7394,
    avgTempC: 20,
    humidityPct: 72,
    seasonalRainfallMm: 1200,
    plantingWindow: 'Season A (Sep–Dec) · Season B (Feb–May)',
    forecastSummary: 'Mild temperatures with steady seasonal moisture',
    fiveDay: [
      { day: 'Mon', tempC: 20, rainMm: 5, condition: 'Partly Cloudy' },
      { day: 'Tue', tempC: 21, rainMm: 2, condition: 'Sunny' },
      { day: 'Wed', tempC: 19, rainMm: 11, condition: 'Showers' },
      { day: 'Thu', tempC: 20, rainMm: 4, condition: 'Light Rain' },
      { day: 'Fri', tempC: 21, rainMm: 1, condition: 'Partly Cloudy' },
    ],
  },
  {
    id: 'nyagatare',
    district: 'Nyagatare',
    province: 'Eastern Province',
    agroZone: 'Eastern Savanna Lowlands',
    elevationM: 1380,
    lat: -1.2981,
    lon: 30.3269,
    avgTempC: 27,
    humidityPct: 54,
    seasonalRainfallMm: 690,
    plantingWindow: 'Season A (Oct–Dec) · Early-Maturing Recommended',
    forecastSummary: 'Warm savanna breeze with low afternoon rainfall',
    fiveDay: [
      { day: 'Mon', tempC: 28, rainMm: 0, condition: 'Sunny' },
      { day: 'Tue', tempC: 29, rainMm: 0, condition: 'Sunny' },
      { day: 'Wed', tempC: 27, rainMm: 3, condition: 'Partly Cloudy' },
      { day: 'Thu', tempC: 28, rainMm: 0, condition: 'Sunny' },
      { day: 'Fri', tempC: 27, rainMm: 2, condition: 'Partly Cloudy' },
    ],
  },
  {
    id: 'rubavu',
    district: 'Rubavu',
    province: 'Western Province',
    agroZone: 'Lake Kivu Volcanic Shore',
    elevationM: 1550,
    lat: -1.6777,
    lon: 29.2602,
    avgTempC: 21,
    humidityPct: 78,
    seasonalRainfallMm: 1320,
    plantingWindow: 'Season A (Sep–Jan) · Season B (Feb–Jun)',
    forecastSummary: 'Humid lake-effect breeze and frequent evening rain',
    fiveDay: [
      { day: 'Mon', tempC: 21, rainMm: 10, condition: 'Light Rain' },
      { day: 'Tue', tempC: 22, rainMm: 6, condition: 'Partly Cloudy' },
      { day: 'Wed', tempC: 20, rainMm: 16, condition: 'Showers' },
      { day: 'Thu', tempC: 21, rainMm: 8, condition: 'Light Rain' },
      { day: 'Fri', tempC: 22, rainMm: 3, condition: 'Partly Cloudy' },
    ],
  },
  {
    id: 'rusizi',
    district: 'Rusizi',
    province: 'Western Province',
    agroZone: 'Imbo Valley & Nyungwe Margin',
    elevationM: 1450,
    lat: -2.4846,
    lon: 28.9075,
    avgTempC: 24,
    humidityPct: 75,
    seasonalRainfallMm: 1520,
    plantingWindow: 'Season A (Sep–Jan) · Season B (Feb–Jun)',
    forecastSummary: 'Warm valley conditions with abundant seasonal rainfall',
    fiveDay: [
      { day: 'Mon', tempC: 24, rainMm: 12, condition: 'Showers' },
      { day: 'Tue', tempC: 25, rainMm: 5, condition: 'Partly Cloudy' },
      { day: 'Wed', tempC: 24, rainMm: 9, condition: 'Light Rain' },
      { day: 'Thu', tempC: 25, rainMm: 4, condition: 'Partly Cloudy' },
      { day: 'Fri', tempC: 26, rainMm: 2, condition: 'Sunny' },
    ],
  },
  {
    id: 'kayonza',
    district: 'Kayonza',
    province: 'Eastern Province',
    agroZone: 'Eastern Plateau & Lakes',
    elevationM: 1420,
    lat: -1.8942,
    lon: 30.6425,
    avgTempC: 25,
    humidityPct: 60,
    seasonalRainfallMm: 880,
    plantingWindow: 'Season A (Sep–Dec) · Season B (Feb–May)',
    forecastSummary: 'Warm sunlit plateau with scattered evening clouds',
    fiveDay: [
      { day: 'Mon', tempC: 25, rainMm: 1, condition: 'Sunny' },
      { day: 'Tue', tempC: 26, rainMm: 0, condition: 'Sunny' },
      { day: 'Wed', tempC: 24, rainMm: 6, condition: 'Light Rain' },
      { day: 'Thu', tempC: 25, rainMm: 2, condition: 'Partly Cloudy' },
      { day: 'Fri', tempC: 26, rainMm: 0, condition: 'Sunny' },
    ],
  },
  {
    id: 'gicumbi',
    district: 'Gicumbi',
    province: 'Northern Province',
    agroZone: 'Northern Tea & Highland Ridge',
    elevationM: 2100,
    lat: -1.5764,
    lon: 30.0672,
    avgTempC: 16,
    humidityPct: 81,
    seasonalRainfallMm: 1460,
    plantingWindow: 'Season A (Sep–Jan) · Season B (Feb–Jun)',
    forecastSummary: 'Cool misty ridge air with regular highland rainfall',
    fiveDay: [
      { day: 'Mon', tempC: 16, rainMm: 11, condition: 'Light Rain' },
      { day: 'Tue', tempC: 17, rainMm: 5, condition: 'Partly Cloudy' },
      { day: 'Wed', tempC: 15, rainMm: 15, condition: 'Showers' },
      { day: 'Thu', tempC: 16, rainMm: 7, condition: 'Light Rain' },
      { day: 'Fri', tempC: 17, rainMm: 3, condition: 'Partly Cloudy' },
    ],
  },
];

export type RwandaSeasonCode = 'A' | 'B' | 'C';

export interface RwandaSeasonMeta {
  code: RwandaSeasonCode;
  name: string;
  nameRw: string;
  months: string;
  focus: string;
}

export const RWANDA_SEASONS: Record<RwandaSeasonCode, RwandaSeasonMeta> = {
  A: {
    code: 'A',
    name: 'Season A (Main Rains)',
    nameRw: 'Igihembwe 3A (Umuhindo)',
    months: 'Sep – Jan',
    focus: 'Primary rain-fed maize, common beans, Irish potato & highland grains',
  },
  B: {
    code: 'B',
    name: 'Season B (Second Rains)',
    nameRw: 'Igihembwe 3B (Itumba)',
    months: 'Feb – Jun',
    focus: 'Beans, sorghum, finger millet, cassava & valley crops',
  },
  C: {
    code: 'C',
    name: 'Season C (Dry / Marshland)',
    nameRw: 'Igihembwe 3C (Impeshyi)',
    months: 'Jul – Aug',
    focus: 'Irrigated vegetables (dodo, tomato, cabbage), taro & sweet potato',
  },
};

export function detectCurrentRwandaSeason(date = new Date()): RwandaSeasonCode {
  const month = date.getMonth() + 1; // 1..12
  if (month >= 9 || month === 1) return 'A';
  if (month >= 2 && month <= 6) return 'B';
  return 'C';
}

export function findNearestStation(lat: number, lon: number): MeteoRwandaStation {
  let best = METEO_RWANDA_STATIONS[0];
  let bestDist = Number.POSITIVE_INFINITY;
  for (const st of METEO_RWANDA_STATIONS) {
    const dLat = st.lat - lat;
    const dLon = st.lon - lon;
    const distSq = dLat * dLat + dLon * dLon;
    if (distSq < bestDist) {
      bestDist = distSq;
      best = st;
    }
  }
  return best;
}

export async function fetchWeatherByCoordinates(
  lat: number,
  lon: number,
  fallbackStation: MeteoRwandaStation
): Promise<{
  tempC: number;
  humidityPct: number;
  fiveDay: MeteoDayForecast[];
  isLiveSync: boolean;
}> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=temperature_2m,relative_humidity_2m&daily=temperature_2m_max,precipitation_sum,weather_code&timezone=Africa%2FKigali&forecast_days=5`;
    const response = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!response.ok) throw new Error('Weather API unavailable');
    const data = await response.json();

    const currentTemp =
      typeof data?.current?.temperature_2m === 'number'
        ? Math.round(data.current.temperature_2m)
        : fallbackStation.avgTempC;

    const currentHumidity =
      typeof data?.current?.relative_humidity_2m === 'number'
        ? Math.round(data.current.relative_humidity_2m)
        : fallbackStation.humidityPct;

    const times: string[] = Array.isArray(data?.daily?.time) ? data.daily.time : [];
    const maxTemps: number[] = Array.isArray(data?.daily?.temperature_2m_max)
      ? data.daily.temperature_2m_max
      : [];
    const rains: number[] = Array.isArray(data?.daily?.precipitation_sum)
      ? data.daily.precipitation_sum
      : [];

    const fiveDay: MeteoDayForecast[] =
      times.length === 5
        ? times.map((iso, i) => {
            const d = new Date(`${iso}T12:00:00`);
            const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
            const rain = Math.round(rains[i] ?? 0);
            const temp = Math.round(maxTemps[i] ?? currentTemp);
            const condition: MeteoDayForecast['condition'] =
              rain >= 10
                ? 'Showers'
                : rain >= 3
                ? 'Light Rain'
                : rain >= 1
                ? 'Partly Cloudy'
                : 'Sunny';
            return { day: dayName, tempC: temp, rainMm: rain, condition };
          })
        : fallbackStation.fiveDay;

    return {
      tempC: currentTemp,
      humidityPct: currentHumidity,
      fiveDay,
      isLiveSync: true,
    };
  } catch {
    return {
      tempC: fallbackStation.avgTempC,
      humidityPct: fallbackStation.humidityPct,
      fiveDay: fallbackStation.fiveDay,
      isLiveSync: false,
    };
  }
}

export async function fetchLiveStationWeather(
  station: MeteoRwandaStation
): Promise<{
  tempC: number;
  humidityPct: number;
  fiveDay: MeteoDayForecast[];
  isLiveSync: boolean;
}> {
  return fetchWeatherByCoordinates(station.lat, station.lon, station);
}
