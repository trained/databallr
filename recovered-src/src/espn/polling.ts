import { GameCard } from './types';

/** How often the panel checks whether a refresh is due, and the rate during live play. */
export const LIVE_INTERVAL = 15_000;
export const IDLE_INTERVAL = 5 * 60_000;
const TIPOFF_WINDOW = 10 * 60_000;
// A game can sit in "pre" well past its listed time when tip-off is delayed.
const LATE_TIPOFF_LIMIT = 6 * 60 * 60_000;

/** Fast while a game is live or about to start, slow when nothing can change soon. */
export function pollDelay(games: Pick<GameCard, 'state' | 'date'>[], now = Date.now()): number {
  let delay = IDLE_INTERVAL;
  for (const game of games) {
    if (game.state === 'in') return LIVE_INTERVAL;
    if (game.state !== 'pre') continue;
    const untilTip = Date.parse(game.date) - now;
    if (!Number.isFinite(untilTip) || untilTip < -LATE_TIPOFF_LIMIT) continue;
    delay = Math.min(delay, Math.max(LIVE_INTERVAL, untilTip - TIPOFF_WINDOW));
  }
  return delay;
}

/** One second of slack so timer jitter never pushes a due refresh to the following tick. */
export function isDue(lastRequest: number, delay: number, now = Date.now()): boolean {
  return now - lastRequest >= delay - 1000;
}
