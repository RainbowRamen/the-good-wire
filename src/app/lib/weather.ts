// Local weather from Open-Meteo (free for non-commercial use, CC BY 4.0). Cached for 30 minutes.
import type { Town } from '../../shared/places.ts';

export interface Weather {
  temp: number; feels: number; code: number; isDay: boolean; wind: number; gust: number; windDir: number;
  days: { date: string; code: number; max: number; min: number; rain: number }[];
  fetched: number;
}

export async function getWeather(town: Town): Promise<Weather> {
  const key = `gw.wx.${town.id}`;
  try {
    const c = JSON.parse(localStorage.getItem(key) || 'null') as Weather | null;
    if (c && Date.now() - c.fetched < 30 * 60_000) return c;
  } catch { /* ignore */ }
  const u = new URL('https://api.open-meteo.com/v1/forecast');
  u.search = new URLSearchParams({
    latitude: town.lat.toFixed(3), longitude: town.lon.toFixed(3),
    current: 'temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'Pacific/Auckland', forecast_days: '4', wind_speed_unit: 'kmh',
  }).toString();
  const r = await fetch(u);
  if (!r.ok) throw new Error('Weather unavailable');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d = (await r.json()) as any;
  const w: Weather = {
    temp: d.current.temperature_2m, feels: d.current.apparent_temperature, code: d.current.weather_code, isDay: !!d.current.is_day,
    wind: d.current.wind_speed_10m, gust: d.current.wind_gusts_10m, windDir: d.current.wind_direction_10m,
    days: d.daily.time.map((date: string, i: number) => ({
      date, code: d.daily.weather_code[i], max: d.daily.temperature_2m_max[i], min: d.daily.temperature_2m_min[i], rain: d.daily.precipitation_probability_max[i] ?? 0,
    })),
    fetched: Date.now(),
  };
  try { localStorage.setItem(key, JSON.stringify(w)); } catch { /* ignore */ }
  return w;
}

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const compass = (deg: number) => COMPASS[Math.round(((deg % 360) / 45)) % 8];

export function windWords(w: Weather): string {
  const dir = compass(w.windDir);
  if (w.gust >= 70) return `Very gusty ${dir}`;
  if (w.gust >= 50) return `Gusty ${dir}`;
  if (w.wind >= 30) return `Strong ${dir}`;
  if (w.wind >= 12) return `${dir} breeze`;
  return 'Light winds';
}

/** WMO weather codes → words and a simple icon name. */
export function describe(code: number, isDay = true): { text: string; icon: 'sun' | 'moon' | 'partly' | 'cloud' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm' } {
  if (code === 0) return { text: isDay ? 'Sunny' : 'Clear', icon: isDay ? 'sun' : 'moon' };
  if (code <= 2) return { text: 'Partly cloudy', icon: 'partly' };
  if (code === 3) return { text: 'Cloudy', icon: 'cloud' };
  if (code <= 48) return { text: 'Fog', icon: 'fog' };
  if (code <= 57) return { text: 'Drizzle', icon: 'drizzle' };
  if (code <= 67) return { text: 'Rain', icon: 'rain' };
  if (code <= 77) return { text: 'Snow', icon: 'snow' };
  if (code <= 82) return { text: 'Showers', icon: 'rain' };
  if (code <= 86) return { text: 'Snow showers', icon: 'snow' };
  return { text: 'Thunderstorms', icon: 'storm' };
}

export function dayName(iso: string, i: number): string {
  if (i === 0) return 'Today';
  return new Intl.DateTimeFormat('en-NZ', { weekday: 'short', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'));
}
