import { useCallback, useEffect, useState } from 'react';
import { AlertKind } from './types';

export const ALERT_SOUND_KEY = 'sideline.alertSound.v1';
export const DEFAULT_ALERT_SOUND = true;

function storage(): any {
  try {
    return (globalThis as any).chrome?.storage?.local;
  } catch {
    return null;
  }
}

interface Note {
  hz: number;
  /** Offset from the start of the cue, in milliseconds. */
  at: number;
  /** How long the note rings, in milliseconds. */
  hold: number;
}

/**
 * One short cue per alert kind, so the panel tells you what happened without a
 * look. Rising pairs for good news, a repeated chirp for a close game.
 */
const CUES: Record<AlertKind, Note[]> = {
  tip: [
    { hz: 587.33, at: 0, hold: 120 },
    { hz: 880, at: 115, hold: 190 },
  ],
  lead: [
    { hz: 523.25, at: 0, hold: 90 },
    { hz: 659.25, at: 80, hold: 90 },
    { hz: 783.99, at: 160, hold: 200 },
  ],
  clutch: [
    { hz: 987.77, at: 0, hold: 80 },
    { hz: 987.77, at: 150, hold: 80 },
    { hz: 1318.51, at: 300, hold: 170 },
  ],
  run: [
    { hz: 698.46, at: 0, hold: 70 },
    { hz: 880, at: 65, hold: 70 },
    { hz: 1046.5, at: 130, hold: 150 },
  ],
  final: [
    { hz: 880, at: 0, hold: 140 },
    { hz: 659.25, at: 140, hold: 140 },
    { hz: 440, at: 280, hold: 320 },
  ],
};

let context: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (context) return context;
  const Ctor = (globalThis as any).AudioContext || (globalThis as any).webkitAudioContext;
  if (!Ctor) return null;
  try {
    context = new Ctor();
  } catch {
    return null;
  }
  return context;
}

/**
 * Chrome keeps a fresh AudioContext suspended until the panel has been clicked,
 * so unlock on the first gesture. Nothing sounds before that.
 */
export function primeAlertSound(): () => void {
  const unlock = () => {
    const ctx = audioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (ctx.state !== 'suspended') detach();
  };
  const detach = () => {
    try {
      document.removeEventListener('pointerdown', unlock, true);
      document.removeEventListener('keydown', unlock, true);
    } catch {
      // no-op
    }
  };
  try {
    document.addEventListener('pointerdown', unlock, true);
    document.addEventListener('keydown', unlock, true);
  } catch {
    // No DOM: nothing to unlock.
  }
  unlock();
  return detach;
}

/** Plays one cue. Returns false when the browser has no audio or it is still locked. */
export function playAlertSound(kind: AlertKind, level = 1): boolean {
  const ctx = audioContext();
  if (!ctx) return false;
  if (ctx.state === 'suspended') {
    // An unlocked context resumes on the same task the click ran in; one that is
    // still locked here stays silent rather than queueing a burst for later.
    ctx.resume().catch(() => {});
  }
  const notes = CUES[kind] || CUES.tip;
  const start = ctx.currentTime + 0.02;
  const master = ctx.createGain();
  master.gain.value = 0.14;
  master.connect(ctx.destination);

  notes.forEach((note) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = kind === 'final' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(note.hz, start);
    const from = start + note.at / 1000;
    const to = from + note.hold / 1000;
    env.gain.setValueAtTime(0.0001, from);
    env.gain.exponentialRampToValueAtTime(0.9 * level, from + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, to);
    osc.connect(env);
    env.connect(master);
    osc.start(from);
    osc.stop(to + 0.02);
  });
  return true;
}

function normalizeSound(value: unknown): boolean {
  return typeof value === 'boolean' ? value : DEFAULT_ALERT_SOUND;
}

/** Sound switch, shared live between the side panel and the settings page. */
export function useAlertSound() {
  const [enabled, setEnabled] = useState(DEFAULT_ALERT_SOUND);

  useEffect(() => {
    let cancelled = false;
    try {
      storage()?.get(ALERT_SOUND_KEY, (result: any) => {
        if (!cancelled) setEnabled(normalizeSound(result?.[ALERT_SOUND_KEY]));
      });
    } catch {
      // Storage unavailable: the default applies.
    }
    const chromeApi = (globalThis as any).chrome;
    const listener = (changes: any, area: string) => {
      if (area === 'local' && changes?.[ALERT_SOUND_KEY]) {
        setEnabled(normalizeSound(changes[ALERT_SOUND_KEY].newValue));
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

  const toggle = useCallback(() => {
    setEnabled((current) => {
      const next = !current;
      try {
        storage()?.set({ [ALERT_SOUND_KEY]: next });
      } catch {
        // Keep the in-session value.
      }
      return next;
    });
  }, []);

  const play = useCallback((kind: AlertKind) => playAlertSound(kind), []);

  return { enabled, toggle, play };
}
