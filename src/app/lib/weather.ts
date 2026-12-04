// Local weather from Open-Meteo (free for non-commercial use, CC BY 4.0). Cached for 30 minutes.
import type { Town } from '../../shared/places.ts';

export interface Hour {
  time: string;            // local time, e.g. "2026-12-05T14:00"
  temp: number; feels: number; humidity: number; code: number; isDay: boolean; rain: number; mm: number; wind: number; gust: number; dir: number; uv: number;
}
export interface Day {
  date: string; code: number; max: number; min: number; rain: number;
  mm: number; wind: number; gust: number; dir: number; uv: number; sunrise: string; sunset: string;
  hours: Hour[];           // every hour of that day
}
export interface Weather {
  temp: number; feels: number; code: number; isDay: boolean; wind: number; gust: number; windDir: number;
  humidity: number; pressure: number; precip: number; uv: number;
  now: string;             // local time of the reading
  hours: Hour[];           // the next 24 hours, starting with this hour
  days: Day[];             // 10 days, starting today
  fetched: number;
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

/** Turns Open-Meteo's answer into our shape. Kept separate so it can be tested. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseWeather(d: any, fetched = Date.now()): Weather {
  const c = d.current, h = d.hourly, y = d.daily;
  const now: string = c.time;
  const thisHour = now.slice(0, 13) + ':00';
  const all: Hour[] = h.time.map((time: string, i: number) => {
    const temp = num(h.temperature_2m[i]);
    return {
      time, temp, feels: typeof h.apparent_temperature?.[i] === 'number' ? h.apparent_temperature[i] : temp, humidity: num(h.relative_humidity_2m?.[i]),
      code: num(h.weather_code[i]), isDay: !!h.is_day[i], rain: num(h.precipitation_probability[i]),
      mm: num(h.precipitation[i]), wind: num(h.wind_speed_10m[i]), gust: num(h.wind_gusts_10m[i]), dir: num(h.wind_direction_10m[i]), uv: num(h.uv_index[i]),
    };
  });
  const start = Math.max(0, all.findIndex((x) => x.time >= thisHour));
  const hours = all.slice(start, start + 24);
  const days: Day[] = y.time.map((date: string, i: number) => ({
    date, code: num(y.weather_code[i]), max: num(y.temperature_2m_max[i]), min: num(y.temperature_2m_min[i]),
    rain: num(y.precipitation_probability_max[i]), mm: num(y.precipitation_sum[i]), wind: num(y.wind_speed_10m_max[i]),
    gust: num(y.wind_gusts_10m_max[i]), dir: num(y.wind_direction_10m_dominant[i]), uv: num(y.uv_index_max[i]),
    sunrise: y.sunrise[i] ?? '', sunset: y.sunset[i] ?? '', hours: all.filter((x) => x.time.startsWith(date)),
  }));
  return {
    temp: num(c.temperature_2m), feels: num(c.apparent_temperature), code: num(c.weather_code), isDay: !!c.is_day,
    wind: num(c.wind_speed_10m), gust: num(c.wind_gusts_10m), windDir: num(c.wind_direction_10m),
    humidity: num(c.relative_humidity_2m), pressure: num(c.pressure_msl), precip: num(c.precipitation), uv: hours[0]?.uv ?? 0,
    now, hours, days, fetched,
  };
}

export async function getWeather(town: Town): Promise<Weather> {
  const key = `gw.wx3.${town.id}`; // "3": with every hour of every day (older saved copies are ignored)
  try {
    const c = JSON.parse(localStorage.getItem(key) || 'null') as Weather | null;
    if (c && Date.now() - c.fetched < 30 * 60_000) return c;
  } catch { /* ignore */ }
  const u = new URL('https://api.open-meteo.com/v1/forecast');
  u.search = new URLSearchParams({
    latitude: town.lat.toFixed(3), longitude: town.lon.toFixed(3),
    current: 'temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,wind_direction_10m,wind_gusts_10m,relative_humidity_2m,pressure_msl,precipitation',
    hourly: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,precipitation_probability,precipitation,wind_speed_10m,wind_gusts_10m,wind_direction_10m,uv_index',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,uv_index_max,sunrise,sunset',
    timezone: 'Pacific/Auckland', forecast_days: '10', wind_speed_unit: 'kmh',
  }).toString();
  const r = await fetch(u);
  if (!r.ok) throw new Error('Weather unavailable');
  const w = parseWeather(await r.json());
  try { localStorage.setItem(key, JSON.stringify(w)); } catch { /* ignore */ }
  return w;
}

/** "2026-12-05T14:00" → "2 pm"; "…T05:43" with minutes → "5:43 am". Local times, no time-zone maths. */
export function localTime(iso: string, minutes = false): string {
  const hh = Number(iso.slice(11, 13)), mm = iso.slice(14, 16);
  if (Number.isNaN(hh)) return '';
  const h12 = hh % 12 || 12, ap = hh < 12 || hh === 24 ? 'am' : 'pm';
  return minutes ? `${h12}:${mm} ${ap}` : `${h12} ${ap}`;
}

/** NZ SunSmart bands: sun protection is recommended from UV 3. */
export function uvWords(uv: number): string {
  const u = Math.round(uv);
  return u <= 2 ? 'Low' : u <= 5 ? 'Moderate' : u <= 7 ? 'High' : u <= 10 ? 'Very high' : 'Extreme';
}

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const compass = (deg: number) => COMPASS[Math.round(((deg % 360) / 45)) % 8];

export function windWords(w: { wind: number; gust: number; windDir: number }): string {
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
