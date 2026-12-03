import React from 'react';
import { ChevronRight, Star } from 'lucide-react';
import { GameCard } from './types';
import { clockLabel, finalStatus, liveStatus, withAlpha } from './client';
import { BoardLine, formatSpread } from './odds';
import { pinFavoriteGames } from './favorites';
import { readableTeamColor } from './shotColor';
import { EmptyState, ErrorState, LiveDot, Logo, Signed, SkeletonRows, TeamArt } from './bits';

const LEADER_LABELS: Record<string, string> = {
  Points: 'PTS',
  Rebounds: 'REB',
  Assists: 'AST',
  Steals: 'STL',
  Blocks: 'BLK',
};

// One scoring line per side: the leaders are listed team by team, so a plain
// cut showed two stat lines for the same team and none for the other.
function stripLeaders(leaders: GameCard['leaders']): GameCard['leaders'] {
  const points = leaders.filter((leader) => /^points$/i.test(leader.label));
  return (points.length ? points : leaders).slice(0, 2);
}

function statusText(game: GameCard): string {
  if (game.state === 'in') {
    return liveStatus(game.period, game.clock || game.detail);
  }
  if (game.state === 'post') return finalStatus(game.detail);
  return clockLabel(game.date);
}

function GameRow({
  game,
  line,
  favorite,
  onOpen,
}: {
  game: GameCard;
  line?: BoardLine;
  favorite?: boolean;
  onOpen: (id: string) => void;
}) {
  const isPre = game.state === 'pre';
  const live = game.state === 'in';
  const showLine = isPre && line && (line.spread !== null || line.total !== null);
  return (
    <button
      className={`e-game e-game-${game.state}${live ? ' e-sc-live' : ''}`}
      onClick={() => onOpen(game.id)}
      type="button"
      style={
        live
          ? {
              backgroundImage: `linear-gradient(128deg, ${withAlpha(readableTeamColor(game.away.color), 0.5)} 0%, #151b24 52%, ${withAlpha(
                readableTeamColor(game.home.color),
                0.5,
              )} 100%)`,
            }
          : undefined
      }
    >
      {live && <TeamArt away={game.away.logo} home={game.home.logo} size="md" />}
      <div className="e-game-head">
        <span className={`e-state e-state-${game.state}`}>
          {game.state === 'in' && <LiveDot />}
          {statusText(game)}
        </span>
        {favorite && (
          <span
            title="A favorite team is playing"
            aria-label="Favorite team"
            style={{ display: 'inline-flex', alignItems: 'center', marginRight: 'auto', color: '#ffd966' }}
          >
            <Star size={9} fill="currentColor" strokeWidth={0} />
          </span>
        )}
        {game.note && <span className="e-game-note">{game.note}</span>}
        {showLine && (
          <span className="e-game-line">
            {line?.spread !== null && line?.spread !== undefined && (
              <span>
                {game.home.abbr} <Signed value={formatSpread(line.spread)} />
              </span>
            )}
            {line?.total !== null && line?.total !== undefined && <span>O/U {line.total}</span>}
          </span>
        )}
        {live && <ChevronRight className="e-chev" size={14} />}
      </div>
      {live ? (
        <div className="e-sc-grid">
          <div className="e-sc-side">
            <Logo src={game.away.logo} size={38} />
            <span className="e-sc-abbr">{game.away.abbr}</span>
            <span className="e-sc-record">{game.away.record}</span>
          </div>
          <div className="e-sc-score">
            <span className={game.away.winner ? 'is-win' : ''}>{game.away.score || '–'}</span>
            <em>–</em>
            <span className={game.home.winner ? 'is-win' : ''}>{game.home.score || '–'}</span>
          </div>
          <div className="e-sc-side is-right">
            <Logo src={game.home.logo} size={38} />
            <span className="e-sc-abbr">{game.home.abbr}</span>
            <span className="e-sc-record">{game.home.record}</span>
          </div>
        </div>
      ) : (
        <div className="e-game-body">
          <div className="e-game-teams">
            {[game.away, game.home].map((team, index) => (
              <div
                key={`${team.id}-${index}`}
                className={`e-game-team${team.winner ? ' is-winner' : ''}${isPre ? ' is-pre' : ''}`}
              >
                <Logo src={team.logo} size={22} />
                <span className="e-abbr">{team.abbr}</span>
                <span className="e-record">{team.record}</span>
                <span className="e-score">{team.score || ''}</span>
              </div>
            ))}
          </div>
          <ChevronRight className="e-chev" size={16} />
        </div>
      )}
      {game.state !== 'pre' && stripLeaders(game.leaders).length > 0 && (
        <div className="e-leaders">
          {stripLeaders(game.leaders).map((leader, index) => (
            <span key={`${leader.name}-${index}`} className="e-leader">
              <b>{leader.teamAbbr}</b> {leader.name} {leader.value}{' '}
              <span className="e-leader-label">{LEADER_LABELS[leader.label] || leader.label}</span>
            </span>
          ))}
        </div>
      )}
    </button>
  );
}

export function ScoresView({
  games,
  lines,
  loading,
  error,
  onOpen,
  onRetry,
  isToday,
  favorites,
}: {
  games: GameCard[];
  lines: Record<string, BoardLine>;
  loading: boolean;
  error: string | null;
  onOpen: (id: string) => void;
  onRetry: () => void;
  isToday: boolean;
  favorites?: string[];
}) {
  if (loading && games.length === 0) {
    return (
      <div className="e-pad">
        <SkeletonRows count={6} height={92} />
      </div>
    );
  }

  if (error && games.length === 0) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (games.length === 0) {
    return (
      <EmptyState
        title="No games on this date"
        text={isToday ? 'Check the date arrows for the rest of the schedule.' : 'Pick another date above to see that night’s games.'}
      />
    );
  }

  // Favorite teams (set in Settings) float to the top of whichever group their
  // game belongs to, so LIVE NOW still leads with what is actually happening.
  const favoriteIds = favorites || [];
  const favoriteTeams = new Set(favoriteIds);
  const isFavorite = (game: GameCard) => favoriteTeams.has(game.away.id) || favoriteTeams.has(game.home.id);

  const groups = [
    { key: 'live', label: 'LIVE NOW', items: pinFavoriteGames(games.filter((game) => game.state === 'in'), favoriteIds) },
    { key: 'pre', label: 'UPCOMING', items: pinFavoriteGames(games.filter((game) => game.state === 'pre'), favoriteIds) },
    { key: 'post', label: 'FINAL', items: pinFavoriteGames(games.filter((game) => game.state === 'post'), favoriteIds) },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="e-scores">
      {groups.map((group) => (
        <section key={group.key} className="e-score-group">
          <div className="e-section-label">
            <span className={group.key === 'live' ? 'is-live' : ''}>
              {group.key === 'live' && <LiveDot />}
              {group.label}
            </span>
            <span className="e-section-count">{group.items.length}</span>
          </div>
          <div className="e-game-list">
            {group.items.map((game) => (
              <GameRow
                key={game.id}
                game={game}
                line={lines[`${game.away.abbr}-${game.home.abbr}`]}
                favorite={isFavorite(game)}
                onOpen={onOpen}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
