const asArray = (value: any): any[] => (Array.isArray(value) ? value : []);

/**
 * Lineups are reconstructed, not fetched: ESPN sends starters on the box score
 * and every substitution as a play, so walking the log gives the five on the
 * floor, how long each unit played and what it did while it was out there.
 */

export interface LineupUnit {
  key: string;
  /** Player ids, in the order they were on the floor. */
  players: string[];
  /** Seconds this exact five shared the floor. */
  seconds: number;
  pointsFor: number;
  pointsAgainst: number;
  /** Possessions this five had on offence. */
  possessionsFor: number;
  /** Possessions it defended. */
  possessionsAgainst: number;
  stints: number;
}

export interface LineupRatings {
  off: number | null;
  def: number | null;
  net: number | null;
}

/**
 * Points per 100 possessions, the way lineup data is read. Raw plus/minus mixes
 * pace into the number: a five that played a fast stretch looks better than it
 * was, and 8 minutes of +4 means nothing without knowing how many trips.
 *
 * A two-possession stint rates out at 200, which is noise dressed as insight, so
 * with a baseline (its team's game rating) each side is padded with that many
 * average possessions. Databallr calls the same idea regression padding; the
 * numbers move toward what the team did the less of a sample a five has.
 */
export function lineupRatings(
  unit: Pick<LineupUnit, 'pointsFor' | 'pointsAgainst' | 'possessionsFor' | 'possessionsAgainst'>,
  baseline?: { off: number; def: number },
  pad = 8,
): LineupRatings {
  const padFor = baseline ? (pad * baseline.off) / 100 : 0;
  const padAgainst = baseline ? (pad * baseline.def) / 100 : 0;
  const padTrips = baseline ? pad : 0;
  const off =
    unit.possessionsFor > 0 ? (100 * (unit.pointsFor + padFor)) / (unit.possessionsFor + padTrips) : null;
  const def =
    unit.possessionsAgainst > 0 ? (100 * (unit.pointsAgainst + padAgainst)) / (unit.possessionsAgainst + padTrips) : null;
  return { off, def, net: off !== null && def !== null ? off - def : null };
}

export interface TeamLineups {
  teamId: string;
  abbr: string;
  units: LineupUnit[];
  /** The five on the floor at the end of the log. */
  current: string[];
  names: Record<string, string>;
}

const PERIOD_SECONDS = (period: number) => (period <= 4 ? 12 * 60 : 5 * 60);

/** Elapsed seconds where a period starts and ends, so a window can be clipped. */
export function periodBounds(period: number): { from: number; to: number } {
  const capped = Math.max(1, Math.min(Number(period) || 1, 9));
  let from = 0;
  for (let index = 1; index < capped; index += 1) from += PERIOD_SECONDS(index);
  return { from, to: from + PERIOD_SECONDS(capped) };
}

/** Elapsed game seconds, so a stint can be measured across quarters and OT. */
export function gameSecond(period: number, clock: string): number {
  const match = /^(\d+):(\d{1,2})$/.exec(String(clock || '').trim());
  const left = match ? Number(match[1]) * 60 + Number(match[2]) : 0;
  const capped = Math.max(1, Math.min(Number(period) || 1, 9));
  let base = 0;
  for (let index = 1; index < capped; index += 1) base += PERIOD_SECONDS(index);
  return base + Math.max(0, PERIOD_SECONDS(capped) - left);
}

const cleanName = (value: string) => String(value || '').replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase();

/** "Quentin Grimes enters the game for Matisse Thybulle" → who came on, who left. */
function subPair(play: any, idByName: Map<string, string>): { inId: string; outId: string } | null {
  const parts = asArray(play?.participants);
  const fallbackIn = String(parts[0]?.athlete?.id || '');
  const fallbackOut = String(parts[1]?.athlete?.id || '');
  const match = /(.+?) enters the game for (.+)$/i.exec(String(play?.text || ''));
  if (match) {
    const inId = idByName.get(cleanName(match[1]));
    const outId = idByName.get(cleanName(match[2]));
    if (inId && outId) return { inId, outId };
  }
  return fallbackIn && fallbackOut ? { inId: fallbackIn, outId: fallbackOut } : null;
}

interface TeamState {
  teamId: string;
  abbr: string;
  onCourt: string[];
  currentKey: string;
  startSecond: number;
  units: Map<string, LineupUnit>;
}

export function buildLineups(payload: any, period?: number): TeamLineups[] {
  const box: any[] = asArray(payload?.boxscore?.players);
  const plays: any[] = asArray(payload?.plays);
  if (box.length < 2 || plays.length < 2) return [];

  // A window counts only what happened inside it: stints are clipped to the
  // period's edges, and plays are filtered by their own period so a buzzer
  // bucket at 0:00 belongs to the quarter it ended, not the next one.
  const window = period ? periodBounds(period) : null;
  const clip = (second: number) => (window ? Math.max(window.from, Math.min(second, window.to)) : second);
  const inWindow = (play: any) => !window || Number(play?.period?.number) === Number(period);

  const namesById: Record<string, string> = {};
  const idByName = new Map<string, string>();
  const states = new Map<string, TeamState>();

  box.forEach((entry: any) => {
    const teamId = String(entry?.team?.id || '');
    if (!teamId) return;
    const athletes: any[] = asArray(asArray(entry?.statistics)[0]?.athletes).filter(
      (row: any) => row?.athlete?.id && !row?.didNotPlay,
    );
    athletes.forEach((row: any) => {
      const id = String(row.athlete.id);
      const short = String(row.athlete.shortName || row.athlete.displayName || '');
      const full = String(row.athlete.displayName || row.athlete.shortName || '');
      namesById[id] = short;
      if (short) idByName.set(cleanName(short), id);
      if (full) idByName.set(cleanName(full), id);
    });
    const starterIds = athletes.filter((row: any) => row?.starter).map((row: any) => String(row.athlete.id));
    const rest = athletes.map((row: any) => String(row.athlete.id)).filter((id) => !starterIds.includes(id));
    const onCourt = [...starterIds, ...rest].slice(0, 5);
    if (onCourt.length < 5) return;
    const key = [...onCourt].sort().join('|');
    states.set(teamId, {
      teamId,
      abbr: String(entry?.team?.abbreviation || '').toUpperCase(),
      onCourt,
      currentKey: key,
      startSecond: 0,
      units: new Map([
        [
          key,
          {
            key,
            players: onCourt,
            seconds: 0,
            pointsFor: 0,
            pointsAgainst: 0,
            possessionsFor: 0,
            possessionsAgainst: 0,
            stints: 1,
          },
        ],
      ]),
    });
  });

  if (states.size < 2) return [];

  let lastSecond = 0;

  plays.forEach((play: any) => {
    const second = gameSecond(play?.period?.number, play?.clock?.displayValue);
    lastSecond = Math.max(lastSecond, second);

    const scoring = Boolean(play?.scoringPlay) && Number(play?.scoreValue) > 0 && inWindow(play);
    if (scoring) {
      const points = Number(play.scoreValue);
      const scorerId = String(play?.team?.id || '');
      states.forEach((state) => {
        const unit = state.units.get(state.currentKey);
        if (!unit) return;
        if (state.teamId === scorerId) unit.pointsFor += points;
        else unit.pointsAgainst += points;
      });
    }

    // Possessions are estimated the way a box score does it: a shot attempt or a
    // turnover ends a trip, a free throw counts 0.44, and an offensive rebound
    // un-ends it. Without that last term a putback counted as two trips and every
    // team ran 10–18% hot against ESPN's own totals.
    const typeText = String(play?.type?.text || '');
    const attempt = Number(play?.pointsAttempted) || 0;
    // ESPN's own OREB total counts player rebounds only; a "team rebound" is a
    // dead ball and never creates a second shot, so subtracting it undershoots.
    const offensiveRebound =
      /offensive rebound/i.test(typeText) && !/team rebound/i.test(String(play?.text || ''));
    const possession = /free throw/i.test(typeText)
      ? 0.44
      : /turnover/i.test(typeText) || (Boolean(play?.shootingPlay) && attempt >= 1 && attempt <= 3)
        ? 1
        : 0;
    const trip = offensiveRebound ? -1 : possession;
    if (trip !== 0 && inWindow(play)) {
      const offenceId = String(play?.team?.id || '');
      states.forEach((state) => {
        const unit = state.units.get(state.currentKey);
        if (!unit) return;
        if (state.teamId === offenceId) unit.possessionsFor += trip;
        else unit.possessionsAgainst += trip;
      });
    }

    const isSub = /substitut/i.test(String(play?.type?.text || '')) || /enters the game for/i.test(String(play?.text || ''));
    if (!isSub) return;
    const state = states.get(String(play?.team?.id || ''));
    if (!state) return;
    const pair = subPair(play, idByName);
    if (!pair) return;
    // A sub that names someone already on the floor, or takes off someone who is
    // not out there, means the log drifted: leave the five alone rather than
    // inventing a four-man lineup.
    if (state.onCourt.includes(pair.inId) || !state.onCourt.includes(pair.outId)) return;

    const unit = state.units.get(state.currentKey);
    if (unit) unit.seconds += Math.max(0, clip(second) - clip(state.startSecond));

    state.onCourt = state.onCourt.map((id) => (id === pair.outId ? pair.inId : id));
    state.startSecond = second;
    const key = [...state.onCourt].sort().join('|');
    state.currentKey = key;
    const next = state.units.get(key);
    if (next) next.stints += 1;
    else
      state.units.set(key, {
        key,
        players: [...state.onCourt],
        seconds: 0,
        pointsFor: 0,
        pointsAgainst: 0,
        possessionsFor: 0,
        possessionsAgainst: 0,
        stints: 1,
      });
  });

  states.forEach((state) => {
    const unit = state.units.get(state.currentKey);
    if (unit) unit.seconds += Math.max(0, clip(lastSecond) - clip(state.startSecond));
  });

  return [...states.values()].map((state) => ({
    teamId: state.teamId,
    abbr: state.abbr,
    units: [...state.units.values()].sort((a, b) => b.seconds - a.seconds),
    current: [...state.onCourt],
    names: { ...namesById },
  }));
}
