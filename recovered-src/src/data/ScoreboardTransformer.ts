/**
 * Functions for transforming data between different scoreboard formats
 */
/**
 * Converts team stats data to a scoreboard game object
 * @param {any} teamStats - Team stats data for a game
 * @param {string} gameId - Game ID
 * @returns {any} - Scoreboard game object created from team stats
 */
export function convertTeamStatsToScoreboard(teamStats, gameId) {
    if (!teamStats)
        return null;
    console.log("[PAST_GAME] Converting team stats to scoreboard for game ".concat(gameId));
    return {
        game_id: gameId,
        home_team: {
            team_id: teamStats.home_team_stats.team_id,
            team_name: teamStats.home_team_stats.team_name,
            team_city: teamStats.home_team_stats.team_city,
            team_tricode: teamStats.home_team_stats.team_tricode,
            score: teamStats.home_team_stats.score,
            periods: teamStats.home_team_stats.periods || [],
        },
        away_team: {
            team_id: teamStats.away_team_stats.team_id,
            team_name: teamStats.away_team_stats.team_name,
            team_city: teamStats.away_team_stats.team_city,
            team_tricode: teamStats.away_team_stats.team_tricode,
            score: teamStats.away_team_stats.score,
            periods: teamStats.away_team_stats.periods || [],
        },
        period: teamStats.period,
        game_clock: teamStats.game_clock,
        game_status: '3', // Completed game
    };
}
