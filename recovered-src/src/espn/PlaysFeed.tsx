import React from 'react';
import { ordinal } from './client';
import { PlayRow, TeamSide } from './types';

export function PlaysFeed({
  plays,
  away,
  home,
}: {
  plays: PlayRow[];
  away: TeamSide;
  home: TeamSide;
}) {
  if (!plays.length) return null;
  let lastPeriod = -1;
  return (
    <ol className="e-plays">
      {plays.map((play) => {
        const side = play.teamId === away.id ? away : play.teamId === home.id ? home : null;
        const header = play.period !== lastPeriod ? ordinal(play.period) : null;
        lastPeriod = play.period;
        return (
          <React.Fragment key={play.id}>
            {header && (
              <li className="e-play-period" aria-hidden="true">
                {header}
              </li>
            )}
            <li className={play.scoring ? 'is-score' : ''}>
              <span className="e-play-dot" style={{ background: side?.color || 'var(--e-faint)' }} />
              <span className="e-play-clock">{play.clock}</span>
              <span className="e-play-text">{play.text}</span>
              <span className="e-play-score">
                {play.awayScore}–{play.homeScore}
              </span>
            </li>
          </React.Fragment>
        );
      })}
    </ol>
  );
}
