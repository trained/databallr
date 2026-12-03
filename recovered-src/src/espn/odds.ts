import { GameCard, TeamInfo } from './types';

export type BookKind = 'sportsbook' | 'exchange';

export interface LinkContext {
  dkEventId?: string;
  kalshiEventTicker?: string;
  polySlug?: string;
}

export interface Book {
  id: string;
  name: string;
  kind: BookKind;
  deeplink: (ctx: LinkContext) => string | null;
}

/**
 * Single source of truth for book names + deeplinks. Adding a sportsbook is a
 * one-line change here. Deeplinks are plain URLs with no affiliate/tracking.
 */
export const BOOKS: Record<string, Book> = {
  draftkings: {
    id: 'draftkings',
    name: 'DraftKings',
    kind: 'sportsbook',
    deeplink: (ctx) =>
      ctx.dkEventId
        ? `https://sportsbook.draftkings.com/event/${ctx.dkEventId}`
        : 'https://sportsbook.draftkings.com/leagues/basketball/nba',
  },
  espnbet: {
    id: 'espnbet',
    name: 'ESPN BET',
    kind: 'sportsbook',
    deeplink: () => 'https://espnbet.com',
  },
  caesars: {
    id: 'caesars',
    name: 'Caesars',
    kind: 'sportsbook',
    deeplink: () => 'https://www.caesars.com/sportsbook-and-casino',
  },
  fanduel: {
    id: 'fanduel',
    name: 'FanDuel',
    kind: 'sportsbook',
    deeplink: () => 'https://sportsbook.fanduel.com',
  },
  betmgm: {
    id: 'betmgm',
    name: 'BetMGM',
    kind: 'sportsbook',
    deeplink: () => 'https://sports.betmgm.com',
  },
  bet365: {
    id: 'bet365',
    name: 'bet365',
    kind: 'sportsbook',
    deeplink: () => 'https://www.bet365.com',
  },
  kalshi: {
    id: 'kalshi',
    name: 'Kalshi',
    kind: 'exchange',
    deeplink: (ctx) =>
      ctx.kalshiEventTicker
        ? `https://kalshi.com/markets/${ctx.kalshiEventTicker.split('-')[0].toLowerCase()}/${ctx.kalshiEventTicker.toLowerCase()}`
        : 'https://kalshi.com/markets',
  },
  polymarket: {
    id: 'polymarket',
    name: 'Polymarket',
    kind: 'exchange',
    deeplink: (ctx) => (ctx.polySlug ? `https://polymarket.com/event/${ctx.polySlug}` : 'https://polymarket.com'),
  },
};

export function bookKey(name: string, fallbackId?: string): string {
  const cleaned = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  if (cleaned.includes('draftkings')) return 'draftkings';
  if (cleaned.includes('espnbet')) return 'espnbet';
  if (cleaned.includes('caesars')) return 'caesars';
  if (cleaned.includes('fanduel')) return 'fanduel';
  if (cleaned.includes('betmgm')) return 'betmgm';
  if (cleaned.includes('bet365')) return 'bet365';
  if (cleaned.includes('kalshi')) return 'kalshi';
  if (cleaned.includes('polymarket')) return 'polymarket';
  return fallbackId ? `book${fallbackId}` : cleaned || 'book';
}

export interface OddsQuote {
  bookId: string;
  bookName: string;
  kind: BookKind;
  /** Spread from the home team's perspective, e.g. -6.5 */
  spread: number | null;
  spreadPrice: number | null;
  awaySpreadPrice: number | null;
  total: number | null;
  overPrice: number | null;
  underPrice: number | null;
  homeML: number | null;
  awayML: number | null;
  updatedAt: number | null;
  impliedHomePct: number | null;
  impliedAwayPct: number | null;
  holdPct: number | null;
  deeplink: string | null;
}

export interface ExchangeQuote {
  id: string;
  name: string;
  kind: 'exchange';
  awayPct: number | null;
  homePct: number | null;
  updatedAt: number | null;
  deeplink: string | null;
}

export interface Consensus {
  spread: number | null;
  total: number | null;
  homeML: number | null;
  awayML: number | null;
  impliedHomePct: number | null;
  impliedAwayPct: number | null;
  contributors: number;
}

export interface CoverFlags {
  spreadLabel: string;
  spreadResult: 'covered' | 'not-covered' | 'push' | null;
  totalLabel: string;
  totalResult: 'over' | 'under' | 'push' | null;
}

export interface LineMove {
  bookId: string;
  bookName: string;
  /** Home-team spread: where it opened and where it sits now. */
  openSpread: number | null;
  spread: number | null;
  openTotal: number | null;
  total: number | null;
  openAwayML: number | null;
  awayML: number | null;
  openHomeML: number | null;
  homeML: number | null;
}

/**
 * FanDuel's own front end ships this key in its page source: it is a public
 * read token, not an account key. The endpoint is undocumented and can change
 * without notice, so a failed call simply means no FanDuel row.
 */
export const FANDUEL_AK = 'FhMFpcPWXMeyZxOx';

export const ODDS_ENDPOINTS = {
  // Unofficial + unstable: DraftKings' public sportscontent endpoint. No key
  // required today, CORS-locked, shape can change without notice.
  dkLeague: 'https://sportsbook-nash.draftkings.com/api/sportscontent/dkusva/v1/leagues/42648',
  // ESPN's core odds feed is the only place that carries open/current/close per book.
  fanduelNba: `https://sbapi.nj.sportsbook.fanduel.com/api/content-managed-page?page=CUSTOM&customPageId=nba&_ak=${FANDUEL_AK}&timezone=America%2FNew_York`,
  coreOdds: (eventId: string) =>
    `https://sports.core.api.espn.com/v2/sports/basketball/leagues/nba/events/${eventId}/competitions/${eventId}/odds?limit=100`,
  kalshiEvent: (ticker: string) =>
    `https://api.elections.kalshi.com/trade-api/v2/events/${ticker}?with_nested_markets=true`,
  polyEvent: (slug: string) => `https://gamma-api.polymarket.com/events?slug=${slug}`,
};

const num = (value: any): number | null => {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  // Books format prices with typographic minus signs (U+2212), which parseFloat rejects.
  const cleaned = String(value)
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/,/g, '')
    .replace(/[^0-9.+-]/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : null;
};

export function americanToImplied(ml: number | null): number | null {
  if (ml === null || !Number.isFinite(ml) || ml === 0) return null;
  const pct = ml > 0 ? 100 / (ml + 100) : Math.abs(ml) / (Math.abs(ml) + 100);
  return pct * 100;
}

export function devigPair(homePct: number | null, awayPct: number | null): [number | null, number | null] {
  if (homePct === null || awayPct === null) return [null, null];
  const total = homePct + awayPct;
  if (!total) return [null, null];
  return [(homePct / total) * 100, (awayPct / total) * 100];
}

export function holdPct(homeML: number | null, awayML: number | null): number | null {
  const home = americanToImplied(homeML);
  const away = americanToImplied(awayML);
  if (home === null || away === null) return null;
  return home + away - 100;
}

export function formatSpread(spread: number | null): string {
  if (spread === null || !Number.isFinite(spread)) return '—';
  if (spread === 0) return 'PK';
  return `${spread > 0 ? '+' : '−'}${Math.abs(spread).toFixed(1).replace(/\.0$/, '')}`;
}

export function formatML(ml: number | null): string {
  if (ml === null || !Number.isFinite(ml)) return '—';
  return `${ml > 0 ? '+' : '−'}${Math.abs(ml)}`;
}

function quoteFrom(
  bookId: string,
  bookName: string,
  kind: BookKind,
  values: {
    spread: number | null;
    spreadPrice: number | null;
    awaySpreadPrice: number | null;
    total: number | null;
    overPrice: number | null;
    underPrice: number | null;
    homeML: number | null;
    awayML: number | null;
    updatedAt: number | null;
  },
  deeplink: string | null,
): OddsQuote {
  const homeImplied = americanToImplied(values.homeML);
  const awayImplied = americanToImplied(values.awayML);
  const [impliedHomePct, impliedAwayPct] = devigPair(homeImplied, awayImplied);
  return {
    bookId,
    bookName,
    kind,
    ...values,
    impliedHomePct,
    impliedAwayPct,
    holdPct: holdPct(values.homeML, values.awayML),
    deeplink,
  };
}

/** ESPN pickcenter is the primary source; providers repeat across markets so dedupe by id. */
export function normalizeEspn(pickcenter: any[] | undefined, updatedAt: number): OddsQuote[] {
  const seen = new Set<string>();
  const quotes: OddsQuote[] = [];
  (Array.isArray(pickcenter) ? pickcenter : []).forEach((entry: any) => {
    const provider = entry?.provider || {};
    const providerId = provider.id !== undefined ? String(provider.id) : '';
    const key = bookKey(provider.name || '', providerId);
    if (seen.has(key)) return;
    seen.add(key);
    const book = BOOKS[key];
    const name = book?.name || provider.name || `Book #${providerId || '?'}`;
    const spread = num(entry.spread);
    quotes.push(
      quoteFrom(
        key,
        name,
        'sportsbook',
        {
          spread,
          spreadPrice: num(entry.homeTeamOdds?.spreadOdds),
          awaySpreadPrice: num(entry.awayTeamOdds?.spreadOdds),
          total: num(entry.overUnder),
          overPrice: num(entry.overOdds),
          underPrice: num(entry.underOdds),
          homeML: num(entry.homeTeamOdds?.moneyLine),
          awayML: num(entry.awayTeamOdds?.moneyLine),
          updatedAt,
        },
        book ? book.deeplink({}) : null,
      ),
    );
  });
  return quotes;
}

/** Odds blocks come back as {american: "-110"} or {alternateDisplayValue: "-3.5"}. */
const blockNum = (block: any): number | null =>
  num(block?.alternateDisplayValue ?? block?.american ?? block?.displayValue ?? block?.value);

/**
 * The core odds items carry the open line next to the current one, so the LINE
 * tab can show the move instead of a single frozen number.
 */
export function normalizeCoreOdds(
  items: any[] | undefined,
  updatedAt: number,
): { quotes: OddsQuote[]; moves: LineMove[] } {
  const quotes: OddsQuote[] = [];
  const moves: LineMove[] = [];
  (Array.isArray(items) ? items : []).forEach((entry: any) => {
    const provider = entry?.provider || {};
    const providerId = provider.id !== undefined ? String(provider.id) : '';
    const key = bookKey(provider.name || '', providerId);
    const book = BOOKS[key];
    const name = book?.name || provider.name || `Book #${providerId || '?'}`;
    const homeOdds = entry?.homeTeamOdds || {};
    const awayOdds = entry?.awayTeamOdds || {};
    quotes.push(
      quoteFrom(
        key,
        name,
        'sportsbook',
        {
          spread: num(entry?.spread),
          spreadPrice: num(homeOdds?.spreadOdds),
          awaySpreadPrice: num(awayOdds?.spreadOdds),
          total: num(entry?.overUnder),
          overPrice: num(entry?.overOdds),
          underPrice: num(entry?.underOdds),
          homeML: num(homeOdds?.moneyLine),
          awayML: num(awayOdds?.moneyLine),
          updatedAt,
        },
        book ? book.deeplink({}) : null,
      ),
    );
    // ESPN states the away spread, so the home open is its mirror image.
    const awayOpen = blockNum(awayOdds?.open?.pointSpread);
    moves.push({
      bookId: key,
      bookName: name,
      openSpread: awayOpen !== null ? -awayOpen : null,
      spread: num(entry?.spread),
      openTotal: blockNum(entry?.open?.total),
      total: num(entry?.overUnder),
      openAwayML: blockNum(awayOdds?.open?.moneyLine),
      awayML: num(awayOdds?.moneyLine),
      openHomeML: blockNum(homeOdds?.open?.moneyLine),
      homeML: num(homeOdds?.moneyLine),
    });
  });
  return { quotes, moves };
}

/**
 * FanDuel names a game "Away nickname @ Home nickname" — sometimes with a
 * competition tag in brackets — so the nickname at the end of each side is the
 * part worth matching on.
 */
function fanKey(value: unknown): string {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function normalizeFanDuel(payload: any, card: GameCard, updatedAt: number): OddsQuote | null {
  const attachments = payload?.attachments || {};
  const events: any[] = Object.values(attachments.events || {});
  const markets: any[] = Object.values(attachments.markets || {});
  const awayKey = fanKey(card.away.name);
  const homeKey = fanKey(card.home.name);
  if (!awayKey || !homeKey) return null;

  const event = events.find((entry) => {
    const [away, home] = String(entry?.name || '').split('@');
    if (!away || !home) return false;
    return fanKey(away).endsWith(awayKey) && fanKey(home).endsWith(homeKey);
  });
  if (!event) return null;

  const forEvent = markets.filter(
    (market) => market?.eventId === event.eventId && String(market?.marketStatus || '') === 'OPEN',
  );
  const find = (pattern: RegExp) => forEvent.find((market) => pattern.test(String(market?.marketType || '')));
  const moneyline = find(/MONEY_LINE/);
  const handicap = find(/MATCH_HANDICAP/);
  const totals = find(/TOTAL_POINTS/);

  const american = (runner: any) => num(runner?.winRunnerOdds?.americanDisplayOdds?.americanOdds);
  const bySide = (market: any, side: 'HOME' | 'AWAY', nickname: string) => {
    const runners: any[] = market?.runners || [];
    const typed = runners.find((runner) => String(runner?.result?.type || '').toUpperCase() === side);
    if (typed) return typed;
    // Spread runners carry no HOME/AWAY tag, only the team name with the line.
    const pattern = new RegExp(`\\b${nickname}\\b`, 'i');
    return runners.find((runner) => pattern.test(String(runner?.runnerName || '').trim())) || null;
  };
  const byName = (market: any, pattern: RegExp) =>
    (market?.runners || []).find((runner: any) => pattern.test(String(runner?.runnerName || '').trim())) || null;

  const awayMLRunner = bySide(moneyline, 'AWAY', awayKey);
  const homeMLRunner = bySide(moneyline, 'HOME', homeKey);
  const awaySpreadRunner = bySide(handicap, 'AWAY', awayKey);
  const homeSpreadRunner = bySide(handicap, 'HOME', homeKey);
  const overRunner = byName(totals, /^over/i);
  const underRunner = byName(totals, /^under/i);

  const values = {
    spread: num(homeSpreadRunner?.handicap),
    spreadPrice: american(homeSpreadRunner),
    awaySpreadPrice: american(awaySpreadRunner),
    total: num(overRunner?.handicap) ?? num(underRunner?.handicap),
    overPrice: american(overRunner),
    underPrice: american(underRunner),
    homeML: american(homeMLRunner),
    awayML: american(awayMLRunner),
    updatedAt,
  };
  if (![values.spread, values.total, values.homeML, values.awayML].some((value) => value !== null)) return null;

  const book = BOOKS.fanduel;
  return quoteFrom('fanduel', book.name, 'sportsbook', values, book.deeplink({}));
}

function findDkEvent(payload: any, card: GameCard): any | null {
  const events = Array.isArray(payload?.events) ? payload.events : [];
  const wanted = new Set([card.away.abbr.toUpperCase(), card.home.abbr.toUpperCase()]);
  const gameTime = new Date(card.date).getTime();
  const candidates = events.filter((event: any) => {
    const shortNames = new Set(
      (event?.participants || []).map((p: any) => String(p?.metadata?.shortName || '').toUpperCase()),
    );
    if (![...wanted].every((abbr) => shortNames.has(abbr))) return false;
    const start = new Date(event?.startEventDate || 0).getTime();
    if (!Number.isFinite(start) || Number.isNaN(gameTime)) return true;
    return Math.abs(start - gameTime) < 6 * 60 * 60 * 1000;
  });
  return candidates[0] || null;
}

/** DraftKings league feed: one request covers every game on the board. */
export function normalizeDkEvent(payload: any, card: GameCard, updatedAt: number): OddsQuote | null {
  const event = findDkEvent(payload, card);
  if (!event) return null;
  const markets = (payload?.markets || []).filter((market: any) => String(market.eventId) === String(event.id));
  // DraftKings sends the whole league board: bucket its selections by market in
  // one pass instead of scanning the full list once per market.
  const marketIds = new Set(markets.map((market: any) => String(market.id)));
  const byMarket = new Map<string, any[]>();
  (payload?.selections || []).forEach((selection: any) => {
    const id = String(selection.marketId);
    if (!marketIds.has(id)) return;
    const bucket = byMarket.get(id);
    if (bucket) bucket.push(selection);
    else byMarket.set(id, [selection]);
  });
  const marketsByName: Record<string, any> = {};
  markets.forEach((market: any) => {
    marketsByName[String(market.name || '').toLowerCase()] = market;
  });
  const selectionsFor = (name: string) => {
    const market = marketsByName[name];
    if (!market) return [] as any[];
    return byMarket.get(String(market.id)) || [];
  };

  const mlSelections = selectionsFor('moneyline');
  const spreadSelections = selectionsFor('spread');
  const totalSelections = selectionsFor('total');
  const awayMl = mlSelections.find((s: any) => s.outcomeType === 'Away');
  const homeMl = mlSelections.find((s: any) => s.outcomeType === 'Home');
  const awaySpreadSel = spreadSelections.find((s: any) => s.outcomeType === 'Away');
  const homeSpreadSel = spreadSelections.find((s: any) => s.outcomeType === 'Home');
  const over = totalSelections.find((s: any) => s.outcomeType === 'Over');
  const under = totalSelections.find((s: any) => s.outcomeType === 'Under');

  const book = BOOKS.draftkings;
  return quoteFrom(
    'draftkings',
    book.name,
    'sportsbook',
    {
      spread: num(homeSpreadSel?.points),
      spreadPrice: num(homeSpreadSel?.displayOdds?.american),
      awaySpreadPrice: num(awaySpreadSel?.displayOdds?.american),
      total: num(over?.points) ?? num(under?.points),
      overPrice: num(over?.displayOdds?.american),
      underPrice: num(under?.displayOdds?.american),
      homeML: num(homeMl?.displayOdds?.american),
      awayML: num(awayMl?.displayOdds?.american),
      updatedAt,
    },
    book.deeplink({ dkEventId: String(event.id) }),
  );
}

const ET_DATE = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  year: '2-digit',
  month: '2-digit',
  day: '2-digit',
});

function etParts(iso: string): { yy: string; mm: string; dd: string; y: string; m: string; d: string } {
  const parts = ET_DATE.formatToParts(new Date(iso));
  const get = (type: string) => parts.find((part) => part.type === type)?.value || '';
  const mm = get('month');
  const dd = get('day');
  const yyyy = get('year');
  return { yy: yyyy, mm, dd, y: yyyy, m: mm, d: dd };
}

const MONTH_ABBR = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** Kalshi per-game tickers look like KXNBAGAME-26DEC02MEMDET (ET date, away+home). */
export function kalshiTicker(card: GameCard): string {
  const { yy, mm, dd } = etParts(card.date);
  const month = MONTH_ABBR[Number(mm) - 1] || 'JAN';
  return `KXNBAGAME-${yy}${month}${dd}${card.away.abbr.toUpperCase()}${card.home.abbr.toUpperCase()}`;
}

/** Polymarket NBA game slugs look like nba-mem-det-2026-12-02 (ET date, away-home). */
export function polySlug(card: GameCard): string {
  const { y, m, d } = etParts(card.date);
  const year = y.length === 2 ? `20${y}` : y;
  return `nba-${card.away.abbr.toLowerCase()}-${card.home.abbr.toLowerCase()}-${year}-${m}-${d}`;
}

const cleanLabel = (value: string): string =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// Kalshi splits the two LA teams by initial; ESPN shortens the Clippers to "LA".
const TEAM_ALIASES: Record<string, string[]> = {
  LAC: ['los angeles c', 'la clippers', 'los angeles clippers'],
  LAL: ['los angeles l', 'los angeles lakers'],
};

/**
 * How strongly a label names one side. Whole words only: plain substring
 * matching let "Memphis" hit Philadelphia through "PHI", "Golden State" hit
 * Denver through "DEN", and "LA" hit half the league, which credited a market
 * to the wrong team.
 */
function sideScore(label: string, team: TeamInfo): number {
  const candidates = [team.name, team.location, team.abbr, ...(TEAM_ALIASES[String(team.abbr).toUpperCase()] || [])]
    .map(cleanLabel)
    .filter(Boolean);
  let best = 0;
  for (const candidate of candidates) {
    if (label === candidate) best = Math.max(best, 100 + candidate.length);
    else if (new RegExp(`(?:^| )${candidate}(?: |$)`).test(label)) best = Math.max(best, candidate.length);
  }
  return best;
}

/** Which side of the card a book or exchange label names, when it is unambiguous. */
export function matchTeam(label: string, card: GameCard): 'away' | 'home' | null {
  const text = cleanLabel(label);
  if (!text) return null;
  const away = sideScore(text, card.away);
  const home = sideScore(text, card.home);
  if (!away && !home) return null;
  // A label that names both sides equally ("Los Angeles") is not a side.
  if (away === home) return null;
  return away > home ? 'away' : 'home';
}

export function normalizeKalshi(payload: any, card: GameCard, updatedAt: number): ExchangeQuote | null {
  const event = payload?.event || payload;
  const markets = Array.isArray(event?.markets) ? event.markets : [];
  if (!markets.length) return null;
  let awayPct: number | null = null;
  let homePct: number | null = null;
  markets.forEach((market: any) => {
    const side = matchTeam(market?.yes_sub_title || market?.title || '', card);
    if (!side) return;
    const bid = num(market.yes_bid_dollars);
    const ask = num(market.yes_ask_dollars);
    const last = num(market.last_price_dollars);
    // A 0 bid against a 1 ask means nobody has posted: no quote, not a 50/50,
    // and a last trade from hours ago is not a live price either.
    const posted = bid !== null && ask !== null && bid > 0 && ask < 1;
    const quoted = bid !== null || ask !== null;
    const price = posted ? (bid! + ask!) / 2 : quoted ? last : null;
    if (price === null || price <= 0 || price >= 1) return;
    if (side === 'away') awayPct = price * 100;
    else homePct = price * 100;
  });
  if (awayPct === null && homePct === null) return null;
  if (awayPct === null && homePct !== null) awayPct = 100 - homePct;
  if (homePct === null && awayPct !== null) homePct = 100 - awayPct;
  return {
    id: 'kalshi',
    name: BOOKS.kalshi.name,
    kind: 'exchange',
    awayPct,
    homePct,
    updatedAt,
    deeplink: BOOKS.kalshi.deeplink({ kalshiEventTicker: event?.event_ticker || kalshiTicker(card) }),
  };
}

export function normalizePoly(payload: any, card: GameCard, updatedAt: number): ExchangeQuote | null {
  const events = Array.isArray(payload) ? payload : payload?.events || [];
  const event =
    events.find((entry: any) => String(entry?.slug || '') === polySlug(card)) ||
    events.find((entry: any) =>
      `${card.away.name} vs. ${card.home.name}`.toLowerCase() === String(entry?.title || '').toLowerCase(),
    );
  if (!event) return null;
  const moneyline =
    (event.markets || []).find((market: any) => {
      const question = String(market?.question || '');
      return !/spread|o\/u|over\/under|total/i.test(question);
    }) || null;
  if (!moneyline) return null;
  let outcomes: string[] = [];
  let prices: number[] = [];
  try {
    outcomes = JSON.parse(moneyline.outcomes || '[]');
    prices = JSON.parse(moneyline.outcomePrices || '[]').map((value: string) => parseFloat(value));
  } catch {
    return null;
  }
  let awayPct: number | null = null;
  let homePct: number | null = null;
  outcomes.forEach((outcome, index) => {
    const side = matchTeam(outcome, card);
    const price = prices[index];
    // Exact 0/1 means the market is settled, so it is no longer a live price.
    if (!side || !Number.isFinite(price) || price <= 0 || price >= 1) return;
    if (side === 'away') awayPct = price * 100;
    else homePct = price * 100;
  });
  if (awayPct === null || homePct === null) return null;
  return {
    id: 'polymarket',
    name: BOOKS.polymarket.name,
    kind: 'exchange',
    awayPct,
    homePct,
    updatedAt,
    deeplink: BOOKS.polymarket.deeplink({ polySlug: event?.slug || polySlug(card) }),
  };
}

export interface BoardLine {
  spread: number | null;
  total: number | null;
}

/** One DraftKings league response covers the whole scoreboard, so inline lines cost nothing extra. */
export function dkBoardFrom(payload: any): Record<string, BoardLine> {
  const out: Record<string, BoardLine> = {};
  const markets: any[] = Array.isArray(payload?.markets) ? payload.markets : [];
  const selections: any[] = Array.isArray(payload?.selections) ? payload.selections : [];
  (Array.isArray(payload?.events) ? payload.events : []).forEach((event: any) => {
    const away = (event?.participants || []).find((p: any) => p.venueRole === 'Away');
    const home = (event?.participants || []).find((p: any) => p.venueRole === 'Home');
    const awayAbbr = String(away?.metadata?.shortName || '').toUpperCase();
    const homeAbbr = String(home?.metadata?.shortName || '').toUpperCase();
    if (!awayAbbr || !homeAbbr) return;
    const eventMarkets = markets.filter((market: any) => String(market.eventId) === String(event.id));
    const spreadMarket = eventMarkets.find((market: any) => String(market.name || '').toLowerCase() === 'spread');
    const totalMarket = eventMarkets.find((market: any) => String(market.name || '').toLowerCase() === 'total');
    const spreadSel = selections.find(
      (selection: any) => String(selection.marketId) === String(spreadMarket?.id) && selection.outcomeType === 'Home',
    );
    const totalSel = selections.find(
      (selection: any) => String(selection.marketId) === String(totalMarket?.id) && selection.outcomeType === 'Over',
    );
    out[`${awayAbbr}-${homeAbbr}`] = {
      spread: num(spreadSel?.points),
      total: num(totalSel?.points),
    };
  });
  return out;
}

export function mergeQuotes(...groups: (OddsQuote | null | undefined)[][]): OddsQuote[] {
  const byId = new Map<string, OddsQuote>();
  groups.flat().forEach((quote) => {
    if (!quote) return;
    const existing = byId.get(quote.bookId);
    if (!existing) {
      byId.set(quote.bookId, quote);
      return;
    }
    // Later groups come straight from the book, so their numbers and event
    // deeplink win; a null field never overwrites a value we already have.
    const merged = { ...existing } as OddsQuote;
    (Object.keys(quote) as (keyof OddsQuote)[]).forEach((field) => {
      const incoming = quote[field];
      if (incoming !== null && incoming !== undefined && incoming !== '') {
        (merged as any)[field] = incoming;
      }
    });
    byId.set(quote.bookId, merged);
  });
  return [...byId.values()];
}

const median = (values: number[]): number | null => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

export function buildConsensus(quotes: OddsQuote[]): Consensus | null {
  const spreads = quotes.map((quote) => quote.spread).filter((value): value is number => value !== null);
  const totals = quotes.map((quote) => quote.total).filter((value): value is number => value !== null);
  const homeMLs = quotes.map((quote) => quote.homeML).filter((value): value is number => value !== null);
  const awayMLs = quotes.map((quote) => quote.awayML).filter((value): value is number => value !== null);
  const impliedHome = quotes.map((quote) => quote.impliedHomePct).filter((value): value is number => value !== null);
  const impliedAway = quotes.map((quote) => quote.impliedAwayPct).filter((value): value is number => value !== null);
  if (!spreads.length && !totals.length && !homeMLs.length) return null;
  return {
    spread: median(spreads),
    total: median(totals),
    homeML: median(homeMLs),
    awayML: median(awayMLs),
    impliedHomePct: median(impliedHome),
    impliedAwayPct: median(impliedAway),
    // The number of books that priced anything, not the widest single market:
    // "3 BOOKS" should not come from three spreads and one lonely moneyline.
    contributors: quotes.filter(hasNumbers).length,
  };
}

export function consensusLabel(consensus: Consensus | null): string {
  if (!consensus) return '';
  if (consensus.contributors >= 3) return `CONSENSUS \u00b7 ${consensus.contributors} BOOKS`;
  const count = consensus.contributors === 1 ? '1 BOOK' : `${consensus.contributors} BOOKS`;
  return count;
}

/** True when a quote actually prices the game; a book with only nulls is not a row. */
export function hasNumbers(quote: OddsQuote): boolean {
  return (
    quote.spread !== null ||
    quote.total !== null ||
    quote.homeML !== null ||
    quote.awayML !== null
  );
}

export function bestPrice(quotes: OddsQuote[], pick: (quote: OddsQuote) => number | null): number | null {
  const values = quotes.map(pick).filter((value): value is number => value !== null);
  if (!values.length) return null;
  // American odds: the best price is the largest number (+150 beats -110 beats -200).
  return values.reduce((best, value) => (value > best ? value : best), values[0]);
}

export function coverFlags(card: GameCard, consensus: Consensus | null): CoverFlags | null {
  if (!consensus || card.state !== 'post') return null;
  const homeScore = Number(card.home.score);
  const awayScore = Number(card.away.score);
  if (!Number.isFinite(homeScore) || !Number.isFinite(awayScore)) return null;
  const margin = homeScore - awayScore;
  let spreadResult: CoverFlags['spreadResult'] = null;
  let spreadLabel = '';
  if (consensus.spread !== null) {
    const adjusted = margin + consensus.spread;
    spreadResult = adjusted === 0 ? 'push' : adjusted > 0 ? 'covered' : 'not-covered';
    spreadLabel = `${card.home.abbr} ${formatSpread(consensus.spread)}`;
  }
  let totalResult: CoverFlags['totalResult'] = null;
  let totalLabel = '';
  if (consensus.total !== null) {
    const points = homeScore + awayScore;
    totalResult = points === consensus.total ? 'push' : points > consensus.total ? 'over' : 'under';
    totalLabel = `${consensus.total}`;
  }
  if (!spreadLabel && !totalLabel) return null;
  return { spreadLabel, spreadResult, totalLabel, totalResult };
}


