// Rule-based scoring (no AI): good news, distressing content, celebrity, topic tags.
import { fold } from './text.ts';
import type { Category } from './types.ts';

function compile(words: string[]): RegExp {
  // words are folded; "*" at the end means any ending (e.g. rescu* → rescue, rescued)
  const parts = words.map((w) => fold(w.replace(/\*$/, '')).replace(/ /g, '\\s') + (w.endsWith('*') ? '[a-z]*' : ''));
  return new RegExp(`(^|\\s)(${parts.join('|')})(?=\\s|$)`, 'g');
}
const count = (re: RegExp, text: string) => (text.match(re) || []).length;

const GOOD = compile([
  'rescu*', 'saved', 'celebrat*', 'milestone', 'breakthrough', 'cure*', 'recover*', 'award*', 'volunteer*',
  'donat*', 'kindness', 'kind hearted', 'restor*', 'thriv*', 'hatch*', 'chicks', 'reunit*', 'heartwarming',
  'inspir*', 'hero*', 'generous', 'generosity', 'joy*', 'delight*', 'smiles', 'happy', 'good news', 'success*',
  'triumph*', 'first ever', 'landmark', 'protected', 'conservation', 'planted', 'planting', 'bloom*', 'thank*',
  'gift*', 'record breaking', 'comeback', 'wins', 'won', 'champion*', 'medal*', 'graduat*', 'free of charge',
  'brighter', 'hope*', 'improv*', 'boost*', 'clean up', 'predator free', 'returns home', 'back from the brink',
  'new species', 'discover*', 'opens', 'reopen*', 'welcom*', 'community garden', 'birthday', 'centenar*',
]);
const BAD = compile([
  'kill*', 'dead', 'death*', 'dies', 'died', 'dying', 'murder*', 'homicide', 'stab*', 'shooting', 'shot dead',
  'gunman', 'assault*', 'rape*', 'sexual abuse', 'sexual assault', 'abuse*', 'abused', 'suicide', 'fatal*',
  'war', 'wars', 'bomb*', 'airstrike*', 'missile*', 'terror*', 'massacre', 'genocide', 'hostage*', 'drown*',
  'injur*', 'critical condition', 'violence', 'violent', 'tortur*', 'famine', 'starv*', 'disaster', 'horrific',
  'graphic', 'explosion', 'blast', 'casualt*', 'body found', 'bodies', 'serious crash', 'child exploitation',
  'molest*', 'manslaughter', 'execution', 'executed', 'refugee camp', 'shelling', 'invasion', 'atrocit*',
]);
const MILD_BAD = compile([
  'crash*', 'charged', 'arrest*', 'court', 'sentenc*', 'jail*', 'prison*', 'missing', 'fire', 'flood*', 'layoff*',
  'job cuts', 'redundanc*', 'closure', 'protest*', 'strike', 'scam*', 'fraud', 'crisis', 'warning', 'outbreak',
  'burglar*', 'steal*', 'stolen', 'theft', 'insolven*', 'receivership', 'liquidat*', 'tragedy', 'tragic', 'landslide*',
  'collapse*', 'trapped', 'racist', 'fears', 'die waiting', 'cancer', 'diagnos*', 'cuts', 'shortage*', 'delays',
]);
const CELEB = compile([
  'celebrit*', 'kardashian*', 'taylor swift', 'beyonce', 'royal family', 'royals', 'prince harry', 'meghan markle',
  'duchess', 'king charles', 'princess', 'prince william', 'hollywood', 'oscars', 'grammys', 'emmys', 'red carpet',
  'reality tv', 'reality show', 'love island', 'the bachelor', 'married at first sight', 'mafs', 'influencer*',
  'tiktok star', 'pop star', 'popstar', 'rapper', 'actress', 'box office', 'showbiz', 'paparazzi', 'met gala',
  'celeb', 'celebs', 'k pop', 'boyfriend', 'girlfriend', 'divorce', 'engaged', 'wedding photos',
]);

const CATS: [Category, RegExp][] = [
  ['politics', compile(['parliament', 'minister', 'mps', 'government', 'election*', 'labour party', 'national party', 'greens', 'act party', 'nz first', 'te pati maori', 'prime minister', 'luxon', 'hipkins', 'coalition', 'opposition', 'policy', 'legislation', 'bill passes', 'select committee', 'budget', 'mayor', 'council*', 'referendum'])],
  ['business', compile(['economy', 'economic*', 'inflation', 'interest rate*', 'ocr', 'reserve bank', 'nzx', 'shares', 'sharemarket', 'profit*', 'jobs', 'unemployment', 'housing market', 'house prices', 'kiwisaver', 'retail*', 'gdp', 'recession', 'exports', 'company', 'companies', 'business*', 'banks', 'mortgage*'])],
  ['sport', compile(['rugby', 'all blacks', 'black ferns', 'cricket', 'black caps', 'white ferns', 'netball', 'silver ferns', 'football', 'all whites', 'super rugby', 'crusaders', 'nrl', 'warriors', 'formula 1', 'f1', 'golf', 'tennis', 'olympic*', 'commonwealth games', 'sport*', 'league', 'match', 'tournament', 'coach', 'wicket*', 'try scoring', 'v8', 'basketball', 'tall blacks', 'sailgp', 'americas cup'])],
  ['crime', compile(['police', 'court', 'charged', 'sentenc*', 'murder*', 'assault*', 'arrest*', 'burglar*', 'ram raid*', 'prison', 'jail*', 'trial', 'judge', 'stolen', 'theft', 'robbery', 'homicide', 'gang*', 'firearm*'])],
  ['health', compile(['health', 'hospital*', 'health nz', 'te whatu ora', 'doctor*', 'nurse*', 'gp', 'gps', 'vaccin*', 'cancer', 'mental health', 'pharmac', 'patients', 'surgery', 'disease', 'measles', 'covid*', 'dementia'])],
  ['environment', compile(['climate', 'emissions', 'conservation', 'doc', 'department of conservation', 'pest*', 'predator free', 'pollution', 'wildlife', 'species', 'native bird*', 'kiwi chicks', 'kakapo', 'whale*', 'dolphin*', 'forest*', 'wetland*', 'biodiversity', 'environment*', 'recycling', 'waste'])],
  ['weather', compile(['weather', 'metservice', 'heavy rain', 'rain', 'snow*', 'strong wind*', 'gale*', 'storm*', 'flood*', 'heatwave', 'drought', 'frost*', 'cyclone', 'thunderstorm*', 'temperatures'])],
  ['entertainment', compile(['film', 'movie*', 'music', 'album', 'concert*', 'festival*', 'tv show', 'television', 'netflix', 'series', 'streaming', 'comedy', 'actor', 'singer', 'band', 'celebrit*', 'hollywood', 'royal*'])],
  ['transport', compile(['road*', 'highway', 'sh1', 'state highway', 'nzta', 'waka kotahi', 'bus*', 'train*', 'rail', 'kiwirail', 'flights', 'airport', 'air new zealand', 'ferry', 'ferries', 'interislander', 'traffic', 'cycleway*'])],
  ['education', compile(['school*', 'university', 'universities', 'students', 'teachers', 'ncea', 'kura', 'early childhood', 'tertiary', 'polytechnic'])],
  ['rural', compile(['farmer*', 'dairy', 'fonterra', 'sheep', 'beef', 'farm*', 'agricultur*', 'irrigation', 'horticultur*', 'orchard*', 'wool', 'livestock', 'federated farmers'])],
  ['maori', compile(['iwi', 'hapu', 'maori', 'marae', 'waitangi', 'te reo', 'treaty', 'tikanga', 'matariki', 'kaupapa', 'whanau'])],
  ['pacific', compile(['pacific', 'pasifika', 'samoa*', 'tonga*', 'fiji*', 'cook islands', 'niue', 'tokelau', 'tuvalu', 'kiribati', 'vanuatu', 'solomon islands', 'papua new guinea'])],
];

export interface Scores { good: number; distress: number; celeb: boolean; categories: Category[] }

const clamp = (n: number) => Math.max(0, Math.min(1, n));

/** Scores a story from its headline, snippet and the feed's own category labels. */
export function classify(title: string, snippet: string, feedCategories: string[] = [], opts: { goodSource?: boolean; outletType?: string } = {}): Scores {
  // "award-winning" describes something; it isn't good news by itself.
  const head = ` ${fold(title).replace(/award winning/g, '')} `;
  const body = ` ${fold(snippet).replace(/award winning/g, '')} `;
  const cats = ` ${fold(feedCategories.join(' '))} `;
  const g = count(GOOD, head) * 1.0 + count(GOOD, body) * 0.5;
  const b = count(BAD, head) * 1.0 + count(BAD, body) * 0.5;
  const mb = count(MILD_BAD, head) * 0.5 + count(MILD_BAD, body) * 0.25;

  const distress = clamp(b * 0.4 + mb * 0.15);
  let good = clamp(0.3 + g * 0.2 - b * 0.35 - mb * 0.3);
  if (opts.goodSource) good = Math.max(good, 0.85);

  const celeb = count(CELEB, head) + count(CELEB, body) > 0 || /\b(celebrity|entertainment|showbiz|royals|lifestyle celebrity)\b/.test(cats);

  const categories = new Set<Category>();
  const all = head + ' ' + body + ' ' + cats;
  for (const [cat, re] of CATS) if (count(re, all) > 0) categories.add(cat);
  if (celeb) categories.add('entertainment');
  if (opts.outletType === 'maori') categories.add('maori');
  if (opts.outletType === 'pacific') categories.add('pacific');
  if (opts.outletType === 'rural') categories.add('rural');
  return { good: round(good), distress: round(distress), celeb, categories: [...categories] };
}

const round = (n: number) => Math.round(n * 100) / 100;

/** Category names for the mute list. */
export const CATEGORY_LABELS: Record<Category, string> = {
  politics: 'Politics', business: 'Business & economy', sport: 'Sport', crime: 'Crime & courts', health: 'Health',
  environment: 'Environment', weather: 'Weather', entertainment: 'Entertainment & celebrity', tech: 'Technology',
  science: 'Science', games: 'Games', maori: 'Māori', pacific: 'Pacific', rural: 'Rural', education: 'Education',
  transport: 'Transport & roads',
};
