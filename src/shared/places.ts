// New Zealand towns (for the region picker, weather and alerts) and place-name
// tagging (to find local stories). Coordinates are approximate town centres.
import { fold } from './text.ts';
import { distanceKm } from './geo.ts';

export interface Town {
  id: string;
  name: string;
  lat: number;
  lon: number;
  region: string;   // region id, see REGIONS
  district: string; // district id
}

export const REGIONS: Record<string, { name: string; words: string[] }> = {
  'northland': { name: 'Northland', words: ['northland', 'te tai tokerau', 'far north'] },
  'auckland': { name: 'Auckland', words: ['auckland', 'tamaki makaurau'] },
  'waikato': { name: 'Waikato', words: ['waikato', 'coromandel', 'king country'] },
  'bay-of-plenty': { name: 'Bay of Plenty', words: ['bay of plenty'] },
  'gisborne': { name: 'Gisborne / Tairāwhiti', words: ['gisborne', 'tairawhiti', 'east coast'] },
  'hawkes-bay': { name: "Hawke's Bay", words: ['hawkes bay'] },
  'taranaki': { name: 'Taranaki', words: ['taranaki'] },
  'manawatu-whanganui': { name: 'Manawatū-Whanganui', words: ['manawatu', 'whanganui', 'rangitikei', 'ruapehu', 'horowhenua'] },
  'wellington': { name: 'Wellington', words: ['wairarapa', 'kapiti', 'hutt valley', 'lower hutt', 'upper hutt'] },
  'nelson-tasman': { name: 'Nelson / Tasman', words: ['tasman district', 'golden bay', 'nelson tasman'] },
  'marlborough': { name: 'Marlborough', words: ['marlborough'] },
  'west-coast': { name: 'West Coast', words: ['west coast', 'buller', 'westland'] },
  'canterbury': { name: 'Canterbury', words: ['canterbury', 'waitaha'] },
  'otago': { name: 'Otago', words: ['otago', 'central otago'] },
  'southland': { name: 'Southland', words: ['southland', 'murihiku', 'fiordland'] },
};

export const DISTRICTS: Record<string, { name: string; region: string; words: string[] }> = {
  waimakariri: { name: 'Waimakariri', region: 'canterbury', words: ['waimakariri'] },
  christchurch: { name: 'Christchurch', region: 'canterbury', words: ['christchurch', 'otautahi', 'banks peninsula', 'lyttelton'] },
  selwyn: { name: 'Selwyn', region: 'canterbury', words: ['selwyn'] },
  hurunui: { name: 'Hurunui', region: 'canterbury', words: ['hurunui'] },
  kaikoura: { name: 'Kaikōura', region: 'canterbury', words: ['kaikoura'] },
  ashburton: { name: 'Ashburton', region: 'canterbury', words: ['ashburton district'] },
  timaru: { name: 'Timaru', region: 'canterbury', words: ['south canterbury'] },
  mackenzie: { name: 'Mackenzie', region: 'canterbury', words: ['mackenzie district', 'mackenzie basin'] },
};

// id, name, lat, lon, region, district
const T: [string, string, number, number, string, string][] = [
  ['woodend', 'Woodend', -43.320, 172.664, 'canterbury', 'waimakariri'],
  ['pegasus', 'Pegasus', -43.311, 172.693, 'canterbury', 'waimakariri'],
  ['rangiora', 'Rangiora', -43.304, 172.595, 'canterbury', 'waimakariri'],
  ['kaiapoi', 'Kaiapoi', -43.378, 172.657, 'canterbury', 'waimakariri'],
  ['oxford', 'Oxford', -43.296, 172.193, 'canterbury', 'waimakariri'],
  ['amberley', 'Amberley', -43.157, 172.731, 'canterbury', 'hurunui'],
  ['hanmer-springs', 'Hanmer Springs', -42.523, 172.829, 'canterbury', 'hurunui'],
  ['kaikoura', 'Kaikōura', -42.400, 173.681, 'canterbury', 'kaikoura'],
  ['christchurch', 'Christchurch', -43.532, 172.637, 'canterbury', 'christchurch'],
  ['lyttelton', 'Lyttelton', -43.603, 172.719, 'canterbury', 'christchurch'],
  ['akaroa', 'Akaroa', -43.804, 172.968, 'canterbury', 'christchurch'],
  ['rolleston', 'Rolleston', -43.596, 172.383, 'canterbury', 'selwyn'],
  ['lincoln', 'Lincoln', -43.640, 172.486, 'canterbury', 'selwyn'],
  ['darfield', 'Darfield', -43.489, 172.112, 'canterbury', 'selwyn'],
  ['ashburton', 'Ashburton', -43.904, 171.749, 'canterbury', 'ashburton'],
  ['methven', 'Methven', -43.633, 171.646, 'canterbury', 'ashburton'],
  ['geraldine', 'Geraldine', -44.091, 171.243, 'canterbury', 'timaru'],
  ['timaru', 'Timaru', -44.396, 171.254, 'canterbury', 'timaru'],
  ['tekapo', 'Lake Tekapo', -44.004, 170.477, 'canterbury', 'mackenzie'],
  ['twizel', 'Twizel', -44.258, 170.098, 'canterbury', 'mackenzie'],
  ['waimate', 'Waimate', -44.733, 171.047, 'canterbury', 'waimate'],
  ['whangarei', 'Whangārei', -35.725, 174.324, 'northland', 'whangarei'],
  ['kerikeri', 'Kerikeri', -35.228, 173.947, 'northland', 'far-north'],
  ['kaitaia', 'Kaitāia', -35.115, 173.263, 'northland', 'far-north'],
  ['dargaville', 'Dargaville', -35.940, 173.869, 'northland', 'kaipara'],
  ['auckland', 'Auckland', -36.848, 174.763, 'auckland', 'auckland'],
  ['north-shore', 'North Shore', -36.800, 174.750, 'auckland', 'auckland'],
  ['manukau', 'Manukau', -36.993, 174.880, 'auckland', 'auckland'],
  ['pukekohe', 'Pukekohe', -37.200, 174.902, 'auckland', 'auckland'],
  ['orewa', 'Ōrewa', -36.587, 174.694, 'auckland', 'auckland'],
  ['hamilton', 'Hamilton', -37.787, 175.279, 'waikato', 'hamilton'],
  ['cambridge', 'Cambridge', -37.884, 175.471, 'waikato', 'waipa'],
  ['te-awamutu', 'Te Awamutu', -38.009, 175.325, 'waikato', 'waipa'],
  ['thames', 'Thames', -37.139, 175.540, 'waikato', 'thames-coromandel'],
  ['taupo', 'Taupō', -38.686, 176.070, 'waikato', 'taupo'],
  ['tokoroa', 'Tokoroa', -38.218, 175.871, 'waikato', 'south-waikato'],
  ['tauranga', 'Tauranga', -37.687, 176.165, 'bay-of-plenty', 'tauranga'],
  ['mount-maunganui', 'Mount Maunganui', -37.640, 176.185, 'bay-of-plenty', 'tauranga'],
  ['rotorua', 'Rotorua', -38.137, 176.251, 'bay-of-plenty', 'rotorua'],
  ['whakatane', 'Whakatāne', -37.953, 176.990, 'bay-of-plenty', 'whakatane'],
  ['gisborne', 'Gisborne', -38.662, 178.018, 'gisborne', 'gisborne'],
  ['napier', 'Napier', -39.493, 176.912, 'hawkes-bay', 'napier'],
  ['hastings', 'Hastings', -39.639, 176.840, 'hawkes-bay', 'hastings'],
  ['new-plymouth', 'New Plymouth', -39.057, 174.075, 'taranaki', 'new-plymouth'],
  ['hawera', 'Hāwera', -39.590, 174.284, 'taranaki', 'south-taranaki'],
  ['whanganui', 'Whanganui', -39.930, 175.050, 'manawatu-whanganui', 'whanganui'],
  ['palmerston-north', 'Palmerston North', -40.356, 175.611, 'manawatu-whanganui', 'palmerston-north'],
  ['levin', 'Levin', -40.622, 175.287, 'manawatu-whanganui', 'horowhenua'],
  ['feilding', 'Feilding', -40.225, 175.565, 'manawatu-whanganui', 'manawatu'],
  ['taihape', 'Taihape', -39.676, 175.797, 'manawatu-whanganui', 'rangitikei'],
  ['wellington', 'Wellington', -41.286, 174.776, 'wellington', 'wellington'],
  ['lower-hutt', 'Lower Hutt', -41.209, 174.908, 'wellington', 'hutt'],
  ['porirua', 'Porirua', -41.133, 174.840, 'wellington', 'porirua'],
  ['paraparaumu', 'Paraparaumu', -40.915, 175.006, 'wellington', 'kapiti'],
  ['masterton', 'Masterton', -40.952, 175.658, 'wellington', 'masterton'],
  ['nelson', 'Nelson', -41.271, 173.284, 'nelson-tasman', 'nelson'],
  ['richmond', 'Richmond', -41.338, 173.184, 'nelson-tasman', 'tasman'],
  ['motueka', 'Motueka', -41.110, 173.011, 'nelson-tasman', 'tasman'],
  ['takaka', 'Tākaka', -40.858, 172.806, 'nelson-tasman', 'tasman'],
  ['blenheim', 'Blenheim', -41.514, 173.954, 'marlborough', 'marlborough'],
  ['picton', 'Picton', -41.293, 174.004, 'marlborough', 'marlborough'],
  ['westport', 'Westport', -41.754, 171.602, 'west-coast', 'buller'],
  ['greymouth', 'Greymouth', -42.450, 171.207, 'west-coast', 'grey'],
  ['hokitika', 'Hokitika', -42.717, 170.966, 'west-coast', 'westland'],
  ['oamaru', 'Ōamaru', -45.098, 170.970, 'otago', 'waitaki'],
  ['dunedin', 'Dunedin', -45.874, 170.504, 'otago', 'dunedin'],
  ['mosgiel', 'Mosgiel', -45.875, 170.348, 'otago', 'dunedin'],
  ['balclutha', 'Balclutha', -46.234, 169.738, 'otago', 'clutha'],
  ['alexandra', 'Alexandra', -45.249, 169.379, 'otago', 'central-otago'],
  ['cromwell', 'Cromwell', -45.040, 169.200, 'otago', 'central-otago'],
  ['wanaka', 'Wānaka', -44.700, 169.132, 'otago', 'queenstown-lakes'],
  ['queenstown', 'Queenstown', -45.031, 168.663, 'otago', 'queenstown-lakes'],
  ['invercargill', 'Invercargill', -46.413, 168.354, 'southland', 'invercargill'],
  ['gore', 'Gore', -46.099, 168.944, 'southland', 'gore'],
  ['te-anau', 'Te Anau', -45.414, 167.718, 'southland', 'southland'],
  ['chatham-islands', 'Chatham Islands', -43.953, -176.560, 'canterbury', 'chatham'],
];

export const TOWNS: Town[] = T.map(([id, name, lat, lon, region, district]) => ({ id, name, lat, lon, region, district }));
export const DEFAULT_TOWN = 'woodend';

export function findTown(id: string | undefined | null): Town {
  return TOWNS.find((t) => t.id === id) ?? TOWNS.find((t) => t.id === DEFAULT_TOWN)!;
}

/** Any NZ place found by search (not just the towns above). */
export interface Place { id: string; name: string; lat: number; lon: number; area: string }

/** The listed town nearest a point (for its region and district: local news and alerts). */
export function nearestTown(lat: number, lon: number): Town {
  let best = TOWNS[0], d = Infinity;
  for (const t of TOWNS) { const k = distanceKm(lat, lon, t.lat, t.lon); if (k < d) { d = k; best = t; } }
  return best;
}

/** A searched place as a Town: its own name and spot, with the nearest listed town's region and district. */
export function placeToTown(p: Place): Town {
  const n = nearestTown(p.lat, p.lon);
  return { id: p.id, name: p.name, lat: p.lat, lon: p.lon, region: n.region, district: n.district };
}

/** This person's home spot: a searched place if they chose one, otherwise a listed town. */
export function homeTown(town: string, homePlace: Place | null | undefined): Town {
  return homePlace ? placeToTown(homePlace) : findTown(town);
}

/** Town names that are also common words or famous people/places elsewhere. */
const AMBIGUOUS = new Set(['oxford', 'nelson', 'hamilton', 'cambridge', 'richmond', 'gore', 'alexandra', 'lincoln', 'hastings', 'woodend', 'pegasus', 'methven', 'geraldine', 'amberley', 'picton', 'levin', 'thames', 'orewa']);

interface Matcher { word: string; re: RegExp; tags: string[]; ambiguous: boolean }
const MATCHERS: Matcher[] = [];
const add = (word: string, tags: string[], ambiguous = false) => {
  const w = fold(word);
  MATCHERS.push({ word: w, re: new RegExp(`(^|\\s)${w}(\\s|$)`), tags, ambiguous });
};

for (const [id, r] of Object.entries(REGIONS)) for (const w of r.words) add(w, [id]);
for (const [id, d] of Object.entries(DISTRICTS)) for (const w of d.words) add(w, [d.region, id]);
for (const t of TOWNS) {
  if (t.id === 'auckland' || t.id === 'chatham-islands') continue;
  add(t.name, [t.region, t.district], AMBIGUOUS.has(t.id));
}
add('chatham islands', ['canterbury', 'chatham']);
add('wellington region', ['wellington']);

/**
 * Finds NZ regions/districts mentioned in a headline and snippet.
 * Ambiguous names (e.g. "Oxford", "Hamilton") only count when the original text
 * doesn't put another capitalised word straight before them ("Lewis Hamilton").
 */
export function tagRegions(original: string): string[] {
  const text = ` ${fold(original)} `;
  const out = new Set<string>();
  for (const m of MATCHERS) {
    if (!m.re.test(text)) continue;
    if (m.ambiguous && !ambiguousOk(original, m)) continue;
    m.tags.forEach((t) => out.add(t));
  }
  // "Wellington" on its own is the city unless it's the Duke / boots.
  if (/\bWellington\b/.test(original) && !/\b(Duke of|boots?)\b/i.test(original)) { out.add('wellington'); }
  if (/\bAuckland\b/.test(original)) out.add('auckland');
  return [...out];
}

const SENTENCE_WORDS = /^(In|At|From|Near|To|North|South|East|West|Central|The|And|Of|For|On|By|Rural|Greater|Downtown)$/;
const NOT_A_PLACE_AFTER = /^(University|College|Circus|Mandela|Street|St|Road|Rd|Avenue|Ave|Lane)$/;

function ambiguousOk(original: string, m: Matcher): boolean {
  const plain = original.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const name = m.word.replace(/ /g, '\\s+');
  const re = new RegExp(`(?:^|[^A-Za-z])(?:([A-Za-z]+)\\s+)?${name}(?![A-Za-z])(?:\\s+([A-Za-z]+))?`, 'gi');
  for (const hit of plain.matchAll(re)) {
    const [, before, after] = hit;
    if (after && NOT_A_PLACE_AFTER.test(after)) continue;
    // "Lewis Hamilton": a capitalised word straight before means a person or another place.
    if (before && /^[A-Z]/.test(before) && !SENTENCE_WORDS.test(before)) continue;
    return true;
  }
  return false;
}
