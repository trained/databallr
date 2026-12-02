import { useEffect, useRef, useState } from 'react';
import { ENDPOINTS, TTL, addDays, espnJson, ymd } from './client';
import { normalizeScoreboard } from './normalize';
import { LIVE_INTERVAL, isDue, pollDelay } from './polling';
import { GameCard } from './types';

/**
 * Scoreboard feed for alerts, independent of whichever screen or date is open.
 * It reads yesterday as well as today so a game that runs past midnight is not lost.
 */
export function useAlertFeed(follows: Set<string>, autoRefresh: boolean, refreshToken: number): GameCard[] {
  const [games, setGames] = useState<GameCard[]>([]);
  // A string key: a new Set with the same ids must not restart the feed.
  const followKey = [...follows].sort().join(',');
  const yesterdayOpen = useRef(true);

  useEffect(() => {
    if (!followKey) {
      setGames([]);
      return;
    }
    const followed = new Set(followKey.split(','));
    let cancelled = false;
    let lastRequest = 0;
    let delay = LIVE_INTERVAL;
    yesterdayOpen.current = true;

    const load = () => {
      lastRequest = Date.now();
      const today = new Date();
      Promise.all([
        espnJson(
          ENDPOINTS.scoreboard(ymd(addDays(today, -1))),
          // Once nothing followed is still open yesterday, it rarely needs refetching.
          yesterdayOpen.current ? TTL.scoreboard : TTL.recent,
        ),
        espnJson(ENDPOINTS.scoreboard(ymd(today)), TTL.scoreboard),
      ])
        .then(([previousPayload, todayPayload]) => {
          if (cancelled) return;
          const previous = normalizeScoreboard(previousPayload);
          const merged = new Map([...previous, ...normalizeScoreboard(todayPayload)].map((game) => [game.id, game]));
          const board = [...merged.values()];
          yesterdayOpen.current = previous.some((game) => followed.has(game.id) && game.state !== 'post');
          delay = pollDelay(board.filter((game) => followed.has(game.id)));
          setGames(board);
        })
        .catch(() => {
          delay = LIVE_INTERVAL; // Retry on the next tick.
        });
    };

    load();
    if (!autoRefresh) {
      return () => {
        cancelled = true;
      };
    }
    const id = window.setInterval(() => {
      if (!document.hidden && isDue(lastRequest, delay)) load();
    }, LIVE_INTERVAL);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [followKey, autoRefresh, refreshToken]);

  return games;
}
