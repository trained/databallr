import { PlayerLine } from './types';

export type SortState = { column: string; dir: 'desc' | 'asc' } | null;

/**
 * Minutes read as a clock, shooting as made-attempted, everything else as a
 * plain number: in every case the first number is the one worth sorting by.
 */
export function statValue(raw: string | undefined): number | null {
  const text = String(raw ?? '').trim();
  if (!text) return null;
  const clock = /^(\d+):(\d{2})$/.exec(text);
  if (clock) return Number(clock[1]) + Number(clock[2]) / 60;
  const split = /^(\d+)-(\d+)$/.exec(text);
  if (split) return Number(split[1]);
  const leading = /^[-+\u2212]?\d+(?:\.\d+)?/.exec(text);
  if (!leading) return null;
  const value = Number(leading[0].replace('\u2212', '-'));
  return Number.isFinite(value) ? value : null;
}

export function sortPlayers(players: PlayerLine[], labels: string[], sort: SortState): PlayerLine[] {
  if (!sort) return players;
  const index = labels.indexOf(sort.column);
  if (index < 0) return players;
  const value = (player: PlayerLine) => statValue(player.stats[index]);
  return [...players].sort((a, b) => {
    // Anyone who did not play stays at the bottom whichever way the column runs.
    if (a.played !== b.played) return a.played ? -1 : 1;
    const left = value(a);
    const right = value(b);
    if (left === null && right === null) return 0;
    if (left === null) return 1;
    if (right === null) return -1;
    return sort.dir === 'desc' ? right - left : left - right;
  });
}
