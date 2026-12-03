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

function duration(seconds?: number): string | null {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.round(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** "2:34 · 6 trips · 1.50 PPP · 4 stops" — the shape of the run, not just its size. */
function buildFacts(run: ScoringRun): string {
  const parts: string[] = [];
  const took = duration(run.seconds);
  if (took) parts.push(took);
  if (run.possessions && run.possessions > 0) {
    // Possessions carry free-throw fractions, but nobody says "10.9 trips".
    const trips = Math.max(1, Math.round(run.possessions));
    parts.push(`${trips} ${trips === 1 ? 'trip' : 'trips'}`);
    parts.push(`${(run.points / run.possessions).toFixed(2)} PPP`);
  }
  if (typeof run.stops === 'number' && run.stops > 0) {
    parts.push(`${run.stops} ${run.stops === 1 ? 'stop' : 'stops'}`);
  }
  return parts.join(' · ');
}

function RunBuild({ run }: { run: ScoringRun }) {
  const facts = buildFacts(run);
  const lineup = (run.lineup || []).filter(Boolean);
  // A run that crossed a substitution belongs to more than one five; the label
  // says so rather than implying one group did all of it.
  const partial = typeof run.lineupShare === 'number' && run.lineupShare > 0 && run.lineupShare < 0.85;
  return (
    <>
      {facts && <span className="e-pulse-build">{facts}</span>}
      {lineup.length === 5 && (
        <span className="e-pulse-five">
          <i>{partial ? 'MOSTLY WITH' : 'WITH'}</i>
          <b>{lineup.join(' · ')}</b>
        </span>
      )}
    </>
  );
}

export function GamePulseCard({ pulse, live = true }: { pulse: GamePulse; live?: boolean }) {
  if (!pulse.current && !pulse.biggest) return null;
  const biggest = pulse.biggest;
  const current = pulse.current;
  // The runs list is the biggest and latest, minus whatever is already shown
  // above it: enrichment returns one object per run, so identity works.
  const rows = pulse.runs.filter((run) => run !== current && run !== biggest);
  return (
    <div className="e-pulse">
      <div className={`e-pulse-top${current ? '' : ' is-solo'}`}>
        {current && (
          <div className="e-pulse-stat">
            <em>{live ? 'LIVE RUN' : 'LATEST RUN'}</em>
            <b style={{ color: readableTeamColor(current.color) }}>{runLabel(current)}</b>
            <span>{spanOf(current)}</span>
            <RunBuild run={current} />
          </div>
        )}
        <div className="e-pulse-stat">
          <em>BIGGEST RUN</em>
          {biggest ? (
            <>
              <b style={{ color: readableTeamColor(biggest.color) }}>{runLabel(biggest)}</b>
              <span>{spanOf(biggest)}</span>
              <RunBuild run={biggest} />
            </>
          ) : (
            <b className="is-quiet">—</b>
          )}
        </div>
      </div>
      {rows.length > 1 && (
        <ol className="e-pulse-list">
          {rows.slice(0, 3).map((run, index) => (
            <li key={`${run.teamId}-${run.startPeriod}-${run.startClock}-${index}`}>
              <span className="e-pulse-dot" style={{ background: readableTeamColor(run.color) }} />
              <b>{runLabel(run)}</b>
              <span>{spanOf(run)}</span>
              <RunBuild run={run} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
