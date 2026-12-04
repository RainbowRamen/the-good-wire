// Minimal robots.txt reader: honours Disallow/Allow and Crawl-delay for our app or "*".

export interface RobotsRules { allow: (path: string) => boolean; crawlDelay: number | null }

const ALLOW_ALL: RobotsRules = { allow: () => true, crawlDelay: null };

export function parseRobots(txt: string, agentToken: string): RobotsRules {
  type Group = { agents: string[]; rules: { allow: boolean; path: string }[]; delay: number | null };
  const groups: Group[] = [];
  let cur: Group | null = null;
  let lastWasAgent = false;
  for (const line of txt.split(/\r?\n/)) {
    const clean = line.replace(/#.*/, '').trim();
    if (!clean) continue;
    const idx = clean.indexOf(':');
    if (idx < 0) continue;
    const key = clean.slice(0, idx).trim().toLowerCase();
    const val = clean.slice(idx + 1).trim();
    if (key === 'user-agent') {
      if (!cur || !lastWasAgent) { cur = { agents: [], rules: [], delay: null }; groups.push(cur); }
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (!cur) continue;
    if (key === 'disallow' || key === 'allow') cur.rules.push({ allow: key === 'allow', path: val });
    else if (key === 'crawl-delay') { const n = Number(val); if (Number.isFinite(n)) cur.delay = n; }
  }
  const token = agentToken.toLowerCase();
  const group = groups.find((g) => g.agents.some((a) => a !== '*' && token.includes(a))) ?? groups.find((g) => g.agents.includes('*'));
  if (!group) return ALLOW_ALL;
  const rules = group.rules.filter((r) => r.path !== '' || !r.allow);
  return {
    crawlDelay: group.delay,
    allow(path: string) {
      let best: { allow: boolean; len: number } | null = null;
      for (const r of rules) {
        if (r.path === '') continue; // "Disallow:" with nothing = allow all
        if (matches(r.path, path) && (!best || r.path.length > best.len || (r.path.length === best.len && r.allow))) {
          best = { allow: r.allow, len: r.path.length };
        }
      }
      return best ? best.allow : true;
    },
  };
}

function matches(pattern: string, path: string): boolean {
  const re = new RegExp('^' + pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$'));
  return re.test(path);
}

const cache = new Map<string, Promise<RobotsRules>>();

/** Fetches and caches robots.txt for a site. Missing or unreachable robots.txt means "allowed". */
export function robotsFor(origin: string, userAgent: string, agentToken: string, timeoutMs = 10_000): Promise<RobotsRules> {
  let p = cache.get(origin);
  if (!p) {
    p = fetch(origin + '/robots.txt', { headers: { 'User-Agent': userAgent }, signal: AbortSignal.timeout(timeoutMs) })
      .then(async (r) => (r.ok ? parseRobots(await r.text(), agentToken) : ALLOW_ALL))
      .catch(() => ALLOW_ALL);
    cache.set(origin, p);
  }
  return p;
}
