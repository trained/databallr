import React, { useId } from 'react';
import { TeamSide, WinProbPoint } from './types';
import { readableTeamColor } from './shotColor';

const W = 300;
const H = 74;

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
  if (points.length < 6) return null;

  const x = (index: number) => (index / (points.length - 1)) * W;
  const y = (pct: number) => H - (pct / 100) * H;
  const line = points.map((point, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)} ${y(point.homePct).toFixed(1)}`).join(' ');
  const area = `${line} L ${W} ${H / 2} L 0 ${H / 2} Z`;
  const quarterMarks = points
    .map((point, index) => ({ point, index }))
    .filter(({ point, index }) => index > 0 && point.period !== points[index - 1].period)
    .map(({ index }) => x(index));
  const current = points[points.length - 1].homePct;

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
      <svg className="e-wp-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Win probability by play">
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
        <circle cx={W - 1.5} cy={y(current)} r="2.2" fill="#fff" />
      </svg>
    </div>
  );
}
