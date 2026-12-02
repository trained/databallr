import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { AlertItem, AlertKind, GameCard } from './types';

const STORE_KEY = 'sideline.follows.v1';
export const ALERT_PREFS_KEY = 'sideline.alerts.v1';

export const ALERT_META: { kind: AlertKind; label: string; hint: string }[] = [
  { kind: 'tip', label: 'Tip-off', hint: 'A followed game starts.' },
  { kind: 'lead', label: 'Lead changes', hint: 'The lead flips in a followed game.' },
  { kind: 'clutch', label: 'Clutch', hint: 'Five-point game or closer, last five minutes.' },
  { kind: 'run', label: 'Scoring runs', hint: 'A followed team puts together a 6-0 run.' },
  { kind: 'final', label: 'Final', hint: 'Winner and final score.' },
];

export const DEFAULT_ALERT_PREFS: Record<AlertKind, boolean> = {
  tip: true,
  lead: true,
  clutch: true,
  run: true,
  final: true,
};

const PREVIEW_COPY: Record<AlertKind, { label: string; title: string; body: string }> = {
  tip: { label: 'TIP-OFF', title: 'NYK @ BOS', body: 'The game is underway.' },
  lead: { label: 'LEAD CHANGE', title: 'CLE take the lead', body: 'IND 92–94 CLE' },
  clutch: { label: 'CLUTCH', title: 'Five-point game, under five to play', body: 'IND 92–94 CLE' },
  run: { label: 'SCORING RUN', title: 'CLE 8–0 run', body: 'IND 92–94 CLE · 4th 2:41' },
  final: { label: 'FINAL', title: 'IND 107–124 CLE', body: 'CLE wins.' },
};

function storage(): any {
  try {
    return (globalThis as any).chrome?.storage?.local;
  } catch {
    return null;
  }
}

function normalizePrefs(value: unknown): Record<AlertKind, boolean> {
  const next = { ...DEFAULT_ALERT_PREFS };
  if (value && typeof value === 'object') {
    (Object.keys(DEFAULT_ALERT_PREFS) as AlertKind[]).forEach((kind) => {
      const entry = (value as Record<string, unknown>)[kind];
      if (typeof entry === 'boolean') next[kind] = entry;
    });
  }
  return next;
}

/** Alert switches, shared live between the side panel and the settings page. */
export function useAlertPrefs() {
  const [prefs, setPrefs] = useState<Record<AlertKind, boolean>>(DEFAULT_ALERT_PREFS);

  useEffect(() => {
    let cancelled = false;
    try {
      storage()?.get(ALERT_PREFS_KEY, (result: any) => {
        if (!cancelled) setPrefs(normalizePrefs(result?.[ALERT_PREFS_KEY]));
      });
    } catch {
      // Storage unavailable: defaults apply.
    }
    const chromeApi = (globalThis as any).chrome;
    const listener = (changes: any, area: string) => {
      if (area === 'local' && changes?.[ALERT_PREFS_KEY]) {
        setPrefs(normalizePrefs(changes[ALERT_PREFS_KEY].newValue));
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

  const toggle = useCallback((kind: AlertKind) => {
    setPrefs((current) => {
      const next = { ...current, [kind]: !current[kind] };
      try {
        storage()?.set({ [ALERT_PREFS_KEY]: next });
      } catch {
        // Keep the in-session value.
      }
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setPrefs(DEFAULT_ALERT_PREFS);
    try {
      storage()?.set({ [ALERT_PREFS_KEY]: DEFAULT_ALERT_PREFS });
    } catch {
      // no-op
    }
  }, []);

  return { prefs, toggle, reset };
}

/** Followed games live in chrome.storage.local; the panel works without it too. */
export function useFollows(): { follows: Set<string>; toggleFollow: (id: string) => void } {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    try {
      storage()?.get(STORE_KEY, (result: any) => {
        const value = result?.[STORE_KEY];
        if (!cancelled && Array.isArray(value)) {
          setIds(value.filter((entry: unknown) => typeof entry === 'string'));
        }
      });
    } catch {
      // No storage access: follows stay in memory for this session.
    }
    const chromeApi = (globalThis as any).chrome;
    const listener = (changes: any, area: string) => {
      if (area === 'local' && changes?.[STORE_KEY] && Array.isArray(changes[STORE_KEY].newValue)) {
        setIds(changes[STORE_KEY].newValue.filter((entry: unknown) => typeof entry === 'string'));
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

  const toggleFollow = useCallback((id: string) => {
    setIds((current) => {
      const next = current.includes(id) ? current.filter((value) => value !== id) : [...current, id];
      try {
        storage()?.set({ [STORE_KEY]: next });
      } catch {
        // Ignore write failures; the toggle still works for this session.
      }
      return next;
    });
  }, []);

  const follows = useMemo(() => new Set(ids), [ids]);
  return { follows, toggleFollow };
}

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

/**
 * Alerts are derived from scoreboard deltas between polls, so they only fire
 * for followed games and only on real state changes.
 */
export function useGameAlerts(
  games: GameCard[],
  follows: Set<string>,
  prefs: Record<AlertKind, boolean> = DEFAULT_ALERT_PREFS,
): { items: AlertItem[]; dismiss: (id: string) => void } {
  const [items, setItems] = useState<AlertItem[]>([]);
  const previous = useRef(new Map<string, AlertSnapshot>());
  const fired = useRef(new Set<string>());

  useEffect(() => {
    if (!follows.size) {
      previous.current.clear();
      fired.current.clear();
      return;
    }
    if (fired.current.size > 800) fired.current.clear();
    const { next, fresh } = computeAlerts(previous.current, games, follows, fired.current, prefs);
    previous.current = next;
    if (fresh.length) setItems((current) => [...fresh, ...current].slice(0, 3));
  }, [games, follows, prefs]);

  const dismiss = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  return { items, dismiss };
}

export function previewAlert(kind: AlertKind, color = 'cc0000'): AlertItem {
  const copy = PREVIEW_COPY[kind];
  return {
    id: `preview-${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind,
    gameId: 'preview',
    label: copy.label,
    title: copy.title,
    body: copy.body,
    color,
    at: Date.now(),
  };
}

function Toast({
  item,
  onOpen,
  onDismiss,
}: {
  item: AlertItem;
  onOpen: (gameId: string) => void;
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(item.id), 9000);
    return () => window.clearTimeout(timer);
  }, [item.id, onDismiss]);

  return (
    <div className={`e-toast is-${item.kind}`} style={{ ['--e-toast-color' as any]: item.color }}>
      <span className="e-toast-stripe" />
      <button className="e-toast-body" onClick={() => onOpen(item.gameId)} type="button">
        <span className="e-toast-label">{item.label}</span>
        <span className="e-toast-title">{item.title}</span>
        <span className="e-toast-text">{item.body}</span>
      </button>
      <button className="e-toast-close" onClick={() => onDismiss(item.id)} type="button" aria-label="Dismiss alert">
        <X size={12} />
      </button>
    </div>
  );
}

export function ToastStack({
  items,
  onOpen,
  onDismiss,
}: {
  items: AlertItem[];
  onOpen: (gameId: string) => void;
  onDismiss: (id: string) => void;
}) {
  if (!items.length) return null;

  return (
    <div className="e-toasts" role="status" aria-live="polite">
      {items.map((item) => (
        <Toast key={item.id} item={item} onOpen={onOpen} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
