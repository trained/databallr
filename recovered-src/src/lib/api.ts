import { storageUtils, formatDateForAPI } from './utils';
import { isDateToday } from '../utils/DateUtils';
import { perfTracker } from './performanceTracker';

const ESPN_BASE = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba';
const ESPN_STANDINGS_URL = 'https://site.api.espn.com/apis/v2/sports/basketball/nba/standings';

export const BACKEND_URL = ESPN_BASE;
export const WEBSOCKET_URL = '';

export async function getBackendUrl() {
    return ESPN_BASE;
}

export async function getWebSocketUrl() {
    return '';
}

export async function getWebSocketUrlWithGameId(_gameId: string) {
    return '';
}

export async function getApiRetryConfig() {
    return { maxRetries: 3, initialDelay: 250 };
}

export async function trackEvents(_events: any[]) {
    return null;
}

async function espnFetch(path: string) {
    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`ESPN API HTTP error: ${response.status}`);
    }
    return response.json();
}

function gameStatus(event: any) {
    const state = event?.status?.type?.state;
    if (state === 'in') return { numeric: 2, text: event.status.type.shortDetail || 'In Progress' };
    if (state === 'post') return { numeric: 3, text: 'Final' };
    return { numeric: 1, text: event?.status?.type?.shortDetail || event?.status?.type?.description || 'Scheduled' };
}

/**
 * Source label for betting odds. Odds are only surfaced when ESPN's own
 * scoreboard payload includes them; they are never fabricated.
 */
export const ODDS_SOURCE = 'ESPN';

function mapOdds(competition: any) {
    try {
        const odds = competition?.odds;
        if (!Array.isArray(odds) || odds.length === 0) return null;
        const first = odds[0];
        const details = Array.isArray(first?.details) ? first.details : [];
        if (details.length === 0) return null;
        return {
            details: details.filter(Boolean),
            provider: first?.provider?.name || ODDS_SOURCE,
        };
    } catch (_error) {
        return null;
    }
}

function mapCompetitor(competitor: any) {
    const team = competitor?.team || {};
    const records = competitor?.records || [];
    const overall = records.find((record: any) => record.type === 'overall') || records[0];
    const wins = overall?.wins;
    const losses = overall?.losses;
    return {
        team_id: team.id,
        team_name: team.name || team.shortDisplayName || '',
        team_city: team.location || '',
        team_tricode: team.abbreviation || '',
        wins: typeof wins === 'number' ? wins : undefined,
        losses: typeof losses === 'number' ? losses : undefined,
        score: competitor?.score ? Number(competitor.score) : 0,
        periods: (competitor?.linescores || []).map((line: any, index: number) => ({
            period: index + 1,
            period_type: 'REGULAR',
            score: line.value !== undefined ? Number(line.value) : Number(line.displayValue || 0),
        })),
    };
}

export function mapEspnEventToInternal(event: any) {
    const competition = event?.competitions?.[0];
    const competitors = competition?.competitors || [];
    const home = competitors.find((item: any) => item.homeAway === 'home');
    const away = competitors.find((item: any) => item.homeAway === 'away');
    const status = gameStatus(event);
    const date = event?.date ? new Date(event.date) : new Date();
    const dateKey = date.toISOString().slice(0, 10).replace(/-/g, '');
    const homeTeam = mapCompetitor(home);
    const awayTeam = mapCompetitor(away);
    return {
        game_id: String(event?.id || competition?.id || ''),
        game_code: `${dateKey}/${awayTeam.team_tricode}${homeTeam.team_tricode}`,
        game_status: status.numeric,
        status: status.numeric === 2 ? 'live' : status.numeric === 3 ? 'finished' : 'upcoming',
        game_status_text: status.text,
        period: event?.status?.period || 0,
        game_clock: event?.status?.displayClock || event?.status?.clock || '',
        game_time_utc: event?.date || '',
        game_et: event?.date || '',
        regulation_periods: 4,
        home_team: homeTeam,
        away_team: awayTeam,
        home_leader: null,
        away_leader: null,
        series_game_number: '',
        series_text: '',
        game_label: competition?.type?.text || 'Regular Season',
        game_sub_label: '',
        is_neutral: !!competition?.neutralSite,
        venue: competition?.venue?.fullName || '',
        odds: mapOdds(competition),
    };
}

export function mapEspnScoreboard(data: any) {
    const events = data?.events || [];
    const games = events.map(mapEspnEventToInternal);
    const date = events[0]?.date ? new Date(events[0].date).toISOString().slice(0, 10).replace(/-/g, '') : '';
    return { games, game_date: date, league_id: '46', league_name: 'NBA' };
}

export async function fetchEvents() {
    const today = new Date();
    const date = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
    return fetchEventsByDate(date);
}

export async function fetchEventsByDate(date: string) {
    try {
        const compactDate = String(date).replace(/-/g, '').slice(0, 8);
        const data = await espnFetch(`${ESPN_BASE}/scoreboard?dates=${compactDate}`);
        return (data.events || []).map(mapEspnEventToInternal).map((game: any) => ({
            game_data: {
                game_id: game.game_id,
                team: {
                    home: { team_abbreviation: game.home_team.team_tricode, team_id: game.home_team.team_id },
                    away: { team_abbreviation: game.away_team.team_tricode, team_id: game.away_team.team_id },
                },
            },
            _id: game.game_id,
            date: compactDate,
            start_time: game.game_time_utc,
            title: `${game.away_team.team_tricode} vs ${game.home_team.team_tricode}`,
            type: 'NBA',
            game_status: game.game_status,
            status: game.status,
            venue: game.venue || '',
            odds: game.odds || null,
        }));
    } catch (error) {
        console.error(`Error fetching ESPN events for date ${date}:`, error);
        return [];
    }
}

export async function fetchEventsForDateCached(date: string) {
    return perfTracker.measure('events_fetch', async () => {
        const formattedDate = formatDateForAPI(date);
        const cacheKey = `events_${formattedDate}`;
        if (isDateToday(date)) {
            const liveCache = await storageUtils.get('cachedEvents');
            if (liveCache?.length) return liveCache;
        }
        const cached = await storageUtils.get(cacheKey);
        const cachedAt = await storageUtils.get(`${cacheKey}_ts`);
        if (cached?.length && cachedAt && Date.now() - cachedAt < (isDateToday(date) ? 120000 : 3600000)) {
            return cached;
        }
        const events = await fetchEventsByDate(formattedDate);
        if (events.length) {
            await storageUtils.set(cacheKey, events);
            await storageUtils.set(`${cacheKey}_ts`, Date.now());
        }
        return events;
    }, { date: formatDateForAPI(date) });
}

/**
 * Fetch events for multiple dates in parallel, reusing the existing
 * per-date cache (storage + perfTracker). Failed dates are skipped so
 * one bad date never blocks another.
 */
export async function fetchEventsForDates(dates) {
    const results = await Promise.allSettled(dates.map((dateValue) => fetchEventsForDateCached(dateValue)));
    const events = [];
    for (const result of results) {
        if (result.status === 'fulfilled') {
            events.push(...result.value);
        } else {
            console.error('Error fetching events for a date:', result.reason);
        }
    }
    return events;
}

let espnTeamMap: Record<string, string> | null = null;

async function getEspnTeamMap() {
    if (espnTeamMap) return espnTeamMap;
    const data = await espnFetch(`${ESPN_BASE}/teams`);
    const teams = data?.sports?.[0]?.leagues?.[0]?.teams || [];
    espnTeamMap = {};
    for (const entry of teams) {
        const team = entry.team;
        if (team?.abbreviation && team?.id) espnTeamMap[team.abbreviation.toUpperCase()] = String(team.id);
    }
    return espnTeamMap;
}

export async function fetchTeamRoster(abv: string, perfEventName = 'roster_fetch', metadata?: any) {
    return perfTracker.measure(perfEventName, async () => {
        try {
            const map = await getEspnTeamMap();
            const normalized = abv.toUpperCase();
            const teamId = map[normalized];
            if (!teamId) return { team: abv, teamID: '', roster: [] };
            const data = await espnFetch(`${ESPN_BASE}/teams/${teamId}/roster`);
            const teamName = data?.team?.displayName || data?.team?.name || abv;
            const roster = (data.athletes || []).map((athlete: any) => ({
                nbaComID: athlete.id,
                person_id: athlete.id,
                nbaComName: athlete.fullName || athlete.displayName,
                longName: athlete.fullName || athlete.displayName,
                fullName: athlete.fullName || athlete.displayName,
                firstName: athlete.firstName,
                lastName: athlete.lastName,
                jerseyNum: athlete.jersey,
                position: athlete.position?.abbreviation || athlete.position?.name || '',
                height: athlete.displayHeight,
                weight: athlete.displayWeight,
                nbaComHeadshot: typeof athlete.headshot === 'string'
                    ? athlete.headshot
                    : athlete.headshot?.href || getPlayerHeadshotSrc(String(athlete.id)),
            }));
            return { team: teamName, teamID: teamId, roster };
        } catch (error) {
            console.error(`Error fetching ESPN team roster for ${abv}:`, error);
            return { team: abv, teamID: '', roster: [] };
        }
    }, { team_abv: abv, ...metadata });
}

export async function fetchTeamAdvancedStats(_teamAlias: string, _perfEventName = 'advanced_stats_fetch', _metadata?: any) {
    return [];
}

export async function fetchPlayerAdvancedStats(_playerId: string) {
    return null;
}

export function numberValue(value: any) {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
        const parsed = Number(value);
        return Number.isNaN(parsed) ? 0 : parsed;
    }
    return 0;
}

function splitStat(value: any) {
    if (typeof value !== 'string') return [0, 0];
    const [made, attempted] = value.split('-');
    return [numberValue(made), numberValue(attempted)];
}

export function mapEspnBoxscore(summary: any) {
    const competitors = summary?.header?.competitions?.[0]?.competitors || [];
    const home = competitors.find((item: any) => item.homeAway === 'home');
    const away = competitors.find((item: any) => item.homeAway === 'away');
    const playerGroups = summary?.boxscore?.players || [];
    const mapRoster = (competitor: any) => {
        const abbreviation = competitor?.team?.abbreviation;
        const group = playerGroups.find((item: any) => item.team?.abbreviation === abbreviation);
        const statistic = group?.statistics?.[0];
        const labels = statistic?.labels || [];
        const names = statistic?.names || [];
        return (statistic?.athletes || []).map((row: any) => {
            const values = row.stats || row.statistics || [];
            const get = (name: string) => {
                const aliases: Record<string, string[]> = {
                    minutes: ['MIN', 'minutes'],
                    points: ['PTS', 'points'],
                    rebounds: ['REB', 'rebounds'],
                    assists: ['AST', 'assists'],
                    blocks: ['BLK', 'blocks'],
                    steals: ['STL', 'steals'],
                    turnovers: ['TO', 'turnovers'],
                    fouls: ['PF', 'fouls'],
                    plusMinus: ['+/-', 'plusMinus'],
                    fieldGoalsMadeFieldGoalsAttempted: ['FG', 'fieldGoalsMade-fieldGoalsAttempted'],
                    threePointFieldGoalsMadeThreePointFieldGoalsAttempted: ['3PT', 'threePointFieldGoalsMade-threePointFieldGoalsAttempted'],
                    freeThrowsMadeFreeThrowsAttempted: ['FT', 'freeThrowsMade-freeThrowsAttempted'],
                };
                const candidates = [name, ...(aliases[name] || [])];
                for (const candidate of candidates) {
                    let index = names.indexOf(candidate);
                    if (index < 0) index = labels.indexOf(candidate);
                    if (index >= 0) return values[index];
                }
                return undefined;
            };
            const fg = splitStat(get('FG'));
            const three = splitStat(get('3PT'));
            const ft = splitStat(get('FT'));
            const athlete = row.athlete || {};
            return {
                player_id: athlete.id,
                player_name: athlete.displayName || athlete.fullName || '',
                headshot: typeof athlete.headshot === 'string' ? athlete.headshot : athlete.headshot?.href,
                jersey_num: athlete.jersey,
                position: athlete.position?.abbreviation || '',
                starter: row.starter === true,
                status: row.didNotPlay ? 'INACTIVE' : 'ACTIVE',
                played: !row.didNotPlay,
                minutes: get('minutes') || '0',
                points: numberValue(get('points')),
                rebounds_total: numberValue(get('rebounds')),
                assists: numberValue(get('assists')),
                blocks: numberValue(get('blocks')),
                steals: numberValue(get('steals')),
                turnovers: numberValue(get('turnovers')),
                fouls: numberValue(get('fouls')),
                plus_minus: numberValue(get('plusMinus')),
                field_goals_made: fg[0],
                field_goals_attempted: fg[1],
                three_pointers_made: three[0],
                three_pointers_attempted: three[1],
                free_throws_made: ft[0],
                free_throws_attempted: ft[1],
            };
        });
    };
    return { homeRoster: mapRoster(home), awayRoster: mapRoster(away) };
}

function mapBoxscoreRoster(roster: any[], team: any) {
    return {
        team: team?.displayName || team?.name || '',
        teamID: String(team?.id || ''),
        roster: roster.map((player: any) => ({
            nbaComID: String(player.player_id || ''),
            person_id: String(player.player_id || ''),
            longName: player.player_name || '',
            fullName: player.player_name || '',
            shortName: player.player_name || '',
            nbaComHeadshot: player.headshot || '',
            jerseyNum: player.jersey_num,
            position: player.position || '',
        })),
    };
}

export function mapEspnPlays(plays: any[], competitors: any[], gameId: string) {
    const teamAbbreviations = new Map<string, string>();
    for (const competitor of competitors || []) {
        const team = competitor?.team;
        if (team?.id && team?.abbreviation) {
            teamAbbreviations.set(String(team.id), team.abbreviation);
        }
    }

    const actions = (Array.isArray(plays) ? plays : []).map((play: any, index: number) => {
        const typeText = play?.type?.text || play?.type?.abbreviation || '';
        const description = play?.text || typeText;
        const searchableText = `${typeText} ${description}`.toLowerCase();
        const isFreeThrow = searchableText.includes('free throw');
        let actionType = 'other';

        if (isFreeThrow) {
            actionType = 'freethrow';
        } else if (Number(play?.scoreValue) === 3 || /three[- ]point|3pt/.test(searchableText)) {
            actionType = '3pt';
        } else if (play?.scoringPlay || /jump shot|layup|dunk|shot|jumper/.test(searchableText)) {
            actionType = '2pt';
        } else if (searchableText.includes('rebound')) {
            actionType = 'rebound';
        } else if (searchableText.includes('block')) {
            actionType = 'block';
        } else if (searchableText.includes('steal')) {
            actionType = 'steal';
        } else if (searchableText.includes('turnover')) {
            actionType = 'turnover';
        }

        const participant = play?.participants?.find((entry: any) => entry?.athlete)?.athlete;
        const teamId = play?.team?.id || participant?.team?.id;
        const shotResult = play?.scoringPlay
            ? 'Made'
            : /misses|missed|no good/.test(searchableText)
                ? 'Missed'
                : undefined;

        return {
            actionNumber: play?.sequenceNumber || play?.id || index + 1,
            period: Number(play?.period?.number || 0),
            clock: play?.clock?.displayValue || play?.clock || '',
            description,
            teamId: teamId ? String(teamId) : '',
            teamTricode: teamAbbreviations.get(String(teamId)) || play?.team?.abbreviation || '',
            scoreHome: String(play?.homeScore ?? ''),
            scoreAway: String(play?.awayScore ?? ''),
            personId: participant?.id ? String(participant.id) : undefined,
            playerName: participant?.displayName || participant?.fullName || '',
            actionType,
            subType: typeText,
            shotResult,
            timeActual: play?.wallclock || '',
        };
    });

    return { gameId, actions };
}

export async function fetchBoxscore(gameId: string, _gameDate?: string, _homeAbv?: string, _awayAbv?: string) {
    return perfTracker.measure('boxscore_fetch', async () => {
        try {
            const summary = await espnFetch(`${ESPN_BASE}/summary?event=${encodeURIComponent(gameId)}`);
            return mapEspnBoxscore(summary);
        } catch (error) {
            console.error(`Error fetching ESPN boxscore for game ${gameId}:`, error);
            return { homeRoster: [], awayRoster: [] };
        }
    }, { game_id: gameId });
}

export function mapBoxscoreResponse(response: any) {
    if (response?.body?.data) return response.body.data;
    if (Array.isArray(response?.homeRoster) && Array.isArray(response?.awayRoster)) return response;
    return { homeRoster: [], awayRoster: [] };
}

export function mapTeamRosterResponse(response: any) {
    return response?.body?.data || response;
}

export function buildNbaVideoEventUrl(date: string, gameId: string, eventNum: number, uuid: string) {
    return `https://videos.nba.com/nba/pbp/media/${date}/${gameId}/${eventNum}/${uuid}_1280x720.mp4`;
}

export function buildNbaVideoPosterUrl(date: string, gameId: string, eventNum: number, uuid: string) {
    return `https://videos.nba.com/nba/pbp/media/${date}/${gameId}/${eventNum}/${uuid}_1280x720.jpg`;
}

export function getTeamLogoSrc(teamId: string) {
    const nbaIds: Record<string, string> = {
        '1610612737': 'atl', '1610612738': 'bos', '1610612739': 'cle', '1610612740': 'no',
        '1610612741': 'chi', '1610612742': 'dal', '1610612743': 'den', '1610612744': 'gs',
        '1610612745': 'hou', '1610612746': 'lac', '1610612747': 'lal', '1610612748': 'mia',
        '1610612749': 'mil', '1610612750': 'min', '1610612751': 'bkn', '1610612752': 'ny',
        '1610612753': 'orl', '1610612754': 'ind', '1610612755': 'phi', '1610612756': 'phx',
        '1610612757': 'por', '1610612758': 'sac', '1610612759': 'sa', '1610612760': 'okc',
        '1610612761': 'tor', '1610612762': 'utah', '1610612763': 'mem', '1610612764': 'wsh',
        '1610612765': 'det', '1610612766': 'cha',
    };
    const abbreviation = nbaIds[String(teamId)] || String(teamId).toLowerCase();
    return `https://a.espncdn.com/i/teamlogos/nba/500/${abbreviation}.png`;
}

export function getPlayerHeadshotSrc(playerId: string) {
    return `https://a.espncdn.com/i/headshots/nba/players/full/${playerId}.png`;
}

function mapEspnTeamStats(summary: any, gameId: string) {
    const competition = summary?.header?.competitions?.[0];
    const competitors = competition?.competitors || [];
    const home = competitors.find((competitor: any) => competitor.homeAway === 'home');
    const away = competitors.find((competitor: any) => competitor.homeAway === 'away');
    if (!home || !away) return null;

    const boxscoreTeams = summary?.boxscore?.teams || [];
    const mapTeamStats = (competitor: any) => {
        const team = competitor.team || {};
        const boxscoreTeam = boxscoreTeams.find((entry: any) =>
            entry.homeAway === competitor.homeAway ||
            entry.team?.abbreviation === team.abbreviation
        );
        const stats = new Map((boxscoreTeam?.statistics || []).map((stat: any) => [stat.name, stat]));
        const statValue = (name: string) => stats.get(name)?.displayValue || stats.get(name)?.value;
        const percentage = (name: string) => {
            const value = numberValue(String(statValue(name) || '').replace('%', ''));
            return value > 1 ? value / 100 : value;
        };
        const fieldGoals = splitStat(statValue('fieldGoalsMade-fieldGoalsAttempted'));
        const threePointers = splitStat(statValue('threePointFieldGoalsMade-threePointFieldGoalsAttempted'));
        const freeThrows = splitStat(statValue('freeThrowsMade-freeThrowsAttempted'));
        return {
            team_id: team.id,
            team_name: team.displayName || team.name || '',
            team_city: team.location || '',
            team_tricode: team.abbreviation || '',
            score: numberValue(competitor.score),
            periods: (competitor.linescores || []).map((line: any, index: number) => ({
                period: index + 1,
                period_type: 'REGULAR',
                score: numberValue(line.value !== undefined ? line.value : line.displayValue),
            })),
            field_goals_made: fieldGoals[0],
            field_goals_attempted: fieldGoals[1],
            field_goals_percentage: percentage('fieldGoalPct'),
            three_pointers_made: threePointers[0],
            three_pointers_attempted: threePointers[1],
            three_pointers_percentage: percentage('threePointFieldGoalPct'),
            free_throws_made: freeThrows[0],
            free_throws_attempted: freeThrows[1],
            free_throws_percentage: percentage('freeThrowPct'),
            rebounds_total: numberValue(statValue('totalRebounds')),
            rebounds_offensive: numberValue(statValue('offensiveRebounds')),
            rebounds_defensive: numberValue(statValue('defensiveRebounds')),
            assists: numberValue(statValue('assists')),
            blocks: numberValue(statValue('blocks')),
            steals: numberValue(statValue('steals')),
            turnovers: numberValue(statValue('turnovers')),
            points_from_turnovers: numberValue(statValue('turnoverPoints')),
            points_in_the_paint: numberValue(statValue('pointsInPaint')),
            points_fast_break: numberValue(statValue('fastBreakPoints')),
            fouls_personal: numberValue(statValue('fouls')),
            biggest_lead: numberValue(statValue('largestLead')),
        };
    };
    const scoreboardGame = mapEspnEventToInternal({
        id: gameId,
        date: competition.date,
        status: competition.status,
        competitions: [competition],
    });
    return {
        home_team_stats: mapTeamStats(home),
        away_team_stats: mapTeamStats(away),
        home_score: numberValue(home.score),
        away_score: numberValue(away.score),
        period: scoreboardGame.period,
        game_clock: scoreboardGame.game_clock,
        game_status_text: scoreboardGame.game_status_text,
    };
}

export async function fetchTeamStatsForGame(gameId: string) {
    return perfTracker.measure('team_stats_fetch', async () => {
        try {
            const summary = await espnFetch(`${ESPN_BASE}/summary?event=${encodeURIComponent(gameId)}`);
            return mapEspnTeamStats(summary, gameId);
        } catch (error) {
            console.error(`Error fetching ESPN team stats for game ${gameId}:`, error);
            return null;
        }
    }, { game_id: gameId });
}

export async function fetchScoreboardToday() {
    return perfTracker.measure('scoreboard_fetch', async () => {
        try {
            const today = new Date();
            const date = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
            const data = await espnFetch(`${ESPN_BASE}/scoreboard?dates=${date}`);
            return mapEspnScoreboard(data);
        } catch (error) {
            console.error("Error fetching ESPN today's scoreboard:", error);
            return null;
        }
    });
}

export async function fetchPlayByPlay(gameId: string, period?: number) {
    return perfTracker.measure('plays_fetch', async () => {
        try {
            const summary = await espnFetch(`${ESPN_BASE}/summary?event=${encodeURIComponent(gameId)}`);
            let plays = summary?.plays || [];
            if (period !== undefined) {
                plays = plays.filter((play: any) => play.period?.number === period);
            }
            const competitors = summary?.header?.competitions?.[0]?.competitors || [];
            return mapEspnPlays(plays, competitors, gameId);
        } catch (error) {
            console.error(`Error fetching ESPN play-by-play for game ${gameId}:`, error);
            return null;
        }
    }, { game_id: gameId });
}

export async function fetchGameInit(gameId: string) {
    return perfTracker.measure('game_init_fetch', async () => {
        try {
            const summary = await espnFetch(`${ESPN_BASE}/summary?event=${encodeURIComponent(gameId)}`);
            const competitors = summary?.header?.competitions?.[0]?.competitors || [];
            const home = competitors.find((item: any) => item.homeAway === 'home');
            const away = competitors.find((item: any) => item.homeAway === 'away');
            const boxscore = mapEspnBoxscore(summary);
            const scoreboardGame = summary.header
                ? mapEspnEventToInternal({
                    id: gameId,
                    date: summary.header.competitions?.[0]?.date,
                    status: summary.header.competitions?.[0]?.status,
                    competitions: summary.header.competitions,
                })
                : null;
            return {
                gameId,
                timestamp: new Date().toISOString(),
                boxscore,
                rosters: {
                    home: mapBoxscoreRoster(boxscore.homeRoster, home?.team),
                    away: mapBoxscoreRoster(boxscore.awayRoster, away?.team),
                },
                advancedStats: { home: [], away: [] },
                teamStats: mapEspnTeamStats(summary, gameId),
                plays: mapEspnPlays(summary.plays || [], competitors, gameId),
                scoreboard: scoreboardGame ? { games: [scoreboardGame], game_date: '', league_id: '46', league_name: 'NBA' } : null,
                _errors: [],
                _cache: { ttl: 120, cachedAt: new Date().toISOString(), isComplete: true },
                _source: 'espn',
                teamAbbreviations: {
                    home: home?.team?.abbreviation,
                    away: away?.team?.abbreviation,
                },
            };
        } catch (error) {
            console.error(`Error fetching ESPN game init for game ${gameId}:`, error);
            throw error;
        }
    }, { game_id: gameId });
}

const STANDINGS_CACHE_KEY = 'espn_standings_cache';
const STANDINGS_CACHE_TS_KEY = 'espn_standings_cache_ts';
const STANDINGS_CACHE_TTL = 60 * 60 * 1000;

export async function fetchStandings() {
    return perfTracker.measure('standings_fetch', async () => {
        try {
            const cached = await storageUtils.get(STANDINGS_CACHE_KEY);
            const cachedAt = await storageUtils.get(STANDINGS_CACHE_TS_KEY);
            if (cached && cachedAt && Date.now() - cachedAt < STANDINGS_CACHE_TTL) return cached;

            const data = await espnFetch(ESPN_STANDINGS_URL);
            const east = data.children?.find((group: any) => group.name?.includes('Eastern'))?.standings?.entries || [];
            const west = data.children?.find((group: any) => group.name?.includes('Western'))?.standings?.entries || [];
            const mapEntry = (entry: any) => {
                const stats: Record<string, any> = {};
                for (const stat of entry.stats || []) stats[stat.type] = stat.value;
                return {
                    teamId: entry.team?.id,
                    teamAbbreviation: entry.team?.abbreviation,
                    teamName: entry.team?.displayName,
                    wins: stats.wins,
                    losses: stats.losses,
                    winPercentage: stats.winPercent,
                    gamesBehind: stats.gamesBehind,
                    conference: entry.team?.group?.name,
                };
            };
            const standings = { east: east.map(mapEntry), west: west.map(mapEntry), conferences: data.children };
            await storageUtils.set(STANDINGS_CACHE_KEY, standings);
            await storageUtils.set(STANDINGS_CACHE_TS_KEY, Date.now());
            return standings;
        } catch (error) {
            console.error('Error fetching ESPN standings:', error);
            return null;
        }
    });
}
