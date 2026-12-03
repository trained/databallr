import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { COURT, COURT_PATHS, ZONE_PATHS, ZONE_ROWS, courtZone, shotDistance, shotPoint } from './court';
import { shotSummary } from './analysis';
import { Logo } from './bits';
import { BoxTeam, PlayerLine, Shot, TeamInfo, TeamSide } from './types';

type HoverState = {
  shot: Shot;
  left: number;
  top: number;
  below: boolean;
};

type RosterEntry = { player: PlayerLine; team: TeamInfo; labels: string[] };

type Highlight = 'assisted' | 'blocked';

const HIGHLIGHTS: { id: Highlight; label: string }[] = [
  { id: 'assisted', label: 'Assisted' },
  { id: 'blocked', label: 'Blocked' },
];

const POP_WIDTH = 208;

/** Percent labels sit inside their zone, in frame feet. */
const ZONE_LABELS: { key: string; id: string; x: number; y: number }[] = [
  { key: 'break3', id: 'break3', x: COURT.width / 2, y: 5.4 },
  { key: 'paint', id: 'paint', x: COURT.rimScreenX, y: 21.8 },
  { key: 'rim', id: 'rim', x: COURT.rimScreenX, y: 32.6 },
  { key: 'mid-left', id: 'mid', x: 10.6, y: 30.4 },
  { key: 'mid-right', id: 'mid', x: 40.2, y: 30.4 },
  { key: 'corner-left', id: 'corner3', x: 1.9, y: 32.6 },
  { key: 'corner-right', id: 'corner3', x: 48.9, y: 32.6 },
];

/** Stylesheet embedded in the exported SVG, since page CSS does not travel with it. */
const EXPORT_CSS = `
  .e-court-lines path{fill:none;stroke:rgba(255,255,255,.34);stroke-width:.16;vector-effect:none}
  .e-court-lines .e-court-dash{stroke-dasharray:.5 .5}
  .e-court-fill{fill:rgba(255,255,255,.035);stroke:none}
  .e-zone-fill{stroke:none}
  .e-zone-label{fill:#fff;fill-opacity:.85;font:700 1.7px system-ui,sans-serif;text-anchor:middle}
  .e-shot-made{fill:#f0b429;fill-opacity:.92}
  .e-shot-miss{fill:none;stroke:rgba(255,255,255,.45);stroke-width:.12;vector-effect:none}
  .e-shot-made.is-muted,.e-shot-miss.is-muted{opacity:.24}
`;

function periodLabel(period: number): string {
  if (!period) return '—';
  return period > 4 ? `OT${period - 4}` : `Q${period}`;
}

const NAME_SUFFIX = /^(jr|sr|ii|iii|iv|v)$/i;

/** "Ronald Holland II" reads as "R. Holland", not "R. II". */
function shortName(name: string): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length < 2) return parts[0] || '';
  const tail = parts[parts.length - 1];
  const last = NAME_SUFFIX.test(tail) && parts.length > 2 ? parts[parts.length - 2] : tail;
  return `${parts[0][0]}. ${last}`;
}

function zoneColor(pct: number | null): string {
  if (pct === null) return 'rgba(148, 163, 184, 0.10)';
  const clamped = Math.min(72, Math.max(20, pct));
  return `hsla(${(((clamped - 20) / 52) * 120).toFixed(0)}, 68%, 42%, 0.22)`;
}

/** Paint order: the outer zones first, the rim last so it is never covered. */
const ZONE_DRAW_ORDER = ['break3', 'corner3', 'mid', 'paint', 'rim'] as const;

function zoneTable(shots: Shot[]) {
  return ZONE_ROWS.map((zone) => {
    const list = shots.filter((shot) => courtZone(shot) === zone.id);
    const made = list.filter((shot) => shot.made).length;
    return {
      id: zone.id,
      label: zone.label,
      made,
      att: list.length,
      pct: list.length ? Math.round((made / list.length) * 100) : null,
      share: shots.length ? Math.round((list.length / shots.length) * 100) : 0,
    };
  });
}

function CourtLines() {
  return (
    <g className="e-court-lines">
      <path d={COURT_PATHS.paint} />
      <path d={COURT_PATHS.freeThrowTop} />
      <path d={COURT_PATHS.freeThrowBottom} className="e-court-dash" />
      <path d={COURT_PATHS.three} />
      <path d={COURT_PATHS.restricted} />
      <path d={COURT_PATHS.backboard} />
      <path d={COURT_PATHS.boundary} />
      <path d={COURT_PATHS.rim} />
    </g>
  );
}

/** Bare half court with shot dots — shared by the game chart and player cards. */
export function CourtSvg({
  shots,
  color = 'var(--e-accent)',
  label,
  hoveredId,
  dimIds,
  onHover,
}: {
  shots: Shot[];
  color?: string;
  label?: string;
  hoveredId?: string;
  dimIds?: Set<string>;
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
      <CourtLines />
      {shots.map((shot) => {
        const { cx, cy } = shotPoint(shot);
        const active = hoveredId === shot.id;
        const muted = (Boolean(hoveredId) && !active) || Boolean(dimIds?.has(shot.id));
        const radius = active ? (shot.made ? 1.5 : 1.35) : shot.made ? 1 : 0.78;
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

/** Same court, shaded by how well the team shot from each zone. */
function ZoneCourt({ shots, label }: { shots: Shot[]; label: string }) {
  const rows = useMemo(() => zoneTable(shots), [shots]);
  return (
    <svg
      className="e-court is-zones"
      viewBox={`0 0 ${COURT.width} ${COURT.depth}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={label}
    >
      <path d={COURT_PATHS.paint} className="e-court-fill" />
      {ZONE_DRAW_ORDER.map((id) => {
        const row = rows.find((entry) => entry.id === id);
        return (
          <path
            key={id}
            d={ZONE_PATHS[id]}
            className="e-zone-fill"
            fillRule="evenodd"
            style={{ fill: zoneColor(row?.pct ?? null) }}
          />
        );
      })}
      <CourtLines />
      {ZONE_LABELS.map((entry) => {
        const row = rows.find((zone) => zone.id === entry.id);
        if (!row || !row.att) return null;
        return (
          <text key={entry.key} x={entry.x} y={entry.y} className="e-zone-label">
            {row.pct}%
          </text>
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
  const [view, setView] = useState<'shots' | 'zones'>('shots');
  const [highlight, setHighlight] = useState<Highlight | null>(null);
  const [playerId, setPlayerId] = useState('all');
  const [hover, setHover] = useState<HoverState | null>(null);
  const [note, setNote] = useState('');
  const stageRef = useRef<HTMLDivElement>(null);
  const team = side === 'away' ? away : home;

  const roster = useMemo(() => {
    const map = new Map<string, RosterEntry>();
    (box || []).forEach((entry) => {
      entry.players.forEach((player) => {
        map.set(player.id, { player, team: entry.team, labels: entry.labels });
      });
    });
    return map;
  }, [box]);

  const teamShots = useMemo(() => shots.filter((shot) => shot.teamId === team.id), [shots, team.id]);

  const shooters = useMemo(() => {
    const map = new Map<string, { id: string; name: string; made: number; att: number }>();
    teamShots.forEach((shot) => {
      if (!shot.athleteId) return;
      const entry = map.get(shot.athleteId) || {
        id: shot.athleteId,
        name: roster.get(shot.athleteId)?.player.name || shot.athleteName || 'Shooter',
        made: 0,
        att: 0,
      };
      entry.att += 1;
      if (shot.made) entry.made += 1;
      map.set(shot.athleteId, entry);
    });
    return [...map.values()].sort((a, b) => b.att - a.att || b.made - a.made);
  }, [teamShots, roster]);

  const filtered = useMemo(
    () => (playerId === 'all' ? teamShots : teamShots.filter((shot) => shot.athleteId === playerId)),
    [teamShots, playerId],
  );
  const summary = useMemo(() => shotSummary(filtered), [filtered]);
  const zones = useMemo(() => zoneTable(filtered), [filtered]);

  const dimIds = useMemo(() => {
    if (!highlight) return undefined;
    return new Set(filtered.filter((shot) => !shot[highlight]).map((shot) => shot.id));
  }, [filtered, highlight]);

  useEffect(() => {
    setHover(null);
  }, [side, playerId, view]);

  useEffect(() => {
    if (!hover) return undefined;
    const clear = () => setHover(null);
    window.addEventListener('scroll', clear, true);
    return () => window.removeEventListener('scroll', clear, true);
  }, [hover]);

  useEffect(() => {
    if (!note) return undefined;
    const id = window.setTimeout(() => setNote(''), 1800);
    return () => window.clearTimeout(id);
  }, [note]);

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

  /** Rasterise the chart in place and either download it or put it on the clipboard. */
  const exportImage = async (copy: boolean) => {
    const svg = stageRef.current?.querySelector('svg');
    if (!svg) return;
    try {
      const width = 1200;
      const height = Math.round((width * COURT.depth) / COURT.width);
      const clone = svg.cloneNode(true) as SVGSVGElement;
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', String(width));
      clone.setAttribute('height', String(height));
      const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
      style.textContent = EXPORT_CSS;
      clone.insertBefore(style, clone.firstChild);
      const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      background.setAttribute('width', String(COURT.width));
      background.setAttribute('height', String(COURT.depth));
      background.setAttribute('fill', '#1a2130');
      clone.insertBefore(background, style.nextSibling);

      const markup = new XMLSerializer().serializeToString(clone);
      const source = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }));
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('render failed'));
        image.src = source;
      });
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('no canvas');
      context.fillStyle = '#1a2130';
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      URL.revokeObjectURL(source);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('no image');
      if (copy) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setNote('Copied');
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `sideline-shots-${team.abbr.toLowerCase()}.png`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 2000);
        setNote('PNG saved');
      }
    } catch {
      setNote('Export blocked');
    }
  };

  const player = hover ? roster.get(hover.shot.athleteId) : undefined;
  const color = player?.team.color || team.color;
  const stat = (label: string): string => {
    if (!player) return '—';
    const index = player.labels.indexOf(label);
    return index >= 0 ? player.player.stats[index] || '—' : '—';
  };
  const hoverZone = hover ? ZONE_ROWS.find((zone) => zone.id === courtZone(hover.shot)) : undefined;

  return (
    <div className="e-shot">
      <div className="e-shot-head">
        <div className="e-team-toggle">
          {([['away', away], ['home', home]] as const).map(([key, entry]) => (
            <button
              key={key}
              className={side === key ? 'is-active' : ''}
              onClick={() => {
                setSide(key);
                setPlayerId('all');
              }}
              type="button"
            >
              <span className="e-shot-swatch" style={{ background: entry.color }} />
              <span>{entry.abbr}</span>
            </button>
          ))}
        </div>
        <div className="e-shot-actions">
          <button className="e-shot-btn" type="button" onClick={() => void exportImage(false)}>
            PNG
          </button>
          <button className="e-shot-btn" type="button" onClick={() => void exportImage(true)}>
            COPY
          </button>
        </div>
      </div>

      <div className="e-shot-summary">
        <b>{team.abbr}</b>
        <span>
          {summary.fgm}-{summary.fga} FG
        </span>
        <span>{summary.points} FG PTS</span>
        <span>eFG {summary.efg === null ? '—' : `${summary.efg.toFixed(1)}%`}</span>
        {note ? <em className="e-shot-note">{note}</em> : null}
      </div>

      {shooters.length > 1 && (
        <div className="e-shot-chips" role="group" aria-label="Filter by shooter">
          <button
            className={`e-shot-chip${playerId === 'all' ? ' is-active' : ''}`}
            type="button"
            onClick={() => setPlayerId('all')}
            aria-pressed={playerId === 'all'}
          >
            All
          </button>
          {shooters.map((shooter) => (
            <button
              key={shooter.id}
              className={`e-shot-chip${playerId === shooter.id ? ' is-active' : ''}`}
              type="button"
              onClick={() => setPlayerId(playerId === shooter.id ? 'all' : shooter.id)}
              aria-pressed={playerId === shooter.id}
              title={shooter.name}
            >
              <span>{shortName(shooter.name)}</span>
              <em>
                {shooter.made}-{shooter.att}
              </em>
            </button>
          ))}
        </div>
      )}

      <div className="e-shot-tools">
        <div className="e-shot-views" role="group" aria-label="Court view">
          <button
            className={view === 'shots' ? 'is-active' : ''}
            type="button"
            onClick={() => setView('shots')}
            aria-pressed={view === 'shots'}
          >
            SHOTS
          </button>
          <button
            className={view === 'zones' ? 'is-active' : ''}
            type="button"
            onClick={() => setView('zones')}
            aria-pressed={view === 'zones'}
          >
            ZONES
          </button>
        </div>
        <div className="e-shot-hl" role="group" aria-label="Highlight">
          <span>HIGHLIGHT</span>
          {HIGHLIGHTS.map((entry) => (
            <button
              key={entry.id}
              className={highlight === entry.id ? 'is-active' : ''}
              type="button"
              onClick={() => setHighlight(highlight === entry.id ? null : entry.id)}
              aria-pressed={highlight === entry.id}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </div>

      <div className="e-shot-stage" ref={stageRef}>
        {view === 'shots' ? (
          <CourtSvg
            shots={filtered}
            color={team.color}
            label={`${team.abbr} shot chart: ${summary.fgm} of ${summary.fga}`}
            hoveredId={hover?.shot.id}
            dimIds={dimIds}
            onHover={handleHover}
          />
        ) : (
          <ZoneCourt shots={filtered} label={`${team.abbr} shot zones`} />
        )}
        {hover &&
          view === 'shots' &&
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
                  {(hoverZone?.label || 'Shot').toUpperCase()}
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
            document.body,
          )}
      </div>

      <div className="e-shot-legend">
        {view === 'shots' ? (
          <>
            <span className="e-legend-made">made</span>
            <span className="e-legend-miss">missed</span>
            <em>{filtered.length ? 'Hover or tap a shot for the play.' : 'No attempts in this filter yet.'}</em>
          </>
        ) : (
          <>
            <span className="e-legend-cold">cold</span>
            <span className="e-legend-hot">hot</span>
            <em>Shaded by FG% from each zone.</em>
          </>
        )}
      </div>

      <table className="e-shot-table">
        <thead>
          <tr>
            <th scope="col">Zone</th>
            <th scope="col">FG</th>
            <th scope="col">FG%</th>
            <th scope="col">Share</th>
          </tr>
        </thead>
        <tbody>
          {zones.map((zone) => (
            <tr key={zone.id} className={zone.att ? undefined : 'is-empty'}>
              <th scope="row">{zone.label}</th>
              <td>
                {zone.made}-{zone.att}
              </td>
              <td>{zone.pct === null ? '—' : `${zone.pct}%`}</td>
              <td>{zone.att ? `${zone.share}%` : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
