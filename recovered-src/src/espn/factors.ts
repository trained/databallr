import { parseNum, safeHex } from './client';
import { buildStints, fiveDuring, gameSecond, possessionDelta } from './lineupModel';
import { GamePulse, ScoringRun, SeasonFactors, TeamFactors } from './types';

const asArray = (value: any): any[] => (Array.isArray(value) ? value : []);

function statMap(statistics: any): Record<string, string> {
  const map: Record<string, string> = {};
  asArray(statistics).forEach((stat: any) => {
    const key = stat?.name || stat?.abbreviation;
    if (key) map[String(key)] = String(stat.displayValue ?? stat.value ?? '');
  });
  return map;
}

/** "49-88" → { made: 49, att: 88 } */
function pair(raw?: string | null): { made: number; att: number } {
  const match = String(raw ?? '').match(/(\d+)\s*-\s*(\d+)/);
  if (!match) return { made: 0, att: 0 };
  return { made: Number(match[1]), att: Number(match[2]) };
}

const pct = (num: number, den: number): number => (den > 0 ? Math.round((num / den) * 1000) / 10 : 0);
const r1 = (value: number): number => Math.round(value * 10) / 10;

/**
 * Databallr-style six factors, computed from ESPN's team box score.
 * Possessions are estimated as FGA + 0.44·FTA − ORB + TOV; ESPNs team stats
 * carry no possession count, so every rate below is derived from that estimate.
 */
export function normalizeFactors(payload: any): TeamFactors[] {
  const teams = asArray(payload?.boxscore?.teams);
  if (teams.length < 2) return [];

  const parsed = teams.map((entry: any) => {
    const stats = statMap(entry?.statistics);
    const fg = pair(stats['fieldGoalsMade-fieldGoalsAttempted']);
    const tp = pair(stats['threePointFieldGoalsMade-threePointFieldGoalsAttempted']);
    const ft = pair(stats['freeThrowsMade-freeThrowsAttempted']);
    const orb = parseNum(stats.offensiveRebounds) ?? 0;
    const drb = parseNum(stats.defensiveRebounds) ?? 0;
    const tov = parseNum(stats.turnovers) ?? 0;
    const pts = fg.made * 2 + tp.made + ft.made;
    const poss = Math.max(1, fg.att + 0.44 * ft.att - orb + tov);
    return { entry, fg, tp, ft, orb, drb, tov, pts, poss };
  });

  // A renamed or missing shooting key would leave poss clamped at 1 and print a
  // five-figure rating; an empty card is the honest answer.
  if (parsed.some((row) => row.fg.att <= 0)) return [];

  return parsed.map((row, index) => {
    const opp = parsed[index === 0 ? 1 : 0];
    const team = row.entry?.team || {};
    const ortg = (row.pts / row.poss) * 100;
    const drtg = (opp.pts / opp.poss) * 100;
    return {
      teamId: String(team?.id || ''),
      abbr: String(team?.abbreviation || '').toUpperCase(),
      color: safeHex(team?.color),
      pts: row.pts,
      ortg: r1(ortg),
      drtg: r1(drtg),
      net: r1(ortg - drtg),
      efg: pct(row.fg.made + 0.5 * row.tp.made, row.fg.att),
      ts: pct(row.pts, 2 * (row.fg.att + 0.44 * row.ft.att)),
      tovPct: pct(row.tov, row.fg.att + 0.44 * row.ft.att + row.tov),
      orbPct: pct(row.orb, row.orb + opp.drb),
      ftr: pct(row.ft.att, row.fg.att),
      pace: Math.round(row.poss),
    };
  });
}

/** ESPN labels a season by its starting year: October 2026 is the 2027 season. */
export function nbaSeasonYear(date = new Date()): number {
  const year = date.getFullYear();
  return date.getMonth() >= 9 ? year + 1 : year;
}

export function seasonLabelFor(year: number): string {
  return `${year - 1}–${String(year).slice(2)}`;
}

type StatEntry = {
  value?: number;
  rank?: number;
  rankDisplayValue?: string;
};

function statObjects(payload: any): Record<string, StatEntry> {
  const map: Record<string, StatEntry> = {};
  const categories = asArray(payload?.splits?.categories).length
    ? asArray(payload?.splits?.categories)
    : asArray(payload?.results?.stats?.categories);
  categories.forEach((category: any) => {
    asArray(category?.stats).forEach((stat: any) => {
      if (stat?.name) map[String(stat.name)] = stat;
    });
  });
  return map;
}

const statValue = (stats: Record<string, StatEntry>, name: string): number | null => {
  const value = stats[name]?.value;
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
};

/** Opponent points per game from the league standings payload, matched by team id. */
export function opponentPpgFromStandings(payload: any, teamId: string): number | null {
  for (const group of asArray(payload?.children)) {
    for (const entry of asArray(group?.standings?.entries)) {
      if (String(entry?.team?.id || '') !== String(teamId)) continue;
      const stat = asArray(entry?.stats).find((item: any) => item?.name === 'avgPointsAgainst');
      const value = Number(stat?.value);
      if (Number.isFinite(value) && value > 0) return value;
    }
  }
  return null;
}

/**
 * Season six factors for one team. ESPN supplies the shooting, turnover,
 * rebound and pace rates plus their league ranks. It has no defensive rating,
 * so that row is estimated from opponent points per game over the team's own
 * estimated possessions — the UI marks the estimate.
 */
export function normalizeSeasonFactors(
  payload: any,
  oppPpg: number | null,
  label: string,
): SeasonFactors | null {
  const stats = statObjects(payload);
  const source: SeasonFactors['source'] = asArray(payload?.splits?.categories).length ? 'core' : 'basic';
  const games = statValue(stats, 'gamesPlayed');
  const points = statValue(stats, 'points');
  const fgMade = statValue(stats, 'fieldGoalsMade');
  const fgAtt = statValue(stats, 'fieldGoalsAttempted');
  const tpMade = statValue(stats, 'threePointFieldGoalsMade');
  const ftAtt = statValue(stats, 'freeThrowsAttempted');
  const orbCount = statValue(stats, 'offensiveRebounds');
  const tovCount = statValue(stats, 'turnovers');
  if (!games || games < 1 || !points || !fgAtt || fgAtt <= 0) return null;

  // The advanced feed carries possessions directly; the basic feed needs the
  // same estimate the live game card uses.
  const registeredPossessions = statValue(stats, 'possessions');
  const estimatedPossessions =
    registeredPossessions && registeredPossessions > 0
      ? registeredPossessions
      : fgAtt + 0.44 * (ftAtt ?? 0) - (orbCount ?? 0) + (tovCount ?? 0);
  if (!estimatedPossessions || estimatedPossessions <= 0) return null;

  const ortg = (points / estimatedPossessions) * 100;
  const possForPace = statValue(stats, 'estimatedPossessions') || estimatedPossessions;
  const possPerGame = possForPace / games;
  const drtg = oppPpg && possPerGame > 0 ? (oppPpg / possPerGame) * 100 : null;
  const rank = (name: string): string => {
    const entry = stats[name];
    const value = Number(entry?.rank);
    if (!Number.isFinite(value) || value < 1 || value > 30) return '';
    return String(entry?.rankDisplayValue || value);
  };
  const coreEfg = statValue(stats, 'effectiveFGPct');
  const coreTov = statValue(stats, 'turnoverRatio');
  const coreOrb = statValue(stats, 'offReboundRate');
  const corePace = statValue(stats, 'paceFactor');
  const efg = coreEfg ?? (fgMade !== null && tpMade !== null ? ((fgMade + 0.5 * tpMade) / fgAtt) * 100 : null);
  const tov =
    coreTov ?? (tovCount !== null ? (tovCount / (fgAtt + 0.44 * (ftAtt ?? 0) + tovCount)) * 100 : null);

  return {
    seasonLabel: label,
    source,
    games: Math.round(games),
    ortg: r1(ortg),
    drtg: drtg === null ? null : r1(drtg),
    net: drtg === null ? null : r1(ortg - drtg),
    efg: efg === null ? null : r1(efg),
    tovPct: tov === null ? null : r1(tov),
    // Basic team stats do not publish offensive rebound rate.
    orbPct: coreOrb === null ? null : r1(coreOrb),
    ftr: ftAtt !== null && fgAtt ? r1((ftAtt / fgAtt) * 100) : null,
    pace: r1(corePace ?? possPerGame),
    ranks: {
      ortg: rank('pointsPerEstimatedPossessions'),
      efg: rank('effectiveFGPct'),
      tovPct: rank('turnoverRatio'),
      orbPct: rank('offReboundRate'),
      pace: rank('paceFactor'),
    },
  };
}

const MIN_RUN = 5;

interface RunWindow extends ScoringRun {
  /** Game seconds of the run's first and last bucket. */
  from: number;
  to: number;
}

/**
 * Scoring runs from the play feed. ESPN leaves `play.team` empty on scoring
 * plays, so the run's team is read from the score delta instead.
 */
export function normalizeRuns(payload: any): GamePulse {
  const plays = asArray(payload?.plays);
  const teams = asArray(payload?.boxscore?.teams);

  const sideInfo = (side: 'away' | 'home') => {
    const entry = teams.find((team: any) => team?.homeAway === side) || teams[side === 'away' ? 0 : 1];
    const team = entry?.team || {};
    return {
      teamId: String(team?.id || ''),
      abbr: String(team?.abbreviation || '').toUpperCase(),
      color: safeHex(team?.color),
    };
  };

  // A run is tracked with its game seconds, so its trips, stops and the five on
  // the floor can be read back out of the same log afterwards.
  const closed: RunWindow[] = [];
  let side: 'away' | 'home' | null = null;
  let points = 0;
  let startClock = '';
  let startPeriod = 1;
  let startFrom = 0;
  let startTo = 0;
  let lastClock = '';
  let lastPeriod = 1;
  let prevAway = 0;
  let prevHome = 0;

  const snapshot = (): RunWindow => ({
    ...sideInfo(side || 'home'),
    points,
    startClock,
    startPeriod,
    endClock: lastClock,
    endPeriod: lastPeriod,
    from: startFrom,
    to: startTo,
  });

  plays.forEach((play: any) => {
    const away = Number(play?.awayScore || 0);
    const home = Number(play?.homeScore || 0);
    const deltaAway = Math.max(0, away - prevAway);
    const deltaHome = Math.max(0, home - prevHome);
    prevAway = Math.max(prevAway, away);
    prevHome = Math.max(prevHome, home);
    if (!deltaAway && !deltaHome) return;

    const nextSide: 'away' | 'home' = deltaAway > 0 ? 'away' : 'home';
    const clock = String(play?.clock?.displayValue || '');
    const period = Number(play?.period?.number || 1);

    const second = gameSecond(period, clock);
    if (nextSide !== side) {
      if (side && points >= MIN_RUN) closed.push(snapshot());
      side = nextSide;
      points = 0;
      startClock = clock;
      startPeriod = period;
      startFrom = second;
    }
    points += deltaAway > 0 ? deltaAway : deltaHome;
    startTo = second;
    lastClock = clock;
    lastPeriod = period;
  });

  const pending = side && points > 0 ? snapshot() : null;
  const all = pending ? [...closed, pending] : [...closed];
  const ranked = all.slice().sort((a, b) => b.points - a.points);

  // How a run was built: trips it took, trips it stopped, and the five that
  // played most of it. One pass over the log fills every window, and each run
  // is enriched exactly once so the view can dedupe by identity.
  const stints = buildStints(payload);
  const names = new Map(stints.map((team) => [team.teamId, team.names]));
  const interesting = [pending, ranked[0], ...ranked.slice(0, 3)].filter((run): run is RunWindow => Boolean(run));
  const windows = [...new Set(interesting)];
  const bounds = new Map(windows.map((run) => [run, { from: Math.min(run.from, run.to), to: Math.max(run.from, run.to) }]));
  const totals = new Map(windows.map((run) => [run, { for: 0, against: 0, scoredAgainst: 0 }]));

  plays.forEach((play: any) => {
    const trip = possessionDelta(play);
    if (trip === 0) return;
    const teamId = String(play?.team?.id || '');
    if (!teamId) return;
    const second = gameSecond(play?.period?.number, play?.clock?.displayValue);
    const scoring = Boolean(play?.scoringPlay);
    windows.forEach((run) => {
      const span = bounds.get(run)!;
      if (second < span.from || second > span.to) return;
      const bucket = totals.get(run)!;
      if (teamId === run.teamId) bucket.for += trip;
      else {
        // An offensive rebound is a -1 delta: it un-ends a trip for its side,
        // so it has to land in the same bucket as the putback did.
        bucket.against += trip;
        if (scoring) bucket.scoredAgainst += trip;
      }
    });
  });

  const enriched = new Map<RunWindow, ScoringRun>();
  const enrich = (run: RunWindow): ScoringRun => {
    const cached = enriched.get(run);
    if (cached) return cached;
    const span = bounds.get(run)!;
    const bucket = totals.get(run) || { for: 0, against: 0, scoredAgainst: 0 };
    const five = fiveDuring(stints, run.teamId, span.from, span.to);
    const lookup = names.get(run.teamId) || {};
    const result: ScoringRun = {
      teamId: run.teamId,
      abbr: run.abbr,
      color: run.color,
      points: run.points,
      startClock: run.startClock,
      startPeriod: run.startPeriod,
      endClock: run.endClock,
      endPeriod: run.endPeriod,
      seconds: Math.max(0, span.to - span.from),
      possessions: Number(Math.max(0, bucket.for).toFixed(1)),
      stops: Math.max(0, Math.round(bucket.against - bucket.scoredAgainst)),
      lineup: five ? five.players.map((id) => lookup[id] || '') : [],
      lineupShare: five ? Number(five.share.toFixed(2)) : 0,
    };
    enriched.set(run, result);
    return result;
  };

  return {
    current: pending && pending.points >= 4 ? enrich(pending) : null,
    biggest: ranked[0] && ranked[0].points >= MIN_RUN ? enrich(ranked[0]) : null,
    runs: ranked.slice(0, 3).map(enrich),
  };
}
