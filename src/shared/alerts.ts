// Reads official alert feeds into one simple shape. Text is kept word for word.
import { XMLParser } from 'fast-xml-parser';
import type { Alert } from './types.ts';
import { distanceKm, nearestPolygonKm, pointInPolygon } from './geo.ts';
import type { Town } from './places.ts';

const xml = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', parseTagValue: false, trimValues: true, isArray: (n) => ['entry', 'info', 'area', 'polygon', 'parameter', 'link', 'circle'].includes(n) });
type N = Record<string, unknown>;
const t = (v: unknown): string => (v == null ? '' : typeof v === 'object' ? t((v as N)['#text']) : String(v));
const time = (s: string) => { const v = Date.parse(s); return Number.isFinite(v) ? v : null; };

export const SOURCES = {
  metservice: 'https://alerts.metservice.com/cap/atom',
  nema: 'https://alerthub.civildefence.govt.nz/atom/pwp',
  nzta: 'https://trafficnz.info/service/traffic/rest/4/events/all/10',
  geonet: 'https://api.geonet.org.nz/quake?MMI=4',
} as const;

/** Links to the CAP documents listed in an Atom feed. */
export function capLinks(atom: string): string[] {
  const doc = xml.parse(atom) as N;
  const entries = ((doc.feed as N)?.entry as N[]) ?? [];
  const out: string[] = [];
  for (const e of entries) {
    const links = (e.link as N[]) ?? [];
    const cap = links.find((l) => /cap/i.test(t(l['@_type'])) || /cap|alert/i.test(t(l['@_href'])));
    const href = t(cap?.['@_href'] ?? links[0]?.['@_href']);
    if (href) out.push(href);
  }
  return out;
}

function parsePolygon(s: string): [number, number][] {
  return s.trim().split(/\s+/).map((pair) => pair.split(',').map(Number) as [number, number]).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
}

/** Parses one CAP 1.2 alert (MetService, Civil Defence). Returns null for cancelled, test or expired alerts. */
export function parseCap(capXml: string, source: 'metservice' | 'nema', now: number): Alert | null {
  const doc = xml.parse(capXml.replace(/<Signature[\s\S]*<\/Signature>/, '')) as N;
  const a = doc.alert as N | undefined;
  if (!a) return null;
  if (t(a.status) !== 'Actual' || t(a.scope) && t(a.scope) !== 'Public' || t(a.msgType) === 'Cancel') return null;
  const info = ((a.info as N[]) ?? []).find((i) => /^en/i.test(t(i.language) || 'en')) ?? (a.info as N[])?.[0];
  if (!info) return null;
  const expires = time(t(info.expires));
  if (expires && expires < now) return null;
  const params = Object.fromEntries(((info.parameter as N[]) ?? []).map((p) => [t(p.valueName), t(p.value)]));
  const colour = (params.ColourCode || '').toLowerCase();
  const severity = t(info.severity);
  const level: Alert['level'] = colour === 'red' ? 'red' : colour === 'orange' ? 'orange' : colour === 'yellow' ? 'yellow'
    : source === 'nema' ? (severity === 'Extreme' ? 'red' : 'orange') : severity === 'Severe' || severity === 'Extreme' ? 'orange' : 'info';
  const areas = (info.area as N[]) ?? [];
  const polygons = areas.flatMap((ar) => ((ar.polygon as unknown[]) ?? []).map((p) => parsePolygon(t(p)))).filter((r) => r.length >= 3);
  return {
    id: `${source}:${t(a.identifier)}`,
    kind: source === 'metservice' ? 'weather' : 'civil',
    level,
    title: t(info.headline) || t(info.event),
    description: [t(info.description), t(info.instruction)].filter(Boolean).join(' '),
    issuer: t(info.senderName) || (source === 'metservice' ? 'MetService' : 'NEMA'),
    url: t(info.web) || (source === 'metservice' ? 'https://www.metservice.com/warnings/home' : 'https://www.civildefence.govt.nz'),
    onset: time(t(info.onset)) ?? time(t(info.effective)),
    expires,
    area: areas.map((ar) => t(ar.areaDesc)).filter(Boolean).join('; '),
    polygons,
    point: null,
    regions: [],
    updated: time(t(a.sent)) ?? now,
  };
}

const NZTA_REGION: Record<number, string> = { 1: 'northland', 2: 'auckland', 3: 'waikato', 4: 'bay-of-plenty', 5: 'gisborne', 6: 'hawkes-bay', 7: 'taranaki', 8: 'manawatu-whanganui', 9: 'wellington', 10: 'nelson-tasman', 11: 'canterbury', 12: 'west-coast', 13: 'otago', 14: 'southland', 15: 'marlborough' };

/** Active state highway closures and unplanned hazards from NZTA. */
export function parseNzta(json: string, now: number): Alert[] {
  const events = ((JSON.parse(json) as { response?: { roadevent?: N[] } }).response?.roadevent) ?? [];
  const out: Alert[] = [];
  for (const e of events) {
    if (t(e.status) !== 'Active') continue;
    const impact = t(e.impact);
    const closed = /closed/i.test(impact);
    const hazard = t(e.planned) === 'false' && /hazard|delays/i.test(t(e.eventType) + ' ' + impact);
    if (!closed && !hazard) continue;
    const m = /(-?\d+\.\d+)\s+(-?\d+\.\d+)/.exec(t(e.geometry));
    const point: [number, number] | null = m ? [Number(m[2]), Number(m[1])] : null;
    const end = time(t(e.endDate));
    out.push({
      id: `nzta:${t(e.id)}`,
      kind: 'road',
      level: closed ? (t(e.planned) === 'true' ? 'yellow' : 'orange') : 'info',
      title: `${t(e.locationArea) || t((e.way as N)?.name)}: ${impact}`,
      description: [t(e.eventDescription), t(e.eventComments), t(e.alternativeRoute) && t(e.alternativeRoute) !== 'Not Applicable' ? `Detour: ${t(e.alternativeRoute)}` : ''].filter(Boolean).join('. ').replace(/\s+/g, ' ').trim(),
      issuer: 'NZTA Waka Kotahi',
      url: 'https://www.journeys.nzta.govt.nz/traffic',
      onset: time(t(e.startDate)),
      expires: end && end > now ? end : null,
      area: t(e.locationArea),
      polygons: [],
      point,
      regions: NZTA_REGION[Number((e.region as N)?.id)] ? [NZTA_REGION[Number((e.region as N)?.id)]] : [],
      updated: time(t(e.eventModified)) ?? now,
    });
  }
  return out;
}

/** Felt earthquakes in the last 24 hours (MMI 4+). */
export function parseGeonet(json: string, now: number): Alert[] {
  const feats = (JSON.parse(json) as { features?: { geometry: { coordinates: [number, number] }; properties: N }[] }).features ?? [];
  return feats
    .filter((f) => (time(t(f.properties.time)) ?? 0) > now - 86400_000)
    .map((f) => {
      const p = f.properties;
      const mmi = Number(p.mmi);
      const mag = Number(p.magnitude);
      const when = time(t(p.time)) ?? now;
      return {
        id: `geonet:${t(p.publicID)}`,
        kind: 'quake' as const,
        level: mmi >= 6 ? 'orange' as const : mmi >= 5 ? 'yellow' as const : 'info' as const,
        title: `M${mag.toFixed(1)} earthquake ${t(p.locality)}`,
        description: `Intensity MMI ${mmi}${mmi >= 6 ? ' (strong)' : mmi >= 5 ? ' (moderate)' : ' (light)'}, depth ${Math.round(Number(p.depth))} km.`,
        issuer: 'GeoNet',
        url: `https://www.geonet.org.nz/earthquake/${t(p.publicID)}`,
        onset: when,
        expires: when + 86400_000,
        area: t(p.locality),
        polygons: [],
        point: [f.geometry.coordinates[1], f.geometry.coordinates[0]] as [number, number],
        regions: [],
        updated: when,
      };
    });
}

export interface PlacedAlert { alert: Alert; distanceKm: number }

/**
 * Which alerts matter for a town, most serious first.
 * Weather & civil defence: the town is inside (or within 10 km of) the warning area,
 * or the alert has no area (national). Roads: within 60 km. Quakes: strong ones nearby.
 */
export function alertsForTown(alerts: Alert[], town: Town, now: number): PlacedAlert[] {
  const out: PlacedAlert[] = [];
  for (const a of alerts) {
    if (a.expires && a.expires < now) continue;
    let d = Infinity;
    if (a.kind === 'weather' || a.kind === 'civil') {
      if (a.polygons.length === 0) d = a.kind === 'civil' ? 0 : Infinity;
      else d = a.polygons.some((r) => pointInPolygon(town.lat, town.lon, r)) ? 0 : nearestPolygonKm(town.lat, town.lon, a.polygons);
      if (d > 10) continue;
    } else if (a.point) {
      d = distanceKm(town.lat, town.lon, a.point[0], a.point[1]);
      if (a.kind === 'road' && d > 60) continue;
      if (a.kind === 'quake' && !((a.level !== 'info' && d <= 150) || (a.level === 'info' && d <= 40))) continue;
      if (a.kind === 'volcano' && d > 200) continue;
    } else continue;
    out.push({ alert: a, distanceKm: d });
  }
  const rank = { red: 0, orange: 1, yellow: 2, info: 3 } as const;
  const kindRank = { civil: 0, weather: 1, road: 2, quake: 3, volcano: 4 } as const;
  return out.sort((x, y) => rank[x.alert.level] - rank[y.alert.level] || kindRank[x.alert.kind] - kindRank[y.alert.kind] || x.distanceKm - y.distanceKm);
}

/** Alerts that go in the banner (the rest show under "More"). */
export function isBannerAlert(a: Alert): boolean {
  return a.level === 'red' || a.level === 'orange' || a.kind === 'civil';
}
