import React, { useEffect, useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import {
  ENDPOINTS,
  TTL,
  addDays,
  clockLabel,
  dateHeading,
  espnJson,
  finalStatus,
  liveStatus,
  withAlpha,
  ymd,
} from './client';
import { normalizeScoreboard, normalizeStandings } from './normalize';
import { normalizePredictor, topScorers } from './analysis';
import { BoardLine } from './odds';
import { GameCard, StandingRow, TeamSide } from './types';
import { ErrorState, LiveDot, Logo, SectionLabel, Signed, SkeletonRows, TeamArt } from './bits';
import { readableTeamColor } from './shotColor';
import { SectionMenu } from './SectionMenu';
import { HOME_SECTIONS, useSectionPrefs, visibleSections } from './prefs';

function statusOf(game: GameCard): string {
  if (game.state === 'in') return liveStatus(game.period, game.clock || game.detail);
  if (game.state === 'post') return finalStatus(game.detail);
  return clockLabel(game.date);
}

function spreadText(line: BoardLine | undefined): string {
  if (!line || line.spread === null) return '';
  return `${line.spread > 0 ? '+' : '−'}${Math.abs(line.spread)}`;
}

function totalText(line: BoardLine | undefined): string {
  if (!line || line.total === null) return '';
  return `O/U ${line.total}`;
}

function MiniRow({
  game,
  line,
  onOpen,
}: {
  game: GameCard;
  line?: BoardLine;
  onOpen: (id: string) => void;
}) {
  const sides: TeamSide[] = [game.away, game.home];
  const live = game.state === 'in';
  return (
    <button
      className={`e-mini e-mini-${game.state}${live ? ' e-mini-live' : ''}`}
      onClick={() => onOpen(game.id)}
      type="button"
      style={
        live
          ? {
              backgroundImage: `linear-gradient(128deg, ${withAlpha(readableTeamColor(game.away.color), 0.42)} 0%, rgba(35, 43, 56, 0) 54%, ${withAlpha(
                readableTeamColor(game.home.color),
                0.42,
              )} 100%)`,
            }
          : undefined
      }
    >
      {live && <TeamArt away={game.away.logo} home={game.home.logo} size="sm" />}
      <span className="e-mini-status">
        {game.state === 'in' && <LiveDot />}
        {statusOf(game)}
      </span>
      <span className="e-mini-teams">
        {sides.map((team) => (
          <span key={team.id} className={`e-mini-team${team.winner ? ' is-winner' : ''}`}>
            <Logo src={team.logo} size={15} />
            <b>{team.abbr}</b>
            <span className="e-mini-score">
              {game.state === 'pre' ? (
                team.id === game.home.id && spreadText(line) ? (
                  <Signed value={spreadText(line)} />
                ) : (
                  team.record
                )
              ) : (
                team.score
              )}
            </span>
          </span>
        ))}
      </span>
      {/* A pregame total has nothing to say about a game already in the fourth. */}
      <span className="e-mini-odds">{game.state === 'pre' ? totalText(line) : ''}</span>
      <ChevronRight size={13} className="e-chev" />
    </button>
  );
}

export function HomeView({
  games,
  loading,
  error,
  lines,
  onOpen,
  onTeam,
  onRetry,
}: {
  games: GameCard[];
  loading: boolean;
  error: string | null;
  lines: Record<string, BoardLine>;
  onOpen: (id: string) => void;
  onTeam: (id: string) => void;
  onRetry: () => void;
}) {
  const [yesterday, setYesterday] = useState<GameCard[]>([]);
  const [standings, setStandings] = useState<StandingRow[]>([]);
  const [pick, setPick] = useState<{ id: string; pct: number } | null>(null);
  const sections = useSectionPrefs();

  // "Closest line" is a pregame idea. A live or finished game in this card was
  // showing a FINAL badge over a tip-off line, so it only ever holds a game
  // that has not started.
  const spotlight = useMemo(() => {
    const pre = games.filter((game) => game.state === 'pre');
    if (!pre.length) return null;
    return pre
      .map((game) => ({ game, gap: Math.abs(lines[`${game.away.abbr}-${game.home.abbr}`]?.spread ?? 99) }))
      .sort((a, b) => a.gap - b.gap)[0].game;
  }, [games, lines]);

  useEffect(() => {
    let cancelled = false;
    espnJson(ENDPOINTS.scoreboard(ymd(addDays(new Date(), -1))), TTL.recent)
      .then((payload) => {
        if (!cancelled) setYesterday(normalizeScoreboard(payload));
      })
      .catch(() => {
        // The results block simply stays out.
      });
    espnJson(ENDPOINTS.standings(), TTL.standings)
      .then((payload) => {
        if (cancelled) return;
        const rows = normalizeStandings(payload)
          .flatMap((group) => group.rows)
          .slice()
          .sort((a, b) => b.wins / Math.max(1, b.wins + b.losses) - a.wins / Math.max(1, a.wins + a.losses));
        setStandings(rows.slice(0, 6));
      })
      .catch(() => {
        // Snapshot is optional.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!spotlight || spotlight.state !== 'pre') {
      setPick(null);
      return;
    }
    let cancelled = false;
    espnJson(ENDPOINTS.summary(spotlight.id), TTL.summary)
      .then((payload) => {
        if (cancelled) return;
        const pct = normalizePredictor(payload);
        setPick(pct === null ? null : { id: spotlight.id, pct });
      })
      .catch(() => {
        if (!cancelled) setPick(null);
      });
    return () => {
      cancelled = true;
    };
  }, [spotlight?.id]);

  const live = useMemo(() => games.filter((game) => game.state === 'in'), [games]);

  const rest = useMemo(
    () => games.filter((game) => game.state !== 'in' && game.id !== spotlight?.id),
    [games, spotlight],
  );

  const performers = useMemo(() => {
    const tonight = topScorers(games.filter((game) => game.state !== 'pre'), 5);
    if (tonight.length) return { rows: tonight, label: 'TONIGHT' };
    return { rows: topScorers(yesterday, 5), label: 'LAST NIGHT' };
  }, [games, yesterday]);

  const latest = useMemo(() => yesterday.filter((game) => game.state === 'post').slice(0, 5), [yesterday]);
  const spotlightLine = spotlight ? lines[`${spotlight.away.abbr}-${spotlight.home.abbr}`] : undefined;

  if (loading && !games.length) {
    return (
      <div className="e-pad">
        <SkeletonRows count={5} height={64} />
      </div>
    );
  }

  if (error && !games.length) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  return (
    <div className="e-home">
      <div className="e-home-head">
        <span className="e-home-day">{dateHeading(new Date())}</span>
        <div className="e-home-tools">
          <span className="e-meta">
            {games.length} {games.length === 1 ? 'GAME' : 'GAMES'}
          </span>
          <SectionMenu
            defs={HOME_SECTIONS}
            prefs={sections.prefs}
            onToggle={sections.toggle}
            onReset={sections.reset}
          />
        </div>
      </div>

      {visibleSections(sections.prefs, HOME_SECTIONS) === 0 && (
        <p className="e-view-empty">Every dashboard block is hidden. Use SECTIONS above to bring them back.</p>
      )}

      {sections.on('live') && live.length > 0 && (
        <section className="e-block">
          <SectionLabel right={<span className="e-meta is-live">{live.length} LIVE</span>}>LIVE NOW</SectionLabel>
          <div className="e-card">
            {live.map((game) => (
              <MiniRow
                key={game.id}
                game={game}
                line={lines[`${game.away.abbr}-${game.home.abbr}`]}
                onOpen={onOpen}
              />
            ))}
          </div>
        </section>
      )}

      {sections.on('spotlight') && spotlight && (
        <section className="e-block">
          <SectionLabel right={<span className="e-meta">CLOSEST LINE</span>}>SPOTLIGHT</SectionLabel>
          <button
            className="e-spot"
            onClick={() => onOpen(spotlight.id)}
            type="button"
            style={{
              backgroundImage: `linear-gradient(130deg, ${withAlpha(readableTeamColor(spotlight.away.color), 0.45)} 0%, rgba(35, 43, 56, 0) 50%, ${withAlpha(
                readableTeamColor(spotlight.home.color),
                0.45,
              )} 100%)`,
            }}
          >
            <TeamArt away={spotlight.away.logo} home={spotlight.home.logo} size="lg" />
            <span className="e-spot-top">
              <b>{spotlight.state === 'pre' ? statusOf(spotlight) : 'FINAL'}</b>
              <span className="e-spot-venue">{spotlight.venue}</span>
            </span>
            <span className="e-spot-teams">
              {[spotlight.away, spotlight.home].map((team) => (
                <span key={team.id} className="e-spot-team">
                  <Logo src={team.logo} size={28} />
                  <span className="e-spot-name">
                    <b>{team.abbr}</b>
                    <em>{team.record}</em>
                  </span>
                </span>
              ))}
            </span>
            <span className="e-spot-bottom">
              <span className="e-spot-line">
                <b>
                  {spotlightLine?.spread !== null && spotlightLine?.spread !== undefined ? (
                    <>
                      {spotlight.home.abbr} <Signed value={spreadText(spotlightLine)} />
                    </>
                  ) : (
                    'Line not posted'
                  )}
                </b>
                {spotlightLine?.total !== null && spotlightLine?.total !== undefined && (
                  <em>{totalText(spotlightLine)}</em>
                )}
              </span>
              {pick && pick.id === spotlight.id ? (
                <span className="e-spot-pick">
                  ESPN PICK <b>{spotlight.home.abbr} {Math.round(pick.pct)}%</b>
                </span>
              ) : (
                <ChevronRight size={14} className="e-chev" />
              )}
            </span>
          </button>
        </section>
      )}

      {sections.on('today') && rest.length > 0 && (
        <section className="e-block">
          <SectionLabel right={<span className="e-meta">{rest.length} GAMES</span>}>ALSO TODAY</SectionLabel>
          <div className="e-card">
            {rest.map((game) => (
              <MiniRow
                key={game.id}
                game={game}
                line={lines[`${game.away.abbr}-${game.home.abbr}`]}
                onOpen={onOpen}
              />
            ))}
          </div>
        </section>
      )}

      {sections.on('scorers') && performers.rows.length > 0 && (
        <section className="e-block">
          <SectionLabel right={<span className="e-meta">{performers.label}</span>}>TOP SCORERS</SectionLabel>
          <div className="e-card">
            <ol className="e-perf">
              {performers.rows.map((row, index) => (
                <li key={`${row.name}-${index}`}>
                  <span className="e-perf-rank">{index + 1}</span>
                  <span className="e-perf-name">{row.name}</span>
                  <span className="e-perf-team">{row.teamAbbr}</span>
                  <span className="e-perf-value">{row.points}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {sections.on('snapshot') && standings.length > 0 && (
        <section className="e-block">
          <SectionLabel right={<span className="e-meta">TOP 6</span>}>LEAGUE SNAPSHOT</SectionLabel>
          <div className="e-card">
            <div className="e-snap-caption">
              <span>TEAM</span>
              <span>L10</span>
              <span>STRK</span>
            </div>
            <ol className="e-snap">
              {standings.map((row, index) => (
                <li key={row.team.id}>
                  <button onClick={() => onTeam(row.team.id)} type="button">
                    <span className="e-perf-rank">{index + 1}</span>
                    <Logo src={row.team.logo} size={17} />
                    <span className="e-snap-team">
                      {row.team.abbr} <em>{row.wins}-{row.losses}</em>
                    </span>
                    <span className="e-snap-l10">{row.last10 || '–'}</span>
                    <span
                      className={`e-snap-streak${
                        row.streak?.startsWith('W') ? ' is-hot' : row.streak?.startsWith('L') ? ' is-cold' : ''
                      }`}
                    >
                      {row.streak || '–'}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {sections.on('results') && latest.length > 0 && (
        <section className="e-block">
          <SectionLabel right={<span className="e-meta">LAST NIGHT</span>}>RESULTS</SectionLabel>
          <div className="e-card">
            {latest.map((game) => (
              <MiniRow
                key={game.id}
                game={game}
                line={lines[`${game.away.abbr}-${game.home.abbr}`]}
                onOpen={onOpen}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
