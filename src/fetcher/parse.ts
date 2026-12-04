// Reads RSS 2.0, RSS 1.0 (RDF) and Atom feeds into plain items.
import { XMLParser } from 'fast-xml-parser';

export interface RawItem {
  title: string;
  link: string;
  description: string;   // summary / description (may contain HTML)
  content: string;       // full content if the feed includes it (only used to find an image)
  published: string | null;
  categories: string[];
  image: string | null;
  premium: boolean;      // the feed marks it as a paid story
}

const ARRAYS = new Set(['item', 'entry', 'category', 'media:content', 'media:thumbnail', 'link', 'enclosure', 'media:group']);

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  cdataPropName: false,
  processEntities: true,
  htmlEntities: true,
  trimValues: true,
  parseTagValue: false,
  isArray: (name) => ARRAYS.has(name),
});

type Node = Record<string, unknown>;

function text(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) return text(v[0]);
  if (typeof v === 'object') {
    const o = v as Node;
    if ('#text' in o) return text(o['#text']);
  }
  return '';
}

function attr(v: unknown, name: string): string {
  if (v && typeof v === 'object') return text((v as Node)['@_' + name]);
  return '';
}

const IMG_EXT = /\.(jpe?g|png|webp|gif|avif)(\?|$)/i;

function pickImage(n: Node, html: string): string | null {
  const candidates: { url: string; w: number }[] = [];
  const push = (url: string, w = 0) => { if (url) candidates.push({ url, w }); };

  const media = [
    ...((n['media:thumbnail'] as Node[]) ?? []),
    ...((n['media:content'] as Node[]) ?? []),
    ...(((n['media:group'] as Node[]) ?? []).flatMap((g) => [...((g['media:content'] as Node[]) ?? []), ...((g['media:thumbnail'] as Node[]) ?? [])])),
  ];
  for (const m of media) {
    const url = attr(m, 'url');
    const type = attr(m, 'type');
    const medium = attr(m, 'medium');
    if (!url) continue;
    if (medium === 'image' || type.startsWith('image') || IMG_EXT.test(url) || (!medium && !type)) {
      push(url, Number(attr(m, 'width')) || 0);
    }
  }
  for (const e of (n['enclosure'] as Node[]) ?? []) {
    const url = attr(e, 'url');
    if (url && (attr(e, 'type').startsWith('image') || IMG_EXT.test(url))) push(url);
  }
  for (const l of (n['link'] as Node[]) ?? []) {
    if (attr(l, 'rel') === 'enclosure' && attr(l, 'type').startsWith('image')) push(attr(l, 'href'));
  }
  const itunes = attr(n['itunes:image'], 'href');
  if (itunes) push(itunes);
  if (!candidates.length && html) {
    const m = /<img[^>]+src=["']([^"']+)["']/i.exec(html);
    if (m && !/(pixel|tracker|feedburner|doubleclick|gravatar|emoji|1x1)/i.test(m[1])) push(m[1]);
  }
  if (!candidates.length) return null;
  // Prefer a medium-sized image (good for thumbnails, not huge).
  candidates.sort((a, b) => score(b.w) - score(a.w));
  return candidates[0].url.replace(/&amp;/g, '&');
}
const score = (w: number) => (w === 0 ? 500 : w > 1600 ? 1600 - (w - 1600) : w);

function atomLink(n: Node): string {
  const links = (n['link'] as Node[]) ?? [];
  const alt = links.find((l) => !attr(l, 'rel') || attr(l, 'rel') === 'alternate') ?? links[0];
  return alt ? attr(alt, 'href') || text(alt) : '';
}

function categories(n: Node): string[] {
  return ((n['category'] as unknown[]) ?? []).map((c) => text(c) || attr(c, 'term') || attr(c, 'label')).filter(Boolean);
}

export interface ParsedFeed { kind: 'rss' | 'atom' | 'rdf'; title: string; items: RawItem[] }

export function parseFeed(xml: string): ParsedFeed {
  const doc = parser.parse(xml) as Node;
  if (doc.rss) {
    const ch = ((doc.rss as Node).channel ?? {}) as Node;
    const items = ((ch.item as Node[]) ?? []).map((n) => {
      const description = text(n.description);
      const content = text(n['content:encoded']);
      return {
        title: text(n.title),
        link: text(n.link) || (text(n.guid).startsWith('http') ? text(n.guid) : ''),
        description: description || content,
        content,
        published: text(n.pubDate) || text(n['dc:date']) || text(n.published) || null,
        categories: categories(n),
        image: pickImage(n, content + description),
        premium: /premium/i.test(text(n['atex:premiumType'])),
      } satisfies RawItem;
    });
    return { kind: 'rss', title: text(ch.title), items };
  }
  if (doc.feed) {
    const f = doc.feed as Node;
    const items = ((f.entry as Node[]) ?? []).map((n) => {
      const summary = text(n.summary);
      const content = text(n.content);
      return {
        title: text(n.title),
        link: atomLink(n),
        description: summary || content,
        content,
        published: text(n.published) || text(n.updated) || null,
        categories: categories(n),
        image: pickImage(n, content + summary),
        premium: false,
      } satisfies RawItem;
    });
    return { kind: 'atom', title: text(f.title), items };
  }
  if (doc['rdf:RDF']) {
    const r = doc['rdf:RDF'] as Node;
    const items = ((r.item as Node[]) ?? []).map((n) => {
      const description = text(n.description);
      return {
        title: text(n.title),
        link: text(n.link),
        description,
        content: text(n['content:encoded']),
        published: text(n['dc:date']) || null,
        categories: ([] as unknown[]).concat(n['dc:subject'] ?? []).map(text).filter(Boolean),
        image: pickImage(n, description),
        premium: false,
      } satisfies RawItem;
    });
    return { kind: 'rdf', title: text((r.channel as Node)?.title), items };
  }
  throw new Error('Not an RSS or Atom feed');
}
