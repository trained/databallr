import React from 'react';
import { SeasonFactors } from './types';

type Row = {
  key: keyof SeasonFactors['ranks'] | null;
  label: string;
  value: number | null;
  format: (value: number) => string;
  note: string;
  signed?: boolean;
};

function rankClass(rank: string): string {
  const value = Number(String(rank).replace(/[^0-9]/g, ''));
  if (!Number.isFinite(value) || value < 1) return '';
  if (value <= 5) return ' is-top';
  if (value <= 10) return ' is-good';
  if (value >= 26) return ' is-low';
  return '';
}

/**
 * Databallr-style season profile: the same six factors as the live game card,
 * but for the whole season, with ESPN's league rank wherever it publishes one.
 */
export function SeasonFactorsCard({ factors, color }: { factors: SeasonFactors; color: string }) {
  const rows: Row[] = [
    {
      key: 'ortg',
      label: 'OFF RTG',
      value: factors.ortg,
      format: (value) => value.toFixed(1),
      note: 'Points scored per 100 possessions.',
    },
    {
      key: 'drtg',
      label: 'DEF RTG',
      value: factors.drtg,
      format: (value) => value.toFixed(1),
      note: 'Estimated from opponent points per game over estimated possessions.',
    },
    {
      key: null,
      label: 'NET RTG',
      value: factors.net,
      format: (value) => `${value > 0 ? '+' : ''}${value.toFixed(1)}`,
      note: 'Offensive rating minus defensive rating.',
      signed: true,
    },
    {
      key: 'efg',
      label: 'eFG%',
      value: factors.efg,
      format: (value) => value.toFixed(1),
      note: 'Field goal percentage with threes weighted 1.5x.',
    },
    {
      key: 'tovPct',
      label: 'TOV%',
      value: factors.tovPct,
      format: (value) => value.toFixed(1),
      note: 'Turnovers per possession used.',
    },
    {
      key: 'orbPct',
      label: 'ORB%',
      value: factors.orbPct,
      format: (value) => value.toFixed(1),
      note: 'Share of available offensive rebounds grabbed.',
    },
    {
      key: 'ftr',
      label: 'FT RATE',
      value: factors.ftr,
      format: (value) => value.toFixed(1),
      note: 'Free throw attempts per field goal attempt.',
    },
    {
      key: 'pace',
      label: 'PACE',
      value: factors.pace,
      format: (value) => value.toFixed(1),
      note: 'Possessions per 48 minutes.',
    },
  ];

  const visibleRows = rows.filter((row) => row.value !== null);

  return (
    <div className="e-season">
      <div className="e-season-top" style={{ borderLeftColor: color }}>
        <span className="e-season-title">SEASON PROFILE</span>
        <span className="e-season-meta">
          {factors.seasonLabel} · {factors.games} GP
        </span>
      </div>
      <div className="e-season-rows">
        {visibleRows.map((row) => {
          const rank = row.key ? factors.ranks[row.key] : '';
          const value = row.value;
          return (
            <div className="e-season-row" key={row.label} title={row.note}>
              <span className="e-season-label">{row.label}</span>
              <span
                className={`e-season-value${
                  row.signed && value !== null ? (value > 0 ? ' is-up' : value < 0 ? ' is-down' : '') : ''
                }`}
              >
                {value === null ? '–' : row.format(value)}
                {row.label === 'DEF RTG' && value !== null ? <sup>*</sup> : null}
              </span>
              <span className={`e-season-rank${rank ? rankClass(rank) : ''}`}>{rank ? `#${rank}` : ''}</span>
            </div>
          );
        })}
      </div>
      <p className="e-season-foot">
        {factors.source === 'basic'
          ? 'Basic team feed: league ranks and ORB% need ESPN\u2019s advanced feed. DEF RTG is estimated.'
          : 'League rank in gold is top five. DEF RTG is estimated; every other rate is ESPN\u2019s season figure.'}
      </p>
    </div>
  );
}
