// Finds any place in New Zealand by name, using Open-Meteo's free place search (GeoNames data, CC BY 4.0).
// Only the typed name is sent; nothing about the person.
import type { Place } from '../../shared/places.ts';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parsePlaces(d: any): Place[] {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (d?.results ?? []).filter((r: any) => r.country_code === 'NZ').map((r: any) => ({
    id: `g${r.id}`, name: r.name, lat: Math.round(r.latitude * 1000) / 1000, lon: Math.round(r.longitude * 1000) / 1000,
    area: [r.admin2, r.admin1].filter((x: string | undefined) => x && x !== r.name).join(', '),
  }));
}

export async function searchPlaces(q: string): Promise<Place[]> {
  const u = new URL('https://geocoding-api.open-meteo.com/v1/search');
  u.search = new URLSearchParams({ name: q, count: '10', language: 'en', countryCode: 'NZ', format: 'json' }).toString();
  const r = await fetch(u);
  if (!r.ok) throw new Error('Place search unavailable');
  return parsePlaces(await r.json());
}
