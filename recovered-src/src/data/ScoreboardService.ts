var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import { storageUtils, getMostUpToDateScore } from '@/lib/utils';
import messagePublisher from '../utils/MessageUtils';
import { isScoreboardNewer, isTeamStatsNewer } from './ScoreboardValidator';
/**
 * Service for handling scoreboard data operations
 */
var ScoreboardService = /** @class */ (function () {
    function ScoreboardService() {
    }
    /**
     * Helper method to synchronize period scores between scoreboard and team stats
     * @param scoreboardPeriods - Period scores from scoreboard data
     * @param teamStatsPeriods - Period scores from team stats data
     * @param teamType - The team type (home or away) for logging
     * @param isSync - Whether this is called from synchronizeScores method
     * @returns Updated period scores array
     */
    ScoreboardService.prototype.syncPeriodScores = function (scoreboardPeriods, teamStatsPeriods, teamType, isSync) {
        if (isSync === void 0) { isSync = false; }
        // If both sources are missing periods data, return empty array
        if ((!scoreboardPeriods || !scoreboardPeriods.length) &&
            (!teamStatsPeriods || !teamStatsPeriods.length)) {
            return [];
        }
        // If scoreboardPeriods is missing but teamStatsPeriods has data, return team stats periods
        if (!scoreboardPeriods || !scoreboardPeriods.length) {
            if (teamStatsPeriods && teamStatsPeriods.length) {
                console.log("Using team_stats period scores for ".concat(teamType, " team (scoreboard periods missing)"));
                return __spreadArray([], teamStatsPeriods, true);
            }
            return [];
        }
        // If teamStatsPeriods is missing but scoreboardPeriods has data, return scoreboard periods
        if (!teamStatsPeriods || !teamStatsPeriods.length) {
            return __spreadArray([], scoreboardPeriods, true);
        }
        // Get the sum of period scores from both sources to determine which is more up-to-date
        var sbPeriodScoresSum = scoreboardPeriods.reduce(function (sum, period) { return sum + (period.score || 0); }, 0);
        var tsPeriodScoresSum = teamStatsPeriods.reduce(function (sum, period) { return sum + (period.score || 0); }, 0);
        // Use team_stats period scores if they have a higher sum (more recent)
        if (tsPeriodScoresSum >= sbPeriodScoresSum) {
            var actionVerb = isSync ? "Synchronizing" : "Using";
            console.log("".concat(actionVerb, " team_stats period scores for ").concat(teamType, " team (").concat(tsPeriodScoresSum, " > ").concat(sbPeriodScoresSum, ")"));
            // Create a map of period scores from team_stats for efficient lookup
            var teamStatsPeriodScoresMap_1 = new Map();
            teamStatsPeriods.forEach(function (period) {
                teamStatsPeriodScoresMap_1.set(period.period, period);
            });
            // Update each period score in scoreboard with the corresponding team_stats period score
            var updatedPeriods = __spreadArray([], scoreboardPeriods, true); // Create a copy to avoid mutation
            updatedPeriods.forEach(function (period) {
                var teamStatsPeriod = teamStatsPeriodScoresMap_1.get(period.period);
                if (teamStatsPeriod) {
                    period.score = teamStatsPeriod.score;
                }
            });
            return updatedPeriods;
        }
        else {
            console.log("Keeping scoreboard period scores for ".concat(teamType, " team (").concat(sbPeriodScoresSum, " > ").concat(tsPeriodScoresSum, ")"));
            return __spreadArray([], scoreboardPeriods, true);
        }
    };
    /**
     * Retrieves and logs scoreboard data from both storage and incoming websocket message
     * @param {any} msgData - The data field from the websocket message
     * @returns {Object} - Object containing current and new scoreboard and team stats data
     */
    ScoreboardService.prototype.getScoreboardData = function (msgData) {
        var _a;
        return __awaiter(this, void 0, Promise, function () {
            var currentScoreboard, currentTeamStats, newScoreboard, newTeamStats;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, storageUtils.get('scoreboardForGame')];
                    case 1:
                        currentScoreboard = _b.sent();
                        return [4 /*yield*/, storageUtils.get('teamStats')];
                    case 2:
                        currentTeamStats = _b.sent();
                        newScoreboard = msgData === null || msgData === void 0 ? void 0 : msgData.scoreboard;
                        newTeamStats = (_a = msgData === null || msgData === void 0 ? void 0 : msgData.team_stats) === null || _a === void 0 ? void 0 : _a.data;
                        // Log incoming data structure
                        console.log('Scoreboard update - current data in storage:', {
                            hasScoreboard: !!currentScoreboard,
                            hasTeamStats: !!currentTeamStats,
                            newScoreboardAvailable: !!newScoreboard,
                            newTeamStatsAvailable: !!newTeamStats,
                        });
                        return [2 /*return*/, {
                                currentScoreboard: currentScoreboard,
                                currentTeamStats: currentTeamStats,
                                newScoreboard: newScoreboard,
                                newTeamStats: newTeamStats,
                            }];
                }
            });
        });
    };
    /**
     * Updates storage with new data and broadcasts updates to clients
     * @param {Object} data - The websocket message data
     * @param {Object} mostUpToDateScore - The most up-to-date score information
     * @param {boolean} shouldStoreScoreboard - Whether to update scoreboard in storage
     * @param {boolean} shouldStoreTeamStats - Whether to update team stats in storage
     * @param {Object} newScoreboard - New scoreboard data to store
     * @param {Object} newTeamStats - New team stats data to store
     */
    ScoreboardService.prototype.updateAndBroadcastScores = function (data, mostUpToDateScore, shouldStoreScoreboard, shouldStoreTeamStats, newScoreboard, newTeamStats) {
        var _a, _b;
        return __awaiter(this, void 0, Promise, function () {
            var payload, teamStatsData;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        console.log('Broadcasting score update with most up-to-date data');
                        payload = __assign({}, data);
                        if (payload.scoreboard) {
                            payload.scoreboard.home_team.score = mostUpToDateScore.homeScore;
                            payload.scoreboard.away_team.score = mostUpToDateScore.awayScore;
                            payload.scoreboard.period = mostUpToDateScore.period;
                            payload.scoreboard.game_clock = mostUpToDateScore.gameClock;
                            // If we have team stats data, update period scores to ensure they're the most up-to-date
                            if (payload.team_stats && payload.team_stats.data) {
                                teamStatsData = payload.team_stats.data;
                                // Synchronize period scores between scoreboard and team stats for both teams
                                payload.scoreboard.home_team.periods = this.syncPeriodScores(payload.scoreboard.home_team.periods, (_a = teamStatsData.home_team_stats) === null || _a === void 0 ? void 0 : _a.periods, 'home', false);
                                payload.scoreboard.away_team.periods = this.syncPeriodScores(payload.scoreboard.away_team.periods, (_b = teamStatsData.away_team_stats) === null || _b === void 0 ? void 0 : _b.periods, 'away', false);
                            }
                        }
                        if (payload.team_stats && payload.team_stats.data) {
                            payload.team_stats.data.home_score = mostUpToDateScore.homeScore;
                            payload.team_stats.data.away_score = mostUpToDateScore.awayScore;
                            payload.team_stats.data.period = mostUpToDateScore.period;
                            payload.team_stats.data.game_clock = mostUpToDateScore.gameClock;
                        }
                        if (!(shouldStoreScoreboard && newScoreboard)) return [3 /*break*/, 2];
                        return [4 /*yield*/, storageUtils.set('scoreboardForGame', newScoreboard)];
                    case 1:
                        _c.sent();
                        _c.label = 2;
                    case 2:
                        if (!(shouldStoreTeamStats && newTeamStats)) return [3 /*break*/, 4];
                        return [4 /*yield*/, storageUtils.set('teamStats', newTeamStats)];
                    case 3:
                        _c.sent();
                        _c.label = 4;
                    case 4: return [4 /*yield*/, messagePublisher.distributeMessage({
                            action: 'scoreboard_update',
                            payload: payload,
                        })];
                    case 5:
                        _c.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Synchronizes and reconciles score information between scoreboard and team stats
     * Updates both data sources with the most current and accurate score
     * @param {Object} scoreboard - The scoreboard data containing games array
     * @param {string} gameId - The ID of the game we're interested in
     * @param {Object} teamStats - The team stats data for the game
     * @returns {Object} The updated scoreboard and teamStats objects
     */
    ScoreboardService.prototype.synchronizeScores = function (scoreboard, gameId, teamStats) {
        var _a, _b, _c;
        // Find the relevant game in the scoreboard data
        var scoreboardGame = (_a = scoreboard === null || scoreboard === void 0 ? void 0 : scoreboard.games) === null || _a === void 0 ? void 0 : _a.find(function (game) { return String(game.game_id) === String(gameId); });
        if (!scoreboardGame && !teamStats) {
            console.log('No score data available to synchronize');
            return { scoreboard: scoreboard, teamStats: teamStats };
        }
        // Get most up-to-date score between team stats and scoreboard
        var mostUpToDateScore = getMostUpToDateScore(scoreboardGame, teamStats);
        if (mostUpToDateScore) {
            console.log('Most up-to-date score determined:', mostUpToDateScore);
            // Update scoreboard data with the most up-to-date score if available
            if (scoreboardGame) {
                scoreboardGame.home_team.score = mostUpToDateScore.homeScore;
                scoreboardGame.away_team.score = mostUpToDateScore.awayScore;
                scoreboardGame.period = mostUpToDateScore.period;
                scoreboardGame.game_clock = mostUpToDateScore.gameClock;
                // If scoreboard has periods and team stats has periods, update period scores from team stats
                if (teamStats) {
                    // Synchronize period scores between scoreboard and team stats for both teams
                    scoreboardGame.home_team.periods = this.syncPeriodScores(scoreboardGame.home_team.periods, (_b = teamStats.home_team_stats) === null || _b === void 0 ? void 0 : _b.periods, 'home', true);
                    scoreboardGame.away_team.periods = this.syncPeriodScores(scoreboardGame.away_team.periods, (_c = teamStats.away_team_stats) === null || _c === void 0 ? void 0 : _c.periods, 'away', true);
                }
            }
            // Update team stats with the most up-to-date score if available
            if (teamStats) {
                teamStats.home_score = mostUpToDateScore.homeScore;
                teamStats.away_score = mostUpToDateScore.awayScore;
                teamStats.period = mostUpToDateScore.period;
                teamStats.game_clock = mostUpToDateScore.gameClock;
            }
        }
        return { scoreboard: scoreboard, teamStats: teamStats };
    };
    /**
     * Processes an incoming scoreboard update
     * @param {any} data - The scoreboard update data
     * @param {string} subscribedGameId - The currently subscribed game ID
     */
    ScoreboardService.prototype.processScoreboardUpdate = function (data, subscribedGameId) {
        return __awaiter(this, void 0, Promise, function () {
            var _a, currentScoreboard, currentTeamStats, newScoreboard, newTeamStats, mostUpToDateScore, scoreboardIsNewer, teamStatsIsNewer, shouldStoreScoreboard, shouldStoreTeamStats, initialScore;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.getScoreboardData(data.data)];
                    case 1:
                        _a = _b.sent(), currentScoreboard = _a.currentScoreboard, currentTeamStats = _a.currentTeamStats, newScoreboard = _a.newScoreboard, newTeamStats = _a.newTeamStats;
                        if (!newScoreboard) return [3 /*break*/, 5];
                        mostUpToDateScore = getMostUpToDateScore(newScoreboard, newTeamStats);
                        scoreboardIsNewer = isScoreboardNewer(currentScoreboard, newScoreboard);
                        teamStatsIsNewer = isTeamStatsNewer(currentTeamStats, newTeamStats);
                        shouldStoreScoreboard = scoreboardIsNewer;
                        shouldStoreTeamStats = teamStatsIsNewer;
                        console.log('Update decisions:', {
                            shouldUpdateScoreboard: shouldStoreScoreboard,
                            shouldUpdateTeamStats: shouldStoreTeamStats,
                            scoreSource: mostUpToDateScore
                                ? mostUpToDateScore.homeScore === newScoreboard.home_team.score
                                    ? 'scoreboard'
                                    : 'teamStats'
                                : 'unknown',
                        });
                        if (!(mostUpToDateScore &&
                            (shouldStoreScoreboard || shouldStoreTeamStats))) return [3 /*break*/, 3];
                        return [4 /*yield*/, this.updateAndBroadcastScores(data.data, mostUpToDateScore, shouldStoreScoreboard, shouldStoreTeamStats, newScoreboard, newTeamStats)];
                    case 2:
                        _b.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        console.log('No updates needed - current data is already up-to-date');
                        _b.label = 4;
                    case 4: return [3 /*break*/, 10];
                    case 5:
                        if (!newTeamStats) return [3 /*break*/, 9];
                        // Handle case where this is the first scoreboard data we're receiving
                        console.log('Handling initial scoreboard data');
                        initialScore = getMostUpToDateScore(newScoreboard, newTeamStats);
                        if (!initialScore) return [3 /*break*/, 7];
                        return [4 /*yield*/, this.updateAndBroadcastScores(data.data, initialScore, true, // Always store initial scoreboard
                            true, // Store team stats if available
                            newScoreboard, newTeamStats)];
                    case 6:
                        _b.sent();
                        return [3 /*break*/, 8];
                    case 7:
                        console.log('Unable to determine score from initial data');
                        _b.label = 8;
                    case 8: return [3 /*break*/, 10];
                    case 9:
                        console.log('Missing required scoreboard data');
                        _b.label = 10;
                    case 10: return [2 /*return*/];
                }
            });
        });
    };
    return ScoreboardService;
}());
export { ScoreboardService };
