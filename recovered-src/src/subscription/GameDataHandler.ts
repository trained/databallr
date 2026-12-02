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
import { storageUtils } from '@/lib/utils';
import { fetchBoxscore, fetchTeamRoster, fetchTeamAdvancedStats, fetchTeamStatsForGame, fetchScoreboardToday, fetchPlayByPlay, fetchGameInit, mapEspnPlays } from '@/lib/api';
import { gameInitCache } from '@/cache/GameInitCache';
import { MOCK_BOXSCORE, MOCK_BOXSCORE_MIA_LAL, MOCK_NY_TEAM, MOCK_ATL_TEAM, MOCK_LAL_TEAM, MOCK_MIA_TEAM, MOCK_ATL_TEAM_ADVANCED, MOCK_NY_TEAM_ADVANCED, MOCK_TEAM_STATS, MOCK_SCOREBOARD } from '@/lib/mockData';
import { isToday, isInFuture } from '../utils/DateUtils';
import { broadcastMessageToAll } from '../utils/MessageUtils';
import { convertTeamStatsToScoreboard } from '../data/ScoreboardTransformer';
import { perfTracker } from '@/lib/performanceTracker';
/**
 * Handles game data operations such as fetching and processing initial data
 */
var GameDataHandler = /** @class */ (function () {
    function GameDataHandler(scoreboardService, cache) {
        if (cache === void 0) { cache = gameInitCache; }
        this.scoreboardService = scoreboardService;
        this.cache = cache;
    }
    /**
     * Transform GameInitResponse to the flattened format expected by the rest of the app
     */
    GameDataHandler.prototype.processGameInitData = function (initData, gameId, gameDate) {
        // Extract and map fields from the unified response
        var boxscoreData = initData.boxscore;
        var homeRoster = initData.rosters.home;
        var awayRoster = initData.rosters.away;
        var homeAdvancedStats = initData.advancedStats.home || [];
        var awayAdvancedStats = initData.advancedStats.away || [];
        var teamStats = Array.isArray(initData.teamStats) ? null : initData.teamStats;
        var scoreboard = initData.scoreboard;
        var playByPlayData = initData.plays;
        var rawPlays = Array.isArray(playByPlayData)
            ? playByPlayData
            : playByPlayData && Array.isArray(playByPlayData.plays)
                ? playByPlayData.plays
                : null;
        if (rawPlays) {
            var scoreboardGames = scoreboard && scoreboard.games || [];
            var scoreboardGame = scoreboardGames.find(function (game) { return String(game.game_id) === String(gameId); }) || scoreboardGames[0];
            var competitors = scoreboardGame ? [
                { team: { id: scoreboardGame.home_team && scoreboardGame.home_team.team_id, abbreviation: scoreboardGame.home_team && scoreboardGame.home_team.team_tricode } },
                { team: { id: scoreboardGame.away_team && scoreboardGame.away_team.team_id, abbreviation: scoreboardGame.away_team && scoreboardGame.away_team.team_tricode } },
            ] : [];
            playByPlayData = mapEspnPlays(rawPlays, competitors, gameId);
        }
        // For past games with team stats but no scoreboard, create scoreboard from team stats
        var isPastGame = gameDate && !isToday(gameDate) && !isInFuture(gameDate);
        if (isPastGame && teamStats && (!scoreboard || !scoreboard.games)) {
            var scoreboardGame = convertTeamStatsToScoreboard(teamStats, gameId);
            if (scoreboardGame) {
                scoreboard = { games: [scoreboardGame] };
            }
        }
        // Synchronize score data between sources
        var _a = this.scoreboardService.synchronizeScores(scoreboard, gameId, teamStats), updatedScoreboard = _a.scoreboard, updatedTeamStats = _a.teamStats;
        var result = {
            boxscoreData: boxscoreData,
            homeRoster: homeRoster,
            awayRoster: awayRoster,
            homeAdvancedStats: homeAdvancedStats,
            awayAdvancedStats: awayAdvancedStats,
            teamStats: updatedTeamStats,
            scoreboard: updatedScoreboard,
            playByPlayData: playByPlayData,
        };
        return result;
    };
    /**
     * Determine cache status from game date
     */
    GameDataHandler.prototype.getCacheStatus = function (gameDate) {
        var isPastGame = gameDate && !isToday(gameDate) && !isInFuture(gameDate);
        return isPastGame ? 'completed' : 'live';
    };
    /**
     * Get mock data for testing (unchanged from original implementation)
     */
    GameDataHandler.prototype.getMockData = function (gameId) {
        var boxscoreData, homeRoster, awayRoster, homeAdvancedStats, awayAdvancedStats, teamStats, scoreboard, playByPlayData;
        // Use mock data for testing
        console.log('Using MOCK data for initial load for game:', gameId);
        // Choose the appropriate mock data based on the gameId
        if (gameId === '0022401203') {
            // MIA vs LAL
            boxscoreData = MOCK_BOXSCORE_MIA_LAL;
            homeRoster = MOCK_LAL_TEAM;
            awayRoster = MOCK_MIA_TEAM;
            homeAdvancedStats = []; // No advanced stats for this mock game
            awayAdvancedStats = [];
        }
        else {
            // Default to ATL vs NYK (0022401202)
            boxscoreData = MOCK_BOXSCORE;
            homeRoster = MOCK_NY_TEAM;
            awayRoster = MOCK_ATL_TEAM;
            homeAdvancedStats = MOCK_NY_TEAM_ADVANCED;
            awayAdvancedStats = MOCK_ATL_TEAM_ADVANCED;
        }
        // Using mock data for team stats and scoreboard
        teamStats = MOCK_TEAM_STATS.data;
        scoreboard = MOCK_SCOREBOARD;
        playByPlayData = null; // No mock data for play-by-play yet
        return {
            boxscoreData: boxscoreData,
            homeRoster: homeRoster,
            awayRoster: awayRoster,
            homeAdvancedStats: homeAdvancedStats,
            awayAdvancedStats: awayAdvancedStats,
            teamStats: teamStats,
            scoreboard: scoreboard,
            playByPlayData: playByPlayData,
        };
    };
    /**
     * Fetch game data using legacy multi-call approach (unchanged from original implementation)
     */
    GameDataHandler.prototype.fetchGameDataLegacy = function (gameId, gameDate, homeAbv, awayAbv) {
        var _a;
        return __awaiter(this, void 0, Promise, function () {
            var boxscoreData, homeRoster, awayRoster, homeAdvancedStats, awayAdvancedStats, teamStats, scoreboard, playByPlayData, isPastGame_1, fetchPromises, results, error_1, isPastGame, scoreboardGame, _b, updatedScoreboard, updatedTeamStats;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _d.trys.push([0, 2, , 3]);
                        isPastGame_1 = gameDate && !isToday(gameDate) && !isInFuture(gameDate);
                        console.log("Game date: ".concat(gameDate, ", is past game: ").concat(isPastGame_1));
                        fetchPromises = [
                            fetchBoxscore(gameId, gameDate, homeAbv, awayAbv),
                            fetchTeamRoster(homeAbv, 'roster_home_fetch', { game_id: gameId }),
                            fetchTeamRoster(awayAbv, 'roster_away_fetch', { game_id: gameId }),
                            fetchTeamAdvancedStats(homeAbv, 'advanced_stats_home', { game_id: gameId }),
                            fetchTeamAdvancedStats(awayAbv, 'advanced_stats_away', { game_id: gameId }),
                            fetchTeamStatsForGame(gameId),
                            fetchPlayByPlay(gameId), // Add play-by-play fetch
                        ];
                        // Only fetch scoreboard for today's games
                        if (!isPastGame_1) {
                            console.log('Fetching scoreboard for today or future game');
                            fetchPromises.push(fetchScoreboardToday());
                        }
                        else {
                            console.log('[PAST_GAME] Not fetching scoreboard for past game');
                            // Add null placeholder for scoreboard to keep array indexes consistent
                            fetchPromises.push(Promise.resolve(null));
                        }
                        return [4 /*yield*/, Promise.allSettled(fetchPromises)];
                    case 1:
                        results = _d.sent();
                        // Extract results, using null for any that failed
                        _c = results.map(function (result) {
                            return result.status === 'fulfilled' ? result.value : null;
                        }), boxscoreData = _c[0], homeRoster = _c[1], awayRoster = _c[2], homeAdvancedStats = _c[3], awayAdvancedStats = _c[4], teamStats = _c[5], playByPlayData = _c[6], scoreboard = _c[7];
                        // Log any failures
                        results.forEach(function (result, index) {
                            if (result.status === 'rejected') {
                                var endpoints = [
                                    'boxscore',
                                    'homeRoster',
                                    'awayRoster',
                                    'homeAdvancedStats',
                                    'awayAdvancedStats',
                                    'teamStats',
                                    'playByPlay',
                                    'scoreboard',
                                ];
                                console.error("Failed to fetch ".concat(endpoints[index], ":"), result.reason);
                            }
                        });
                        return [3 /*break*/, 3];
                    case 2:
                        error_1 = _d.sent();
                        console.error('Error fetching initial data:', error_1);
                        throw error_1;
                    case 3:
                        console.log('Fetched initial data:', boxscoreData, homeRoster, awayRoster);
                        console.log('Fetched advanced stats:', homeAdvancedStats, awayAdvancedStats);
                        console.log('Fetched team stats:', teamStats);
                        console.log('Fetched scoreboard:', scoreboard);
                        console.log('Fetched play-by-play:', playByPlayData ? "".concat(((_a = playByPlayData.actions || playByPlayData.plays) === null || _a === void 0 ? void 0 : _a.length) || 0, " plays") : 'no data');
                        // Verify advanced stats data
                        console.log('Home advanced stats type:', typeof homeAdvancedStats, 'length:', Array.isArray(homeAdvancedStats) ? homeAdvancedStats.length : 'not array');
                        console.log('Away advanced stats type:', typeof awayAdvancedStats, 'length:', Array.isArray(awayAdvancedStats) ? awayAdvancedStats.length : 'not array');
                        if (Array.isArray(homeAdvancedStats)) {
                            console.log('Sample home player advanced stats:', homeAdvancedStats.length > 0 ? homeAdvancedStats[0] : 'none');
                        }
                        isPastGame = gameDate && !isToday(gameDate) && !isInFuture(gameDate);
                        // For past games with team stats but no scoreboard, create scoreboard from team stats
                        if (isPastGame && teamStats && (!scoreboard || !scoreboard.games)) {
                            console.log('[PAST_GAME] Creating scoreboard data from team stats for past game');
                            scoreboardGame = convertTeamStatsToScoreboard(teamStats, gameId);
                            if (scoreboardGame) {
                                // Create a basic scoreboard data structure with this game
                                scoreboard = {
                                    games: [scoreboardGame],
                                };
                                console.log('[PAST_GAME] Created scoreboard from team stats:', scoreboard);
                            }
                            else {
                                console.log('[PAST_GAME] Unable to create scoreboard from team stats');
                            }
                        }
                        _b = this.scoreboardService.synchronizeScores(scoreboard, gameId, teamStats), updatedScoreboard = _b.scoreboard, updatedTeamStats = _b.teamStats;
                        return [2 /*return*/, {
                                boxscoreData: boxscoreData,
                                homeRoster: homeRoster,
                                awayRoster: awayRoster,
                                homeAdvancedStats: homeAdvancedStats,
                                awayAdvancedStats: awayAdvancedStats,
                                teamStats: updatedTeamStats,
                                scoreboard: updatedScoreboard,
                                playByPlayData: playByPlayData,
                            }];
                }
            });
        });
    };
    /**
     * Try fetching from unified endpoint, cache result on success
     */
    GameDataHandler.prototype.tryFetchGameInit = function (gameId, gameDate) {
        return __awaiter(this, void 0, Promise, function () {
            var initData, cacheStatus, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, fetchGameInit(gameId)];
                    case 1:
                        initData = _a.sent();
                        cacheStatus = this.getCacheStatus(gameDate);
                        return [4 /*yield*/, this.cache.set(gameId, initData, cacheStatus)];
                    case 2:
                        _a.sent();
                        return [2 /*return*/, this.processGameInitData(initData, gameId, gameDate)];
                    case 3:
                        error_2 = _a.sent();
                        console.warn("[GameDataHandler] gameInit failed for ".concat(gameId, ", using legacy fetch"));
                        return [2 /*return*/, null];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Internal implementation for handling initial data
     * Fetch order: mock → cache → fetchGameInit → legacy
     */
    GameDataHandler.prototype.handleInitialDataImpl = function (gameId, gameDate, homeAbv, awayAbv, event) {
        if (event === void 0) { event = null; }
        return __awaiter(this, void 0, Promise, function () {
            var useMockData, data, dataSource, cacheResult, initData, boxscoreData, homeRoster, awayRoster, homeAdvancedStats, awayAdvancedStats, updatedTeamStats, updatedScoreboard, playByPlayData, initialData, broadcastError_1, storageError_1, initialData;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        useMockData = false;
                        dataSource = 'legacy';
                        if (!useMockData) return [3 /*break*/, 1];
                        data = this.getMockData(gameId);
                        dataSource = 'mock';
                        return [3 /*break*/, 7];
                    case 1:
                        // Try cache first
                        console.log('[GameDataHandler] Checking cache for game:', gameId);
                        return [4 /*yield*/, this.cache.get(gameId)];
                    case 2:
                        cacheResult = _a.sent();
                        console.log('[GameDataHandler] Cache result:', cacheResult.status);
                        if (!(cacheResult.status === 'hit' && cacheResult.data)) return [3 /*break*/, 3];
                        console.log('[GameDataHandler] Using cached data');
                        data = this.processGameInitData(cacheResult.data, gameId, gameDate);
                        dataSource = 'cache';
                        return [3 /*break*/, 7];
                    case 3:
                        // Cache miss/stale/error - try unified endpoint, then legacy
                        console.log('[GameDataHandler] Cache miss/stale, trying fetchGameInit...');
                        return [4 /*yield*/, this.tryFetchGameInit(gameId, gameDate)];
                    case 4:
                        initData = _a.sent();
                        if (!initData) return [3 /*break*/, 5];
                        console.log('[GameDataHandler] fetchGameInit succeeded');
                        data = initData;
                        dataSource = 'gameInit';
                        return [3 /*break*/, 7];
                    case 5:
                        console.log('[GameDataHandler] fetchGameInit failed, using legacy fetch');
                        return [4 /*yield*/, this.fetchGameDataLegacy(gameId, gameDate, homeAbv, awayAbv)];
                    case 6:
                        data = _a.sent();
                        dataSource = 'legacy';
                        _a.label = 7;
                    case 7:
                        console.log('[GameDataHandler] Data source:', dataSource);
                        boxscoreData = data.boxscoreData, homeRoster = data.homeRoster, awayRoster = data.awayRoster, homeAdvancedStats = data.homeAdvancedStats, awayAdvancedStats = data.awayAdvancedStats, updatedTeamStats = data.teamStats, updatedScoreboard = data.scoreboard, playByPlayData = data.playByPlayData;
                        _a.label = 8;
                    case 8:
                        _a.trys.push([8, 14, , 15]);
                        // Store all fetched data
                        return [4 /*yield*/, Promise.all([
                                storageUtils.set('currentEvent', event),
                                storageUtils.set('homeRoster', homeRoster),
                                storageUtils.set('awayRoster', awayRoster),
                                storageUtils.set('boxScore', boxscoreData),
                                storageUtils.set('homeAdvancedStats', homeAdvancedStats),
                                storageUtils.set('awayAdvancedStats', awayAdvancedStats),
                                storageUtils.set('teamStats', updatedTeamStats),
                                storageUtils.set('scoreboard', updatedScoreboard),
                                storageUtils.set('playByPlayData', playByPlayData)
                            ])];
                    case 9:
                        // Store all fetched data
                        _a.sent();
                        initialData = {
                            boxscore: boxscoreData,
                            homeRoster: homeRoster,
                            awayRoster: awayRoster,
                            homeAdvancedStats: homeAdvancedStats,
                            awayAdvancedStats: awayAdvancedStats,
                            teamStats: updatedTeamStats,
                            scoreboard: updatedScoreboard,
                            playByPlayData: playByPlayData,
                            event: event,
                        };
                        _a.label = 10;
                    case 10:
                        _a.trys.push([10, 12, , 13]);
                        return [4 /*yield*/, broadcastMessageToAll(__assign({ action: 'initialData' }, initialData))];
                    case 11:
                        _a.sent();
                        return [3 /*break*/, 13];
                    case 12:
                        broadcastError_1 = _a.sent();
                        console.error('Error broadcasting initial data:', broadcastError_1);
                        return [3 /*break*/, 13];
                    case 13: 
                    // Return the initialData object for use in other contexts
                    return [2 /*return*/, initialData];
                    case 14:
                        storageError_1 = _a.sent();
                        console.error('Error storing initial data:', storageError_1);
                        initialData = {
                            boxscore: boxscoreData,
                            homeRoster: homeRoster,
                            awayRoster: awayRoster,
                            homeAdvancedStats: homeAdvancedStats,
                            awayAdvancedStats: awayAdvancedStats,
                            teamStats: updatedTeamStats,
                            scoreboard: updatedScoreboard,
                            playByPlayData: playByPlayData,
                            event: event,
                        };
                        return [2 /*return*/, initialData];
                    case 15: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles fetching and processing initial data for a game
     * @param {string} gameId - The game ID
     * @param {string} gameDate - The game date
     * @param {string} homeAbv - Home team abbreviation
     * @param {string} awayAbv - Away team abbreviation
     * @param {any} event - The event data
     * @returns {Promise<any>} - The initial data
     */
    GameDataHandler.prototype.handleInitialData = function (gameId, gameDate, homeAbv, awayAbv, event) {
        if (event === void 0) { event = null; }
        return __awaiter(this, void 0, Promise, function () {
            var _this = this;
            return __generator(this, function (_a) {
                return [2 /*return*/, perfTracker.measure('game_data_fetch', function () { return _this.handleInitialDataImpl(gameId, gameDate, homeAbv, awayAbv, event); }, { game_id: gameId })];
            });
        });
    };
    return GameDataHandler;
}());
export { GameDataHandler };
