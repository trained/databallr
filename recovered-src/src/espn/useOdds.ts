import { useEffect, useRef, useState } from 'react';
import { HttpError, TTL, requestJson } from './client';
import {
  BoardLine,
  ExchangeQuote,
  LineMove,
  ODDS_ENDPOINTS,
  OddsQuote,
  dkBoardFrom,
  kalshiTicker,
  normalizeCoreOdds,
  normalizeDkEvent,
  normalizeFanDuel,
  normalizeKalshi,
  normalizePoly,
  polySlug,
} from './odds';
import { GameCard } from './types';
import { usePanelPrefs } from './panelPrefs';

/**
 * Secondary books and prediction markets. Scores render first: this hook fills
 * in after mount and never blocks the scoreboard. Odds cache for 60s and pause
 * while the panel is hidden.
 */
export function useGameMarkets(card: GameCard | null) {
  const [dkQuote, setDkQuote] = useState<OddsQuote | null>(null);
  const [bookQuotes, setBookQuotes] = useState<OddsQuote[]>([]);
  const [fdQuote, setFdQuote] = useState<OddsQuote | null>(null);
  const [moves, setMoves] = useState<LineMove[]>([]);
  const [markets, setMarkets] = useState<ExchangeQuote[]>([]);
  const [loading, setLoading] = useState(false);
  const [delayed, setDelayed] = useState(false);
  const { autoRefresh } = usePanelPrefs();
  const cardId = card?.id || '';

  useEffect(() => {
    if (!card) return;
    let cancelled = false;
    setLoading(true);
    setDelayed(false);

    const load = () => {
      const now = Date.now();
      const dk = requestJson(ODDS_ENDPOINTS.dkLeague, TTL.odds)
        .then((payload) => normalizeDkEvent(payload, card, now))
        .catch((error) => {
          if (!cancelled && error instanceof HttpError && error.delayed) setDelayed(true);
          return null;
        });
      // Once a game is final its exchange contracts are settled at 0/1, which is
      // an outcome rather than a market, so we stop asking for them.
      const settled = card.state === 'post';
      const kalshi = settled
        ? Promise.resolve(null)
        : requestJson(ODDS_ENDPOINTS.kalshiEvent(kalshiTicker(card)), TTL.odds)
            .then((payload) => normalizeKalshi(payload, card, now))
            .catch(() => null);
      const poly = settled
        ? Promise.resolve(null)
        : requestJson(ODDS_ENDPOINTS.polyEvent(polySlug(card)), TTL.odds)
            .then((payload) => normalizePoly(payload, card, now))
            .catch(() => null);
      // Open/current lines per book; also the widest list of books ESPN carries.
      const core = requestJson(ODDS_ENDPOINTS.coreOdds(card.id), TTL.odds)
        .then((payload) => normalizeCoreOdds(payload?.items, now))
        .catch(() => null);

      // FanDuel answers with its whole NBA page (a few megabytes), so it fills
      // in on its own and never holds up the books that already arrived.
      requestJson(ODDS_ENDPOINTS.fanduelNba, 10 * 60_000)
        .then((payload) => {
          if (!cancelled) setFdQuote(normalizeFanDuel(payload, card, Date.now()));
        })
        .catch(() => {
          if (!cancelled) setFdQuote(null);
        });

      Promise.all([dk, kalshi, poly, core])
        .then(([dkResult, kalshiQuote, polyQuote, coreResult]) => {
          if (cancelled) return;
          setDkQuote(dkResult);
          setBookQuotes(coreResult?.quotes || []);
          setMoves(coreResult?.moves || []);
          setMarkets([kalshiQuote, polyQuote].filter(Boolean) as ExchangeQuote[]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    load();
    const interval = window.setInterval(() => {
      if (!document.hidden && autoRefresh) load();
    }, TTL.odds);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
    // card.state: a game that tips off or ends must stop being treated as it was.
  }, [cardId, card?.state, autoRefresh]);

  return { dkQuote, fdQuote, bookQuotes, moves, markets, loading, delayed };
}

/** Inline spread/total for the scores list, sourced from one DraftKings league call. */
export function useBoardLines(enabled = true) {
  const [lines, setLines] = useState<Record<string, BoardLine>>({});
  const { autoRefresh } = usePanelPrefs();
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    if (!enabled) {
      return () => {
        alive.current = false;
      };
    }
    const load = () => {
      requestJson(ODDS_ENDPOINTS.dkLeague, TTL.odds)
        .then((payload) => {
          if (alive.current) setLines(dkBoardFrom(payload));
        })
        .catch(() => {
          // A blocked or unavailable book just means no inline line.
        });
    };
    load();
    const interval = window.setInterval(() => {
      if (!document.hidden && autoRefresh) load();
    }, TTL.odds);
    return () => {
      alive.current = false;
      window.clearInterval(interval);
    };
  }, [enabled, autoRefresh]);

  return lines;
}
