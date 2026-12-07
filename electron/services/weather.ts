const LAT = 45.5955;
const LON = 8.9145;

export interface WeatherNow {
  temp: number;
  weatherCode: number;
  humidity?: number;
  wind?: number;
}

export interface HourlyPoint {
  time: string;
  temp: number;
  weatherCode: number;
}

export interface DailyPoint {
  date: string;
  min: number;
  max: number;
  weatherCode: number;
}

export interface WeatherBundle {
  now: WeatherNow;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  place: string;
}

export async function fetchLegnanoWeather(): Promise<WeatherBundle> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
    '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m' +
    '&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min' +
    '&timezone=Europe%2FRome&forecast_days=3';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
  const data = await res.json();
  const hourly: HourlyPoint[] = [];
  const now = Date.now();
  for (let i = 0; i < (data.hourly?.time?.length || 0); i++) {
    const t = new Date(data.hourly.time[i]).getTime();
    if (t < now - 60 * 60 * 1000) continue;
    hourly.push({
      time: data.hourly.time[i],
      temp: Math.round(data.hourly.temperature_2m[i]),
      weatherCode: data.hourly.weather_code[i],
    });
    if (hourly.length >= 12) break;
  }
  const daily: DailyPoint[] = (data.daily?.time || []).map((date: string, i: number) => ({
    date,
    min: Math.round(data.daily.temperature_2m_min[i]),
    max: Math.round(data.daily.temperature_2m_max[i]),
    weatherCode: data.daily.weather_code[i],
  }));
  return {
    place: 'Legnano (MI)',
    now: {
      temp: Math.round(data.current.temperature_2m),
      weatherCode: data.current.weather_code,
      humidity: data.current.relative_humidity_2m,
      wind: data.current.wind_speed_10m,
    },
    hourly,
    daily,
  };
}

export function weatherIconName(code: number): string {
  if (code === 0) return 'sun';
  if (code <= 3) return 'cloud-sun';
  if (code <= 48) return 'cloud-fog';
  if (code <= 67) return 'cloud-rain';
  if (code <= 77) return 'cloud-snow';
  if (code <= 82) return 'cloud-drizzle';
  if (code <= 99) return 'cloud-lightning';
  return 'cloud';
}
