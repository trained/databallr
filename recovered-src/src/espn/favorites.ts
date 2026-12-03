import { useCallback, useEffect, useState } from 'react';
import { teamLogoFor } from './client';
import { GameCard } from './types';

export const FAVORITES_KEY = 'sideline.favorites.v1';
export const MAX_FAVORITES = 5;

export interface FavoriteTeam {
  id: string;
  abbr: string;
  name: string;
  logo: string;
  color: string;
}

export interface FavoriteNextGame {
  id: string;
  date: string;
  state: 'pre' | 'in' | 'post';
  home: boolean;
  opponentAbbr: string;
  opponentName: string;
  opponentLogo: string;
  period: number;
  clock: string;
  detail: string;
  teamScore: string;
  opponentScore: string;
}

function storage(): any {
  try {
    return (globalThis as any).chrome?.storage?.local;
  } catch {
    return null;
  }
}

function sanitize(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id): id is string => typeof id === 'string'))].slice(0, MAX_FAVORITES);
}

/** Keeps the order the teams were added in, capped so schedule lookups stay cheap. */
export function useFavorites() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    try {
      storage()?.get(FAVORITES_KEY, (result: any) => {
        if (!cancelled) setIds(sanitize(result?.[FAVORITES_KEY]));
      });
    } catch {
      // No storage access: favorites stay in memory for this session.
    }
    const chromeApi = (globalThis as any).chrome;
    const listener = (changes: any, area: string) => {
      if (area === 'local' && changes?.[FAVORITES_KEY]) {
        setIds(sanitize(changes[FAVORITES_KEY].newValue));
      }
    };
    try {
      chromeApi?.storage?.onChanged?.addListener(listener);
    } catch {
      // no-op
    }
    return () => {
      cancelled = true;
      try {
        chromeApi?.storage?.onChanged?.removeListener(listener);
      } catch {
        // no-op
      }
    };
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setIds((current) => {
      let next: string[];
      if (current.includes(id)) {
        next = current.filter((entry) => entry !== id);
      } else if (current.length >= MAX_FAVORITES) {
        return current;
      } else {
        next = [...current, id];
      }
      try {
        storage()?.set({ [FAVORITES_KEY]: next });
      } catch {
        // Ignore write failures; the toggle still works for this session.
      }
      return next;
    });
  }, []);

  const clearFavorites = useCallback(() => {
    setIds([]);
    try {
      storage()?.set({ [FAVORITES_KEY]: [] });
    } catch {
      // no-op
    }
  }, []);

  return { ids, toggleFavorite, clearFavorites };
}

/**
 * Favorite teams first, everything else in the order the board arrived. The
 * sort is stable, so nothing else about the list moves.
 */
export function pinFavoriteGames(games: GameCard[], favoriteIds: string[]): GameCard[] {
  if (!favoriteIds.length) return games;
  const favorites = new Set(favoriteIds);
  const isFavorite = (game: GameCard) => favorites.has(game.away.id) || favorites.has(game.home.id);
  return [...games].sort((a, b) => Number(isFavorite(b)) - Number(isFavorite(a)));
}

function colorOf(team: any): string {
  const raw = String(team?.color || '').replace('#', '').trim();
  return /^[0-9a-fA-F]{6}$/.test(raw) ? `#${raw}` : '#ffd966';
}

/** ESPN team directory, flattened to what the tracker needs. */
export function normalizeFavoriteTeams(payload: any): FavoriteTeam[] {
  const entries = payload?.sports?.[0]?.leagues?.[0]?.teams;
  if (!Array.isArray(entries)) return [];
  return entries
    .map((entry: any) => entry?.team)
    .filter(Boolean)
    .map((team: any) => {
      const abbr = String(team.abbreviation || team.shortDisplayName || '').toUpperCase();
      return {
        id: String(team.id || ''),
        abbr,
        name: String(team.displayName || team.name || abbr),
        logo: teamLogoFor(team),
        color: colorOf(team),
      };
    })
    .filter((team) => team.id && team.abbr)
    .sort((a, b) => a.name.localeCompare(b.name));
}

const scoreOf = (competitor: any): string => {
  const value = competitor?.score?.displayValue ?? competitor?.score;
  return value === undefined || value === null ? '' : String(value);
};

/**
 * The first unplayed or in-progress game on a team's schedule. A finished game
 * is skipped; a game that started in the last six hours is kept so the card can
 * show a live score instead of jumping ahead to the next date.
 */
export function nextGameFromSchedule(payload: any, teamId: string): FavoriteNextGame | null {
  const events = Array.isArray(payload?.events) ? payload.events : [];
  const cutoff = Date.now() - 6 * 60 * 60 * 1000;
  const candidates = events
    .filter((event: any) => {
      const start = Date.parse(String(event?.date || ''));
      if (!Number.isFinite(start) || start < cutoff) return false;
      const state = event?.competitions?.[0]?.status?.type?.state;
      return state !== 'post';
    })
    .sort((a: any, b: any) => Date.parse(String(a.date)) - Date.parse(String(b.date)));

  const event = candidates[0];
  const competition = event?.competitions?.[0];
  const competitors = Array.isArray(competition?.competitors) ? competition.competitors : [];
  const us = competitors.find((entry: any) => String(entry?.team?.id) === String(teamId));
  if (!event || !us) return null;
  const opponent = competitors.find((entry: any) => entry !== us) || competitors[0];
  const status = competition?.status || {};
  const state = status?.type?.state === 'in' ? 'in' : 'pre';

  return {
    id: String(event.id || ''),
    date: String(event.date || ''),
    state,
    home: us.homeAway === 'home',
    opponentAbbr: String(opponent?.team?.abbreviation || 'TBD').toUpperCase(),
    opponentName: String(opponent?.team?.displayName || opponent?.team?.name || 'TBD'),
    opponentLogo: teamLogoFor(opponent?.team),
    period: Number(status.period || 0),
    clock: String(status.displayClock || ''),
    detail: String(status?.type?.shortDetail || status?.type?.detail || ''),
    teamScore: scoreOf(us),
    opponentScore: scoreOf(opponent),
  };
}
