import { TeamInfo } from './types';

const LEAGUE = 'basketball/nba';

export const ENDPOINTS = {
  scoreboard: (dates: string) =>
    `https://site.api.espn.com/apis/site/v2/sports/${LEAGUE}/scoreboard?dates=${dates}&limit=100`,
  summary: (id: string) =>
    `https://site.api.espn.com/apis/site/v2/sports/${LEAGUE}/summary?event=${id}`,
  standings: () =>
    `https://site.api.espn.com/apis/v2/sports/${LEAGUE}/standings?region=us&lang=en&contentorigin=espn`,
  teams: () => `https://site.api.espn.com/apis/site/v2/sports/${LEAGUE}/teams`,
  teamSchedule: (teamId: string) =>
    `https://site.api.espn.com/apis/site/v2/sports/${LEAGUE}/teams/${teamId}/schedule`,
  teamSeasonStats: (teamId: string, season: number) =>
    `https://sports.core.api.espn.com/v2/sports/${LEAGUE}/seasons/${season}/types/2/teams/${teamId}/statistics?lang=en&region=us`,
  teamStatsBasic: (teamId: string) =>
    `https://site.api.espn.com/apis/site/v2/sports/${LEAGUE}/teams/${teamId}/statistics`,
  teamStatsBasicSeason: (teamId: string, season: number) =>
    `https://site.api.espn.com/apis/site/v2/sports/${LEAGUE}/teams/${teamId}/statistics?season=${season}`,
  roster: (teamId: string) =>
    `https://site.api.espn.com/apis/site/v2/sports/${LEAGUE}/teams/${teamId}/roster`,
  athlete: (id: string) =>
    `https://site.web.api.espn.com/apis/common/v3/sports/${LEAGUE}/athletes/${id}`,
  athleteStats: (id: string) =>
    `https://site.web.api.espn.com/apis/common/v3/sports/${LEAGUE}/athletes/${id}/stats?region=us&lang=en&contentorigin=espn`,
};

export const TTL = {
  // Live data: kept below the 15s poll interval so every poll reaches the network.
  scoreboard: 8_000,
  summary: 8_000,
  standings: 30 * 60_000,
  teams: 24 * 60 * 60_000,
  teamSchedule: 15 * 60_000,
  recent: 5 * 60_000,
  roster: 60 * 60_000,
  teamSeason: 2 * 60 * 60_000,
  athlete: 6 * 60 * 60_000,
  odds: 60_000,
};

export class HttpError extends Error {
  status: number;
  delayed: boolean;

  constructor(message: string, status = 0, delayed = false) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.delayed = delayed;
  }
}

type ProxyResponse = { ok?: boolean; status?: number; data?: any; error?: string };

const cache = new Map<string, { at: number; data: any }>();
const MAX_CACHE_ENTRIES = 160;
const inflight = new Map<string, Promise<any>>();
// Hosts that asked us to slow down (403/429) are cooled off independently.
const backoff = new Map<string, number>();
const BACKOFF_MS = 5 * 60_000;
const REQUEST_TIMEOUT_MS = 20_000;

const hostOf = (url: string): string => {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
};

function isBackedOff(url: string): boolean {
  const until = backoff.get(hostOf(url));
  return Boolean(until && Date.now() < until);
}

export function clearEspnCache() {
  cache.clear();
}

function viaBackground(url: string): Promise<ProxyResponse> {
  return new Promise((resolve) => {
    const chromeApi = (globalThis as any).chrome;
    if (!chromeApi?.runtime?.id || typeof chromeApi.runtime.sendMessage !== 'function') {
      resolve({ ok: false, status: 0, error: 'no-background' });
      return;
    }
    try {
      chromeApi.runtime.sendMessage(
        { action: 'api_proxy', endpoint: url, method: 'GET' },
        (response: ProxyResponse) => {
          const runtimeError = chromeApi.runtime.lastError;
          if (runtimeError) {
            resolve({ ok: false, status: 0, error: runtimeError.message });
            return;
          }
          resolve(response || { ok: false, status: 0, error: 'empty-response' });
        },
      );
    } catch (error) {
      resolve({ ok: false, status: 0, error: error instanceof Error ? error.message : String(error) });
    }
  });
}

async function directFetch(url: string): Promise<ProxyResponse> {
  try {
    const response = await fetch(url, {
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      return { ok: false, status: response.status, error: `Request failed (${response.status})` };
    }
    return { ok: true, status: response.status, data: await response.json() };
  } catch (error) {
    return { ok: false, status: 0, error: error instanceof Error ? error.message : String(error) };
  }
}

/**
 * Every request goes through the service worker's api_proxy handler so that
 * CORS-locked book endpoints behave the same as ESPN's. When the panel is not
 * running as an extension (local UI harness) it falls back to a direct fetch.
 */
async function transport(url: string): Promise<any> {
  let result = await viaBackground(url);
  if (result.error === 'no-background') {
    result = await directFetch(url);
  }
  if (!result.ok) {
    const status = result.status || 0;
    if (status === 403 || status === 429) {
      backoff.set(hostOf(url), Date.now() + BACKOFF_MS);
      throw new HttpError(
        status === 429 ? 'Rate limited by this book' : 'This book blocked the request',
        status,
        true,
      );
    }
    throw new HttpError(result.error || 'Request failed', status, false);
  }
  return result.data;
}

export async function requestJson<T = any>(url: string, ttl: number, force = false): Promise<T> {
  if (isBackedOff(url)) {
    throw new HttpError('Backing off after a rate limit', 429, true);
  }
  const hit = cache.get(url);
  if (!force && hit && Date.now() - hit.at < ttl) {
    // Re-insert so the eviction below drops the least recently used entry, not
    // the first one ever cached.
    cache.delete(url);
    cache.set(url, hit);
    return hit.data as T;
  }
  const flying = inflight.get(url);
  if (!force && flying) {
    return flying as Promise<T>;
  }
  const request = transport(url)
    .then((data) => {
      cache.set(url, { at: Date.now(), data });
      // The panel lives for hours; drop the oldest keys so the cache stays small.
      if (cache.size > MAX_CACHE_ENTRIES) {
        for (const key of cache.keys()) {
          if (cache.size <= MAX_CACHE_ENTRIES - 20) break;
          cache.delete(key);
        }
      }
      return data;
    })
    .finally(() => {
      inflight.delete(url);
    });
  inflight.set(url, request);
  return request as Promise<T>;
}

/**
 * Same cache, but fetched by the page itself. Extension pages with a host
 * permission can read this cross-origin, which is a useful last resort when
 * the service-worker path is served a bad cached response.
 */
export async function directJson<T = any>(url: string, ttl: number, force = false): Promise<T> {
  const hit = cache.get(url);
  if (!force && hit && Date.now() - hit.at < ttl) return hit.data as T;
  const result = await directFetch(url);
  if (!result.ok) {
    throw new HttpError(result.error || 'Request failed', result.status || 0, false);
  }
  cache.set(url, { at: Date.now(), data: result.data });
  return result.data as T;
}

/** ESPN-family helper kept for existing call sites. */
export const espnJson = requestJson;

export function ymd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

export function addDays(date: Date, delta: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + delta);
  return next;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function dateHeading(date: Date): string {
  return `${DAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

/** "DEC 2" — as much of a date as the tab bar has room for. */
export function shortDate(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

export function clockLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${suffix}`;
}

export function ordinal(period: number): string {
  if (period <= 4) return `Q${period}`;
  return `OT${period - 4 > 1 ? period - 4 : ''}`;
}

/**
 * The chip under a live score: the clock while it runs, and the break when it
 * has stopped. "Q2 · 0.0" is not a thing anyone says.
 */
export function liveStatus(period: number, clock: string): string {
  if (!period) return clock ? `LIVE · ${clock}` : 'LIVE';
  const label = ordinal(period);
  const stopped = !clock || clock === '0.0' || clock === '0:00';
  if (!stopped) return `${label} · ${clock}`;
  if (period === 2) return 'HALF';
  if (period >= 5) return 'END OT';
  return `END ${label}`;
}

/**
 * ESPN sends "Final/OT" when a game needed extra periods, so a finished game's
 * chip keeps the overtimes instead of flattening every result to "FINAL".
 */
export function finalStatus(detail: string): string {
  const overtime = String(detail || '').match(/(\d?OT)\b/i);
  return overtime ? `FINAL/${overtime[1].toUpperCase()}` : 'FINAL';
}

export function parseNum(value: string | undefined | null): number | null {
  if (value === undefined || value === null) return null;
  const n = parseFloat(String(value).replace(/[^0-9.+-]/g, ''));
  return Number.isFinite(n) ? n : null;
}

export function parseMade(value: string | undefined | null): { made: number; att: number } | null {
  if (!value) return null;
  const parts = String(value).split('-');
  const made = parseNum(parts[0]);
  const att = parseNum(parts[1]);
  if (made === null && att === null) return null;
  return { made: made ?? 0, att: att ?? 0 };
}

export function safeHex(color: string | undefined, fallback = '1d1f24'): string {
  const cleaned = String(color || '').replace('#', '').trim();
  return /^[0-9a-fA-F]{6}$/.test(cleaned) ? cleaned : fallback;
}

export function withAlpha(hex: string, alpha: number): string {
  const c = safeHex(hex);
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function teamLogoFor(team: Partial<TeamInfo> | undefined | null): string {
  if (!team) return '';
  const anyTeam = team as any;
  if (anyTeam.logo) return anyTeam.logo;
  if (anyTeam.logos && anyTeam.logos.length) {
    const preferred =
      anyTeam.logos.find((l: any) => (l.rel || []).includes('default')) ||
      anyTeam.logos.find((l: any) => (l.rel || []).includes('full')) ||
      anyTeam.logos[0];
    if (preferred?.href) return preferred.href;
  }
  const abbr = String(anyTeam.abbreviation || anyTeam.abbr || '').toLowerCase();
  return abbr ? `https://a.espncdn.com/i/teamlogos/nba/500/${abbr}.png` : '';
}

export function headshotFor(id: string | undefined | null, provided?: string): string {
  if (provided) return provided;
  if (!id) return '';
  return `https://a.espncdn.com/i/headshots/nba/players/full/${id}.png`;
}

/** The same age, in the few characters the tab bar can spare. */
export function elapsedShort(at: number | null, now = Date.now()): string {
  if (!at) return '';
  const elapsed = Math.max(0, (now - at) / 1000);
  if (elapsed < 5) return 'now';
  if (elapsed < 60) return `${Math.round(elapsed)}s`;
  const minutes = Math.round(elapsed / 60);
  if (minutes < 60) return `${minutes}m`;
  return `${Math.round(minutes / 60)}h`;
}

export function elapsedUpdated(at: number | null, now = Date.now()): string {
  if (!at) return '';
  const elapsed = Math.max(0, (now - at) / 1000);
  if (elapsed < 5) return 'just now';
  if (elapsed < 60) return `${Math.round(elapsed)}s ago`;
  const minutes = Math.round(elapsed / 60);
  if (minutes < 60) return `${minutes}m ago`;
  return `${Math.round(minutes / 60)}h ago`;
}

export function fmtPct(value: number | null, digits = 1): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return `${value.toFixed(digits)}%`;
}

export function fmtNum(value: number | null, digits = 1): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return value.toFixed(digits);
}
