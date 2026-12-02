import { checkIfFutureUpdate } from '@/lib/utils';
/**
 * Functions for validating scoreboard and team stats data
 */
/**
 * Validates that a scoreboard update is for the currently subscribed game
 * @param {string|undefined} scoreboardGameId - Game ID from the scoreboard data
 * @param {string|undefined} subscribedGameId - Currently subscribed game ID
 * @returns {boolean} - True if the update is valid for the current subscription
 */
export function isScoreboardForSubscribedGame(scoreboardGameId, subscribedGameId) {
    if (scoreboardGameId &&
        subscribedGameId &&
        scoreboardGameId !== subscribedGameId) {
        console.log("Ignoring scoreboard update for game ".concat(scoreboardGameId, " - currently subscribed to ").concat(subscribedGameId));
        return false;
    }
    return true;
}
/**
 * Determines if new scoreboard data is newer than current scoreboard data
 * @param {any} currentScoreboard - Current scoreboard data from storage
 * @param {any} newScoreboard - New scoreboard data from websocket
 * @returns {boolean} - True if new scoreboard data is newer
 */
export function isScoreboardNewer(currentScoreboard, newScoreboard) {
    if (!currentScoreboard || !newScoreboard) {
        return !!newScoreboard; // If no current data but we have new data, consider it newer
    }
    return checkIfFutureUpdate(currentScoreboard.period, currentScoreboard.game_clock, newScoreboard.period, newScoreboard.game_clock);
}
/**
 * Determines if new team stats data is newer than current team stats data
 * @param {any} currentTeamStats - Current team stats data from storage
 * @param {any} newTeamStats - New team stats data from websocket
 * @returns {boolean} - True if new team stats data is newer
 */
export function isTeamStatsNewer(currentTeamStats, newTeamStats) {
    if (!currentTeamStats || !newTeamStats) {
        return !!newTeamStats; // If no current data but we have new data, consider it newer
    }
    if ('period' in currentTeamStats &&
        'game_clock' in currentTeamStats &&
        'period' in newTeamStats &&
        'game_clock' in newTeamStats) {
        return checkIfFutureUpdate(currentTeamStats.period, currentTeamStats.game_clock, newTeamStats.period, newTeamStats.game_clock);
    }
    return false;
}
