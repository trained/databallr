import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { ENDPOINTS, TTL, espnJson, fmtNum, fmtPct, withAlpha } from './client';
import { normalizeBio, normalizePlayerSeason } from './normalize';
import { ComputedStats, PlayerBio, PlayerSeason, PlayerTarget } from './types';
import { ErrorState, LiveDot, Logo, Skeleton } from './bits';
import { CourtSvg } from './CourtChart';
import { ZONE_ROWS, courtZone } from './court';
import { readableTeamColor } from './shotColor';

type AdvRow = { label: string; value: string; pct: number | null; note: string };

const clampPct = (value: number | null, max: number): number | null => {
  if (value === null || !Number.isFinite(value) || max <= 0) return null;
  return Math.max(2, Math.min(100, (value / max) * 100));
};

function advancedRows(stats: ComputedStats): AdvRow[] {
  return [
    {
      label: 'True Shooting %',
      value: fmtPct(stats.ts),
      pct: clampPct(stats.ts, 70),
      note: 'Points per shot attempt, weighting 3s and free throws. League average is ~57%.',
    },
    {
      label: 'Effective FG %',
      value: fmtPct(stats.efg),
      pct: clampPct(stats.efg, 65),
      note: 'Field goal % with 3-pointers counted 1.5x. Strips out free throws.',
    },
    {
      label: 'Points / 36',
      value: fmtNum(stats.pts36),
      pct: clampPct(stats.pts36, 40),
      note: 'Scoring rate normalized to 36 minutes, so bench and starter minutes compare evenly.',
    },
    {
      label: 'Rebounds / 36',
      value: fmtNum(stats.reb36),
      pct: clampPct(stats.reb36, 16),
      note: 'Rebounding rate per 36 minutes.',
    },
    {
      label: 'Assists / 36',
      value: fmtNum(stats.ast36),
      pct: clampPct(stats.ast36, 14),
      note: 'Playmaking rate per 36 minutes.',
    },
    {
      label: 'Assist / Turnover',
      value: stats.astTo !== null ? fmtNum(stats.astTo, 2) : '—',
      pct: clampPct(stats.astTo, 5),
      note: 'Assists per turnover. Above 3.0 is strong for a primary ball handler.',
    },
    {
      label: 'Steal / Turnover',
      value: stats.stlTo !== null ? fmtNum(stats.stlTo, 2) : '—',
      pct: clampPct(stats.stlTo, 2),
      note: 'Deflections that turn into steals relative to giveaways.',
    },
    {
      label: '3PA Rate',
      value: fmtPct(stats.tpaRate, 1),
      pct: clampPct(stats.tpaRate, 60),
      note: 'Share of shot attempts taken from three.',
    },
    {
      label: 'Free Throw Rate',
      value: fmtPct(stats.ftr, 1),
      pct: clampPct(stats.ftr, 60),
      note: 'Free throw attempts per field goal attempt — how often he draws contact.',
    },
    {
      label: 'Scoring Efficiency',
      value: stats.scEff !== null ? fmtNum(stats.scEff, 3) : '—',
      pct: clampPct(stats.scEff, 2),
      note: "ESPN's SC-EFF: points produced per shot attempt.",
    },
    {
      label: 'Shot Efficiency',
      value: stats.shEff !== null ? fmtPct(stats.shEff * 100, 1) : '—',
      pct: clampPct(stats.shEff !== null ? stats.shEff * 100 : null, 100),
      note: "ESPN's SH-EFF: shooting efficiency on the shots he takes.",
    },
    {
      label: 'Double-Doubles',
      value: stats.dd2 !== null ? fmtNum(stats.dd2, 0) : '—',
      pct: clampPct(stats.dd2, 30),
      note: 'Games this season with 10+ in two stat categories.',
    },
    {
      label: 'Triple-Doubles',
      value: stats.td3 !== null ? fmtNum(stats.td3, 0) : '—',
      pct: clampPct(stats.td3, 10),
      note: 'Games this season with 10+ in three stat categories.',
    },
  ];
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="e-stat">
      <span className="e-stat-value">{value}</span>
      <span className="e-stat-label">{label}</span>
    </div>
  );
}

function ShootingSplits({ season }: { season: PlayerSeason }) {
  const rows = [
    { label: 'FG', made: season.totals['FG'], pct: season.stats.fgPct },
    { label: '3PT', made: season.totals['3PT'], pct: season.stats.tpPct },
    { label: 'FT', made: season.totals['FT'], pct: season.stats.ftPct },
  ].filter((row) => row.pct !== null || row.made);
  if (!rows.length) return null;
  return (
    <div className="e-split">
      <div className="e-block-title">SHOOTING</div>
      {rows.map((row) => (
        <div key={row.label} className="e-split-row">
          <span className="e-split-label">{row.label}</span>
          <span className="e-split-made">{row.made || '—'}</span>
          <span className="e-split-bar">
            <span style={{ width: `${Math.max(2, Math.min(100, row.pct ?? 0))}%` }} />
          </span>
          <span className="e-split-pct">{fmtPct(row.pct)}</span>
        </div>
      ))}
    </div>
  );
}

function lineStat(line: { labels: string[]; stats: string[] }, label: string): string | undefined {
  const index = line.labels.indexOf(label);
  return index >= 0 ? line.stats[index] : undefined;
}

/** Tonight's box line, with the game it came from, so the card can't be mistaken for a season profile. */
function TonightBlock({ target }: { target: PlayerTarget }) {
  const line = target.gameLine;
  if (!line) return null;
  const game = target.game;
  const headline = ['PTS', 'REB', 'AST']
    .map((label) => ({ label, value: lineStat(line, label) }))
    .filter((row): row is { label: string; value: string } => row.value !== undefined);
  const rest = ['MIN', 'FG', '3PT', 'FT', 'STL', 'BLK', 'TO', '+/-']
    .map((label) => ({ label, value: lineStat(line, label) }))
    .filter((row): row is { label: string; value: string } => row.value !== undefined);
  if (!headline.length && !rest.length) return null;
  return (
    <section className="e-sheet-block">
      <header className="e-sheet-block-head">
        <span className="e-sheet-block-title">TONIGHT</span>
        {game && (
          <span className={`e-tonight-flag${game.state === 'in' ? ' is-live' : ''}`}>
            {game.state === 'in' ? (
              <>
                <LiveDot />
                {game.status || 'LIVE'}
              </>
            ) : (
              <b>{game.state === 'post' ? game.status || 'FINAL' : 'TONIGHT'}</b>
            )}
          </span>
        )}
      </header>
      <div className="e-tonight" style={{ borderLeftColor: readableTeamColor(target.teamColor) }}>
        <div className="e-tonight-big">
          {headline.map((row) => (
            <div key={row.label} className={`e-tonight-stat${row.label === 'PTS' ? ' is-lead' : ''}`}>
              <span className="e-tonight-value">{row.value}</span>
              <span className="e-tonight-label">{row.label}</span>
            </div>
          ))}
        </div>
        {rest.length > 0 && (
          <div className="e-tonight-small">
            {rest.map((row) => (
              <span key={row.label} className="e-tonight-pill">
                <em>{row.label}</em>
                {row.value}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function PlayerSheet({ target, onClose }: { target: PlayerTarget; onClose: () => void }) {
  const [season, setSeason] = useState<PlayerSeason | null>(null);
  const [bio, setBio] = useState<Partial<PlayerBio>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [tab, setTab] = useState<'season' | 'advanced' | 'shots'>('season');

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  // aria-modal promises the panel behind is inert, so the card has to take
  // focus, keep Tab inside it, and hand focus back to the row that opened it.
  const sheetRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const node = sheetRef.current;
    node?.querySelector<HTMLElement>('.e-sheet-close')?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !node) return;
      const items = [...node.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])')].filter(
        (el) => !el.hasAttribute('disabled') && el.offsetParent !== null,
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
    };
    node?.addEventListener('keydown', trap);
    return () => {
      node?.removeEventListener('keydown', trap);
      if (opener && document.contains(opener)) opener.focus();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSeason(null);
    setBio({});
    setTab('season');

    const statsRequest = espnJson(ENDPOINTS.athleteStats(target.id), TTL.athlete)
      .then((payload) => (cancelled ? null : normalizePlayerSeason(payload, target.teamId)))
      .catch(() => null);
    const bioRequest = espnJson(ENDPOINTS.athlete(target.id), TTL.athlete)
      .then((payload) => (cancelled ? null : normalizeBio(payload)))
      .catch(() => ({}));

    Promise.all([statsRequest, bioRequest])
      .then(([seasonData, bioData]) => {
        if (cancelled) return;
        setSeason(seasonData);
        setBio(bioData || {});
        if (!seasonData) setError('No season stats are published for this player yet.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [target.id, target.teamId, attempt]);

  const identity = useMemo(() => {
    return {
      name: bio.name || target.name,
      jersey: bio.jersey || target.jersey,
      position: bio.position || target.position,
      headshot: bio.headshot || target.headshot,
      height: bio.height || '',
      weight: bio.weight || '',
      age: bio.age || '',
      experience: bio.experience || '',
      college: bio.college || '',
      draft: bio.draft || '',
    };
  }, [bio, target]);

  const chips = [
    identity.age && { label: 'AGE', value: identity.age },
    identity.height && { label: 'HT', value: identity.height },
    identity.weight && { label: 'WT', value: identity.weight },
    identity.experience && { label: 'EXP', value: identity.experience },
    identity.college && { label: 'COLLEGE', value: identity.college },
    identity.draft && { label: 'DRAFT', value: identity.draft },
  ].filter(Boolean) as { label: string; value: string }[];

  const stats = season?.stats;
  const advRows = stats ? advancedRows(stats) : [];

  return (
    <div className="e-sheet-overlay" onClick={onClose} role="presentation">
      <div
        className={`e-sheet${target.game?.state === 'in' ? ' is-live' : ''}`}
        onClick={(event) => event.stopPropagation()}
        ref={sheetRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={`${identity.name} player card`}
      >
        <div
          className="e-sheet-hero"
          style={{
            backgroundImage: `radial-gradient(120% 100% at 100% 0%, ${withAlpha(
              readableTeamColor(target.teamColor),
              0.9,
            )} 0%, ${withAlpha(readableTeamColor(target.teamColor), 0.32)} 42%, #0b0b0d 100%)`,
          }}
        >
          {target.teamLogo && <img className="e-sheet-watermark" src={target.teamLogo} alt="" />}
          <button className="e-sheet-close" onClick={onClose} type="button" aria-label="Close player card">
            <X size={16} />
          </button>
          <div className="e-sheet-identity">
            <div className="e-sheet-face">
              <Logo src={identity.headshot} size={108} className="e-sheet-head" />
            </div>
            <div className="e-sheet-id-text">
              <div className="e-sheet-team">
                <Logo src={target.teamLogo} size={16} />
                <span>{target.teamAbbr}</span>
              </div>
              <h2 className="e-sheet-name">{identity.name}</h2>
              <div className="e-sheet-meta">
                {identity.jersey ? `#${identity.jersey}` : ''}
                {identity.position ? ` · ${identity.position}` : ''}
                {season?.seasonLabel ? ` · ${season.seasonLabel}` : ''}
              </div>
              {target.game && (
                <div className={`e-sheet-live${target.game.state === 'in' ? ' is-live' : ''}`}>
                  {target.game.state === 'in' ? (
                    <>
                      <LiveDot />
                      <b>LIVE</b>
                    </>
                  ) : (
                    <b>{target.game.state === 'post' ? target.game.status || 'FINAL' : 'TONIGHT'}</b>
                  )}
                  {target.game.state === 'in' && target.game.status ? <span>{target.game.status}</span> : null}
                  {target.game.opponent ? <span>vs {target.game.opponent}</span> : null}
                </div>
              )}
            </div>
          </div>
          {chips.length > 0 && (
            <div className="e-bio-row">
              {chips.map((chip) => (
                <span key={chip.label} className="e-chip">
                  <em>{chip.label}</em>
                  {chip.value}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="e-sheet-tabs">
          <button
            type="button"
            className={tab === 'season' ? 'is-active' : ''}
            onClick={() => setTab('season')}
          >
            SEASON
          </button>
          <button
            type="button"
            className={tab === 'advanced' ? 'is-active' : ''}
            onClick={() => setTab('advanced')}
          >
            ADVANCED
          </button>
          {target.shots && target.shots.length > 0 && (
            <button
              type="button"
              className={tab === 'shots' ? 'is-active' : ''}
              onClick={() => setTab('shots')}
            >
              SHOTS
            </button>
          )}
        </div>

        <div className="e-sheet-body">
          {loading && (
            <div className="e-pad">
              <div className="e-stat-grid">
                {Array.from({ length: 8 }).map((_, index) => (
                  <Skeleton key={index} height={56} radius={8} />
                ))}
              </div>
              <div style={{ height: 14 }} />
              <Skeleton height={96} radius={10} />
            </div>
          )}

          {!loading && error && !season && (
            <ErrorState message={error} onRetry={() => setAttempt((value) => value + 1)} />
          )}

          {!loading && season && tab === 'season' && (
            <>
              <TonightBlock target={target} />
              <section className="e-sheet-block">
                <header className="e-sheet-block-head">
                  <span className="e-sheet-block-title">SEASON AVERAGES</span>
                  <span className="e-sheet-block-sub">
                    {[season.seasonLabel, stats?.gp ? `${stats.gp} GP` : '', 'per game'].filter(Boolean).join(' · ')}
                  </span>
                </header>
                <div className="e-stat-grid">
                  <StatTile label="PTS" value={fmtNum(stats?.pts)} />
                  <StatTile label="REB" value={fmtNum(stats?.reb)} />
                  <StatTile label="AST" value={fmtNum(stats?.ast)} />
                  <StatTile label="STL" value={fmtNum(stats?.stl)} />
                  <StatTile label="BLK" value={fmtNum(stats?.blk)} />
                  <StatTile label="TO" value={fmtNum(stats?.to)} />
                  <StatTile label="MIN" value={fmtNum(stats?.min)} />
                  <StatTile label="GP" value={stats?.gp !== null && stats?.gp !== undefined ? String(stats.gp) : '—'} />
                </div>
              </section>
              <ShootingSplits season={season} />
              <div className="e-season-note">
                {stats?.gs ? `${stats.gs} starts` : ''}
                {stats?.pts ? ` · ${fmtNum(stats.pts * (stats.gp ?? 0), 0)} total points this season` : ''}
              </div>
            </>
          )}

          {!loading && season && tab === 'advanced' && (
            <>
              <div className="e-adv-list">
                {advRows.map((row) => (
                  <div key={row.label} className="e-adv-row" title={row.note}>
                    <div className="e-adv-head">
                      <span className="e-adv-label">{row.label}</span>
                      <span className="e-adv-value">{row.value}</span>
                    </div>
                    <div className="e-adv-meter">
                      <span className="e-adv-fill" style={{ width: `${row.pct ?? 0}%` }} />
                    </div>
                    <p className="e-adv-note">{row.note}</p>
                  </div>
                ))}
              </div>
              <p className="e-sheet-foot">
                Advanced metrics computed from ESPN season totals · True shooting, effective FG, per-36 rates and
                shot distribution.
              </p>
            </>
          )}

          {!loading && tab === 'shots' && target.shots && target.shots.length > 0 && (
            <>
              <div className="e-sheet-court">
                <CourtSvg
                  shots={target.shots}
                  color={target.teamColor}
                  label={`${identity.name} shot chart, ${target.shots.length} attempts`}
                />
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
                  {ZONE_ROWS.map((zone) => {
                    const list = (target.shots || []).filter((shot) => courtZone(shot) === zone.id);
                    const made = list.filter((shot) => shot.made).length;
                    const pct = list.length ? Math.round((made / list.length) * 100) : null;
                    const share = target.shots?.length ? Math.round((list.length / target.shots.length) * 100) : 0;
                    return (
                      <tr key={zone.id} className={list.length ? undefined : 'is-empty'}>
                        <th scope="row">{zone.label}</th>
                        <td>
                          {made}-{list.length}
                        </td>
                        <td>{pct === null ? '—' : `${pct}%`}</td>
                        <td>{list.length ? `${share}%` : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="e-sheet-foot">
                Every field goal attempt in this game, plotted on ESPN&apos;s shot coordinates. Filled dots are
                makes.
              </p>
            </>
          )}
        </div>

        <div className="e-sheet-actions">
          <a
            className="e-btn e-btn-ghost"
            href={`https://www.espn.com/nba/player/_/id/${target.id}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            ESPN profile <ExternalLink size={12} />
          </a>
          <button className="e-btn" onClick={onClose} type="button">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
