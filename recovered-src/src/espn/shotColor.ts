/**
 * Team colours arrive from the feed as bare hex ("007a33"), which is not a CSS
 * colour, and some of them are near-black: Brooklyn and San Antonio are
 * literally 000000, Denver 0e2240, the Clippers 12173f. On a court that is
 * already dark those marks vanish, so the chart lifts a colour to a lightness
 * the floor can carry. Hue survives the lift; darkness does not.
 */
export function solid(color: string, fallback = '#f0b429'): string {
  const clean = String(color || '')
    .replace('#', '')
    .trim();
  if (/^[0-9a-f]{6}$/i.test(clean)) return `#${clean}`;
  if (/^[0-9a-f]{3}$/i.test(clean))
    return `#${clean
      .split('')
      .map((c) => c + c)
      .join('')}`;
  return fallback;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = solid(hex, '#f0b429').slice(1);
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

/** A team colour at a given strength, for washes, paint and rings. */
export function tint(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h =
    max === rr
      ? (gg - bb) / d + (gg < bb ? 6 : 0)
      : max === gg
        ? (bb - rr) / d + 2
        : (rr - gg) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const channel = (offset: number): number => {
    let t = h + offset;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [1 / 3, 0, -1 / 3].map((offset) => Math.round(channel(offset) * 255)) as [number, number, number];
}

/**
 * Ink for a pale surface. A dark team already reads on a light card, so it is
 * left alone; a bright kit is deepened enough to hold an edge.
 */
export function teamInkOnLight(color: string, ceiling = 0.52): string {
  const hex = solid(color);
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  if (l <= ceiling) return hex;
  if (s < 0.08) return '#46536b';
  const [dr, dg, db] = hslToRgb(h, Math.max(s, 0.4), ceiling);
  return `#${[dr, dg, db].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** A black team has no colour to lift, so it reads as a light slate instead. */
const NEUTRAL = '#a9b8cd';

/**
 * The colour a court can actually show. Vivid colours come back untouched
 * (Clippers red, Thunder blue); a navy or a black is raised until it reads.
 */
export function readableTeamColor(color: string, floor = 0.42): string {
  const hex = solid(color);
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  if (l >= floor) return hex;
  if (s < 0.08) return NEUTRAL;
  const [lr, lg, lb] = hslToRgb(h, Math.max(s, 0.32), floor);
  return `#${[lr, lg, lb].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
