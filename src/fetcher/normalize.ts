// Turns a raw feed item into a Story: headline, short snippet, image link, outlet, time, link.
import type { FeedConfig, OutletConfig, PaywallRule, Section, Story, SourcesSettings } from '../shared/types.ts';
import { canonicalUrl, hashId, makeSnippet, stripHtml } from '../shared/text.ts';
import { tagRegions } from '../shared/places.ts';
import { classify } from '../shared/classify.ts';
import type { RawItem } from './parse.ts';

export type SkipReason = 'no-title' | 'bad-link' | 'too-old' | 'paywalled' | 'paid-post' | 'no-region';

const PAID_POST = /(paid subscribers|subscribe to (read|keep reading|continue)|keep reading with a|for subscribers only|upgrade to paid|this post is for paying)/i;

export function isPaywalled(link: string, raw: RawItem, rules: PaywallRule[]): boolean {
  let host = '';
  try { host = new URL(link).hostname.toLowerCase(); } catch { return false; }
  return rules.some((r) => {
    if (!(host === r.domain || host.endsWith('.' + r.domain))) return false;
    if (r.link_contains && !link.includes(r.link_contains)) return false;
    if (r.premium_tag && !raw.premium) return false;
    return true;
  });
}

function firstMatch<T>(path: string, map: Record<string, T> | undefined): T | undefined {
  if (!map) return undefined;
  for (const [needle, value] of Object.entries(map)) if (path.includes(needle)) return value;
  return undefined;
}

export function parseDate(s: string | null): number | null {
  if (!s) return null;
  const t = Date.parse(s.trim());
  if (Number.isFinite(t)) return t;
  // e.g. "Fri, 05 Dec 2026 07:10:00 NZDT" (named NZ zones aren't understood by Date.parse)
  const nz = s.replace(/\bNZDT\b/, '+1300').replace(/\bNZST\b/, '+1200');
  const t2 = Date.parse(nz);
  return Number.isFinite(t2) ? t2 : null;
}

export function normalizeItem(
  raw: RawItem,
  outlet: OutletConfig,
  feed: FeedConfig,
  settings: SourcesSettings,
  rules: PaywallRule[],
  now: number,
): Story | SkipReason {
  const title = stripHtml(raw.title);
  if (!title) return 'no-title';
  if (!/^https?:\/\//i.test(raw.link)) return 'bad-link';
  const url = canonicalUrl(raw.link);

  let published = parseDate(raw.published) ?? now;
  if (published > now + 3600_000) published = now;
  if (published < now - settings.keep_days * 86400_000) return 'too-old';

  if (isPaywalled(url, raw, rules)) return 'paywalled';
  const fullText = stripHtml(raw.description);
  if (outlet.paywall === 'partial' && PAID_POST.test(fullText + ' ' + stripHtml(raw.content).slice(-600))) return 'paid-post';

  let snippet = makeSnippet(fullText, settings.snippet_chars);
  if (snippet.toLowerCase() === title.toLowerCase()) snippet = '';

  let path = '';
  try { path = new URL(url).pathname; } catch { /* ignore */ }
  let section: Section = firstMatch(path, feed.path_sections) ?? feed.section;

  const regions = new Set<string>(feed.regions ?? []);
  for (const r of firstMatch(path, feed.path_regions) ?? []) regions.add(r);
  if (outlet.region === 'nz' && ['nz', 'local', 'opinion'].includes(section)) {
    for (const r of tagRegions(`${title}. ${snippet}`)) regions.add(r);
  }
  if (section === 'local' && regions.size === 0) {
    if (outlet.type === 'official') return 'no-region';
    section = 'nz';
  }
  // Some NZ feeds (such as 1News) mix overseas news in. Move clearly overseas stories out of the NZ section.
  if (section === 'nz' && regions.size === 0 && outlet.type === 'mainstream') section = overseasSection(`${title}. ${snippet}`) ?? section;

  let image = raw.image;
  if (image?.startsWith('//')) image = 'https:' + image;
  if (image?.startsWith('http://')) image = 'https://' + image.slice(7);
  if (image && !/^https:\/\//.test(image)) image = null;

  const scores = classify(title, snippet, raw.categories, { goodSource: section === 'goodnews', outletType: outlet.type });
  const categories = scores.categories;
  if (feed.topic && ['ai', 'tech', 'maker'].includes(feed.topic) && !categories.includes('tech')) categories.push('tech');
  if (feed.topic && ['space', 'science', 'health'].includes(feed.topic) && !categories.includes('science')) categories.push('science');
  if (feed.topic && ['games', 'indie', 'boardgames'].includes(feed.topic) && !categories.includes('games')) categories.push('games');

  return {
    id: hashId(url),
    url,
    title,
    snippet,
    image,
    outlet: outlet.id,
    published,
    section,
    topic: feed.topic ?? null,
    regions: [...regions],
    categories,
    paywall: outlet.paywall === 'maybe' ? 'maybe' : 'free',
    good: scores.good,
    distress: scores.distress,
    celeb: scores.celeb,
  };
}

const AU = /\b(australia|australian|aussie|sydney|melbourne|brisbane|perth|adelaide|canberra|queensland|victoria(?:n)? police|nsw|new south wales|tasmania|albanese)\b/i;
const OVERSEAS = /\b(america|american|trump|biden|washington|white house|senate|congress|pentagon|california|texas|new york|florida|britain|british|london|england|scotland|ireland|europe|european|france|french|germany|german|italy|spain|russia|russian|putin|ukraine|ukrainian|kyiv|moscow|gaza|israel|israeli|hamas|iran|iranian|syria|lebanon|china|chinese|beijing|taiwan|hong kong|japan|japanese|korea|korean|pakistan|canada|canadian|mexico|brazil|africa|nigeria)\b/i;
// Abbreviations are matched in capitals only, so "us" and "ice" don't count.
const OVERSEAS_ABBR = /\b(US|U\.S\.|USA|UK|EU|ICE|FBI)\b/;
// Words that tie a story to New Zealand even if it mentions somewhere overseas.
const NZ_TIE = /\b(nzd?|new zealand|kiwis?|aotearoa|m[aā]ori|black caps|all blacks|silver ferns|football ferns|black ferns|wellington|auckland|christchurch|govt|luxon|hipkins|peters|seymour)\b|new zealander/i;

/** 'world' or 'australia' when an NZ-feed story is clearly about overseas and has no NZ link; otherwise null. */
export function overseasSection(text: string): 'world' | 'australia' | null {
  if (NZ_TIE.test(text)) return null;
  if (AU.test(text)) return 'australia';
  if (OVERSEAS.test(text) || OVERSEAS_ABBR.test(text)) return 'world';
  return null;
}
