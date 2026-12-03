import React from 'react';
import { ordinal } from './client';
import { GamePulse, ScoringRun } from './types';
import { readableTeamColor } from './shotColor';

function runLabel(run: ScoringRun): string {
  return `${run.abbr} ${run.points}–0`;
}

function spanOf(run: ScoringRun): string {
  const start = `${ordinal(run.startPeriod)} ${run.startClock}`;
  const end = `${ordinal(run.endPeriod)} ${run.endClock}`;
  return start === end ? start : `${start} → ${end}`;
}

export function GamePulseCard({ pulse, live = true }: { pulse: GamePulse; live?: boolean }) {
  if (!pulse.current && !pulse.biggest) return null;
  const biggest = pulse.biggest;
  const current = pulse.current;
  const rows = pulse.runs.filter((run) => run !== current);
  return (
    <div className="e-pulse">
      <div className="e-pulse-top">
        <div className="e-pulse-stat">
          <em>{live ? 'LIVE RUN' : 'LATEST RUN'}</em>
          {current ? (
            <>
              <b style={{ color: readableTeamColor(current.color) }}>{runLabel(current)}</b>
              <span>{spanOf(current)}</span>
            </>
          ) : (
            <b className="is-quiet">—</b>
          )}
        </div>
        <div className="e-pulse-stat">
          <em>BIGGEST RUN</em>
          {biggest ? (
            <>
              <b style={{ color: readableTeamColor(biggest.color) }}>{runLabel(biggest)}</b>
              <span>{spanOf(biggest)}</span>
            </>
          ) : (
            <b className="is-quiet">—</b>
          )}
        </div>
      </div>
      {rows.length > 1 && (
        <ol className="e-pulse-list">
          {rows.slice(1, 4).map((run, index) => (
            <li key={`${run.teamId}-${run.startPeriod}-${run.startClock}-${index}`}>
              <span className="e-pulse-dot" style={{ background: readableTeamColor(run.color) }} />
              <b>{runLabel(run)}</b>
              <span>{spanOf(run)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
