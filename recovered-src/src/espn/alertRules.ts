import { AlertItem, AlertKind, GameCard } from './types';

export const DEFAULT_ALERT_PREFS: Record<AlertKind, boolean> = {
  tip: true,
  lead: true,
  clutch: true,
  run: true,
  final: true,
};

const clockSeconds = (clock: string): number => {
  const match = String(clock || '').match(/(\d+):(\d+)/);
  if (!match) return 0;
  return Number(match[1]) * 60 + Number(match[2]);
};

export interface AlertSnapshot {
  leader: string | null;
  state: string;
  clutch: boolean;
  away: number;
  home: number;
  runTeam: 'away' | 'home' | null;
  runPoints: number;
}

/**
 * Pure diff of two scoreboard snapshots — the hook only stores the result.
 * Every kind is gated by the user's alert preferences.
 */
export function computeAlerts(
  previous: Map<string, AlertSnapshot>,
  games: GameCard[],
  follows: Set<string>,
  fired: Set<string>,
  prefs: Record<AlertKind, boolean> = DEFAULT_ALERT_PREFS,
): { next: Map<string, AlertSnapshot>; fresh: AlertItem[] } {
  const next = new Map<string, AlertSnapshot>();
  const fresh: AlertItem[] = [];
  let sequence = 0;

  games.forEach((game) => {
    const before = previous.get(game.id);
    const awayScore = Number(game.away.score) || 0;
    const homeScore = Number(game.home.score) || 0;
    const diff = homeScore - awayScore;
    const leader = diff > 0 ? game.home.abbr : diff < 0 ? game.away.abbr : null;
    const clutch =
      game.state === 'in' && game.period >= 4 && Math.abs(diff) <= 5 && clockSeconds(game.clock) <= 300;

    const push = (kind: AlertKind, label: string, title: string, body: string, dedupe: string) => {
      if (!prefs[kind]) return;
      const key = `${game.id}:${dedupe}`;
      if (fired.has(key)) return;
      fired.add(key);
      fresh.push({
        id: `${game.id}-${dedupe}-${sequence++}`,
        kind,
        gameId: game.id,
        label,
        title,
        body,
        color: (diff >= 0 ? game.home : game.away).color,
        at: Date.now(),
      });
    };

    let runTeam: 'away' | 'home' | null = before?.runTeam ?? null;
    let runPoints = before?.runPoints ?? 0;

    // Runs only accumulate during live play, so a pre-game snapshot cannot
    // turn the opening basket into an 8-0 run alert.
    if (before && before.state === 'in' && game.state === 'in') {
      const awayDelta = awayScore - before.away;
      const homeDelta = homeScore - before.home;

      if (awayDelta > 0 || homeDelta > 0) {
        // A poll can span several baskets; credit the larger jump to its side.
        const side: 'away' | 'home' = homeDelta >= awayDelta ? 'home' : 'away';
        const gained = side === 'home' ? homeDelta : awayDelta;
        if (side === runTeam) runPoints += gained;
        else {
          runTeam = side;
          runPoints = gained;
        }
      } else if (awayDelta < 0 || homeDelta < 0) {
        runTeam = null;
        runPoints = 0;
      }
    }

    if (follows.has(game.id) && before) {
      const scoreline = `${game.away.abbr} ${game.away.score}–${game.home.score} ${game.home.abbr}`;
      if (before.state === 'pre' && game.state === 'in') {
        push('tip', 'TIP-OFF', `${game.away.abbr} @ ${game.home.abbr}`, 'The game is underway.', 'tip');
      }
      if (before.state === 'in' && game.state === 'post') {
        push('final', 'FINAL', scoreline, `${game.away.winner ? game.away.abbr : game.home.abbr} wins.`, 'final');
      }
      if (before.state === 'in' && game.state === 'in') {
        if (leader && before.leader && leader !== before.leader) {
          push('lead', 'LEAD CHANGE', `${leader} take the lead`, scoreline, `lead-${leader}-${game.clock}`);
        }
        if (clutch && !before.clutch) {
          push('clutch', 'CLUTCH', 'Five-point game, under five to play', scoreline, `clutch-${game.period}`);
        }
      }
      if (runPoints >= 6 && runTeam && game.state === 'in') {
        const team = runTeam === 'home' ? game.home : game.away;
        push(
          'run',
          'SCORING RUN',
          `${team.abbr} ${runPoints}–0 run`,
          `${scoreline} · Q${game.period} ${game.clock}`,
          `run-${runTeam}-${game.period}`,
        );
      }
    }

    next.set(game.id, {
      leader,
      state: game.state,
      clutch,
      away: awayScore,
      home: homeScore,
      runTeam,
      runPoints,
    });
  });

  return { next, fresh };
}
