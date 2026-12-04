// Small text helpers shared by the fetcher and the app.

const NAMED: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', bull: '•', middot: '·',
  eacute: 'é', egrave: 'è', aacute: 'á', amacr: 'ā', emacr: 'ē', imacr: 'ī', omacr: 'ō', umacr: 'ū',
  Amacr: 'Ā', Emacr: 'Ē', Imacr: 'Ī', Omacr: 'Ō', Umacr: 'Ū', copy: '©', reg: '®', trade: '™', deg: '°',
};

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    }
    return NAMED[code] ?? m;
  });
}

/** Removes HTML tags, scripts and extra spaces, and decodes entities. */
export function stripHtml(html: string): string {
  let s = html
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<(script|style|figure|figcaption|iframe)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?(br|p|div|li|ul|ol|h[1-6]|blockquote|tr|td|table|section|article|header|footer|img)\b[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '');
  s = decodeEntities(decodeEntities(s)); // some feeds double-encode
  return s.replace(/\s+/g, ' ').trim();
}

/** Cuts text to at most `max` characters at a word boundary, adding an ellipsis. */
export function makeSnippet(text: string, max = 200): string {
  const clean = text
    .replace(/\b(The post|The article) .{0,120}? (appeared|first appeared) (first )?on .{0,80}?\.?$/i, '')
    .replace(/\s*(Continue reading|Read more|Read the full story|\[…\]|\[\.\.\.\])\s*\.*$/i, '')
    .trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return (space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.–—-]+$/, '') + '…';
}

/** Lowercase, no accents or macrons, punctuation to spaces. */
export function fold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** A stable short id for a link (FNV-1a hash, 2 × 32 bit). */
export function hashId(input: string): string {
  let h1 = 0x811c9dc5, h2 = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ c, 0x5bd1e995);
  }
  return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
}

/** Removes tracking bits from a link so the same story always gets the same id. */
export function canonicalUrl(url: string): string {
  try {
    const u = new URL(url.trim());
    u.hash = '';
    for (const k of [...u.searchParams.keys()]) {
      if (/^(utm_|maca$|ref$|cmp$|cid$|ito$|at_|fbclid$|gclid$|mc_|ns_|rss$|src$)/i.test(k)) u.searchParams.delete(k);
    }
    u.protocol = 'https:';
    return u.toString();
  } catch {
    return url.trim();
  }
}
