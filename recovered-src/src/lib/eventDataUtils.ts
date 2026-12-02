/** Check if event has live score data populated */
export function hasEventLiveData(event) {
    return event.home_score !== undefined && event.away_score !== undefined;
}
/** Get normalized score data - event first, scoreboard fallback */
export function getGameScoreData(event, scoreboard) {
    var _a, _b, _c, _d;
    // Priority 1: Event data
    if (hasEventLiveData(event)) {
        return {
            homeScore: event.home_score,
            awayScore: event.away_score,
            period: (_a = event.period) !== null && _a !== void 0 ? _a : null,
            gameClock: (_b = event.game_clock) !== null && _b !== void 0 ? _b : null,
            gameStatusText: (_c = event.game_status_text) !== null && _c !== void 0 ? _c : null,
            hasScoreData: true,
        };
    }
    // Priority 2: Scoreboard fallback
    if (scoreboard) {
        return {
            homeScore: scoreboard.home_team.score,
            awayScore: scoreboard.away_team.score,
            period: scoreboard.period,
            gameClock: scoreboard.game_clock,
            gameStatusText: (_d = scoreboard.game_status_text) !== null && _d !== void 0 ? _d : null,
            hasScoreData: true,
        };
    }
    // No data available
    return {
        homeScore: null,
        awayScore: null,
        period: null,
        gameClock: null,
        gameStatusText: null,
        hasScoreData: false,
    };
}
/** Normalize TopPerformer or GameLeader to common interface */
function normalizePerformer(performer) {
    if (!performer)
        return null;
    // Detect type by checking for player_id (TopPerformer) vs person_id (GameLeader)
    var isTopPerformer = 'player_id' in performer;
    return {
        playerId: isTopPerformer
            ? String(performer.player_id)
            : performer.person_id,
        name: performer.name,
        position: performer.position,
        jerseyNum: performer.jersey_num,
        points: performer.points,
        rebounds: performer.rebounds,
        assists: performer.assists,
    };
}
/** Get normalized top performers - event first, scoreboard fallback */
export function getTopPerformers(event, scoreboard) {
    // Priority 1: Event data
    if (event.home_top_performer || event.away_top_performer) {
        return {
            home: normalizePerformer(event.home_top_performer),
            away: normalizePerformer(event.away_top_performer),
        };
    }
    // Priority 2: Scoreboard fallback
    if ((scoreboard === null || scoreboard === void 0 ? void 0 : scoreboard.home_leader) || (scoreboard === null || scoreboard === void 0 ? void 0 : scoreboard.away_leader)) {
        return {
            home: normalizePerformer(scoreboard.home_leader),
            away: normalizePerformer(scoreboard.away_leader),
        };
    }
    return { home: null, away: null };
}
