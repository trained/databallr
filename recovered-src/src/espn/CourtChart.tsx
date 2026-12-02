import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { COURT, COURT_PATHS, shotDistance, shotPoint } from './court';
import { shootingSplit, zoneSummary } from './analysis';
import { Logo } from './bits';
import { BoxTeam, PlayerLine, Shot, TeamInfo, TeamSide } from './types';

const ZONE_LABEL: Record<string, string> = { paint: 'PAINT', mid: 'MIDRANGE', three: 'THREE' };

type HoverState = {
  shot: Shot;
  left: number;
  top: number;
  below: boolean;
};

type RosterEntry = { player: PlayerLine; team: TeamInfo; labels: string[] };

const POP_WIDTH = 208;

function periodLabel(period: number): string {
  if (!period) return '—';
  return period > 4 ? `OT${period - 4}` : `Q${period}`;
}

/** Bare half court with shot dots — shared by the game chart and player cards. */
export function CourtSvg({
  shots,
  color = 'var(--e-accent)',
  label,
  hoveredId,
  onHover,
}: {
  shots: Shot[];
  color?: string;
  label?: string;
  hoveredId?: string;
  onHover?: (shot: Shot | null, element?: SVGCircleElement) => void;
}) {
  const interactive = Boolean(onHover);
  return (
    <svg
      className={`e-court${interactive ? ' is-interactive' : ''}${hoveredId ? ' is-hovering' : ''}`}
      viewBox={`0 0 ${COURT.width} ${COURT.depth}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={label || `${shots.length} shot attempts`}
    >
      <path d={COURT_PATHS.paint} className="e-court-fill" />
      <g className="e-court-lines">
        <path d={COURT_PATHS.paint} />
        <path d={COURT_PATHS.freeThrowCircle} />
        <path d={COURT_PATHS.three} />
        <path d={COURT_PATHS.restricted} />
        <path d={COURT_PATHS.backboard} />
        <path d={COURT_PATHS.baseline} />
        <path d={COURT_PATHS.sidelines} />
        <path d={COURT_PATHS.halfcourt} />
        <path d={COURT_PATHS.rim} />
      </g>
      {shots.map((shot) => {
        const { cx, cy } = shotPoint(shot);
        const active = hoveredId === shot.id;
        const muted = Boolean(hoveredId) && !active;
        const radius = active ? (shot.made ? 1.75 : 1.5) : shot.made ? 1.15 : 0.9;
        return (
          <g key={shot.id}>
            {active && <circle cx={cx} cy={cy} r={radius + 1.05} className="e-shot-halo" />}
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              className={`${shot.made ? 'e-shot-made' : 'e-shot-miss'}${active ? ' is-active' : ''}${
                muted ? ' is-muted' : ''
              }`}
              style={shot.made ? { fill: color } : undefined}
              tabIndex={interactive ? 0 : undefined}
              role={interactive ? 'img' : undefined}
              aria-label={
                interactive
                  ? `${shot.made ? 'Made' : 'Missed'} ${shot.points}-point attempt, ${periodLabel(shot.period)} ${
                      shot.clock || ''
                    }`
                  : undefined
              }
              onMouseEnter={interactive ? (event) => onHover?.(shot, event.currentTarget) : undefined}
              onFocus={interactive ? (event) => onHover?.(shot, event.currentTarget) : undefined}
              onMouseLeave={interactive ? () => onHover?.(null) : undefined}
              onBlur={interactive ? () => onHover?.(null) : undefined}
            />
          </g>
        );
      })}
    </svg>
  );
}

export function ShotChart({
  shots,
  away,
  home,
  box,
}: {
  shots: Shot[];
  away: TeamSide;
  home: TeamSide;
  box?: BoxTeam[];
}) {
  const [side, setSide] = useState<'away' | 'home'>('home');
  const [hover, setHover] = useState<HoverState | null>(null);
  const team = side === 'away' ? away : home;
  const list = useMemo(() => shots.filter((shot) => shot.teamId === team.id), [shots, team.id]);
  const zones = useMemo(() => zoneSummary(list), [list]);
  const split = shootingSplit(list);

  const roster = useMemo(() => {
    const map = new Map<string, RosterEntry>();
    (box || []).forEach((entry) => {
      entry.players.forEach((player) => {
        map.set(player.id, { player, team: entry.team, labels: entry.labels });
      });
    });
    return map;
  }, [box]);

  useEffect(() => {
    setHover(null);
  }, [side]);

  useEffect(() => {
    if (!hover) return undefined;
    const clear = () => setHover(null);
    window.addEventListener('scroll', clear, true);
    return () => window.removeEventListener('scroll', clear, true);
  }, [hover]);

  const handleHover = (shot: Shot | null, element?: SVGCircleElement) => {
    if (!shot || !element) {
      setHover(null);
      return;
    }
    const rect = element.getBoundingClientRect();
    const half = POP_WIDTH / 2;
    const left = Math.min(Math.max(rect.left + rect.width / 2, half + 8), window.innerWidth - half - 8);
    const below = rect.top < 196;
    const top = below ? rect.bottom + 10 : rect.top - 10;
    setHover({ shot, left, top, below });
  };

  const player = hover ? roster.get(hover.shot.athleteId) : undefined;
  const color = player?.team.color || team.color;
  const stat = (label: string): string => {
    if (!player) return '—';
    const index = player.labels.indexOf(label);
    return index >= 0 ? player.player.stats[index] || '—' : '—';
  };

  return (
    <div className="e-shot">
      <div className="e-shot-head">
        <div className="e-team-toggle">
          {([['away', away], ['home', home]] as const).map(([key, entry]) => (
            <button
              key={key}
              className={side === key ? 'is-active' : ''}
              onClick={() => setSide(key)}
              type="button"
            >
              <span className="e-shot-swatch" style={{ background: entry.color }} />
              <span>{entry.abbr}</span>
            </button>
          ))}
        </div>
        <span className="e-shot-split">
          {split.made}/{split.att}
          {split.pct !== null && <em>{split.pct}%</em>}
        </span>
      </div>

      <div className="e-shot-stage">
        <CourtSvg
          shots={list}
          color={team.color}
          label={`${team.abbr} shot chart: ${split.made} of ${split.att}`}
          hoveredId={hover?.shot.id}
          onHover={handleHover}
        />
        {hover &&
          createPortal(
            <div
              className={`e-shot-pop${hover.below ? ' is-below' : ''}`}
            style={
              {
                left: hover.left,
                top: hover.top,
                '--shot-color': color,
              } as React.CSSProperties
            }
            role="status"
          >
            <div className="e-shot-pop-top">
              <Logo src={player?.player.headshot} size={34} className="e-shot-pop-head" />
              <div className="e-shot-pop-id">
                <span className="e-shot-pop-name" title={player?.player.name || hover.shot.athleteName}>
                  {player?.player.name || hover.shot.athleteName || 'Shooter'}
                </span>
                <span className="e-shot-pop-meta">
                  {player?.player.jersey ? `#${player.player.jersey}` : ''}
                  {player?.player.position ? ` · ${player.player.position}` : ''}
                  {` · ${player?.team.abbr || team.abbr}`}
                </span>
              </div>
              <span className={`e-shot-pop-result ${hover.shot.made ? 'is-made' : 'is-miss'}`}>
                {hover.shot.made ? `+${hover.shot.points}` : 'MISS'}
              </span>
            </div>

            <div className="e-shot-pop-mid">
              <span className="e-shot-pop-time">
                {periodLabel(hover.shot.period)} · {hover.shot.clock || '—'}
              </span>
              <span className="e-shot-pop-type" title={hover.shot.shotType}>
                {ZONE_LABEL[hover.shot.zone]}
              </span>
              <span className="e-shot-pop-dist">{Math.round(shotDistance(hover.shot))} ft</span>
            </div>

            <div className="e-shot-pop-stats-head">GAME TOTALS</div>
            <div className="e-shot-pop-stats">
              <div className="e-shot-pop-stat is-primary">
                <b>{stat('PTS')}</b>
                <span>PTS</span>
              </div>
              <div className="e-shot-pop-stat">
                <b>{stat('REB')}</b>
                <span>REB</span>
              </div>
              <div className="e-shot-pop-stat">
                <b>{stat('AST')}</b>
                <span>AST</span>
              </div>
              <div className="e-shot-pop-stat">
                <b>{stat('FG')}</b>
                <span>FG</span>
              </div>
            </div>
            </div>,
            document.body
          )}
      </div>

      <div className="e-shot-zones">
        {zones.map((zone) => (
          <div key={zone.zone} className="e-shot-zone">
            <span className="e-shot-zone-label">{ZONE_LABEL[zone.zone]}</span>
            <span className="e-shot-zone-value">
              {zone.made}/{zone.att}
              {zone.pct !== null && <em>{zone.pct}%</em>}
            </span>
            <span className="e-shot-zone-bar">
              <span style={{ width: `${zone.pct ?? 0}%` }} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
