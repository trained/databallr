import React, { useId, useMemo, useState } from 'react';
import { TeamSide, WinProbPoint } from './types';
import { readableTeamColor } from './shotColor';

const W = 300;
const H = 74;

const periodLabel = (period: number): string => (period <= 4 ? `Q${period}` : period === 5 ? 'OT' : `${period - 4}OT`);

export function WinProbChart({
  points,
  away,
  home,
}: {
  points: WinProbPoint[];
  away: TeamSide;
  home: TeamSide;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [hover, setHover] = useState<number | null>(null);

  const last = Math.max(0, points.length - 1);
  const x = (index: number) => (index / Math.max(1, last)) * W;
  const y = (pct: number) => H - (pct / 100) * H;

  // The two paths and the peak-swing scan are the expensive part of this card,
  // so they are built once per payload: a pointer move only moves the guide.
  const { line, area, quarterMarks, peak, peakSwing } = useMemo(() => {
    if (points.length < 2) return { line: '', area: '', quarterMarks: [] as number[], peak: 0, peakSwing: 0 };
    const path = points
      .map((point, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)} ${y(point.homePct).toFixed(1)}`)
      .join(' ');
    const marks = points
      .map((point, index) => ({ point, index }))
      .filter(({ point, index }) => index > 0 && point.period !== points[index - 1].period)
      .map(({ index }) => x(index));
    // The biggest single swing of the night is what the card reads out at rest,
    // so the strip is information rather than empty space.
    let best = points.length - 1;
    let swing = 0;
    for (let index = 1; index <= points.length - 1; index += 1) {
      const delta = Math.abs(points[index].homePct - points[index - 1].homePct);
      if (delta > swing) {
        swing = delta;
        best = index;
      }
    }
    return { line: path, area: `${path} L ${W} ${H / 2} L 0 ${H / 2} Z`, quarterMarks: marks, peak: best, peakSwing: swing };
  }, [points]);

  if (points.length < 6) return null;

  const current = points[last].homePct;

  // The feed can shrink between polls; never index past the array.
  const shown = Math.max(0, Math.min(last, hover ?? peak));
  const point = points[shown];
  const previous = shown > 0 ? points[shown - 1] : null;
  const swing = previous ? point.homePct - previous.homePct : null;

  /** The nearest play to the pointer, which is what the chart is drawn from. */
  const trace = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setHover(Math.round(ratio * last));
  };

  const nudge = (delta: number) =>
    setHover((currentIndex) => {
      const next = (currentIndex ?? last) + delta;
      return Math.max(0, Math.min(last, next));
    });

  return (
    <div className="e-wp">
      <div className="e-wp-legend">
        <span>
          {away.abbr} <b>{Math.round(100 - current)}%</b>
        </span>
        <span className="e-wp-caption">WIN PROBABILITY</span>
        <span>
          {home.abbr} <b>{Math.round(current)}%</b>
        </span>
      </div>
      <div
        className="e-wp-plot"
        tabIndex={0}
        role="group"
        aria-label="Win probability by play. Move across the chart, or use the arrow keys, to read any moment."
        onPointerMove={trace}
        onPointerDown={trace}
        onPointerLeave={() => setHover(null)}
        onPointerCancel={() => setHover(null)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            nudge(1);
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            nudge(-1);
          } else if (event.key === 'Escape') {
            setHover(null);
          }
        }}
        onFocus={() => setHover((value) => value ?? last)}
        onBlur={() => setHover(null)}
      >
        <svg className="e-wp-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <clipPath id={`${uid}above`}>
              <rect x="0" y="0" width={W} height={H / 2} />
            </clipPath>
            <clipPath id={`${uid}below`}>
              <rect x="0" y={H / 2} width={W} height={H / 2} />
            </clipPath>
          </defs>
          <path d={area} fill={readableTeamColor(home.color)} opacity="0.28" clipPath={`url(#${uid}above)`} />
          <path d={area} fill={readableTeamColor(away.color)} opacity="0.28" clipPath={`url(#${uid}below)`} />
          {quarterMarks.map((mark, index) => (
            <line key={index} x1={mark} x2={mark} y1={0} y2={H} className="e-wp-quarter" />
          ))}
          <line x1="0" x2={W} y1={H / 2} y2={H / 2} className="e-wp-mid" />
          <path d={line} className="e-wp-line" />
          {hover !== null ? (
            <>
              <line x1={x(hover)} x2={x(hover)} y1="0" y2={H} className="e-wp-guide" vectorEffect="non-scaling-stroke" />
              <circle cx={x(hover)} cy={y(points[Math.min(last, hover)].homePct)} r="3" fill="#fff" />
            </>
          ) : (
            <circle cx={W - 1.5} cy={y(current)} r="2.2" fill="#fff" />
          )}
        </svg>
      </div>
      <div className="e-wp-read">
        <div className="e-wp-read-head">
          <span>
            {hover === null ? 'PEAK SWING · ' : ''}
            {periodLabel(point.period)} {point.clock}
          </span>
          <b>
            {away.abbr} {point.awayScore}–{point.homeScore} {home.abbr}
          </b>
        </div>
        <div className="e-wp-read-line">
          <span className="e-wp-read-pct" style={{ color: readableTeamColor(home.color) }}>
            {home.abbr} {Math.round(point.homePct)}%
          </span>
          <span className="e-wp-read-pct" style={{ color: readableTeamColor(away.color) }}>
            {away.abbr} {Math.round(100 - point.homePct)}%
          </span>
          {swing !== null && Math.abs(swing) >= 0.1 && (
            <em className={swing > 0 ? 'is-pos' : 'is-neg'}>
              {swing > 0 ? '+' : '−'}
              {Math.abs(swing).toFixed(1)}
            </em>
          )}
        </div>
        {point.text && <p className="e-wp-read-play">{point.text}</p>}
      </div>
    </div>
  );
}
