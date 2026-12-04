// Checks sources.yaml and turns it into typed data.
import { SECTIONS, TOPICS, LEANS, type SourcesConfig, type OutletConfig, type OutletInfo } from './types.ts';

const PAYWALLS = ['free', 'rules', 'maybe', 'partial', 'hard'];
const REGIONS = ['nz', 'au', 'world'];

/** Returns a list of plain-English problems; empty means the file is fine. */
export function validateSources(raw: unknown): string[] {
  const problems: string[] = [];
  const cfg = raw as Partial<SourcesConfig>;
  if (!cfg || typeof cfg !== 'object') return ['The file is empty or not valid YAML.'];
  if (!cfg.settings) problems.push('Missing "settings" block.');
  if (!Array.isArray(cfg.outlets)) return [...problems, 'Missing "outlets" list.'];
  const ids = new Set<string>();
  cfg.outlets.forEach((o: Partial<OutletConfig>, i) => {
    const where = `Outlet #${i + 1}${o?.id ? ` (${o.id})` : ''}`;
    if (!o || typeof o !== 'object') { problems.push(`${where}: not a valid entry.`); return; }
    if (!o.id || !/^[a-z0-9-]+$/.test(o.id)) problems.push(`${where}: "id" must be lowercase letters, numbers or dashes.`);
    else if (ids.has(o.id)) problems.push(`${where}: id "${o.id}" is used twice.`);
    else ids.add(o.id);
    if (!o.name) problems.push(`${where}: missing "name".`);
    if (!o.homepage || !/^https?:\/\//.test(o.homepage)) problems.push(`${where}: "homepage" must start with https://`);
    if (!REGIONS.includes(o.region as string)) problems.push(`${where}: "region" must be one of ${REGIONS.join(', ')}.`);
    if (!PAYWALLS.includes(o.paywall as string)) problems.push(`${where}: "paywall" must be one of ${PAYWALLS.join(', ')}.`);
    if (!LEANS.includes(o.lean as never)) problems.push(`${where}: "lean" must be one of ${LEANS.join(', ')}.`);
    if (!o.lean_basis) problems.push(`${where}: missing "lean_basis" (say where the rating comes from).`);
    if (!o.lean_note) problems.push(`${where}: missing "lean_note" (explain the rating).`);
    if (typeof o.enabled !== 'boolean') problems.push(`${where}: "enabled" must be true or false.`);
    if (o.paywall === 'hard' && o.enabled) problems.push(`${where}: paid-only outlets must have enabled: false.`);
    if (!Array.isArray(o.feeds) || o.feeds.length === 0) { problems.push(`${where}: needs at least one feed.`); return; }
    o.feeds.forEach((f, j) => {
      const fw = `${where}, feed #${j + 1}`;
      if (!f?.url || !/^https?:\/\//.test(f.url)) problems.push(`${fw}: "url" must start with https://`);
      if (!SECTIONS.includes(f?.section)) problems.push(`${fw}: "section" must be one of ${SECTIONS.join(', ')}.`);
      if (f?.section === 'interests' && !TOPICS.includes(f.topic as never)) problems.push(`${fw}: interests feeds need a "topic" (${TOPICS.join(', ')}).`);
      if (f?.cap !== undefined && !(Number.isInteger(f.cap) && f.cap > 0)) problems.push(`${fw}: "cap" must be a whole number above 0.`);
      for (const s of Object.values(f?.path_sections ?? {})) if (!SECTIONS.includes(s)) problems.push(`${fw}: path_sections uses unknown section "${s}".`);
    });
  });
  return problems;
}

export function toOutletInfo(o: OutletConfig): OutletInfo {
  const { id, name, homepage, region, type, paywall, lean, lean_basis, lean_note, enabled } = o;
  return { id, name, homepage, region, type, paywall, lean, lean_basis, lean_note, enabled };
}
