import { parseNum } from './client';
import { zoneOf } from './court';
import {
  GameCard,
  InjuryRow,
  MomentumFacts,
  PlayRow,
  SeriesInfo,
  Shot,
  ShotZone,
  TopPerformer,
  WinProbPoint,
  ZoneStat,
} from './types';

const asArray = (value: any): any[] => (Array.isArray(value) ? value : []);

/**
 * Shot attempts with a real coordinate. ESPN stores free throws as sentinel
 * coordinates near INT_MIN, so "shootingPlay" alone is not enough.
 */
export function normalizeShots(payload: any): Shot[] {
  return asArray(payload?.plays)
    .filter((play: any) => {
      const attempted = Number(play?.pointsAttempted || 0);
      const coord = play?.coordinate;
      return Boolean(play?.shootingPlay) && attempted > 0 && attempted <= 3 && coord && coord.x > -1000 && coord.y > -1000;
    })
    .map((play: any): Shot => {
      const attempted = Number(play?.pointsAttempted || 0);
      const text = String(play.text || '');
      const scored = Number(play.scoreValue || 0) > 0;
      const shot: Shot = {
        id: String(play.id || ''),
        x: Number(play.coordinate.x),
        y: Number(play.coordinate.y),
        made: scored,
        three: attempted === 3,
        points: attempted,
        zone: 'mid',
        teamId: String(play.team?.id || ''),
        period: Number(play.period?.number || 0),
        clock: String(play.clock?.displayValue || ''),
        shotType: String(play.type?.text || ''),
        text,
        // ESPN credits helpers on the play and writes blocks into the miss text.
        assisted: scored && /\bassists?\)/i.test(text),
        blocked: !scored && /\bblocks?\b|\bblocked by\b/i.test(text),
        // ESPN lists the shooter first, then helpers on the play.
        athleteId: String(asArray(play.participants)[0]?.athlete?.id || ''),
        athleteName: String(asArray(play.participants)[0]?.athlete?.displayName || ''),
      };
      shot.zone = zoneOf(shot);
      return shot;
    });
}

export function zoneSummary(shots: Shot[]): ZoneStat[] {
  const zones: ShotZone[] = ['paint', 'mid', 'three'];
  return zones.map((zone) => {
    const list = shots.filter((shot) => shot.zone === zone);
    const made = list.filter((shot) => shot.made).length;
    return {
      zone,
      made,
      att: list.length,
      pct: list.length ? Math.round((made / list.length) * 100) : null,
    };
  });
}

/** One point per play, so the chart has the same shape ESPN's own win graph has. */
export function normalizeWinProb(payload: any): WinProbPoint[] {
  // The win graph only carries a percentage and a play id, so the play itself is
  // kept alongside: without it a hover can't say what swung the game.
  const plays = new Map<string, { period: number; clock: string; awayScore: number; homeScore: number; text: string }>();
  asArray(payload?.plays).forEach((play: any) => {
    plays.set(String(play?.id || ''), {
      period: Number(play?.period?.number || 0),
      clock: String(play?.clock?.displayValue || ''),
      awayScore: Number(play?.awayScore || 0),
      homeScore: Number(play?.homeScore || 0),
      text: String(play?.text || '').trim(),
    });
  });
  return asArray(payload?.winprobability)
    .map((entry: any): WinProbPoint | null => {
      const home = Number(entry?.homeWinPercentage);
      if (!Number.isFinite(home)) return null;
      const tie = Number(entry?.tiePercentage || 0);
      const play = plays.get(String(entry?.playId || ''));
      return {
        homePct: Math.min(100, Math.max(0, (home + (Number.isFinite(tie) ? tie : 0) / 2) * 100)),
        period: play?.period ?? 0,
        clock: play?.clock || '',
        awayScore: play?.awayScore ?? 0,
        homeScore: play?.homeScore ?? 0,
        text: play?.text || '',
      };
    })
    .filter((point): point is WinProbPoint => point !== null);
}

export function normalizePlays(payload: any, limit = 10): PlayRow[] {
  const all = asArray(payload?.plays).filter((play: any) => String(play?.text || '').trim());
  const rows: PlayRow[] = [];
  let prevTotal = 0;
  let runTeam = '';
  let runPoints = 0;
  let runCount = 0;
  // Walk forward so each play can carry the points it produced and the run it belongs to.
  for (const play of all) {
    const awayScore = Number(play?.awayScore || 0);
    const homeScore = Number(play?.homeScore || 0);
    const total = awayScore + homeScore;
    const teamId = String(play?.team?.id || '');
    const scoring = Boolean(play?.scoringPlay);
    // ESPN repeats the running score on most plays, so trust its scoreValue first.
    const stated = Number(play?.scoreValue);
    const points = !scoring ? 0 : Number.isFinite(stated) && stated > 0 ? stated : Math.max(0, total - prevTotal);
    prevTotal = Math.max(prevTotal, total);
    if (scoring && points > 0 && teamId) {
      if (teamId === runTeam) {
        runPoints += points;
        runCount += 1;
      } else {
        runTeam = teamId;
        runPoints = points;
        runCount = 1;
      }
    }
    const runBelongsHere = scoring && points > 0 && runCount > 1;
    rows.push({
      id: String(play?.id || ''),
      text: String(play?.text || ''),
      clock: String(play?.clock?.displayValue || ''),
      period: Number(play?.period?.number || 0),
      awayScore,
      homeScore,
      scoring,
      teamId,
      playerId: String(play?.participants?.[0]?.athlete?.id || ''),
      kind: String(play?.type?.text || ''),
      points,
      // A miss inherits whatever run came before it; only the scoring play owns the run.
      runPoints: runBelongsHere ? runPoints : 0,
      runCount: runBelongsHere ? runCount : 0,
    });
  }
  return rows.slice(-limit).reverse();
}

/** The periods a log covers, in playing order, for the finished-game filter. */
export function playPeriods(plays: PlayRow[]): number[] {
  return [...new Set(plays.map((play) => play.period).filter((period) => period > 0))].sort((a, b) => a - b);
}

/** The log for one period, or the whole game for 'all'. */
export function playsInPeriod(plays: PlayRow[], period: number | 'all'): PlayRow[] {
  return period === 'all' ? plays : plays.filter((play) => play.period === period);
}

function statMap(team: any): Record<string, string> {
  const map: Record<string, string> = {};
  asArray(team?.statistics).forEach((stat: any) => {
    if (stat?.name) map[String(stat.name)] = String(stat.displayValue ?? stat.value ?? '');
  });
  return map;
}

/** ESPN ships lead percentage as "35" on some payloads and "35%" on others. */
function pctText(value: string | undefined): string {
  const parsed = parseNum(String(value ?? '').replace(/%/g, ''));
  return parsed === null ? '' : `${parsed}%`;
}

export function normalizeMomentum(payload: any): MomentumFacts | null {
  const teams = asArray(payload?.boxscore?.teams);
  if (teams.length < 2) return null;
  const home = teams.find((team: any) => team?.homeAway === 'home') || teams[1];
  const away = teams.find((team: any) => team?.homeAway === 'away') || teams[0];
  const h = statMap(home);
  const a = statMap(away);
  // At tip-off ESPN reports zeros; a lead of 0 with no changes is not momentum yet.
  const biggestLead = Math.max(parseNum(h.largestLead) ?? 0, parseNum(a.largestLead) ?? 0);
  const leadChanges = parseNum(h.leadChanges) ?? parseNum(a.leadChanges) ?? 0;
  if (biggestLead <= 0 && leadChanges <= 0) return null;
  return {
    awayBiggest: a.largestLead || '',
    homeBiggest: h.largestLead || '',
    leadChanges: h.leadChanges || a.leadChanges || '',
    awayLeadTime: pctText(a.leadPercentage),
    homeLeadTime: pctText(h.leadPercentage),
  };
}

export function normalizeInjuries(payload: any): InjuryRow[] {
  const rows: InjuryRow[] = [];
  asArray(payload?.injuries).forEach((entry: any) => {
    const teamAbbr = String(entry?.team?.abbreviation || '').toUpperCase();
    asArray(entry?.injuries).forEach((row: any) => {
      const athlete = row?.athlete || {};
      const name = String(athlete.displayName || athlete.shortName || '');
      const status = String(row?.status || '');
      if (!name || !status) return;
      rows.push({
        teamAbbr,
        name,
        position: String(athlete.position?.abbreviation || ''),
        status,
        detail: String(row?.details?.type || row?.shortComment || '').replace(/\s+/g, ' ').trim(),
      });
    });
  });
  return rows;
}

export function normalizeSeries(payload: any): SeriesInfo | null {
  const series = asArray(payload?.seasonseries)[0];
  if (!series) return null;
  const summary = String(series.summary || series.shortSummary || '');
  if (!summary) return null;
  return { summary, score: String(series.seriesScore || '') };
}

/** ESPN's matchup predictor only exists before tip-off. */
export function normalizePredictor(payload: any): number | null {
  const parsed = parseNum(payload?.predictor?.homeTeam?.gameProjection);
  if (parsed === null) return null;
  return Math.min(100, Math.max(0, parsed));
}

/** Tonight's scoring leaders, pulled from the leaders ESPN attaches to each game. */
export function topScorers(games: GameCard[], limit = 5): TopPerformer[] {
  const rows: { name: string; teamAbbr: string; points: number }[] = [];
  games.forEach((game) => {
    game.leaders.forEach((leader) => {
      if (!/^points$/i.test(leader.label)) return;
      const value = parseNum(leader.value);
      if (value === null) return;
      rows.push({ name: leader.name, teamAbbr: leader.teamAbbr, points: value });
    });
  });
  const seen = new Set<string>();
  return rows
    .sort((a, b) => b.points - a.points)
    .filter((row) => {
      if (seen.has(row.name)) return false;
      seen.add(row.name);
      return true;
    })
    .slice(0, limit)
    .map((row) => ({ name: row.name, teamAbbr: row.teamAbbr, points: String(row.points) }));
}

export function shootingSplit(shots: Shot[]): { made: number; att: number; pct: number | null } {
  const made = shots.filter((shot) => shot.made).length;
  return { made, att: shots.length, pct: shots.length ? Math.round((made / shots.length) * 100) : null };
}

export interface ShotSummary {
  fgm: number;
  fga: number;
  points: number;
  tpm: number;
  efg: number | null;
}

/** Headline line for a shot chart: FG, points off those shots and effective FG%. */
export function shotSummary(shots: Shot[]): ShotSummary {
  const makes = shots.filter((shot) => shot.made);
  const fga = shots.length;
  const tpm = makes.filter((shot) => shot.three).length;
  return {
    fgm: makes.length,
    fga,
    points: makes.reduce((total, shot) => total + shot.points, 0),
    tpm,
    efg: fga ? ((makes.length + 0.5 * tpm) / fga) * 100 : null,
  };
}
