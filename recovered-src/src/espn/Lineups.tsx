import React, { useMemo, useState } from 'react';
import { LineupSort, LineupSortColumn, LineupUnit, buildLineups, lineupRatings, sortLineups } from './lineupModel';
import { TeamSide } from './types';
import { Logo } from './bits';
import { readableTeamColor } from './shotColor';
import { usePanelPrefs } from './panelPrefs';

const SIZES = [5, 4, 3, 2] as const;
const COLUMNS: { id: LineupSortColumn; label: string }[] = [
  { id: 'min', label: 'MIN' },
  { id: 'off', label: 'OFF' },
  { id: 'def', label: 'DEF' },
  { id: 'net', label: 'NET' },
];

function minutes(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

const whole = (value: number | null): string => (value === null ? '—' : String(Math.round(value)));

const signedWhole = (value: number | null): string => {
  if (value === null) return '—';
  const rounded = Math.round(value);
  if (rounded > 0) return `+${rounded}`;
  if (rounded === 0) return '0';
  return `−${Math.abs(rounded)}`;
};

const signed = (value: number | null): string => {
  if (value === null) return '—';
  return value > 0 ? `+${value.toFixed(1)}` : value === 0 ? '0.0' : `−${Math.abs(value).toFixed(1)}`;
};

const periodLabel = (period: number): string => (period <= 4 ? `Q${period}` : period === 5 ? 'OT' : `${period - 4}OT`);

const netClass = (value: number | null): string =>
  value !== null && value > 0 ? ' is-pos' : value !== null && value < 0 ? ' is-neg' : '';

function sumUnits(units: LineupUnit[]) {
  return units.reduce(
    (totals, unit) => ({
      seconds: totals.seconds + unit.seconds,
      pointsFor: totals.pointsFor + unit.pointsFor,
      pointsAgainst: totals.pointsAgainst + unit.pointsAgainst,
      possessionsFor: totals.possessionsFor + unit.possessionsFor,
      possessionsAgainst: totals.possessionsAgainst + unit.possessionsAgainst,
      stints: totals.stints + unit.stints,
    }),
    { seconds: 0, pointsFor: 0, pointsAgainst: 0, possessionsFor: 0, possessionsAgainst: 0, stints: 0 },
  );
}

export function LineupsView({
  payload,
  away,
  home,
  live,
}: {
  payload: any;
  away: TeamSide;
  home: TeamSide;
  live: boolean;
}) {
  const panel = usePanelPrefs();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [period, setPeriod] = useState<number | null>(null);
  const [size, setSize] = useState<number>(5);
  const [sort, setSort] = useState<LineupSort | null>(null);

  // Every period the log reaches, so the window matches what actually happened.
  const periods = useMemo(() => {
    const found = new Set<number>();
    (payload?.plays || []).forEach((play: any) => {
      const value = Number(play?.period?.number);
      if (Number.isFinite(value) && value >= 1) found.add(value);
    });
    return [...found].sort((a, b) => a - b);
  }, [payload]);

  const boards = useMemo(() => buildLineups(payload, period ?? undefined, size), [payload, period, size]);
  const sides: { team: TeamSide; lineups?: (typeof boards)[number] }[] = [
    { team: away, lineups: boards.find((entry) => entry.teamId === away.id) },
    { team: home, lineups: boards.find((entry) => entry.teamId === home.id) },
  ];
  const active = sides[Math.min(index, sides.length - 1)];
  const board = active.lineups;
  const names = board?.names || {};
  const pad = Math.max(0, Number(panel.lineupPad) || 0);
  const minSeconds = Math.max(0, Number(panel.lineupMinSeconds) || 0);

  // The team's window, used to pad thin samples toward what the team actually did.
  const baseline = useMemo(() => {
    const team = lineupRatings(sumUnits(board?.units || []));
    return team.off !== null && team.def !== null ? { off: team.off, def: team.def } : undefined;
  }, [board]);

  // The rotation, most minutes first, so the picker reads like the bench sheet.
  const rotation = useMemo(() => {
    if (!board) return [];
    const seconds = new Map<string, number>();
    board.units.forEach((unit) => {
      unit.players.forEach((id) => seconds.set(id, (seconds.get(id) || 0) + unit.seconds / Math.max(1, unit.players.length)));
    });
    return [...seconds.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
  }, [board]);

  // A lineup matches when it holds every player picked: pick two and you see the
  // groups those two shared, which is the question this tab exists to answer.
  // Groups under the minimum-minutes setting are hidden, and a zero-second stint
  // is bookkeeping between two subs at the same clock, not a lineup anyone played.
  const units = useMemo(() => {
    const floor = Math.max(1, minSeconds);
    const all = (board?.units || []).filter((unit) => unit.seconds >= floor);
    const matching = picked.length ? all.filter((unit) => picked.every((id) => unit.players.includes(id))) : all;
    return sortLineups(matching, sort, pad > 0 ? baseline : undefined, pad);
  }, [board, picked, sort, baseline, pad, minSeconds]);

  const totals = useMemo(() => sumUnits(units), [units]);
  const combined = lineupRatings(totals, pad > 0 ? baseline : undefined, pad);

  const cycle = (column: LineupSortColumn) =>
    setSort((current) => {
      if (!current || current.column !== column) return { column, dir: 'desc' };
      if (current.dir === 'desc') return { column, dir: 'asc' };
      return null;
    });

  if (!board) {
    return <p className="e-note">ESPN didn't publish substitutions for this team.</p>;
  }

  return (
    <div className="e-lineups-view">
      <div className="e-team-toggle">
        {sides.map((side, position) => (
          <button
            key={side.team.id}
            type="button"
            className={position === index ? 'is-active' : ''}
            aria-pressed={position === index}
            onClick={() => {
              setIndex(position);
              setPicked([]);
            }}
          >
            <Logo src={side.team.logo} size={20} />
            <span>{side.team.abbr}</span>
          </button>
        ))}
      </div>

      {periods.length > 1 && (
        <div className="e-period-filter" role="group" aria-label="Lineup window">
          <button
            type="button"
            className={period === null ? 'is-active' : ''}
            aria-pressed={period === null}
            onClick={() => setPeriod(null)}
          >
            ALL
          </button>
          {periods.map((value) => (
            <button
              key={value}
              type="button"
              className={period === value ? 'is-active' : ''}
              aria-pressed={period === value}
              onClick={() => setPeriod(value)}
            >
              {periodLabel(value)}
            </button>
          ))}
        </div>
      )}

      <div className="e-period-filter e-lineup-size" role="group" aria-label="Lineup size">
        {SIZES.map((value) => (
          <button
            key={value}
            type="button"
            className={size === value ? 'is-active' : ''}
            aria-pressed={size === value}
            onClick={() => {
              setSize(value);
              setPicked((current) => current.slice(0, value));
            }}
          >
            {value}-MAN
          </button>
        ))}
      </div>

      {live && period === null && board.current.length === 5 && (
        <div className="e-lineup-now" style={{ borderLeftColor: readableTeamColor(active.team.color) }}>
          <em>ON COURT</em>
          <span>{board.current.map((id) => names[id] || '—').join(' · ')}</span>
        </div>
      )}

      <div className="e-player-chips" role="group" aria-label="Filter lineups by player">
        {rotation.map((id) => (
          <button
            key={id}
            type="button"
            className={picked.includes(id) ? 'is-active' : ''}
            aria-pressed={picked.includes(id)}
            onClick={() =>
              setPicked((current) =>
                current.includes(id)
                  ? current.filter((entry) => entry !== id)
                  : [...current, id].slice(0, size),
              )
            }
          >
            {names[id] || '—'}
          </button>
        ))}
        {picked.length > 0 && (
          <button type="button" className="e-player-chip-clear" onClick={() => setPicked([])}>
            CLEAR
          </button>
        )}
      </div>

      {picked.length > 0 && (
        <div className="e-lineup-summary">
          <span className="e-lineup-summary-label">
            {picked.map((id) => names[id]).join(' + ')} · {units.length} {units.length === 1 ? 'group' : 'groups'}
            {period !== null ? ` in ${periodLabel(period)}` : ''}
          </span>
          <span className="e-lineup-summary-stats">
            <em>{minutes(totals.seconds)}</em>
            <span>{combined.off === null ? '—' : combined.off.toFixed(1)} OFF</span>
            <span>{combined.def === null ? '—' : combined.def.toFixed(1)} DEF</span>
            <span className={netClass(combined.net)}>{signed(combined.net)} NET</span>
          </span>
        </div>
      )}

      {units.length === 0 ? (
        <p className="e-note">
          {picked.length
            ? 'Those players never shared the floor in this window.'
            : minSeconds > 0
              ? `No ${size}-man group reached ${Math.round(minSeconds / 60)} minutes. Lower the minimum in Settings.`
              : `No substitutions in ${period !== null ? periodLabel(period) : 'this window'}.`}
        </p>
      ) : (
        <>
          <div className="e-lineup-head">
            <span>LINEUP</span>
            {COLUMNS.map((column) => (
              <button
                key={column.id}
                type="button"
                className={`e-lineup-sort${sort?.column === column.id ? ' is-active' : ''}`}
                aria-pressed={sort?.column === column.id}
                aria-label={`Sort by ${column.label}`}
                onClick={() => cycle(column.id)}
              >
                {column.label}
                <i aria-hidden="true">{sort?.column === column.id ? (sort.dir === 'desc' ? '↓' : '↑') : ''}</i>
              </button>
            ))}
          </div>
          <ol className="e-lineup-list">
            {units.map((unit) => {
              const ratings = lineupRatings(unit, pad > 0 ? baseline : undefined, pad);
              return (
                <li key={unit.key}>
                  <span className="e-lineup-five">
                    {unit.players.map((id) => (
                      <b key={id}>{names[id] || '—'}</b>
                    ))}
                  </span>
                  <span className="e-lineup-min">{minutes(unit.seconds)}</span>
                  <span className="e-lineup-rate">{whole(ratings.off)}</span>
                  <span className="e-lineup-rate">{whole(ratings.def)}</span>
                  <span className={`e-lineup-net${netClass(ratings.net)}`}>{signedWhole(ratings.net)}</span>
                </li>
              );
            })}
          </ol>
          <p className="e-lineup-note">
            OFF and DEF are points per 100 possessions, counted from every shot, turnover, free throw and player
            offensive rebound in the log. Tap a column to sort, tap players to see only the groups they share.
            {pad > 0 ? ` Thin samples are padded by ${pad} possessions toward the team's night.` : ' Padding is off, so these are raw per-100 numbers.'}
          </p>
        </>
      )}
    </div>
  );
}
