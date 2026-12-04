// A made-up Open-Meteo answer (10 days, hourly), shared by the unit and browser tests.
export function openMeteoSample() {
  const days = Array.from({ length: 10 }, (_, i) => `2026-12-${String(5 + i).padStart(2, '0')}`);
  const hours = days.flatMap((d) => Array.from({ length: 24 }, (_, h) => `${d}T${String(h).padStart(2, '0')}:00`));
  const H = (f: (i: number) => number) => hours.map((_, i) => f(i));
  const D = <T,>(f: (i: number) => T) => days.map((_, i) => f(i));
  return {
    current: { time: '2026-12-05T14:15', temperature_2m: 17.4, apparent_temperature: 16, weather_code: 2, is_day: 1, wind_speed_10m: 14,
      wind_gusts_10m: 30, wind_direction_10m: 45, relative_humidity_2m: 62, pressure_msl: 1014.2, precipitation: 0 },
    hourly: { time: hours, temperature_2m: H((i) => 12 + (i % 24) / 3), apparent_temperature: H((i) => 11 + (i % 24) / 3), relative_humidity_2m: H(() => 60), weather_code: H((i) => (i % 24 > 18 ? 61 : 2)), is_day: H((i) => (i % 24 >= 6 && i % 24 < 21 ? 1 : 0)),
      precipitation_probability: H((i) => (i % 24 > 18 ? 70 : 5)), precipitation: H((i) => (i % 24 > 18 ? 1.2 : 0)), wind_speed_10m: H(() => 15),
      wind_gusts_10m: H(() => 35), wind_direction_10m: H(() => 315), uv_index: H((i) => (i % 24 === 13 ? 9 : 2)) },
    daily: { time: days, weather_code: D((i) => [2, 61, 3, 0, 1, 2, 80, 3, 0, 1][i]), temperature_2m_max: D((i) => [21, 18, 19, 23, 24, 20, 17, 19, 22, 25][i]),
      temperature_2m_min: D((i) => [9, 11, 10, 8, 9, 12, 10, 9, 8, 11][i]), precipitation_probability_max: D((i) => [10, 80, 30, 0, 5, 20, 90, 30, 0, 5][i]),
      precipitation_sum: D((i) => [0, 12.4, 0.6, 0, 0, 0.2, 18, 1, 0, 0][i]), wind_speed_10m_max: D(() => 25), wind_gusts_10m_max: D((i) => (i === 6 ? 75 : 40)),
      wind_direction_10m_dominant: D(() => 300), uv_index_max: D(() => 9.2), sunrise: D((i) => `${days[i]}T05:43`), sunset: D((i) => `${days[i]}T20:49`) },
  };
}
