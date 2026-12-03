import { Shot, ShotZone } from './types';

/**
 * ESPN's shot coordinates put the rim at (25, 1) in feet: x runs along the
 * baseline from 0-50 and y runs out from a line 4.25 ft inside the baseline,
 * so a real shot depth is y + 4.25 (the rim itself sits 5.25 ft out). Checked
 * against the "24-foot three" style distance in each play text: distances from
 * (25, 1) match the text within about half a foot.
 */
const INSET = 0.4;
const BASELINE = 37.25;

export const COURT = {
  /** Frame: the half court, cropped just above the arc like a shot chart. */
  width: 50 + INSET * 2,
  depth: 37.65,
  /** Court surface between the sidelines, and its margin inside the frame. */
  courtWidth: 50,
  inset: INSET,
  /** y of the baseline inside the frame. */
  baseline: BASELINE,
  rimX: 25,
  rimY: 1,
  baselineOffset: 4.25,
  paintHalfWidth: 8,
  paintDepth: 19,
  threeRadius: 23.75,
  cornerX: 3,
  /** Rim in frame coordinates: 5.25 ft from the baseline, centred on the court. */
  rimScreenX: INSET + 25,
  rimScreenY: BASELINE - 5.25,
};

/** Feet from ESPN's coordinate origin to a y inside the frame. */
const screenY = (y: number) => COURT.baseline - (y + COURT.baselineOffset);

export function shotPoint(shot: Shot): { cx: number; cy: number } {
  const cx = Math.min(Math.max(shot.x + COURT.inset, COURT.inset + 0.4), COURT.inset + COURT.courtWidth - 0.4);
  // Keep a half-court heave inside the frame instead of dropping the attempt.
  const cy = Math.min(Math.max(screenY(shot.y), 0.6), COURT.baseline - 0.4);
  return { cx, cy };
}

/** Straight-line feet from the rim, using ESPN's own origin. */
export function shotDistance(shot: Pick<Shot, 'x' | 'y'>): number {
  return Math.hypot(shot.x - COURT.rimX, shot.y - COURT.rimY);
}

export function zoneOf(shot: Pick<Shot, 'x' | 'y' | 'three'>): ShotZone {
  if (shot.three) return 'three';
  return shotDistance(shot) <= 8 ? 'paint' : 'mid';
}

const LEFT = COURT.inset;
const RIGHT = COURT.inset + COURT.courtWidth;
const PAINT_LEFT = COURT.rimScreenX - COURT.paintHalfWidth;
const PAINT_RIGHT = COURT.rimScreenX + COURT.paintHalfWidth;
const PAINT_TOP = COURT.baseline - COURT.paintDepth;
const BACKBOARD_Y = COURT.baseline - 4;
const FREE_THROW_RADIUS = 6;
/** Where the arc meets the corner line: 14.2 ft out, as on a real floor. */
const CORNER_Y = COURT.rimScreenY - Math.sqrt(COURT.threeRadius ** 2 - (COURT.rimX - COURT.cornerX) ** 2);

/** Static half-court line work, in feet, ready to drop into an SVG viewBox. */
export const COURT_PATHS = {
  boundary: `M ${LEFT} 0 V ${COURT.baseline} H ${RIGHT} V 0`,
  paint: `M ${PAINT_LEFT} ${COURT.baseline} V ${PAINT_TOP} H ${PAINT_RIGHT} V ${COURT.baseline}`,
  // The free-throw circle is solid above the line and dashed inside the paint.
  freeThrowTop: `M ${COURT.rimScreenX + FREE_THROW_RADIUS} ${PAINT_TOP} A ${FREE_THROW_RADIUS} ${FREE_THROW_RADIUS} 0 0 0 ${
    COURT.rimScreenX - FREE_THROW_RADIUS
  } ${PAINT_TOP}`,
  freeThrowBottom: `M ${COURT.rimScreenX - FREE_THROW_RADIUS} ${PAINT_TOP} A ${FREE_THROW_RADIUS} ${FREE_THROW_RADIUS} 0 0 0 ${
    COURT.rimScreenX + FREE_THROW_RADIUS
  } ${PAINT_TOP}`,
  restricted: `M ${COURT.rimScreenX - 4} ${BACKBOARD_Y} V ${COURT.rimScreenY} A 4 4 0 0 1 ${
    COURT.rimScreenX + 4
  } ${COURT.rimScreenY} V ${BACKBOARD_Y}`,
  backboard: `M ${COURT.rimScreenX - 3} ${BACKBOARD_Y} H ${COURT.rimScreenX + 3}`,
  three: `M ${LEFT + COURT.cornerX} ${COURT.baseline} V ${CORNER_Y} A ${COURT.threeRadius} ${
    COURT.threeRadius
  } 0 0 1 ${RIGHT - COURT.cornerX} ${CORNER_Y} V ${COURT.baseline}`,
  rim: `M ${COURT.rimScreenX - 0.75} ${COURT.rimScreenY} a 0.75 0.75 0 1 0 1.5 0 a 0.75 0.75 0 1 0 -1.5 0`,
};

export type CourtZone = 'rim' | 'paint' | 'mid' | 'corner3' | 'break3';

export const ZONE_ROWS: { id: CourtZone; label: string }[] = [
  { id: 'rim', label: 'Rim' },
  { id: 'paint', label: 'Paint' },
  { id: 'mid', label: 'Mid' },
  { id: 'corner3', label: 'Corner 3' },
  { id: 'break3', label: 'Above-break 3' },
];

/** Shot-space y where the corner line ends and the arc begins (about 10 ft). */
const CORNER_SHOT_Y = COURT.baseline - CORNER_Y - COURT.baselineOffset;

/** The NBA's five-way zone split, worked out from the same coordinates the chart draws. */
export function courtZone(shot: Pick<Shot, 'x' | 'y' | 'three'>): CourtZone {
  if (shot.three) {
    // The corner three runs straight up the sideline, but only until the arc starts.
    const besideTheArc = Math.abs(shot.x - COURT.rimX) >= COURT.rimX - COURT.cornerX;
    return besideTheArc && shot.y <= CORNER_SHOT_Y ? 'corner3' : 'break3';
  }
  if (shotDistance(shot) <= 4) return 'rim';
  const inLane = Math.abs(shot.x - COURT.rimX) <= COURT.paintHalfWidth;
  // ESPN's y origin sits 4.25 ft inside the baseline, so the lane ends at 14.75.
  const shortOfFreeThrow = shot.y <= COURT.paintDepth - COURT.baselineOffset;
  return inLane && shortOfFreeThrow ? 'paint' : 'mid';
}

/** Zone regions in frame feet, for the shaded zone view. */
export const ZONE_PATHS: Record<CourtZone, string> = {
  break3: `M ${LEFT + COURT.cornerX} ${CORNER_Y} A ${COURT.threeRadius} ${COURT.threeRadius} 0 0 1 ${
    RIGHT - COURT.cornerX
  } ${CORNER_Y} V 0 H ${LEFT + COURT.cornerX} Z M ${LEFT} 0 H ${LEFT + COURT.cornerX} V ${CORNER_Y} H ${LEFT} Z M ${
    RIGHT - COURT.cornerX
  } 0 H ${RIGHT} V ${CORNER_Y} H ${RIGHT - COURT.cornerX} Z`,
  corner3: `M ${LEFT} ${CORNER_Y} H ${LEFT + COURT.cornerX} V ${COURT.baseline} H ${LEFT} Z M ${
    RIGHT - COURT.cornerX
  } ${CORNER_Y} H ${RIGHT} V ${COURT.baseline} H ${RIGHT - COURT.cornerX} Z`,
  // Inside the arc, with the lane punched out by the even-odd rule.
  mid: `M ${LEFT + COURT.cornerX} ${COURT.baseline} V ${CORNER_Y} A ${COURT.threeRadius} ${
    COURT.threeRadius
  } 0 0 1 ${RIGHT - COURT.cornerX} ${CORNER_Y} V ${COURT.baseline} Z M ${PAINT_LEFT} ${COURT.baseline} V ${PAINT_TOP} H ${PAINT_RIGHT} V ${COURT.baseline} Z`,
  paint: `M ${PAINT_LEFT} ${COURT.baseline} V ${PAINT_TOP} H ${PAINT_RIGHT} V ${COURT.baseline} Z`,
  rim: `M ${COURT.rimScreenX - 4} ${COURT.rimScreenY} a 4 4 0 1 1 8 0 a 4 4 0 1 1 -8 0 Z`,
};
