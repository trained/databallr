import React from 'react';
import { TeamFactors, TeamSide } from './types';
import { Signed } from './bits';
import { readableTeamColor } from './shotColor';

type Row = {
  label: string;
  away: number;
  home: number;
  format: (value: number) => string;
  /** Lower is better for defensive rating and turnover rate. */
  lower?: boolean;
  note: string;
};

export function SixFactors({
  factors,
  away,
  home,
}: {
  factors: TeamFactors[];
  away: TeamSide;
  home: TeamSide;
}) {
  if (factors.length < 2) return null;
  const awayRow = factors.find((row) => row.teamId === away.id) || factors[0];
  const homeRow = factors.find((row) => row.teamId === home.id) || factors[1];
  // Team colours here are ink and small bars on the dark panel, where a black
  // kit disappears; the labels and the split bar both take the lifted colour.
  const awayColor = readableTeamColor(away.color);
  const homeColor = readableTeamColor(home.color);

  const rows: Row[] = [
    { label: 'OFF RTG', away: awayRow.ortg, home: homeRow.ortg, format: (v) => v.toFixed(1), note: 'Points scored per 100 possessions.' },
    { label: 'DEF RTG', away: awayRow.drtg, home: homeRow.drtg, format: (v) => v.toFixed(1), lower: true, note: 'Points allowed per 100 possessions.' },
    { label: 'NET RTG', away: awayRow.net, home: homeRow.net, format: (v) => `${v > 0 ? '+' : ''}${v.toFixed(1)}`, note: 'Offensive rating minus defensive rating.' },
    { label: 'eFG%', away: awayRow.efg, home: homeRow.efg, format: (v) => `${v.toFixed(1)}`, note: 'Field goal % with threes weighted 1.5x.' },
    { label: 'TOV%', away: awayRow.tovPct, home: homeRow.tovPct, format: (v) => `${v.toFixed(1)}`, lower: true, note: 'Turnovers per possession used.' },
    { label: 'ORB%', away: awayRow.orbPct, home: homeRow.orbPct, format: (v) => `${v.toFixed(1)}`, note: 'Share of available offensive rebounds grabbed.' },
    { label: 'FT RATE', away: awayRow.ftr, home: homeRow.ftr, format: (v) => `${v.toFixed(1)}`, note: 'Free throw attempts per field goal attempt.' },
  ];

  const better = (row: Row, value: number): boolean => {
    const other = value === row.away ? row.home : row.away;
    if (value === other) return false;
    return row.lower ? value < other : value > other;
  };

  return (
    <div className="e-factor">
      <div className="e-factor-head">
        <span className="e-factor-team" style={{ color: awayColor }}>
          {away.abbr}
        </span>
        <span className="e-factor-head-label">SIX FACTORS</span>
        <span className="e-factor-team is-home" style={{ color: homeColor }}>
          {home.abbr}
        </span>
      </div>
      {rows.map((row) => {
        const total = Math.abs(row.away) + Math.abs(row.home);
        const awayShare = total > 0 ? (Math.abs(row.away) / total) * 100 : 50;
        const signed = row.label === 'NET RTG';
        return (
          <div key={row.label} className="e-factor-row" title={row.note}>
            <span className={`e-factor-value${better(row, row.away) ? ' is-best' : ''}`}>
              <Signed value={row.format(row.away)} />
            </span>
            <span className="e-factor-label">{row.label}</span>
            <span className={`e-factor-value is-home${better(row, row.home) ? ' is-best' : ''}`}>
              <Signed value={row.format(row.home)} />
            </span>
            {!signed && (
              <span className="e-factor-bar">
                <span style={{ width: `${awayShare}%`, background: awayColor }} />
                <span style={{ width: `${100 - awayShare}%`, background: homeColor }} />
              </span>
            )}
          </div>
        );
      })}
      <div className="e-factor-foot">
        <span>{away.abbr} {awayRow.pace} poss</span>
        <span>{home.abbr} {homeRow.pace} poss</span>
        <span className="e-factor-note">FGA + 0.44·FTA − ORB + TOV</span>
      </div>
    </div>
  );
}
