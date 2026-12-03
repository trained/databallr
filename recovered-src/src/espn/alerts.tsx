import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flag, Flame, Play, TrendingUp, X, Zap } from 'lucide-react';
import { AlertItem, AlertKind, GameCard } from './types';
import { playAlertSound } from './sound';
import { AlertSnapshot, DEFAULT_ALERT_PREFS, computeAlerts } from './alertRules';
import { teamInkOnLight } from './shotColor';

const STORE_KEY = 'sideline.follows.v1';
export const ALERT_PREFS_KEY = 'sideline.alerts.v1';

const KIND_ICONS: Record<AlertKind, typeof Flag> = {
  tip: Play,
  lead: TrendingUp,
  clutch: Flame,
  run: Zap,
  final: Flag,
};

export const ALERT_META: { kind: AlertKind; label: string; hint: string }[] = [
  { kind: 'tip', label: 'Tip-off', hint: 'A followed game starts.' },
  { kind: 'lead', label: 'Lead changes', hint: 'The lead flips in a followed game.' },
  { kind: 'clutch', label: 'Clutch', hint: 'Five-point game or closer, last five minutes.' },
  { kind: 'run', label: 'Scoring runs', hint: 'A followed team puts together a 6-0 run.' },
  { kind: 'final', label: 'Final', hint: 'Winner and final score.' },
];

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

export function previewAlert(kind: AlertKind, color = '#cc0000'): AlertItem {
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

  const Icon = KIND_ICONS[item.kind] || Flag;

  return (
    <div className={`e-toast is-${item.kind}`} style={{ ['--e-toast-color' as any]: teamInkOnLight(item.color) }}>
      <span className="e-toast-stripe" />
      <span className="e-toast-icon" aria-hidden="true">
        <Icon size={15} />
      </span>
      <button className="e-toast-body" onClick={() => onOpen(item.gameId)} type="button">
        <span className="e-toast-label">{item.label}</span>
        <span className="e-toast-title">{item.title}</span>
        <span className="e-toast-text">{item.body}</span>
      </button>
      <button className="e-toast-close" onClick={() => onDismiss(item.id)} type="button" aria-label="Dismiss alert">
        <X size={13} />
      </button>
      <span className="e-toast-bar" aria-hidden="true" />
    </div>
  );
}

export function ToastStack({
  items,
  onOpen,
  onDismiss,
  sound = false,
}: {
  items: AlertItem[];
  onOpen: (gameId: string) => void;
  onDismiss: (id: string) => void;
  /** Sound on for new alerts; the settings page renders previews silently. */
  sound?: boolean;
}) {
  const heard = useRef(new Set<string>());

  useEffect(() => {
    if (heard.current.size > 60) heard.current.clear();
    items.forEach((item) => {
      if (heard.current.has(item.id)) return;
      heard.current.add(item.id);
      if (sound) playAlertSound(item.kind);
    });
  }, [items, sound]);

  if (!items.length) return null;

  return (
    <div className="e-toasts" role="status" aria-live="polite">
      {items.map((item) => (
        <Toast key={item.id} item={item} onOpen={onOpen} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
