import { useCallback, useEffect, useState } from 'react';

export const SECTIONS_KEY = 'sideline.sections.v1';

export interface SectionDef {
  id: string;
  label: string;
  hint: string;
}

export const GAME_SECTIONS: SectionDef[] = [
  { id: 'pulse', label: 'Game Pulse', hint: 'Scoring runs' },
  { id: 'momentum', label: 'Momentum', hint: 'Win probability swing' },
  { id: 'shots', label: 'Shot Chart', hint: 'Attempts by zone' },
  { id: 'factors', label: 'Six Factors', hint: 'Game rates per 100' },
  { id: 'plays', label: 'Play by Play', hint: 'Latest possessions' },
];

export const HOME_SECTIONS: SectionDef[] = [
  { id: 'live', label: 'Live Now', hint: 'In-progress games' },
  { id: 'spotlight', label: 'Spotlight', hint: 'Closest line' },
  { id: 'today', label: 'Also Today', hint: 'Rest of the slate' },
  { id: 'scorers', label: 'Top Scorers', hint: "Tonight's leaders" },
  { id: 'snapshot', label: 'League Snapshot', hint: 'Top six teams' },
  { id: 'results', label: 'Results', hint: "Last night's finals" },
];

export type SectionPrefs = Record<string, boolean>;

export const sectionOn = (prefs: SectionPrefs, id: string): boolean => prefs[id] !== false;

export const visibleSections = (prefs: SectionPrefs, defs: SectionDef[]): number =>
  defs.filter((def) => sectionOn(prefs, def.id)).length;

function storage(): any {
  try {
    return (globalThis as any).chrome?.storage?.local;
  } catch {
    return null;
  }
}

function sanitize(value: unknown): SectionPrefs {
  const next: SectionPrefs = {};
  if (value && typeof value === 'object') {
    Object.entries(value as Record<string, unknown>).forEach(([key, entry]) => {
      if (typeof entry === 'boolean') next[key] = entry;
    });
  }
  return next;
}

function write(value: SectionPrefs) {
  try {
    storage()?.set({ [SECTIONS_KEY]: value });
  } catch {
    // Storage unavailable: preferences stay in memory for this session.
  }
}

/** Which dashboard blocks to show. Persisted once and shared by every view. */
export function useSectionPrefs() {
  const [prefs, setPrefs] = useState<SectionPrefs>({});

  useEffect(() => {
    let cancelled = false;
    try {
      storage()?.get(SECTIONS_KEY, (result: any) => {
        if (!cancelled) setPrefs(sanitize(result?.[SECTIONS_KEY]));
      });
    } catch {
      // No storage access.
    }
    const chromeApi = (globalThis as any).chrome;
    const listener = (changes: any, area: string) => {
      if (area === 'local' && changes?.[SECTIONS_KEY]) setPrefs(sanitize(changes[SECTIONS_KEY].newValue));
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

  const toggle = useCallback((id: string) => {
    setPrefs((current) => {
      const next = { ...current, [id]: !sectionOn(current, id) };
      write(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setPrefs({});
    write({});
  }, []);

  const on = useCallback((id: string) => sectionOn(prefs, id), [prefs]);

  return { prefs, on, toggle, reset };
}
