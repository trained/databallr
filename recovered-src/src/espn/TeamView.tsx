import React, { useEffect, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { ENDPOINTS, TTL, directJson, espnJson, headshotFor, withAlpha } from './client';
import { normalizeRoster, normalizeTeam } from './normalize';
import { PlayerTarget, RosterPlayer, SeasonFactors, TeamInfo } from './types';
import { EmptyState, ErrorState, Logo, SectionLabel, SkeletonRows } from './bits';
import { readableTeamColor } from './shotColor';
import { nbaSeasonYear, normalizeSeasonFactors, opponentPpgFromStandings, seasonLabelFor } from './factors';
import { SeasonFactorsCard } from './SeasonFactors';

// The core host can 404 for long stretches. After a failed round, skip it for a
// while so opening teams does not keep firing doomed requests.
let coreRetryAt = 0;
const CORE_COOLDOWN = 10 * 60 * 1000;

/**
 * ESPN's core stats host intermittently 404s on healthy URLs. Try it through
 * the page and the worker, then fall back to the reliable basic team feed,
 * which still carries enough counting stats for every factor except ORB%.
 */
async function fetchSeasonPayload(teamId: string, year: number) {
  const coreUrl = ENDPOINTS.teamSeasonStats(teamId, year);
  if (Date.now() >= coreRetryAt) {
    const coreAttempts = [
      () => directJson(coreUrl, TTL.teamSeason),
      () => espnJson(coreUrl, TTL.teamSeason),
    ];
    for (const attempt of coreAttempts) {
      try {
        return await attempt();
      } catch (error) {
        // Fall through to the next source.
      }
    }
    coreRetryAt = Date.now() + CORE_COOLDOWN;
  }
  return espnJson(ENDPOINTS.teamStatsBasic(teamId), TTL.teamSeason);
}

export function TeamView({
  teamId,
  onBack,
  onPlayer,
}: {
  teamId: string;
  onBack: () => void;
  onPlayer: (player: PlayerTarget) => void;
}) {
  const [team, setTeam] = useState<TeamInfo | null>(null);
  const [roster, setRoster] = useState<RosterPlayer[]>([]);
  const [coach, setCoach] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [season, setSeason] = useState<SeasonFactors | null>(null);
  const [seasonState, setSeasonState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [seasonAttempt, setSeasonAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    espnJson(ENDPOINTS.roster(teamId), TTL.roster)
      .then((payload) => {
        if (cancelled) return;
        setTeam(normalizeTeam(payload?.team));
        setRoster(normalizeRoster(payload));
        const headCoach = Array.isArray(payload?.coach) ? payload.coach[0] : payload?.coach;
        setCoach(headCoach ? `${headCoach.firstName || ''} ${headCoach.lastName || ''}`.trim() : '');
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to load this roster');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [teamId, attempt]);

  useEffect(() => {
    let cancelled = false;
    const year = nbaSeasonYear();
    setSeasonState('loading');
    Promise.all([
      fetchSeasonPayload(teamId, year),
      espnJson(ENDPOINTS.standings(), TTL.standings).catch(() => null),
    ])
      .then(([statsPayload, standingsPayload]) => {
        if (cancelled) return;
        const oppPpg = standingsPayload ? opponentPpgFromStandings(standingsPayload, teamId) : null;
        setSeason(normalizeSeasonFactors(statsPayload, oppPpg, seasonLabelFor(year)));
        setSeasonState('ready');
      })
      .catch((error) => {
        console.warn('[Sideline] season factors unavailable:', teamId, year, error);
        if (!cancelled) setSeasonState('error');
      });
    return () => {
      cancelled = true;
    };
  }, [teamId, seasonAttempt]);

  // A hero washed in Brooklyn black is a black hero; lift it to the kit's hue.
  const color = readableTeamColor(team?.color || '1d1f24');

  return (
    <div className="e-team-view">
      <section
        className="e-team-hero"
        style={{
          backgroundImage: `radial-gradient(130% 110% at 0% 0%, ${withAlpha(color, 0.95)} 0%, ${withAlpha(
            color,
            0.3,
          )} 48%, #0b0b0d 100%)`,
        }}
      >
        <button className="e-hero-back" onClick={onBack} type="button" aria-label="Back">
          <ChevronLeft size={16} />
          BACK
        </button>
        <div className="e-team-hero-main">
          {team?.logo && <img className="e-team-hero-logo" src={team.logo} alt="" />}
          <div>
            <div className="e-team-name">{team ? `${team.location} ${team.name}` : 'Team'}</div>
            <div className="e-team-meta">
              {team?.abbr}
              {coach ? ` · HC ${coach}` : ''}
            </div>
          </div>
        </div>
      </section>

      <section className="e-block">
        <SectionLabel right={<span className="e-meta">SEASON</span>}>SIX FACTORS</SectionLabel>
        <div className="e-card e-card-pad">
          {seasonState === 'loading' && <SkeletonRows count={4} height={24} />}
          {seasonState === 'error' && (
            <div className="e-season-error">
              <p className="e-note">Season stats aren't available right now.</p>
              <button className="e-btn" type="button" onClick={() => setSeasonAttempt((value) => value + 1)}>
                Try again
              </button>
            </div>
          )}
          {seasonState === 'ready' && !season && (
            <p className="e-note">ESPN hasn't posted season stats for this team yet.</p>
          )}
          {season && <SeasonFactorsCard factors={season} color={color} />}
        </div>
      </section>

      <div className="e-section-label">
        <span>ROSTER</span>
        <span className="e-section-count">{roster.length}</span>
      </div>

      {loading && (
        <div className="e-pad">
          <SkeletonRows count={8} height={46} />
        </div>
      )}

      {!loading && error && <ErrorState message={error} onRetry={() => setAttempt((value) => value + 1)} />}

      {!loading && !error && roster.length === 0 && (
        <EmptyState title="No roster listed" text="ESPN has not published a roster for this team." />
      )}

      {!loading && !error && roster.length > 0 && (
        <div className="e-roster">
          {roster.map((player) => (
            <button
              key={player.id}
              type="button"
              className="e-roster-row"
              onClick={() =>
                onPlayer({
                  id: player.id,
                  name: player.name,
                  teamAbbr: team?.abbr || '',
                  teamId: team?.id || teamId,
                  teamColor: color,
                  teamLogo: team?.logo || '',
                  headshot: headshotFor(player.id, player.headshot),
                  jersey: player.jersey,
                  position: player.position,
                })
              }
            >
              <Logo src={player.headshot} size={34} className="e-headshot" />
              <span className="e-roster-info">
                <span className="e-roster-name">{player.name}</span>
                <span className="e-roster-bio">
                  {[player.position, player.height, player.weight, player.age ? `${player.age} yrs` : '']
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </span>
              <span className="e-roster-num">{player.jersey ? `#${player.jersey}` : ''}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
