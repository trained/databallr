import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  BellOff,
  ChevronLeft,
  ExternalLink,
  ListOrdered,
  Scale,
  Table,
  Target,
  Users,
} from 'lucide-react';
import { ENDPOINTS, TTL, espnJson, finalStatus, liveStatus, ordinal, withAlpha } from './client';
import { readableTeamColor } from './shotColor';
import { boxColumns, normalizeBoxscore, normalizeCompare, normalizeScoreboard } from './normalize';
import { BoxTeam, CompareRow, GameCard, PlayerTarget } from './types';
import { SortState, sortPlayers } from './boxSort';
import { EmptyState, ErrorState, LiveDot, Logo, SectionLabel, Signed, Skeleton, SkeletonRows, TeamArt } from './bits';
import { OddsPanel } from './OddsPanel';
import { ShotChart } from './CourtChart';
import { WinProbChart } from './WinProbChart';
import { PlaysFeed } from './PlaysFeed';
import { LineupsView } from './Lineups';
import { SixFactors } from './SixFactors';
import { GamePulseCard } from './GamePulse';
import { SectionMenu } from './SectionMenu';
import { GAME_SECTIONS, useSectionPrefs } from './prefs';
import { normalizeFactors, normalizeRuns } from './factors';
import { buildStints } from './lineupModel';
import { usePanelPrefs } from './panelPrefs';
import { LIVE_INTERVAL } from './polling';
import type { GameTabId } from './panelPrefs';
import {
  normalizeInjuries,
  normalizeMomentum,
  normalizePlays,
  normalizeSeries,
  normalizeShots,
  normalizeWinProb,
  playPeriods,
  playsInPeriod,
} from './analysis';

/** A result older than this is history: its confetti has already fallen. */
const CELEBRATION_WINDOW = 30 * 60_000;
// Each game celebrates at most once per session, so leaving and coming back
// to a final no longer replays the buzzer.
const celebratedGames = new Set<string>();

const GAME_TABS = [
  { id: 'game', label: 'GAME', Icon: Activity },
  { id: 'shots', label: 'SHOTS', Icon: Target },
  { id: 'stats', label: 'STATS', Icon: Table },
  { id: 'plays', label: 'PLAYS', Icon: ListOrdered },
  { id: 'lineups', label: 'LINEUPS', Icon: Users },
  { id: 'line', label: 'LINE', Icon: Scale },
] as const;

function heroStatus(card: GameCard): string {
  if (card.state === 'in') return liveStatus(card.period, card.clock || card.detail);
  if (card.state === 'post') return finalStatus(card.detail);
  return new Date(card.date).toLocaleString(undefined, {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function Linescore({ card }: { card: GameCard }) {
  const periods = Math.max(card.away.linescores.length, card.home.linescores.length);
  if (periods === 0) return null;
  const labels = Array.from({ length: periods }, (_, index) => ordinal(index + 1));
  const current = card.state === 'in' ? card.period : 0;
  return (
    <div className="e-linescore">
      <div className="e-linescore-row e-linescore-head">
        <span />
        {labels.map((label, index) => (
          <span key={label} className={index + 1 === current ? 'is-current' : undefined}>
            {label}
          </span>
        ))}
        <span className="e-linescore-total">T</span>
      </div>
      {[card.away, card.home].map((team) => (
        <div key={team.id} className="e-linescore-row">
          <span className="e-linescore-team">{team.abbr}</span>
          {labels.map((_, index) => (
            <span key={index} className={index + 1 === current ? 'is-current' : undefined}>
              {team.linescores[index] ?? '–'}
            </span>
          ))}
          <span className="e-linescore-total">{team.score || '–'}</span>
        </div>
      ))}
    </div>
  );
}

function BoxTable({
  boxTeam,
  onPlayer,
  sort,
  onSort,
}: {
  boxTeam: BoxTeam;
  onPlayer: (player: PlayerTarget) => void;
  sort: SortState;
  onSort: (column: string) => void;
}) {
  const columns = boxColumns(boxTeam.labels);
  const rows = useMemo(
    () => sortPlayers(boxTeam.players, boxTeam.labels, sort),
    [boxTeam.players, boxTeam.labels, sort],
  );
  return (
    <div className="e-table-wrap">
      <table className="e-table e-box-table">
        <thead>
          <tr>
            <th className="e-col-name">PLAYER</th>
            {columns.map((column) => {
              const active = sort?.column === column ? sort.dir : null;
              return (
                <th
                  key={column}
                  className={`e-sort${active ? ` is-${active}` : ''}`}
                  onClick={() => onSort(column)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSort(column);
                    }
                  }}
                  tabIndex={0}
                  aria-sort={active === 'desc' ? 'descending' : active === 'asc' ? 'ascending' : 'none'}
                  title={`Sort by ${column}`}
                >
                  {column}
                  <i className="e-sort-caret" aria-hidden="true" />
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((player) => (
            <tr
              key={player.id}
              className={player.played ? '' : 'is-dnp'}
              tabIndex={0}
              role="button"
              aria-label={`Open ${player.name}'s player card`}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                event.currentTarget.click();
              }}
              onClick={() =>
                onPlayer({
                  id: player.id,
                  name: player.name,
                  teamAbbr: boxTeam.team.abbr,
                  teamId: boxTeam.team.id,
                  teamColor: boxTeam.team.color,
                  teamLogo: boxTeam.team.logo,
                  headshot: player.headshot,
                  jersey: player.jersey,
                  position: player.position,
                  gameLine: { labels: boxTeam.labels, stats: player.stats },
                })
              }
            >
              <td className="e-col-name">
                <span className="e-player-cell">
                  <Logo src={player.headshot} size={24} className="e-headshot" />
                  <span className="e-player-text">
                    <span className="e-player-name">{player.name}</span>
                    <span className="e-player-sub">
                      {player.jersey ? `#${player.jersey}` : ''}
                      {player.position ? ` · ${player.position}` : ''}
                      {player.starter ? ' · STARTER' : ''}
                    </span>
                  </span>
                </span>
              </td>
              {columns.map((column) => {
                const index = boxTeam.labels.indexOf(column);
                return (
                  <td key={column}>{index >= 0 ? <Signed value={player.stats[index]} /> : '–'}</td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatCompare({
  rows,
  awayColor,
  homeColor,
}: {
  rows: CompareRow[];
  awayColor: string;
  homeColor: string;
}) {
  if (!rows.length) {
    return <EmptyState title="Team stats not posted yet" text="Stats appear once the game gets going." />;
  }
  return (
    <div className="e-compare">
      {rows.map((row) => (
        <div key={row.label} className="e-compare-row">
          <div className="e-compare-values">
            <span>{row.away}</span>
            <span className="e-compare-label">{row.label}</span>
            <span>{row.home}</span>
          </div>
          <div className="e-compare-bar">
            <span
              className="e-compare-fill is-away"
              style={{ width: `${Math.max(row.awayPct, 2)}%`, background: withAlpha(readableTeamColor(awayColor), 0.85) }}
            />
            <span
              className="e-compare-fill is-home"
              style={{ width: `${Math.max(row.homePct, 2)}%`, background: withAlpha(readableTeamColor(homeColor), 0.9) }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function GameView({
  gameId,
  seed,
  onBack,
  onPlayer,
  followed,
  onToggleFollow,
}: {
  gameId: string;
  seed?: GameCard;
  onBack: () => void;
  onPlayer: (player: PlayerTarget) => void;
  followed: boolean;
  onToggleFollow: () => void;
}) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [view, setView] = useState<'box' | 'stats'>('box');
  const [boxIndex, setBoxIndex] = useState(0);
  // High to low first, then low to high, then back to the lineup order.
  const [sort, setSort] = useState<SortState>(null);
  const toggleSort = (column: string) =>
    setSort((current) => {
      if (!current || current.column !== column) return { column, dir: 'desc' };
      if (current.dir === 'desc') return { column, dir: 'asc' };
      return null;
    });
  const [tab, setTab] = useState<GameTabId>('game');
  const [playPeriod, setPlayPeriod] = useState<number | 'all'>('all');
  const [shotPeriod, setShotPeriod] = useState<number | 'all'>('all');
  const dockRef = useRef<HTMLDivElement>(null);
  const appliedDefaultTab = useRef(false);
  const sections = useSectionPrefs();
  const panel = usePanelPrefs();

  useEffect(() => {
    if (!panel.ready || appliedDefaultTab.current) return;
    appliedDefaultTab.current = true;
    setTab(panel.gameTab);
  }, [panel.ready, panel.gameTab]);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    espnJson(ENDPOINTS.summary(gameId), TTL.summary)
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to load this game');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [gameId, reload]);

  const live = data?.header?.competitions?.[0]?.status?.type?.state === 'in';

  useEffect(() => {
    if (!live || !panel.autoRefresh) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setReload((value) => value + 1);
    }, LIVE_INTERVAL);
    return () => window.clearInterval(id);
  }, [live, panel.autoRefresh]);

  const card = useMemo<GameCard | null>(() => {
    const competitions = data?.header?.competitions;
    if (competitions?.length) {
      const parsed = normalizeScoreboard({
        events: [{ id: gameId, competitions, status: competitions[0].status }],
      });
      if (parsed.length) return parsed[0];
    }
    return seed || null;
  }, [data, gameId, seed]);

  // A score that jumps while the game is live gets a flash and a floating "+2".
  const prevScore = useRef<{ away: number; home: number } | null>(null);
  const [bump, setBump] = useState<{ id: number; away: number; home: number } | null>(null);
  const scoreSig = card ? `${card.away.score}|${card.home.score}|${card.state}` : '';

  useEffect(() => {
    if (!card) return;
    const away = Number(card.away.score) || 0;
    const home = Number(card.home.score) || 0;
    const before = prevScore.current;
    prevScore.current = { away, home };
    if (!before || card.state !== 'in') return;
    const dAway = away - before.away;
    const dHome = home - before.home;
    // A jump of more than one possession means the first read was stale, not a basket.
    if (dAway > 5 || dHome > 5 || (dAway <= 0 && dHome <= 0)) return;
    const stamp = Date.now();
    setBump({ id: stamp, away: Math.max(0, dAway), home: Math.max(0, dHome) });
    const timer = window.setTimeout(() => {
      setBump((current) => (current && current.id === stamp ? null : current));
    }, 2300);
    return () => window.clearTimeout(timer);
  }, [scoreSig]);

  // The celebration belongs to the buzzer, not to every later visit: confetti
  // and the winner's glow fire once, for a result that just landed.
  const [freshFinal, setFreshFinal] = useState(false);
  const celebrated = useRef(false);
  useEffect(() => {
    if (celebrated.current || !card || card.state !== 'post' || !data) return;
    celebrated.current = true;
    if (celebratedGames.has(gameId)) return;
    const last = Array.isArray(data?.plays) ? data.plays[data.plays.length - 1] : null;
    const endedAt = Date.parse(String(last?.wallclock || ''));
    if (!Number.isFinite(endedAt) || Date.now() - endedAt > CELEBRATION_WINDOW) return;
    celebratedGames.add(gameId);
    setFreshFinal(true);
  }, [card?.state, data, gameId]);

  const bumpKey = (side: 'away' | 'home') => (bump && bump[side] ? `${side}-${bump.id}` : `${side}-rest`);

  const box = useMemo<BoxTeam[]>(() => (data ? normalizeBoxscore(data) : []), [data]);
  // Only the presence of a stint matters here; the LINEUPS tab builds the
  // groups itself off the same cached walk.
  const hasLineups = useMemo(
    () => Boolean(data && buildStints(data).some((team) => team.stints.length > 0)),
    [data],
  );
  const compare = useMemo<CompareRow[]>(() => (data ? normalizeCompare(data) : []), [data]);
  const shots = useMemo(() => (data ? normalizeShots(data) : []), [data]);
  const winProb = useMemo(() => (data ? normalizeWinProb(data) : []), [data]);
  const momentum = useMemo(() => (data ? normalizeMomentum(data) : null), [data]);
  // A live game only needs the latest possessions; a finished one has the whole
  // log already in memory, so previous games keep all of it.
  const plays = useMemo(
    () => (data ? normalizePlays(data, card?.state === 'post' ? 0 : 18) : []),
    [data, card?.state],
  );
  const periods = useMemo(() => playPeriods(plays), [plays]);
  const visiblePlays = useMemo(() => playsInPeriod(plays, playPeriod), [plays, playPeriod]);
  const shotPeriods = useMemo(
    () => [...new Set(shots.map((shot) => shot.period).filter((period) => period > 0))].sort((a, b) => a - b),
    [shots],
  );
  const visibleShots = useMemo(
    () => (shotPeriod === 'all' ? shots : shots.filter((shot) => shot.period === shotPeriod)),
    [shots, shotPeriod],
  );

  // A finished game's whole log is over 500 rows and takes a quarter of a
  // second to paint, so the tab opens on the period that decided it. ALL is
  // one tap away for anyone who wants the full game.
  const chosePeriod = useRef(false);
  useEffect(() => {
    if (chosePeriod.current || card?.state !== 'post' || periods.length < 2) return;
    chosePeriod.current = true;
    setPlayPeriod(periods[periods.length - 1]);
  }, [card?.state, periods]);
  const injuries = useMemo(() => (data ? normalizeInjuries(data) : []), [data]);
  const series = useMemo(() => (data ? normalizeSeries(data) : null), [data]);
  const factors = useMemo(() => (data ? normalizeFactors(data) : []), [data]);
  const pulse = useMemo(() => (data ? normalizeRuns(data) : null), [data]);
  const hasWinProb = winProb.length >= 6;
  const trackingReady = hasWinProb || Boolean(momentum) || shots.length > 0 || plays.length > 0;
  const hasPulse = Boolean(pulse && (pulse.current || pulse.biggest));
  const hasMomentum = hasWinProb || Boolean(momentum);
  const hasGameFlow = (sections.on('pulse') && hasPulse) || (sections.on('momentum') && hasMomentum);
  const activeTab = Math.max(0, GAME_TABS.findIndex((entry) => entry.id === tab));

  const selectTab = (next: GameTabId) => {
    setTab(next);
    requestAnimationFrame(() => {
      const dock = dockRef.current;
      // Not the `panel` prefs beside it: this is the tab's scroll anchor.
      const tabPanel = document.getElementById('game-tabpanel') || document.querySelector('[role="tabpanel"]');
      const main = dock?.closest('.e-main') as HTMLElement | null;
      if (!dock || !tabPanel || !main) return;
      // The dock is sticky, so use the panel's layout position rather than the
      // dock's current viewport position. This also pulls a deep scroll up to
      // the start of the new tab.
      const panelTop = tabPanel.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop;
      main.scrollTo({ top: Math.max(0, panelTop - dock.offsetHeight), behavior: 'smooth' });
    });
  };

  const activeBox = box[Math.min(boxIndex, Math.max(box.length - 1, 0))];

  if (loading && !data) {
    return (
      <div className="e-pad">
        <Skeleton height={168} radius={10} />
        <div style={{ height: 12 }} />
        <SkeletonRows count={6} height={40} />
      </div>
    );
  }

  if (error && !data) {
    return <ErrorState message={error} onRetry={() => setReload((value) => value + 1)} />;
  }

  if (!card) {
    return <EmptyState title="Game not available" text="ESPN hasn't published data for this game yet." />;
  }

  const venue = card.venue || data?.gameInfo?.venue?.fullName || '';
  const broadcast = card.broadcast || '';
  const isPre = card.state === 'pre';
  const margin = Math.abs(Number(card.home.score) - Number(card.away.score));
  const clutchNow = card.state === 'in' && card.period >= 4 && margin > 0 && margin <= 5;

  return (
    <div className="e-game-view">
      <section
        className={`e-hero${card.state === 'post' ? ' is-final' : ''}${card.state === 'in' ? ' is-live' : ''}${freshFinal ? ' is-fresh' : ''}`}
        style={{
          backgroundImage: `linear-gradient(130deg, ${withAlpha(readableTeamColor(card.away.color), 0.85)} 0%, #0b0b0d 46%, ${withAlpha(
            readableTeamColor(card.home.color),
            0.85,
          )} 100%)`,
        }}
      >
        <TeamArt away={card.away.logo} home={card.home.logo} size="lg" />
        <div className="e-hero-top">
          <button className="e-hero-back" onClick={onBack} type="button" aria-label="Back to scores">
            <ChevronLeft size={16} />
            SCORES
          </button>
          <div className="e-hero-actions">
            {card.note && <span className="e-hero-note">{card.note}</span>}
            <button
              className={`e-follow${followed ? ' is-on' : ''}`}
              onClick={onToggleFollow}
              type="button"
              aria-pressed={followed}
              title={followed ? 'Alerts are on for this game' : 'Alert me when this game swings'}
            >
              {followed ? <Bell size={12} /> : <BellOff size={12} />}
              <span>{followed ? 'ALERTS ON' : 'ALERT ME'}</span>
            </button>
          </div>
        </div>
        <div className="e-hero-grid">
          <div className="e-hero-side">
            <Logo src={card.away.logo} size={44} />
            <span className="e-hero-abbr">{card.away.abbr}</span>
            <span className="e-hero-record">{card.away.record}</span>
            {!isPre && (
              <span
                key={bumpKey('away')}
                className={`e-hero-team-score${card.away.winner ? ' is-win' : ''}${bump && bump.away ? ' is-bumped' : ''}`}
              >
                {card.away.score || '–'}
                {bump && bump.away ? <em className="e-score-bump">+{bump.away}</em> : null}
              </span>
            )}
          </div>
          <div className="e-hero-mid">
            {isPre ? (
              <>
                <div className="e-hero-tip">{heroStatus(card)}</div>
                <div className="e-hero-status">TIP-OFF</div>
              </>
            ) : (
              <div className={`e-hero-status${card.state === 'in' ? ' is-live' : ''}`}>
                {card.state === 'in' && <LiveDot />}
                {heroStatus(card)}
              </div>
            )}
            {venue && <div className="e-hero-status e-hero-venue">{venue}</div>}
            {clutchNow && <div className="e-clutch">CLUTCH</div>}
          </div>
          <div className="e-hero-side is-right">
            <Logo src={card.home.logo} size={44} />
            <span className="e-hero-abbr">{card.home.abbr}</span>
            <span className="e-hero-record">{card.home.record}</span>
            {!isPre && (
              <span
                key={bumpKey('home')}
                className={`e-hero-team-score${card.home.winner ? ' is-win' : ''}${bump && bump.home ? ' is-bumped' : ''}`}
              >
                {card.home.score || '–'}
                {bump && bump.home ? <em className="e-score-bump">+{bump.home}</em> : null}
              </span>
            )}
          </div>
        </div>
        {!isPre && <Linescore card={card} />}
        {broadcast && <div className="e-hero-meta"><span>{broadcast}</span></div>}
        {card.state === 'post' && freshFinal && (
          <span className="e-confetti" aria-hidden="true">
            {Array.from({ length: 16 }).map((_, index) => (
              <i
                key={index}
                style={{
                  left: `${(index * 6 + 3) % 94}%`,
                  background: readableTeamColor(index % 2 ? card.away.color : card.home.color),
                  animationDelay: `${(index % 8) * 0.14}s`,
                }}
              />
            ))}
          </span>
        )}
      </section>

      <div className="e-view-tools">
        <span className="e-view-tools-label">GAME VIEW</span>
        <SectionMenu
          defs={GAME_SECTIONS}
          prefs={sections.prefs}
          onToggle={sections.toggle}
          onReset={sections.reset}
        />
      </div>

      {isPre && <OddsPanel card={card} pickcenter={data?.pickcenter} />}

      {!isPre && (
        <div className="e-tab-dock" ref={dockRef}>
          <nav
            className="e-game-tabs"
            role="tablist"
            aria-label="Game data"
            onKeyDown={(event) => {
              if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
              event.preventDefault();
              const direction = event.key === 'ArrowRight' ? 1 : -1;
              const next = GAME_TABS[(activeTab + direction + GAME_TABS.length) % GAME_TABS.length];
              selectTab(next.id);
              requestAnimationFrame(() => document.getElementById(`game-tab-${next.id}`)?.focus());
            }}
          >
            {GAME_TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                id={`game-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={tab === id}
                aria-controls="game-tabpanel"
                className={`e-game-tab${tab === id ? ' is-active' : ''}`}
                onClick={() => selectTab(id)}
              >
                <Icon size={13} aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
            <span
              className="e-tab-playhead"
              style={{ transform: `translateX(${activeTab * 100}%)` }}
              aria-hidden="true"
            />
          </nav>
        </div>
      )}

      {isPre && (series || injuries.length > 0) && (
        <section className="e-block">
          <SectionLabel right={<span className="e-meta">BEFORE TIP</span>}>MATCHUP</SectionLabel>
          <div className="e-card e-card-pad">
            {series && (
              <div className="e-facts">
                <div>
                  <em>SEASON SERIES</em>
                  <b>{series.summary}</b>
                </div>
                <div>
                  <em>RECORD IN SERIES</em>
                  <b>{series.score || '–'}</b>
                </div>
              </div>
            )}
            {injuries.length > 0 && (
              <ul className="e-injuries">
                {injuries.slice(0, 6).map((row) => (
                  <li key={`${row.teamAbbr}-${row.name}`}>
                    <b>{row.teamAbbr}</b> {row.name}
                    <em>{row.status}</em>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {isPre && (
        <p className="e-pregame-note">
          Box score, player cards and team stats unlock at tip-off. Jump to another game from the scores list in the
          meantime.
        </p>
      )}

      {!isPre && (
        <div
          className="e-tab-panel"
          id="game-tabpanel"
          role="tabpanel"
          aria-labelledby={`game-tab-${tab}`}
          key={tab}
        >
          {tab === 'game' && (
            <>
              {!trackingReady && (
                <section className="e-block">
                  <SectionLabel>GAME TRACKING</SectionLabel>
                  <div className="e-card e-card-pad">
                    <p className="e-note">
                      {card.state === 'post'
                        ? "ESPN didn't publish win probability, shot locations or plays for this game."
                        : 'Tip-off. Win probability, shot locations and plays appear as the game moves.'}
                    </p>
                  </div>
                </section>
              )}

              {trackingReady && sections.on('pulse') && hasPulse && pulse && (
                <section className="e-block">
                  <SectionLabel right={<span className="e-meta">RUNS</span>}>GAME PULSE</SectionLabel>
                  <div className="e-card e-card-pad">
                    <GamePulseCard pulse={pulse} live={card.state === 'in'} />
                  </div>
                </section>
              )}

              {trackingReady && sections.on('momentum') && hasMomentum && (
                <section className="e-block">
                  <SectionLabel right={<span className="e-meta">BY PLAY</span>}>MOMENTUM</SectionLabel>
                  <div className="e-card e-card-pad">
                    {hasWinProb ? (
                      <WinProbChart points={winProb} away={card.away} home={card.home} />
                    ) : (
                      <p className="e-note">Win probability needs a few more possessions.</p>
                    )}
                    {momentum && (
                      <div className="e-facts">
                        <div>
                          <em>BIGGEST LEAD</em>
                          <b>
                            {card.away.abbr} {momentum.awayBiggest || '–'} · {card.home.abbr}{' '}
                            {momentum.homeBiggest || '–'}
                          </b>
                        </div>
                        <div>
                          <em>LEAD CHANGES</em>
                          <b>{momentum.leadChanges || '–'}</b>
                        </div>
                        <div>
                          <em>TIME AHEAD</em>
                          <b>
                            {card.away.abbr} {momentum.awayLeadTime || '–'} · {card.home.abbr}{' '}
                            {momentum.homeLeadTime || '–'}
                          </b>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {trackingReady && !hasGameFlow && (
                <section className="e-block">
                  <SectionLabel>GAME FLOW</SectionLabel>
                  <div className="e-card e-card-pad">
                    <p className="e-note">
                      {sections.on('pulse') || sections.on('momentum')
                        ? 'Game flow needs a few more possessions.'
                        : 'Game Pulse and Momentum are hidden. Re-enable them in SECTIONS to see the game flow.'}
                    </p>
                  </div>
                </section>
              )}
            </>
          )}

          {tab === 'shots' && (
            <>
              {sections.on('shots') && (
                <section className="e-block">
                  <SectionLabel
                    right={
                      <span className="e-meta">
                        {visibleShots.length
                          ? `${visibleShots.length} FGA`
                          : card.state === 'in'
                            ? 'LIVE'
                            : 'NOT POSTED'}
                      </span>
                    }
                  >
                    SHOT CHART
                  </SectionLabel>
                  {shotPeriods.length > 1 && (
                    <div className="e-period-filter" role="group" aria-label="Filter shots by period">
                      <button
                        type="button"
                        className={shotPeriod === 'all' ? 'is-active' : ''}
                        aria-pressed={shotPeriod === 'all'}
                        onClick={() => setShotPeriod('all')}
                      >
                        ALL
                      </button>
                      {shotPeriods.map((period) => (
                        <button
                          key={period}
                          type="button"
                          className={shotPeriod === period ? 'is-active' : ''}
                          aria-pressed={shotPeriod === period}
                          onClick={() => setShotPeriod(period)}
                        >
                          {ordinal(period)}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="e-card e-card-pad">
                    {visibleShots.length > 0 ? (
                      <ShotChart shots={visibleShots} away={card.away} home={card.home} box={box} />
                    ) : (
                      <p className="e-note">
                        {card.state === 'in'
                          ? 'Shot locations appear once the first shot goes up.'
                          : "ESPN didn't publish shot locations for this game."}
                      </p>
                    )}
                  </div>
                </section>
              )}

              {sections.on('factors') && factors.length > 1 && (
                <section className="e-block">
                  <SectionLabel right={<span className="e-meta">PER 100</span>}>SIX FACTORS</SectionLabel>
                  <div className="e-card e-card-pad">
                    <SixFactors factors={factors} away={card.away} home={card.home} />
                  </div>
                </section>
              )}

              {!sections.on('shots') && !(sections.on('factors') && factors.length > 1) && (
                <section className="e-block">
                  <SectionLabel>SHOOTING</SectionLabel>
                  <div className="e-card e-card-pad">
                    <p className="e-note">
                      Shooting blocks are hidden. Re-enable Shot Chart or Six Factors in SECTIONS.
                    </p>
                  </div>
                </section>
              )}
            </>
          )}

          {tab === 'stats' && (
            <>
              <div className="e-segmented">
                <button className={view === 'box' ? 'is-active' : ''} onClick={() => setView('box')} type="button">
                  BOX SCORE
                </button>
                <button
                  className={view === 'stats' ? 'is-active' : ''}
                  onClick={() => setView('stats')}
                  type="button"
                >
                  TEAM STATS
                </button>
              </div>

              {view === 'box' &&
                (box.length ? (
                  <div className="e-box">
                    <div className="e-team-toggle">
                      {box.map((team, index) => (
                        <button
                          key={team.team.id}
                          className={index === boxIndex ? 'is-active' : ''}
                          onClick={() => setBoxIndex(index)}
                          type="button"
                        >
                          <Logo src={team.team.logo} size={20} />
                          <span>{team.team.abbr}</span>
                        </button>
                      ))}
                    </div>
                    {activeBox && (
                      <>
                        <div className="e-box-caption">
                          <span>PLAYER</span>
                          <span>Tap a column to sort · tap a player for his night</span>
                        </div>
                        <BoxTable
                          boxTeam={activeBox}
                          sort={sort}
                          onSort={toggleSort}
                          onPlayer={(player) =>
                            onPlayer({
                              ...player,
                              shots: shots.filter((shot) => shot.athleteId === player.id),
                              game: {
                                state: card.state,
                                status:
                                  card.state === 'in'
                                    ? liveStatus(card.period, card.clock || card.detail)
                                    : card.state === 'post'
                                      ? finalStatus(card.detail)
                                      : '',
                                opponent: player.teamId === card.home.id ? card.away.abbr : card.home.abbr,
                              },
                            })
                          }
                        />
                      </>
                    )}
                  </div>
                ) : (
                  <EmptyState title="No box score posted" />
                ))}

              {view === 'stats' && (
                <div className="e-pad">
                  <SectionLabel
                    right={<span className="e-section-count">{`${card.away.abbr} / ${card.home.abbr}`}</span>}
                  >
                    GAME COMPARISON
                  </SectionLabel>
                  <StatCompare rows={compare} awayColor={card.away.color} homeColor={card.home.color} />
                </div>
              )}
            </>
          )}

          {tab === 'plays' &&
            (sections.on('plays') ? (
              plays.length > 0 ? (
                <section className="e-block">
                  <SectionLabel
                    right={
                      <span className="e-meta">
                        {card.state === 'post' ? `${visiblePlays.length} PLAYS` : 'LATEST'}
                      </span>
                    }
                  >
                    PLAY BY PLAY
                  </SectionLabel>
                  {card.state === 'post' && periods.length > 1 && (
                    <div className="e-period-filter" role="group" aria-label="Filter plays by period">
                      <button
                        type="button"
                        className={playPeriod === 'all' ? 'is-active' : ''}
                        aria-pressed={playPeriod === 'all'}
                        onClick={() => setPlayPeriod('all')}
                      >
                        ALL
                      </button>
                      {periods.map((period) => (
                        <button
                          key={period}
                          type="button"
                          className={playPeriod === period ? 'is-active' : ''}
                          aria-pressed={playPeriod === period}
                          onClick={() => setPlayPeriod(period)}
                        >
                          {ordinal(period)}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="e-card">
                    <PlaysFeed plays={visiblePlays} away={card.away} home={card.home} box={box} />
                  </div>
                </section>
              ) : (
                <section className="e-block">
                  <SectionLabel>PLAY BY PLAY</SectionLabel>
                  <div className="e-card e-card-pad">
                    <p className="e-note">
                      {card.state === 'post'
                        ? "ESPN didn't publish play by play for this game."
                        : 'Play by play appears as the game moves.'}
                    </p>
                  </div>
                </section>
              )
            ) : (
              <section className="e-block">
                <SectionLabel>PLAY BY PLAY</SectionLabel>
                <div className="e-card e-card-pad">
                  <p className="e-note">Play by play is hidden. Re-enable it in SECTIONS.</p>
                </div>
              </section>
            ))}

          {tab === 'lineups' &&
            (hasLineups ? (
              <section className="e-block">
                <SectionLabel right={<span className="e-meta">{card.state === 'post' ? 'GAME' : 'SO FAR'}</span>}>
                  LINEUPS
                </SectionLabel>
                <div className="e-card e-card-pad">
                  <LineupsView payload={data} away={card.away} home={card.home} live={card.state === 'in'} />
                </div>
              </section>
            ) : (
              <EmptyState
                title="No lineup data"
                text="Lineups need starters and substitutions, which ESPN didn't publish for this game."
              />
            ))}

          {tab === 'line' && <OddsPanel card={card} pickcenter={data?.pickcenter} injuries={injuries} />}
        </div>
      )}

      <a
        className="e-espn-link"
        href={`https://www.espn.com/nba/game/_/gameId/${gameId}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Full game on ESPN <ExternalLink size={12} />
      </a>
    </div>
  );
}
