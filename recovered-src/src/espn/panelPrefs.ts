import { useCallback, useEffect, useState } from 'react';

export const PANEL_PREFS_KEY = 'sideline.panel.v1';

export type StartView = 'home' | 'scores' | 'standings';
export type GameTabId = 'game' | 'shots' | 'stats' | 'plays' | 'lineups' | 'line';

export const START_VIEW_OPTIONS: { id: StartView; label: string }[] = [
  { id: 'home', label: 'Home dashboard' },
  { id: 'scores', label: 'Scores' },
  { id: 'standings', label: 'Standings' },
];

export const GAME_TAB_OPTIONS: { id: GameTabId; label: string }[] = [
  { id: 'game', label: 'Game flow' },
  { id: 'shots', label: 'Shot chart' },
  { id: 'stats', label: 'Box score' },
  { id: 'plays', label: 'Play by play' },
  { id: 'lineups', label: 'Lineups' },
  { id: 'line', label: 'Line' },
];

export const LINEUP_PAD_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: 'Raw — no padding' },
  { value: 4, label: 'Light — 4 possessions' },
  { value: 8, label: 'Standard — 8 possessions' },
  { value: 16, label: 'Heavy — 16 possessions' },
];

export const LINEUP_MINIMUM_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: 'Off — every group' },
  { value: 60, label: '1 minute' },
  { value: 120, label: '2 minutes' },
  { value: 300, label: '5 minutes' },
];

export interface PanelPrefs {
  startView: StartView;
  gameTab: GameTabId;
  autoRefresh: boolean;
  /** Possessions a lineup's rating is padded toward the team's night. */
  lineupPad: number;
  /** Seconds a lineup has to share the floor to appear at all. */
  lineupMinSeconds: number;
}

const DEFAULTS: PanelPrefs = {
  startView: 'home',
  gameTab: 'game',
  autoRefresh: true,
  lineupPad: 8,
  lineupMinSeconds: 0,
};

const startViews = new Set<StartView>(START_VIEW_OPTIONS.map((option) => option.id));
const gameTabs = new Set<GameTabId>(GAME_TAB_OPTIONS.map((option) => option.id));
const lineupPads = new Set(LINEUP_PAD_OPTIONS.map((option) => option.value));
const lineupMinimums = new Set(LINEUP_MINIMUM_OPTIONS.map((option) => option.value));

function storage(): any {
  try {
    return (globalThis as any).chrome?.storage?.local;
  } catch {
    return null;
  }
}

export function sanitize(value: unknown): PanelPrefs {
  if (!value || typeof value !== 'object') return DEFAULTS;
  const entry = value as Record<string, unknown>;
  return {
    startView: startViews.has(entry.startView as StartView) ? (entry.startView as StartView) : DEFAULTS.startView,
    gameTab: gameTabs.has(entry.gameTab as GameTabId) ? (entry.gameTab as GameTabId) : DEFAULTS.gameTab,
    autoRefresh: typeof entry.autoRefresh === 'boolean' ? entry.autoRefresh : DEFAULTS.autoRefresh,
    lineupPad: lineupPads.has(Number(entry.lineupPad)) ? Number(entry.lineupPad) : DEFAULTS.lineupPad,
    lineupMinSeconds: lineupMinimums.has(Number(entry.lineupMinSeconds))
      ? Number(entry.lineupMinSeconds)
      : DEFAULTS.lineupMinSeconds,
  };
}

function write(next: PanelPrefs) {
  try {
    storage()?.set({ [PANEL_PREFS_KEY]: next });
  } catch {
    // Preferences stay in memory for this session.
  }
}

/** Panel defaults, written by Settings and read by the side panel. */
export function usePanelPrefs() {
  const [prefs, setPrefs] = useState<PanelPrefs>(DEFAULTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    try {
      storage()?.get(PANEL_PREFS_KEY, (result: any) => {
        if (cancelled) return;
        setPrefs(sanitize(result?.[PANEL_PREFS_KEY]));
        setReady(true);
      });
      // Storage callbacks are not guaranteed in a plain browser harness.
      if (!storage()) setReady(true);
    } catch {
      setReady(true);
    }
    const chromeApi = (globalThis as any).chrome;
    const listener = (changes: any, area: string) => {
      if (area === 'local' && changes?.[PANEL_PREFS_KEY]) {
        setPrefs(sanitize(changes[PANEL_PREFS_KEY].newValue));
        setReady(true);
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

  const update = useCallback((partial: Partial<PanelPrefs>) => {
    setPrefs((current) => {
      const next = sanitize({ ...current, ...partial });
      write(next);
      return next;
    });
  }, []);

  return {
    ...prefs,
    ready,
    setStartView: useCallback((startView: StartView) => update({ startView }), [update]),
    setGameTab: useCallback((gameTab: GameTabId) => update({ gameTab }), [update]),
    setAutoRefresh: useCallback((autoRefresh: boolean) => update({ autoRefresh }), [update]),
    setLineupPad: useCallback((lineupPad: number) => update({ lineupPad }), [update]),
    setLineupMinSeconds: useCallback((lineupMinSeconds: number) => update({ lineupMinSeconds }), [update]),
  };
}
