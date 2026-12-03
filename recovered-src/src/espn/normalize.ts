import {
  BoxTeam,
  ComputedStats,
  ConfStandings,
  CompareRow,
  GameCard,
  Leader,
  PlayerBio,
  PlayerLine,
  PlayerSeason,
  RosterPlayer,
  StandingRow,
  TeamInfo,
  TeamSide,
} from './types';
import { headshotFor, parseMade, parseNum, safeHex, teamLogoFor } from './client';

const asArray = (value: any): any[] => (Array.isArray(value) ? value : []);

export function normalizeTeam(raw: any): TeamInfo {
  const team = raw?.team || raw || {};
  return {
    id: String(team.id || ''),
    abbr: String(team.abbreviation || team.abbr || '').toUpperCase(),
    name: String(team.name || team.shortDisplayName || ''),
    location: String(team.location || ''),
    color: safeHex(team.color),
    altColor: safeHex(team.alternateColor, '111318'),
    logo: teamLogoFor(team.team || team),
  };
}

function records(competitor: any): string {
  const list = asArray(competitor?.records);
  const overall = list.find((r) => r?.type === 'total' || r?.name === 'overall');
  return String(overall?.summary || list[0]?.summary || '');
}

function normalizeSide(competitor: any): TeamSide {
  const team = normalizeTeam(competitor?.team || competitor);
  return {
    ...team,
    score: competitor?.score !== undefined && competitor?.score !== null ? String(competitor.score) : '',
    record: records(competitor),
    winner: Boolean(competitor?.winner),
    linescores: asArray(competitor?.linescores)
      .map((line: any) => parseNum(line?.displayValue ?? line?.value))
      .filter((n): n is number => n !== null),
  };
}

function normalizeLeaders(competition: any): Leader[] {
  const out: Leader[] = [];
  asArray(competition?.competitors).forEach((competitor: any) => {
    const abbr = String(competitor?.team?.abbreviation || '').toUpperCase();
    const own: Leader[] = [];
    asArray(competitor?.leaders).forEach((group: any) => {
      const label = String(group?.displayName || group?.name || '').replace(/ Per Game$/i, '');
      // ESPN also sends a composite "Rating" group whose numbers repeat the points line.
      if (/^rating$/i.test(label)) return;
      const first = asArray(group?.leaders)[0];
      if (!first?.athlete) return;
      const name = first.athlete.shortName || first.athlete.displayName || '';
      const value = String(first.displayValue ?? first.value ?? '');
      if (!name || !value) return;
      own.push({ teamAbbr: abbr, name, value, label });
    });
    // Each side keeps its own points, rebounds and assists. Cutting the list
    // once across both competitors filled it from the first team alone, so an
    // away team's top scorer never reached the board.
    out.push(...own.slice(0, 3));
  });
  return out;
}

export function normalizeScoreboard(payload: any): GameCard[] {
  const events = asArray(payload?.events);
  return events
    .map((event: any): GameCard | null => {
      const competition = event?.competitions?.[0];
      if (!competition) return null;
      const competitors = asArray(competition.competitors);
      const home = competitors.find((c: any) => c?.homeAway === 'home') || competitors[1];
      const away = competitors.find((c: any) => c?.homeAway === 'away') || competitors[0];
      if (!home || !away) return null;
      const status = competition.status || event.status || {};
      const type = status.type || {};
      const state = (type.state || 'pre') as GameCard['state'];
      const note = asArray(competition.notes)[0]?.headline || '';
      const broadcast =
        asArray(competition.broadcasts)[0]?.names?.[0] ||
        competition?.broadcast ||
        '';
      return {
        id: String(event.id || competition.id || ''),
        date: String(event.date || competition.date || ''),
        state,
        detail: String(status.displayClock && state === 'in' ? status.displayClock : type.shortDetail || type.detail || ''),
        period: Number(status.period) || 0,
        clock: String(status.displayClock || ''),
        away: normalizeSide(away),
        home: normalizeSide(home),
        venue: String(competition?.venue?.fullName || ''),
        broadcast: String(broadcast),
        note: String(note),
        leaders: normalizeLeaders(competition),
      };
    })
    .filter((game): game is GameCard => Boolean(game));
}

const BOX_COLUMNS = ['MIN', 'PTS', 'REB', 'AST', 'STL', 'BLK', 'TO', 'PF', 'FG', '3PT', 'FT', '+/-'];

export function boxColumns(labels: string[]): string[] {
  const available = labels.filter((label) => BOX_COLUMNS.includes(label));
  return available.length ? available : labels.slice(0, 11);
}

export function normalizeBoxscore(payload: any): BoxTeam[] {
  return asArray(payload?.boxscore?.players).map((entry: any): BoxTeam => {
    const statistics = asArray(entry?.statistics)[0] || {};
    const labels = asArray(statistics?.labels).length
      ? asArray(statistics.labels)
      : asArray(statistics?.names);
    const players = asArray(statistics?.athletes).map((row: any): PlayerLine => {
      const athlete = row?.athlete || {};
      return {
        id: String(athlete.id || ''),
        name: String(athlete.displayName || athlete.fullName || ''),
        shortName: String(athlete.shortName || athlete.displayName || ''),
        headshot: headshotFor(athlete.id, athlete.headshot?.href),
        jersey: String(athlete.jersey || ''),
        position: String(athlete.position?.abbreviation || athlete.position?.name || ''),
        starter: Boolean(row?.starter),
        played: !row?.didNotPlay,
        stats: asArray(row?.stats).map((s: any) => String(s)),
      };
    });
    return { team: normalizeTeam(entry?.team || entry), labels, players };
  });
}

const COMPARE_DEFS: { label: string; names: string[] }[] = [
  { label: 'FG%', names: ['fieldGoalPct'] },
  { label: '3PT%', names: ['threePointFieldGoalPct'] },
  { label: 'FT%', names: ['freeThrowPct'] },
  { label: 'REB', names: ['totalRebounds'] },
  { label: 'AST', names: ['assists'] },
  { label: 'STL', names: ['steals'] },
  { label: 'BLK', names: ['blocks'] },
  { label: 'TO', names: ['turnovers'] },
  { label: 'PTS OFF TO', names: ['pointsFromTurnovers'] },
  { label: 'PTS IN PAINT', names: ['pointsInPaint'] },
  { label: 'FAST BREAK', names: ['fastBreakPoints'] },
  { label: 'BENCH', names: ['benchPoints'] },
];

function statMap(statistics: any): Record<string, string> {
  const map: Record<string, string> = {};
  asArray(statistics).forEach((stat: any) => {
    const key = stat?.name || stat?.abbreviation;
    if (key) map[String(key)] = String(stat.displayValue ?? stat.value ?? '');
  });
  return map;
}

export function normalizeCompare(payload: any): CompareRow[] {
  const teams = asArray(payload?.boxscore?.teams);
  if (teams.length < 2) return [];
  const home = teams.find((t: any) => t?.homeAway === 'home') || teams[1];
  const away = teams.find((t: any) => t?.homeAway === 'away') || teams[0];
  const homeStats = statMap(home?.statistics);
  const awayStats = statMap(away?.statistics);
  const rows: CompareRow[] = [];
  COMPARE_DEFS.forEach((def) => {
    const homeValue = def.names.map((n) => homeStats[n]).find(Boolean);
    const awayValue = def.names.map((n) => awayStats[n]).find(Boolean);
    if (homeValue === undefined || awayValue === undefined) return;
    const parsed = (raw: string) => {
      if (raw.includes('-')) {
        const made = parseMade(raw);
        return made ? made.made : 0;
      }
      return parseNum(raw) ?? 0;
    };
    const h = parsed(homeValue);
    const a = parsed(awayValue);
    const total = h + a;
    rows.push({
      label: def.label,
      away: awayValue,
      home: homeValue,
      awayPct: total > 0 ? (a / total) * 100 : 50,
      homePct: total > 0 ? (h / total) * 100 : 50,
    });
  });
  return rows;
}

export function normalizeStandings(payload: any): ConfStandings[] {
  const conferences = asArray(payload?.children);
  const groups: ConfStandings[] = [];
  conferences.forEach((conf: any) => {
    const entries = asArray(conf?.standings?.entries);
    if (!entries.length) return;
    const rows: StandingRow[] = entries.map((entry: any) => {
      const map: Record<string, string> = {};
      asArray(entry?.stats).forEach((stat: any) => {
        if (stat?.name) map[String(stat.name)] = String(stat.displayValue ?? stat.value ?? '');
      });
      return {
        team: normalizeTeam(entry?.team),
        wins: parseNum(map.wins) ?? 0,
        losses: parseNum(map.losses) ?? 0,
        pct: map.winPercent || map.winningPercent || '',
        gb: map.gamesBehind || '',
        ppg: map.avgPointsFor || '',
        oppg: map.avgPointsAgainst || '',
        diff: map.differential || map.avgPointDifferential || '',
        streak: map.streak || '',
        last10: map['Last Ten Games'] || '',
      };
    });
    rows.sort((a, b) => {
      const pctA = a.wins + a.losses > 0 ? a.wins / (a.wins + a.losses) : 0;
      const pctB = b.wins + b.losses > 0 ? b.wins / (b.wins + b.losses) : 0;
      return pctB - pctA;
    });
    const leader = rows[0];
    rows.forEach((row) => {
      if (!row.gb && leader) {
        const gb = (leader.wins - row.wins + (row.losses - leader.losses)) / 2;
        row.gb = gb <= 0 ? '-' : gb.toFixed(1);
      }
      if (!row.pct) {
        const games = row.wins + row.losses;
        row.pct = games ? (row.wins / games).toFixed(3).replace(/^0/, '') : '.000';
      }
    });
    groups.push({ name: String(conf.name || conf.abbreviation || '').replace(' Conference', ''), rows });
  });
  return groups;
}

export function normalizeRoster(payload: any): RosterPlayer[] {
  return asArray(payload?.athletes)
    .map((athlete: any): RosterPlayer => ({
      id: String(athlete?.id || ''),
      name: String(athlete?.fullName || athlete?.displayName || ''),
      jersey: String(athlete?.jersey || ''),
      position: String(athlete?.position?.abbreviation || athlete?.position?.name || ''),
      height: String(athlete?.displayHeight || ''),
      weight: String(athlete?.displayWeight || ''),
      age: athlete?.age ? String(athlete.age) : '',
      experience: athlete?.experience?.years ? String(athlete.experience.years) : '',
      headshot: headshotFor(athlete?.id, athlete?.headshot?.href),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function pickSeasonRow(category: any, teamId?: string) {
  const rows = asArray(category?.statistics).filter((row: any) => row?.season?.year || row?.season?.displayName);
  if (!rows.length) return null;
  const maxYear = Math.max(...rows.map((row: any) => Number(row?.season?.year) || 0));
  const latest = rows.filter((row: any) => (Number(row?.season?.year) || 0) === maxYear);
  const teamMatch = teamId ? latest.find((row: any) => String(row?.teamId) === String(teamId)) : null;
  return teamMatch || latest[0];
}

function labelledRow(category: any, row: any): Record<string, string> {
  const map: Record<string, string> = {};
  const labels = asArray(category?.labels);
  const stats = asArray(row?.stats);
  labels.forEach((label: string, index: number) => {
    if (label && stats[index] !== undefined) map[label] = String(stats[index]);
  });
  return map;
}

const val = (map: Record<string, string>, key: string): number | null => parseNum(map[key]);

function divide(a: number | null, b: number | null, scale = 1): number | null {
  if (a === null || b === null || !b) return null;
  return (a / b) * scale;
}

export function computeStats(
  averages: Record<string, string>,
  totals: Record<string, string>,
  misc: Record<string, string>,
): ComputedStats {
  const gp = val(averages, 'GP');
  const min = val(averages, 'MIN');
  const fg = parseMade(totals['FG']);
  const tp = parseMade(totals['3PT']);
  const ft = parseMade(totals['FT']);
  const pts = val(totals, 'PTS');
  const totalMinutes = gp !== null && min !== null ? gp * min : null;

  const tsDenom = fg && ft ? 2 * (fg.att + 0.44 * ft.att) : null;
  const ts = pts !== null && tsDenom ? (pts / tsDenom) * 100 : null;
  const efg = fg && tp && fg.att ? ((fg.made + 0.5 * tp.made) / fg.att) * 100 : null;

  return {
    gp,
    gs: val(averages, 'GS'),
    min,
    pts: val(averages, 'PTS'),
    reb: val(averages, 'REB'),
    ast: val(averages, 'AST'),
    stl: val(averages, 'STL'),
    blk: val(averages, 'BLK'),
    to: val(averages, 'TO'),
    pf: val(averages, 'PF'),
    oreb: val(averages, 'OR'),
    dreb: val(averages, 'DR'),
    fgm: fg ? fg.made : null,
    fga: fg ? fg.att : null,
    tpm: tp ? tp.made : null,
    tpa: tp ? tp.att : null,
    ftm: ft ? ft.made : null,
    fta: ft ? ft.att : null,
    fgPct: val(averages, 'FG%'),
    tpPct: val(averages, '3P%'),
    ftPct: val(averages, 'FT%'),
    ts,
    efg,
    astTo: val(misc, 'AST/TO'),
    stlTo: val(misc, 'STL/TO'),
    scEff: val(misc, 'SC-EFF'),
    shEff: val(misc, 'SH-EFF'),
    pts36: divide(val(totals, 'PTS'), totalMinutes, 36),
    reb36: divide(val(totals, 'REB'), totalMinutes, 36),
    ast36: divide(val(totals, 'AST'), totalMinutes, 36),
    tpaRate: fg && tp ? divide(tp.att, fg.att, 100) : null,
    ftr: fg && ft ? divide(ft.att, fg.att, 100) : null,
    dd2: val(misc, 'DD2'),
    td3: val(misc, 'TD3'),
  };
}

export function normalizePlayerSeason(payload: any, teamId?: string): PlayerSeason | null {
  const categories = asArray(payload?.categories);
  const averagesCat = categories.find((c: any) => c?.name === 'averages');
  const totalsCat = categories.find((c: any) => c?.name === 'totals');
  const miscCat = categories.find((c: any) => c?.name === 'miscellaneous');
  const averagesRow = pickSeasonRow(averagesCat, teamId);
  if (!averagesRow) return null;
  const totalsRow = pickSeasonRow(totalsCat, teamId);
  const miscRow = pickSeasonRow(miscCat, teamId);
  const averages = labelledRow(averagesCat, averagesRow);
  const totals = labelledRow(totalsCat, totalsRow);
  const misc = labelledRow(miscCat, miscRow);
  return {
    seasonLabel: String(averagesRow?.season?.displayName || ''),
    teamId: String(averagesRow?.teamId || ''),
    averages,
    totals,
    misc,
    stats: computeStats(averages, totals, misc),
  };
}

export function normalizeBio(payload: any): Partial<PlayerBio> {
  const athlete = payload?.athlete;
  if (!athlete) return {};
  const draft = athlete?.draft;
  return {
    id: String(athlete.id || ''),
    name: String(athlete.displayName || athlete.fullName || ''),
    jersey: String(athlete.jersey || ''),
    position: String(athlete.position?.displayName || athlete.position?.abbreviation || ''),
    height: String(athlete.displayHeight || ''),
    weight: String(athlete.displayWeight || ''),
    age: athlete.age ? String(athlete.age) : '',
    college: String(athlete?.college?.name || athlete?.college || ''),
    draft: draft ? String(draft.displayText || (draft.year ? `${draft.year} · R${draft.round} P${draft.pick}` : '')) : '',
    experience: athlete?.experience?.years ? String(athlete.experience.years) : '',
    headshot: String(athlete?.headshot?.href || ''),
  };
}
