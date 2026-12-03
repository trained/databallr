export interface TeamInfo {
  id: string;
  abbr: string;
  name: string;
  location: string;
  color: string;
  altColor: string;
  logo: string;
}

export interface TeamSide extends TeamInfo {
  score: string;
  record: string;
  winner: boolean;
  linescores: number[];
}

export interface Leader {
  teamAbbr: string;
  name: string;
  value: string;
  label: string;
}

export interface GameCard {
  id: string;
  date: string;
  state: 'pre' | 'in' | 'post';
  detail: string;
  period: number;
  clock: string;
  away: TeamSide;
  home: TeamSide;
  venue: string;
  broadcast: string;
  note: string;
  leaders: Leader[];
}

export interface PlayerLine {
  id: string;
  name: string;
  shortName: string;
  headshot: string;
  jersey: string;
  position: string;
  starter: boolean;
  played: boolean;
  stats: string[];
}

export interface BoxTeam {
  team: TeamInfo;
  labels: string[];
  players: PlayerLine[];
}

export interface CompareRow {
  label: string;
  away: string;
  home: string;
  awayPct: number;
  homePct: number;
}

export interface StandingRow {
  team: TeamInfo;
  wins: number;
  losses: number;
  pct: string;
  gb: string;
  ppg: string;
  oppg: string;
  diff: string;
  streak: string;
  last10: string;
}

export interface ConfStandings {
  name: string;
  rows: StandingRow[];
}

export interface RosterPlayer {
  id: string;
  name: string;
  jersey: string;
  position: string;
  height: string;
  weight: string;
  age: string;
  experience: string;
  headshot: string;
}

export interface ComputedStats {
  gp: number | null;
  gs: number | null;
  min: number | null;
  pts: number | null;
  reb: number | null;
  ast: number | null;
  stl: number | null;
  blk: number | null;
  to: number | null;
  pf: number | null;
  oreb: number | null;
  dreb: number | null;
  fgm: number | null;
  fga: number | null;
  tpm: number | null;
  tpa: number | null;
  ftm: number | null;
  fta: number | null;
  fgPct: number | null;
  tpPct: number | null;
  ftPct: number | null;
  ts: number | null;
  efg: number | null;
  astTo: number | null;
  stlTo: number | null;
  scEff: number | null;
  shEff: number | null;
  pts36: number | null;
  reb36: number | null;
  ast36: number | null;
  tpaRate: number | null;
  ftr: number | null;
  dd2: number | null;
  td3: number | null;
}

export interface PlayerSeason {
  seasonLabel: string;
  teamId: string;
  averages: Record<string, string>;
  totals: Record<string, string>;
  misc: Record<string, string>;
  stats: ComputedStats;
}

export interface PlayerBio {
  id: string;
  name: string;
  jersey: string;
  position: string;
  height: string;
  weight: string;
  age: string;
  college: string;
  draft: string;
  experience: string;
  headshot: string;
}

export type ShotZone = 'paint' | 'mid' | 'three';

export interface Shot {
  id: string;
  x: number;
  y: number;
  made: boolean;
  three: boolean;
  /** 2 or 3 points attempted. */
  points: number;
  zone: ShotZone;
  teamId: string;
  period: number;
  /** Game clock at the attempt, e.g. "2:41". */
  clock: string;
  /** Play type from ESPN, e.g. "Driving Layup Shot". */
  shotType: string;
  /** Full play description, used as a fallback and for tooltips. */
  text: string;
  /** A made shot with an assist credited on the same play. */
  assisted: boolean;
  /** A missed shot that was blocked. */
  blocked: boolean;
  /** Primary athlete on the play (the shooter). */
  athleteId: string;
  athleteName: string;
}

export interface WinProbPoint {
  homePct: number;
  period: number;
  clock: string;
  awayScore: number;
  homeScore: number;
  /** The play ESPN attaches to this point, so a hover can say what moved it. */
  text: string;
}

export interface PlayRow {
  id: string;
  text: string;
  clock: string;
  period: number;
  awayScore: number;
  homeScore: number;
  scoring: boolean;
  teamId: string;
  /** The athlete ESPN credits with the play, when it names one. */
  playerId: string;
  /** ESPN's own label for the play, e.g. "Free Throw - 1 of 2". */
  kind: string;
  /** Points on the play, read from the score change rather than ESPN's scoreValue. */
  points: number;
  /** Consecutive scoring by the same team, ending on this play. */
  runPoints: number;
  runCount: number;
}

export interface MomentumFacts {
  awayBiggest: string;
  homeBiggest: string;
  leadChanges: string;
  awayLeadTime: string;
  homeLeadTime: string;
}

export interface InjuryRow {
  teamAbbr: string;
  name: string;
  position: string;
  status: string;
  detail: string;
}

export interface SeriesInfo {
  summary: string;
  score: string;
}

export interface TopPerformer {
  name: string;
  teamAbbr: string;
  points: string;
}

export interface ZoneStat {
  zone: ShotZone;
  made: number;
  att: number;
  pct: number | null;
}

export interface PlayerTarget {
  id: string;
  name: string;
  teamAbbr: string;
  teamId: string;
  teamColor: string;
  teamLogo: string;
  headshot: string;
  jersey: string;
  position: string;
  gameLine?: { labels: string[]; stats: string[] };
  /** The game the line came from, so the card can say whether it is live. */
  game?: { state: 'pre' | 'in' | 'post'; status: string; opponent: string };
  /** This game's field goal attempts, when opened from a live game. */
  shots?: Shot[];
}

export interface TeamFactors {
  teamId: string;
  abbr: string;
  color: string;
  pts: number;
  ortg: number;
  drtg: number;
  net: number;
  efg: number;
  ts: number;
  tovPct: number;
  orbPct: number;
  ftr: number;
  pace: number;
}

export interface ScoringRun {
  teamId: string;
  abbr: string;
  color: string;
  points: number;
  startClock: string;
  startPeriod: number;
  endClock: string;
  endPeriod: number;
  /** Game seconds from the run's first bucket to its last. */
  seconds?: number;
  /** Trips the run's team used to score those points. */
  possessions?: number;
  /** Opponent trips during the run that produced nothing. */
  stops?: number;
  /** Short names of the five on the floor for most of the run. */
  lineup?: string[];
  /** How much of the run that five actually played, 0-1: a run across a sub is
   * one group's majority, not a five that stayed out there. */
  lineupShare?: number;
}

export interface SeasonFactors {
  seasonLabel: string;
  /** core = ESPN advanced feed (rates and ranks); basic = counting stats only. */
  source: 'core' | 'basic';
  games: number;
  ortg: number;
  drtg: number | null;
  net: number | null;
  efg: number | null;
  tovPct: number | null;
  orbPct: number | null;
  ftr: number | null;
  pace: number | null;
  ranks: Partial<Record<'ortg' | 'drtg' | 'efg' | 'tovPct' | 'orbPct' | 'ftr' | 'pace', string>>;
}

export interface GamePulse {
  current: ScoringRun | null;
  biggest: ScoringRun | null;
  runs: ScoringRun[];
}

export type AlertKind = 'tip' | 'lead' | 'clutch' | 'run' | 'final';

export interface AlertItem {
  id: string;
  kind: AlertKind;
  gameId: string;
  label: string;
  title: string;
  body: string;
  color: string;
  at: number;
}

