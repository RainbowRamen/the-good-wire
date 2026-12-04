// Shared shapes used by the fetcher, the server (Worker) and the app.

export type Section = 'nz' | 'local' | 'opinion' | 'interests' | 'australia' | 'world' | 'reads' | 'goodnews';
export const SECTIONS: Section[] = ['nz', 'local', 'opinion', 'interests', 'australia', 'world', 'reads', 'goodnews'];

export type Topic = 'ai' | 'tech' | 'maker' | 'space' | 'science' | 'health' | 'games' | 'indie' | 'boardgames';
export const TOPICS: Topic[] = ['ai', 'tech', 'maker', 'space', 'science', 'health', 'games', 'indie', 'boardgames'];

export type Lean = 'left' | 'centre' | 'right' | 'unrated';
export const LEANS: Lean[] = ['left', 'centre', 'right', 'unrated'];

export type PaywallMode = 'free' | 'rules' | 'maybe' | 'partial' | 'hard';
export type OutletRegion = 'nz' | 'au' | 'world';

export interface FeedConfig {
  url: string;
  section: Section;
  topic?: Topic;
  cap?: number;
  regions?: string[];
  path_sections?: Record<string, Section>;
  path_regions?: Record<string, string[]>;
}

export interface OutletConfig {
  id: string;
  name: string;
  homepage: string;
  region: OutletRegion;
  type: string;
  paywall: PaywallMode;
  lean: Lean;
  lean_basis: string;
  lean_note: string;
  enabled: boolean;
  permission?: string;
  crawl_delay?: number;
  feeds: FeedConfig[];
}

export interface PaywallRule {
  domain: string;
  link_contains?: string;
  premium_tag?: boolean;
}

export interface SourcesSettings {
  user_agent: string;
  keep_days: number;
  default_cap: number;
  timeout_seconds: number;
  stale_days: number;
  snippet_chars: number;
}

export interface SourcesConfig {
  settings: SourcesSettings;
  paywall_rules: PaywallRule[];
  outlets: OutletConfig[];
}

/** The public view of an outlet that the app shows (no feed addresses). */
export interface OutletInfo {
  id: string;
  name: string;
  homepage: string;
  region: OutletRegion;
  type: string;
  paywall: PaywallMode;
  lean: Lean;
  lean_basis: string;
  lean_note: string;
  enabled: boolean;
}

/** Topic tags used for muting and for calm mode. */
export type Category =
  | 'politics' | 'business' | 'sport' | 'crime' | 'health' | 'environment' | 'weather'
  | 'entertainment' | 'tech' | 'science' | 'games' | 'maori' | 'pacific' | 'rural' | 'education' | 'transport';

/** One story as stored and sent to the app. Only headline, snippet, image link, outlet, time and link. */
export interface Story {
  id: string;
  url: string;
  title: string;
  snippet: string;
  image: string | null;
  outlet: string;          // outlet id
  published: number;       // ms since 1970 (UTC)
  section: Section;
  topic: Topic | null;
  regions: string[];       // e.g. ['canterbury', 'waimakariri']
  categories: Category[];
  paywall: 'free' | 'maybe';
  good: number;            // 0..1 how uplifting
  distress: number;        // 0..1 how distressing
  celeb: boolean;          // celebrity / entertainment
}

export type AlertKind = 'weather' | 'civil' | 'road' | 'quake' | 'volcano';

export interface Alert {
  id: string;
  kind: AlertKind;
  level: 'red' | 'orange' | 'yellow' | 'info';
  title: string;
  description: string;
  issuer: string;
  url: string;
  onset: number | null;
  expires: number | null;
  area: string;
  polygons: [number, number][][]; // [lat, lon] rings
  point: [number, number] | null; // [lat, lon] for roads / quakes
  regions: string[];
  updated: number;
}

export interface FeedHealth {
  url: string;
  outlet: string;
  ok: boolean;
  status: number | null;
  error: string | null;
  items: number;
  newest: number | null;
  checked: number;
  etag?: string | null;
  lastModified?: string | null;
  stale?: boolean;
}

export interface StatusInfo {
  lastUpdated: number | null;
  feedsOk: number;
  feedsTotal: number;
  refreshAvailableAt: number | null;
}
