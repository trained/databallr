import { Shot, ShotZone } from './types';

/**
 * ESPN's shot coordinates put the rim at (25, 1) in feet: x runs along the
 * baseline from 0-50 and y runs out from the rim line toward half court.
 * Verified against the "24-foot three" style distance in each play text
 * (best-fit rim position 25,1, RMSE ~0.5 ft over a full game).
 */
export const COURT = {
  width: 50,
  depth: 47,
  rimX: 25,
  rimY: 1,
  /** Screen offset: y grows away from the baseline, SVG y grows down. */
  baselineOffset: 4.25,
  paintHalfWidth: 8,
  paintDepth: 19,
  threeRadius: 23.75,
  cornerX: 3,
  rimScreenY: 47 - (1 + 4.25),
};

const screenX = (x: number) => x;
const screenY = (y: number) => COURT.depth - (y + COURT.baselineOffset);

export function shotPoint(shot: Shot): { cx: number; cy: number } {
  const cx = Math.min(Math.max(shot.x, 0.5), COURT.width - 0.5);
  const cy = Math.min(Math.max(screenY(shot.y), 1.5), COURT.depth - 1);
  return { cx, cy };
}

/** Straight-line feet from the rim, using ESPN's own origin. */
export function shotDistance(shot: Shot): number {
  return Math.hypot(shot.x - COURT.rimX, shot.y - COURT.rimY);
}

export function zoneOf(shot: Pick<Shot, 'x' | 'y' | 'three'>): ShotZone {
  if (shot.three) return 'three';
  return shotDistance(shot) <= 8 ? 'paint' : 'mid';
}

const ARC_LEFT_Y = COURT.depth - (COURT.baselineOffset + Math.sqrt(COURT.threeRadius ** 2 - (COURT.rimX - COURT.cornerX) ** 2));

/** Static half-court line work, in feet, ready to drop into an SVG viewBox. */
export const COURT_PATHS = {
  baseline: `M 0 ${COURT.depth} H ${COURT.width}`,
  sidelines: `M 0 0 V ${COURT.depth} M ${COURT.width} 0 V ${COURT.depth}`,
  halfcourt: `M 0 0 H ${COURT.width}`,
  paint: `M ${COURT.rimX - COURT.paintHalfWidth} ${COURT.depth} V ${COURT.depth - COURT.paintDepth} H ${
    COURT.rimX + COURT.paintHalfWidth
  } V ${COURT.depth}`,
  freeThrowCircle: `M ${COURT.rimX - 6} ${COURT.depth - COURT.paintDepth} a 6 6 0 1 1 12 0 a 6 6 0 1 1 -12 0`,
  restricted: `M ${COURT.rimX - 4} ${COURT.rimScreenY} a 4 4 0 0 0 8 0`,
  rim: `M ${COURT.rimX - 0.75} ${COURT.rimScreenY} a 0.75 0.75 0 1 0 1.5 0 a 0.75 0.75 0 1 0 -1.5 0`,
  backboard: `M ${COURT.rimX - 3} ${COURT.rimScreenY - 2} H ${COURT.rimX + 3}`,
  three: `M ${COURT.cornerX} ${COURT.depth} V ${ARC_LEFT_Y} A ${COURT.threeRadius} ${COURT.threeRadius} 0 0 0 ${
    COURT.width - COURT.cornerX
  } ${ARC_LEFT_Y} V ${COURT.depth}`,
};
