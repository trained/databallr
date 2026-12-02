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
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
export function cn() {
    var inputs = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        inputs[_i] = arguments[_i];
    }
    return twMerge(clsx(inputs));
}
/**
 * Decodes HTML entities in a string
 * Example: "NBA Players &amp; Team Rosters" -> "NBA Players & Team Rosters"
 */
export function decodeHtmlEntities(text) {
    if (!text)
        return '';
    // Create a temporary element to use the browser's built-in HTML entity decoding
    var doc = new DOMParser().parseFromString(text, 'text/html');
    return doc.body.textContent || '';
}
/**
 * Formats game period and clock into a readable game status string
 * @param period Current period of the game (1-4 for quarters, 5+ for overtime)
 * @param gameClock ISO 8601 duration format (e.g., "PT06M28.00S")
 * @returns Formatted string like "Q1 6:28" or "OT1 6:28" for overtime periods
 */
export function formatGameStatus(period, gameClock) {
    // Return empty string for invalid inputs
    if (!period || !gameClock)
        return '';
    try {
        var clockText = String(gameClock).trim();
        var displayClockMatch = clockText.match(/^(\d+):(\d{1,2})(?:\.\d+)?$/);
        var minutes = 0;
        var seconds = 0;
        if (displayClockMatch) {
            minutes = parseInt(displayClockMatch[1], 10);
            seconds = parseInt(displayClockMatch[2], 10);
        }
        else {
            // ESPN may also return clocks as ISO durations such as PT06M28.00S.
            var minutesMatch = clockText.match(/(\d+)M/);
            var secondsMatch = clockText.match(/(\d+)(?:\.\d+)?S/);
            minutes = minutesMatch ? parseInt(minutesMatch[1], 10) : 0;
            seconds = secondsMatch ? parseInt(secondsMatch[1], 10) : 0;
        }
        // Format clock display with leading zeros for seconds
        var clockDisplay = "".concat(minutes, ":").concat(seconds < 10 ? '0' : '').concat(seconds);
        // Format period display (Q1-Q4 for quarters, OT1, OT2, etc. for overtime)
        var periodDisplay = void 0;
        if (period <= 4) {
            periodDisplay = "Q".concat(period);
        }
        else {
            periodDisplay = "OT".concat(period - 4);
        }
        return "".concat(periodDisplay, " ").concat(clockDisplay);
    }
    catch (error) {
        return '';
    }
}
/**
 * Check if an update represents a future game state relative to the current state
 * @param current_period Current period of the game (1-4 for quarters, 5+ for overtime)
 * @param current_game_clock ISO 8601 duration format (e.g., "PT06M28.00S") for current time
 * @param future_period Period from the update being evaluated
 * @param future_game_clock ISO 8601 duration format for the update being evaluated
 * @returns Boolean indicating if the update is from a future state (true) or past/current state (false)
 */
export function checkIfFutureUpdate(current_period, current_game_clock, future_period, future_game_clock) {
    // Handle invalid inputs
    if (!current_period ||
        !future_period ||
        !current_game_clock ||
        !future_game_clock) {
        return true; // Default to accepting the update if we can't compare properly
    }
    // If periods are different, higher period is further in the game
    if (current_period !== future_period) {
        return future_period > current_period;
    }
    // If in the same period, compare clock time (less time = further in the game)
    try {
        // Extract minutes and seconds from both ISO durations
        var currentMinutesMatch = current_game_clock.match(/(\d+)M/);
        var currentSecondsMatch = current_game_clock.match(/(\d+)(?:\.\d+)?S/);
        var futureMinutesMatch = future_game_clock.match(/(\d+)M/);
        var futureSecondsMatch = future_game_clock.match(/(\d+)(?:\.\d+)?S/);
        var currentMinutes = currentMinutesMatch
            ? parseInt(currentMinutesMatch[1], 10)
            : 0;
        var currentSeconds = currentSecondsMatch
            ? parseInt(currentSecondsMatch[1], 10)
            : 0;
        var futureMinutes = futureMinutesMatch
            ? parseInt(futureMinutesMatch[1], 10)
            : 0;
        var futureSeconds = futureSecondsMatch
            ? parseInt(futureSecondsMatch[1], 10)
            : 0;
        // Convert to total seconds for comparison
        var currentTotalSeconds = currentMinutes * 60 + currentSeconds;
        var futureTotalSeconds = futureMinutes * 60 + futureSeconds;
        // Less time remaining means further in the game (more future)
        // So we need to check if future seconds are LESS than (or equal) current
        return futureTotalSeconds <= currentTotalSeconds;
    }
    catch (error) {
        return true; // Default to accepting the update if comparison fails
    }
}
/**
 * Gets the best display name for a player by comparing available name fields
 * Handles cases where nbaComName might contain incorrect data like "NBA Players &amp; Team Rosters"
 */
export function getBestPlayerName(player) {
    // console.log('getBestPlayerName - Input player:', {
    //   nbaComName: player.nbaComName,
    //   longName: player.longName,
    //   espnName: player.espnName,
    //   shortName: player.shortName
    // });
    // First check if nbaComName contains suspicious text like "NBA Players" or "Team Rosters"
    // Use decoded version for better matching
    var decodedNbaName = player.nbaComName
        ? decodeHtmlEntities(player.nbaComName)
        : '';
    // console.log('getBestPlayerName - Decoded nbaComName:', decodedNbaName);
    if (decodedNbaName &&
        (decodedNbaName.includes('NBA Players') ||
            decodedNbaName.includes('Team Rosters') ||
            decodedNbaName === 'NBA Players & Team Rosters')) {
        // console.log('getBestPlayerName - SUSPICIOUS nbaComName detected! Falling back to alternatives');
        var result_1 = player.longName || player.espnName || player.shortName || '';
        // console.log('getBestPlayerName - Returned fallback name:', result);
        return result_1;
    }
    // If espnName and longName match, prefer those over nbaComName
    if (player.espnName &&
        player.longName &&
        player.espnName === player.longName) {
        // console.log('getBestPlayerName - espnName and longName match, using:', player.longName);
        return player.longName;
    }
    // If names match, we're confident nbaComName is correct (after decoding)
    if (decodedNbaName && player.longName && decodedNbaName === player.longName) {
        // console.log('getBestPlayerName - decodedNbaName and longName match, using:', player.longName);
        return player.longName;
    }
    // Otherwise use prioritized fallbacks, avoiding nbaComName with suspicious content
    var result = player.longName ||
        player.espnName ||
        player.shortName ||
        decodedNbaName ||
        '';
    return result;
}
/**
 * Checks if a game clock string is a pre-game time (like "7:00 PM ET")
 * rather than an in-game clock (like "PT06M28.00S")
 * @param gameClock The game clock string to check
 * @returns True if this is a pre-game time indicator, false if it's an in-game clock
 */
export function isPreGameClock(gameClock) {
    if (!gameClock)
        return false;
    // Pre-game clocks typically contain time of day indicators
    var preGameIndicators = ['AM', 'PM', 'ET', 'PT', 'CT', 'MT'];
    // In-game clocks use ISO format starting with PT
    var isIsoFormat = gameClock.startsWith('PT');
    // Check if any pre-game indicator is present
    var hasPreGameIndicator = preGameIndicators.some(function (indicator) {
        return gameClock.includes(indicator);
    });
    return hasPreGameIndicator && !isIsoFormat;
}
/**
 * Determines which period/gameClock combination is most up-to-date
 * Handles pre-game clock strings like "7:00 PM ET" vs in-game clocks
 * @param period1 First period to compare
 * @param gameClock1 First game clock to compare
 * @param period2 Second period to compare
 * @param gameClock2 Second game clock to compare
 * @returns 1 if the first combination is more recent, 2 if the second is more recent
 */
export function getMostRecentPeriodAndClock(period1, gameClock1, period2, gameClock2) {
    // Check if either clock is a pre-game indicator
    var isPreGame1 = isPreGameClock(gameClock1);
    var isPreGame2 = isPreGameClock(gameClock2);
    // If one is pre-game and one is in-game, the in-game is always more recent
    if (isPreGame1 && !isPreGame2)
        return 2;
    if (!isPreGame1 && isPreGame2)
        return 1;
    // If both are pre-game or both are in-game, use period comparison
    if (period1 !== period2) {
        return period1 > period2 ? 1 : 2;
    }
    // For same period and same clock type, in-game clocks need special comparison
    if (!isPreGame1 && !isPreGame2) {
        // Use the existing checkIfFutureUpdate logic, but invert the result
        // since we want to know which one is more recent
        var secondIsMoreRecent = checkIfFutureUpdate(period1, gameClock1, period2, gameClock2);
        return secondIsMoreRecent ? 2 : 1;
    }
    // For pre-game clocks in the same period, we can't easily determine
    // which one is more recent without parsing the time, so default to first
    return 1;
}
/**
 * Gets the most up-to-date score between scoreboard and team stats data
 * Uses both timing information and actual score values to determine the most current
 * @param scoreboardData The scoreboard data with period, game_clock and score information
 * @param teamStatsData The team stats data with period, game_clock and score information
 * @returns The score data from whichever source is more up-to-date
 */
export function getMostUpToDateScore(scoreboardData, teamStatsData) {
    // Handle cases where one or both data sources are missing
    if (!scoreboardData && !teamStatsData) {
        return null;
    }
    if (!scoreboardData && teamStatsData) {
        return {
            homeScore: teamStatsData.home_score,
            awayScore: teamStatsData.away_score,
            period: teamStatsData.period,
            gameClock: teamStatsData.game_clock,
        };
    }
    if (scoreboardData && !teamStatsData) {
        return {
            homeScore: scoreboardData.home_team.score,
            awayScore: scoreboardData.away_team.score,
            period: scoreboardData.period,
            gameClock: scoreboardData.game_clock,
        };
    }
    try {
        // At this point both data sources exist, compare them
        var sbHomeScore = scoreboardData.home_team.score;
        var sbAwayScore = scoreboardData.away_team.score;
        var tsHomeScore = teamStatsData.home_score;
        var tsAwayScore = teamStatsData.away_score;
        var sbTotalScore = sbHomeScore + sbAwayScore;
        var tsTotalScore = tsHomeScore + tsAwayScore;
        // Check if either clock is in pre-game format
        var sbIsPreGameClock = isPreGameClock(scoreboardData.game_clock);
        var tsIsPreGameClock = isPreGameClock(teamStatsData.game_clock);
        // If either source has a higher total score, use that one
        if (sbTotalScore !== tsTotalScore) {
            var higherScoreSource = sbTotalScore > tsTotalScore ? 'scoreboard' : 'teamStats';
            // Use the source with the higher score, but prefer non-pregame clock format
            if (higherScoreSource === 'scoreboard') {
                // If scoreboard has higher score but uses pre-game clock and teamStats doesn't, use teamStats clock
                if (sbIsPreGameClock &&
                    !tsIsPreGameClock &&
                    teamStatsData.period > 0) {
                    return {
                        homeScore: sbHomeScore,
                        awayScore: sbAwayScore,
                        period: teamStatsData.period,
                        gameClock: teamStatsData.game_clock,
                    };
                }
                return {
                    homeScore: sbHomeScore,
                    awayScore: sbAwayScore,
                    period: scoreboardData.period,
                    gameClock: scoreboardData.game_clock,
                };
            }
            else {
                // If teamStats has higher score but uses pre-game clock and scoreboard doesn't, use scoreboard clock
                if (tsIsPreGameClock &&
                    !sbIsPreGameClock &&
                    scoreboardData.period > 0) {
                    return {
                        homeScore: tsHomeScore,
                        awayScore: tsAwayScore,
                        period: scoreboardData.period,
                        gameClock: scoreboardData.game_clock,
                    };
                }
                return {
                    homeScore: tsHomeScore,
                    awayScore: tsAwayScore,
                    period: teamStatsData.period,
                    gameClock: teamStatsData.game_clock,
                };
            }
        }
        // If scores are equal, use period and game clock to determine the most up-to-date source
        var scoreboardPeriod = scoreboardData.period;
        var scoreboardGameClock = scoreboardData.game_clock;
        var teamStatsPeriod = teamStatsData.period;
        var teamStatsGameClock = teamStatsData.game_clock;
        // Use the helper to determine which period/clock is more recent
        var mostRecentSource = getMostRecentPeriodAndClock(scoreboardPeriod, scoreboardGameClock, teamStatsPeriod, teamStatsGameClock);
        // In addition to using the most recent source, also consider the pre-game clock status
        if (mostRecentSource === 2) {
            // Team stats is more recent, but check if it has a pre-game clock and scoreboard doesn't
            if (tsIsPreGameClock && !sbIsPreGameClock && scoreboardData.period > 0) {
                return {
                    homeScore: tsHomeScore,
                    awayScore: tsAwayScore,
                    period: scoreboardData.period,
                    gameClock: scoreboardData.game_clock,
                };
            }
            return {
                homeScore: tsHomeScore,
                awayScore: tsAwayScore,
                period: teamStatsData.period,
                gameClock: teamStatsData.game_clock,
            };
        }
        else {
            // Scoreboard is more recent, but check if it has a pre-game clock and team stats doesn't
            if (sbIsPreGameClock && !tsIsPreGameClock && teamStatsData.period > 0) {
                return {
                    homeScore: sbHomeScore,
                    awayScore: sbAwayScore,
                    period: teamStatsData.period,
                    gameClock: teamStatsData.game_clock,
                };
            }
            return {
                homeScore: sbHomeScore,
                awayScore: sbAwayScore,
                period: scoreboardData.period,
                gameClock: scoreboardData.game_clock,
            };
        }
    }
    catch (error) {
        console.error('Error in getMostUpToDateScore:', error);
        // In case of error, use scoreboard data as fallback if available
        if (scoreboardData) {
            return {
                homeScore: scoreboardData.home_team.score,
                awayScore: scoreboardData.away_team.score,
                period: scoreboardData.period,
                gameClock: scoreboardData.game_clock,
            };
        }
        return null;
    }
}
/* Date utils */
export function formatTimeToGameTime(timeString) {
    var date = new Date(timeString);
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
}
export function formatDateForAPI(date) {
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var day = String(date.getDate()).padStart(2, '0');
    return "".concat(year).concat(month).concat(day);
}
export function formatDateForDisplay(date) {
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    });
}
export function getDateRange(futureDays, pastDays) {
    if (pastDays === void 0) { pastDays = 1; }
    var today = new Date();
    var dates = [];
    // Add past dates (from oldest to most recent)
    for (var i = pastDays; i >= 1; i--) {
        var pastDate = new Date();
        pastDate.setDate(pastDate.getDate() - i);
        dates.push(pastDate);
    }
    // Add today
    dates.push(today);
    // Add future dates
    for (var i = 1; i <= futureDays; i++) {
        var futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + i);
        dates.push(futureDate);
    }
    return dates;
}
/**
 * Check if the Chrome extension context is still valid
 * @returns {boolean} True if extension context is valid, false otherwise
 */
export function isExtensionContextValid() {
    var _a;
    try {
        return !!((_a = chrome.runtime) === null || _a === void 0 ? void 0 : _a.id);
    }
    catch (error) {
        return false;
    }
}
export var storageUtils = {
    /**
     * Store data under the provided key (automatically stringified).
     */
    set: function (key, data) {
        return __awaiter(this, void 0, void 0, function () {
            var serialized, error_1;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        if (!isExtensionContextValid()) {
                            return [2 /*return*/, null];
                        }
                        serialized = JSON.stringify(data);
                        return [4 /*yield*/, chrome.storage.local.set((_a = {}, _a[key] = serialized, _a))];
                    case 1:
                        _b.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_1 = _b.sent();
                        return [2 /*return*/, null];
                    case 3: return [2 /*return*/];
                }
            });
        });
    },
    /**
     * Retrieve data by the given key (parsed back to original form).
     */
    get: function (key) {
        return __awaiter(this, void 0, void 0, function () {
            var result, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        if (!isExtensionContextValid()) {
                            return [2 /*return*/, null];
                        }
                        return [4 /*yield*/, chrome.storage.local.get(key)];
                    case 1:
                        result = _a.sent();
                        if (!result[key]) {
                            return [2 /*return*/, null];
                        }
                        return [2 /*return*/, JSON.parse(result[key])];
                    case 2:
                        error_2 = _a.sent();
                        return [2 /*return*/, null];
                    case 3: return [2 /*return*/];
                }
            });
        });
    },
    /**
     * Get all storage data (for debugging)
     */
    getAll: function () {
        return __awaiter(this, void 0, void 0, function () {
            var result, parsed, key, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        if (!isExtensionContextValid()) {
                            return [2 /*return*/, {}];
                        }
                        return [4 /*yield*/, chrome.storage.local.get(null)];
                    case 1:
                        result = _a.sent();
                        parsed = {};
                        // Parse all JSON values
                        for (key in result) {
                            try {
                                parsed[key] = JSON.parse(result[key]);
                            }
                            catch (e) {
                                parsed[key] = result[key];
                            }
                        }
                        return [2 /*return*/, parsed];
                    case 2:
                        error_3 = _a.sent();
                        return [2 /*return*/, {}];
                    case 3: return [2 /*return*/];
                }
            });
        });
    },
    /**
     * Remove a specific key-value pair from chrome.storage.local.
     */
    remove: function (key) {
        return __awaiter(this, void 0, void 0, function () {
            var error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        if (!isExtensionContextValid()) {
                            return [2 /*return*/, null];
                        }
                        return [4 /*yield*/, chrome.storage.local.remove(key)];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_4 = _a.sent();
                        return [2 /*return*/, null];
                    case 3: return [2 /*return*/];
                }
            });
        });
    },
    /**
     * Clear all data in chrome.storage.local.
     * Use with caution, as it wipes out *all* stored keys/values for your extension.
     */
    clear: function () {
        return __awaiter(this, void 0, void 0, function () {
            var error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        if (!isExtensionContextValid()) {
                            return [2 /*return*/, null];
                        }
                        return [4 /*yield*/, chrome.storage.local.clear()];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_5 = _a.sent();
                        return [2 /*return*/, null];
                    case 3: return [2 /*return*/];
                }
            });
        });
    },
    /**
     * Check if a specific game is currently subscribed to
     */
    isGameSubscribed: function (gameId) {
        return __awaiter(this, void 0, Promise, function () {
            var subscribedGameId, isSubscribed, error_6;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        if (!isExtensionContextValid()) {
                            return [2 /*return*/, false];
                        }
                        return [4 /*yield*/, this.get('subscribedGameId')];
                    case 1:
                        subscribedGameId = _a.sent();
                        return [4 /*yield*/, this.get('subscribed')];
                    case 2:
                        isSubscribed = _a.sent();
                        // First check global subscription state - if false, no game is subscribed
                        if (isSubscribed === false) {
                            return [2 /*return*/, false];
                        }
                        // Then check if this specific game is the subscribed one
                        return [2 /*return*/, subscribedGameId === gameId];
                    case 3:
                        error_6 = _a.sent();
                        return [2 /*return*/, false];
                    case 4: return [2 /*return*/];
                }
            });
        });
    },
    /**
     * Subscribe to a game (unsubscribes from any existing game first)
     * A user can only be subscribed to one game at a time
     */
    subscribeToGame: function (gameId, eventData) {
        return __awaiter(this, void 0, Promise, function () {
            var tabs, tabId, storedTabId, error_7, error_8;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 21, , 22]);
                        if (!isExtensionContextValid()) {
                            return [2 /*return*/];
                        }
                        // First unsubscribe from any existing games
                        return [4 /*yield*/, this.unsubscribeFromAll()];
                    case 1:
                        // First unsubscribe from any existing games
                        _a.sent();
                        if (!(!chrome.tabs || typeof chrome.tabs.query !== 'function')) return [3 /*break*/, 4];
                        return [4 /*yield*/, this.set('subscribedGameId', gameId)];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, this.set('currentEvent', eventData)];
                    case 3:
                        _a.sent();
                        return [2 /*return*/];
                    case 4:
                        _a.trys.push([4, 17, , 20]);
                        if (!!isExtensionContextValid()) return [3 /*break*/, 7];
                        return [4 /*yield*/, this.set('subscribedGameId', gameId)];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, this.set('currentEvent', eventData)];
                    case 6:
                        _a.sent();
                        return [2 /*return*/];
                    case 7: return [4 /*yield*/, new Promise(function (resolve) {
                            chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
                                return resolve(tabs);
                            });
                        })];
                    case 8:
                        tabs = _a.sent();
                        if (!(tabs && tabs.length > 0 && tabs[0].id)) return [3 /*break*/, 13];
                        tabId = tabs[0].id;
                        console.log('Current tab ID:', tabId);
                        // Then subscribe to the new game with tab ID
                        return [4 /*yield*/, this.set('subscribedGameId', gameId)];
                    case 9:
                        // Then subscribe to the new game with tab ID
                        _a.sent();
                        return [4 /*yield*/, this.set('currentEvent', eventData)];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, this.set('subscribedTabId', tabId)];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, this.get('subscribedTabId')];
                    case 12:
                        storedTabId = _a.sent();
                        console.log('Stored tab ID:', storedTabId);
                        return [3 /*break*/, 16];
                    case 13:
                        console.warn('Could not determine current tab ID, storing game data without tab ID');
                        return [4 /*yield*/, this.set('subscribedGameId', gameId)];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, this.set('currentEvent', eventData)];
                    case 15:
                        _a.sent();
                        _a.label = 16;
                    case 16: return [3 /*break*/, 20];
                    case 17:
                        error_7 = _a.sent();
                        console.warn('Error storing tab ID:', error_7);
                        // Fall back to just storing the game data without tab ID
                        return [4 /*yield*/, this.set('subscribedGameId', gameId)];
                    case 18:
                        // Fall back to just storing the game data without tab ID
                        _a.sent();
                        return [4 /*yield*/, this.set('currentEvent', eventData)];
                    case 19:
                        _a.sent();
                        return [3 /*break*/, 20];
                    case 20: return [3 /*break*/, 22];
                    case 21:
                        error_8 = _a.sent();
                        console.warn("Error subscribing to game '".concat(gameId, "':"), error_8);
                        return [2 /*return*/];
                    case 22: return [2 /*return*/];
                }
            });
        });
    },
    /**
     * Unsubscribe from a specific game
     */
    unsubscribeFromGame: function (gameId) {
        return __awaiter(this, void 0, Promise, function () {
            var subscribedGameId, error_9;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        if (!isExtensionContextValid()) {
                            console.warn("[Storage] Extension context invalid, can't unsubscribe from game '".concat(gameId, "'"));
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, this.get('subscribedGameId')];
                    case 1:
                        subscribedGameId = _a.sent();
                        if (!(subscribedGameId === gameId)) return [3 /*break*/, 3];
                        return [4 /*yield*/, this.unsubscribeFromAll()];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3: return [3 /*break*/, 5];
                    case 4:
                        error_9 = _a.sent();
                        console.warn("Error unsubscribing from game '".concat(gameId, "':"), error_9);
                        return [2 /*return*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    },
    /**
     * Unsubscribe from all games
     */
    unsubscribeFromAll: function () {
        return __awaiter(this, void 0, Promise, function () {
            var error_10;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        if (!isExtensionContextValid()) {
                            console.warn("[Storage] Extension context invalid, can't unsubscribe from all games");
                            return [2 /*return*/];
                        }
                        // Clear all subscription-related data
                        return [4 /*yield*/, this.remove('subscribedGameId')];
                    case 1:
                        // Clear all subscription-related data
                        _a.sent();
                        return [4 /*yield*/, this.remove('currentEvent')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, this.remove('subscribedTabId')];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_10 = _a.sent();
                        console.warn('Error unsubscribing from all games:', error_10);
                        return [2 /*return*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    },
    /**
     * Get the currently subscribed game
     */
    getCurrentSubscribedGame: function () {
        return __awaiter(this, void 0, Promise, function () {
            var gameId, eventData, tabId, error_11;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        if (!isExtensionContextValid()) {
                            console.warn("[Storage] Extension context invalid, can't get currently subscribed game");
                            return [2 /*return*/, null];
                        }
                        return [4 /*yield*/, this.get('subscribedGameId')];
                    case 1:
                        gameId = _a.sent();
                        return [4 /*yield*/, this.get('currentEvent')];
                    case 2:
                        eventData = _a.sent();
                        return [4 /*yield*/, this.get('subscribedTabId')];
                    case 3:
                        tabId = _a.sent();
                        // For debugging, print all retrieved values
                        console.log('getCurrentSubscribedGame values:', {
                            gameId: gameId,
                            eventData: eventData ? 'present' : null,
                            tabId: tabId,
                        });
                        // Only require gameId to consider a game as subscribed
                        if (gameId) {
                            return [2 /*return*/, {
                                    gameId: gameId,
                                    eventData: eventData || null,
                                    tabId: tabId || undefined,
                                }];
                        }
                        return [2 /*return*/, null];
                    case 4:
                        error_11 = _a.sent();
                        console.warn('Error getting currently subscribed game:', error_11);
                        return [2 /*return*/, null];
                    case 5: return [2 /*return*/];
                }
            });
        });
    },
    /**
     * Check if the current tab is the subscribed tab
     */
    isSubscribedTab: function () {
        return __awaiter(this, void 0, Promise, function () {
            var subscribedTabId, tabs, currentTabId, error_12, error_13;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 6, , 7]);
                        if (!isExtensionContextValid()) {
                            console.warn("[Storage] Extension context invalid, can't check if tab is subscribed");
                            return [2 /*return*/, true]; // Default to true to avoid breaking functionality
                        }
                        return [4 /*yield*/, this.get('subscribedTabId')];
                    case 1:
                        subscribedTabId = _a.sent();
                        console.log('isSubscribedTab - Stored tab ID:', subscribedTabId);
                        if (!subscribedTabId) {
                            console.log('No subscribed tab ID found, allowing render');
                            return [2 /*return*/, true];
                        }
                        // Check if chrome.tabs API is available
                        if (!chrome.tabs || typeof chrome.tabs.query !== 'function') {
                            console.log('chrome.tabs API is not available in this context, allowing render');
                            return [2 /*return*/, true];
                        }
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, , 5]);
                        // Check extension context again before accessing tabs API
                        if (!isExtensionContextValid()) {
                            console.warn("[Storage] Extension context invalid during tab query, allowing render by default");
                            return [2 /*return*/, true];
                        }
                        return [4 /*yield*/, new Promise(function (resolve) {
                                chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
                                    return resolve(tabs);
                                });
                            })];
                    case 3:
                        tabs = _a.sent();
                        if (tabs && tabs.length > 0 && tabs[0].id) {
                            currentTabId = tabs[0].id;
                            console.log("Comparing tab IDs - Current: ".concat(currentTabId, ", Subscribed: ").concat(subscribedTabId));
                            // Compare tab IDs
                            return [2 /*return*/, currentTabId === subscribedTabId];
                        }
                        else {
                            console.warn('Could not determine current tab ID, allowing render by default');
                            return [2 /*return*/, true];
                        }
                        return [3 /*break*/, 5];
                    case 4:
                        error_12 = _a.sent();
                        console.warn('Error accessing chrome.tabs API:', error_12);
                        // If we can't determine the tab ID, allow rendering by default
                        return [2 /*return*/, true];
                    case 5: return [3 /*break*/, 7];
                    case 6:
                        error_13 = _a.sent();
                        console.warn('Error checking if current tab is subscribed:', error_13);
                        return [2 /*return*/, true];
                    case 7: return [2 /*return*/];
                }
            });
        });
    },
    /**
     * Legacy method for backward compatibility, redirects to isSubscribedTab
     * @deprecated Use isSubscribedTab instead
     */
    isSubscribedWindow: function () {
        return __awaiter(this, void 0, Promise, function () {
            var error_14;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        if (!isExtensionContextValid()) {
                            console.warn("[Storage] Extension context invalid, can't check if window is subscribed");
                            return [2 /*return*/, true]; // Default to true to avoid breaking functionality
                        }
                        return [4 /*yield*/, this.isSubscribedTab()];
                    case 1: return [2 /*return*/, _a.sent()];
                    case 2:
                        error_14 = _a.sent();
                        console.warn('Error in isSubscribedWindow:', error_14);
                        return [2 /*return*/, true];
                    case 3: return [2 /*return*/];
                }
            });
        });
    },
};
