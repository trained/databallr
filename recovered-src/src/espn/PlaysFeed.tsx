import React from 'react';
import { ordinal, withAlpha } from './client';
import { TeamArt } from './bits';
import { BoxTeam, PlayRow, TeamSide } from './types';
import { readableTeamColor } from './shotColor';

type PlayActor = {
  name: string;
  headshot: string;
  line: [string, string][];
};

/** The athlete's line for this game, so a hover can show who did it and how they are going. */
function actorFor(play: PlayRow, box?: BoxTeam[]): PlayActor | null {
  if (!play.playerId || !box?.length) return null;
  for (const team of box) {
    const player = team.players.find((entry) => entry.id === play.playerId);
    if (!player) continue;
    const value = (label: string) => {
      const index = team.labels.indexOf(label);
      return index >= 0 ? player.stats[index] : '';
    };
    const line = (['PTS', 'REB', 'AST'] as const)
      .map((label) => [label, value(label)] as [string, string])
      .filter(([, stat]) => stat !== '' && stat !== undefined);
    return { name: player.name, headshot: player.headshot, line };
  }
  return null;
}

export function PlaysFeed({
  plays,
  away,
  home,
  box,
}: {
  plays: PlayRow[];
  away: TeamSide;
  home: TeamSide;
  box?: BoxTeam[];
}) {
  if (!plays.length) return null;
  let lastPeriod = -1;

  return (
    <ol className="e-plays">
      {plays.map((play, index) => {
        const isAway = play.teamId === away.id;
        const side = isAway ? away : play.teamId === home.id ? home : null;
        const header = play.period !== lastPeriod ? ordinal(play.period) : null;
        lastPeriod = play.period;
        const actor = actorFor(play, box);
        const points = play.scoring && play.points > 0;

        return (
          <React.Fragment key={play.id}>
            {header && (
              <li className="e-play-period" aria-hidden="true">
                <span>{header}</span>
                <i />
              </li>
            )}
            <li
              className={`e-play-tile${play.scoring ? ' is-score' : ''}${side ? (isAway ? ' is-away' : ' is-home') : ' is-neutral'}`}
              style={
                {
                  // The edge and tint mark which team scored, so a black kit has
                  // to be lifted or the tile loses its side.
                  '--play-color': readableTeamColor(side?.color || '#7a889d'),
                  '--play-tint': withAlpha(readableTeamColor(side?.color || '#7a889d'), play.scoring ? 0.5 : 0.34),
                  animationDelay: `${Math.min(index, 8) * 40}ms`,
                } as React.CSSProperties
              }
              tabIndex={0}
              aria-label={`${play.clock}, ${play.text}, ${play.awayScore} to ${play.homeScore}`}
            >
              {side && (
                <TeamArt
                  away={isAway ? side.logo : undefined}
                  home={isAway ? undefined : side.logo}
                  size="xs"
                />
              )}
              <div className="e-play-top">
                <span className="e-play-clock">{play.clock}</span>
                {side && <span className="e-play-team">{side.abbr}</span>}
                {points && <span className="e-play-points">+{play.points}</span>}
                <span className="e-play-score">
                  {play.awayScore}–{play.homeScore}
                </span>
              </div>
              <p className="e-play-text">{play.text}</p>
              <div className="e-play-stats">
                {actor ? (
                  <span className="e-play-who">
                    {actor.headshot && <img src={actor.headshot} alt="" loading="lazy" />}
                    <span className="e-play-who-text">
                      <b>{actor.name}</b>
                      <em>{actor.line.map(([label, stat]) => `${stat} ${label}`).join(' · ') || 'No line yet'}</em>
                    </span>
                  </span>
                ) : (
                  <span className="e-play-who-text">
                    <b>{play.kind || 'Play'}</b>
                    <em>{ordinal(play.period)} · {play.clock}</em>
                  </span>
                )}
                <span className="e-play-facts">
                  {play.runCount > 1 && (
                    <span className="e-play-run">
                      {play.runPoints} pts · {play.runCount} plays running
                    </span>
                  )}
                </span>
              </div>
            </li>
          </React.Fragment>
        );
      })}
    </ol>
  );
}
