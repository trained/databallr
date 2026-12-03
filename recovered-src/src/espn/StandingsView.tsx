import React, { useEffect, useRef, useState } from 'react';
import { ENDPOINTS, TTL, espnJson } from './client';
import { normalizeStandings } from './normalize';
import { ConfStandings } from './types';
import { ErrorState, Logo, SkeletonRows } from './bits';

export function StandingsView({ onTeam }: { onTeam: (teamId: string) => void }) {
  const [groups, setGroups] = useState<ConfStandings[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    setLoading(true);
    espnJson(ENDPOINTS.standings(), TTL.standings)
      .then((json) => {
        setGroups(normalizeStandings(json));
        setError(null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load standings'))
      .finally(() => setLoading(false));
  }, [attempt]);

  // Retry this view alone: reloading the page would throw away the tab and the
  // drill-down the user was already in.
  const retry = () => {
    loaded.current = false;
    setLoading(true);
    setError(null);
    setAttempt((count) => count + 1);
  };

  if (loading) {
    return (
      <div className="e-pad">
        <SkeletonRows count={10} height={38} />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={retry} />;
  }

  if (!groups.length) {
    return <ErrorState message="Standings are unavailable right now." />;
  }

  const group = groups[Math.min(active, groups.length - 1)];

  return (
    <div className="e-standings">
      <div className="e-segmented is-conf">
        {groups.map((item, index) => (
          <button
            key={item.name}
            type="button"
            className={index === active ? 'is-active' : ''}
            onClick={() => setActive(index)}
          >
            {item.name.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="e-table-wrap">
        <table className="e-table e-standings-table">
          <thead>
            <tr>
              <th className="e-col-name">TEAM</th>
              <th>W</th>
              <th>L</th>
              <th>PCT</th>
              <th>GB</th>
              <th>PPG</th>
              <th>OPP</th>
              <th>DIFF</th>
              <th>L10</th>
              <th>STRK</th>
            </tr>
          </thead>
          <tbody>
            {group.rows.map((row, index) => (
              <tr key={row.team.id} onClick={() => onTeam(row.team.id)}>
                <td className="e-col-name">
                  <span className="e-standings-team">
                    <span className="e-rank">{index + 1}</span>
                    <Logo src={row.team.logo} size={20} />
                    <span className="e-standings-name">{row.team.abbr}</span>
                  </span>
                </td>
                <td>{row.wins}</td>
                <td>{row.losses}</td>
                <td>{row.pct}</td>
                <td>{row.gb || '–'}</td>
                <td>{row.ppg ? Number(row.ppg).toFixed(1) : '–'}</td>
                <td>{row.oppg ? Number(row.oppg).toFixed(1) : '–'}</td>
                <td className={String(row.diff).startsWith('-') ? 'is-negative' : 'is-positive'}>
                  {row.diff
                    ? Number(row.diff) > 0
                      ? `+${Number(row.diff).toFixed(1)}`
                      : Number(row.diff).toFixed(1)
                    : '–'}
                </td>
                <td>{row.last10 || '–'}</td>
                <td
                  className={
                    row.streak?.startsWith('W')
                      ? 'is-positive'
                      : row.streak?.startsWith('L')
                        ? 'is-negative'
                        : undefined
                  }
                >
                  {row.streak || '–'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="e-footnote">Tap a team for its roster. Standings refresh hourly.</p>
    </div>
  );
}
