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
import { gameInitCache } from '../cache/GameInitCache';
import { GameStatus } from '../types/event';
/**
 * Polling service for game init data using chrome.alarms for service worker resilience.
 * Keeps game caches hot so "Connect" is always snappy.
 * Polls every 90 seconds when live games exist; stops when no live games.
 */
var GameInitPollingService = /** @class */ (function () {
    function GameInitPollingService(eventsPollingService) {
        this.ALARM_NAME = 'poll-game-init';
        // Polling interval (in minutes for chrome.alarms)
        this.LIVE_INTERVAL_MIN = 1.5; // 90 seconds
        this.ERROR_RETRY_INTERVAL_MIN = 2; // 2 minutes on error
        this.eventsPollingService = eventsPollingService;
    }
    /**
     * Initialize polling service - start first poll
     * Note: Alarm listener is registered centrally in Background/index.js to prevent duplicates
     */
    GameInitPollingService.prototype.initialize = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.log('GameInitPollingService: Initializing...');
                        // Initial poll
                        return [4 /*yield*/, this.poll()];
                    case 1:
                        // Initial poll
                        _a.sent();
                        console.log('GameInitPollingService: Initialized successfully');
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handle alarm trigger - called by centralized alarm listener
     */
    GameInitPollingService.prototype.handleAlarmTrigger = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.log('GameInitPollingService: Alarm triggered, polling...');
                        return [4 /*yield*/, this.poll()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Main polling function - preloads game init data for live/finished games
     */
    GameInitPollingService.prototype.poll = function () {
        return __awaiter(this, void 0, Promise, function () {
            var events, hasLiveGames, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, this.eventsPollingService.getCachedEvents()];
                    case 1:
                        events = _a.sent();
                        if (!events || events.length === 0) {
                            console.log('GameInitPollingService: No cached events, scheduling retry');
                            // Schedule retry instead of stopping - events will become available after EventsPollingService runs
                            chrome.alarms.clear(this.ALARM_NAME);
                            chrome.alarms.create(this.ALARM_NAME, {
                                delayInMinutes: this.ERROR_RETRY_INTERVAL_MIN,
                            });
                            return [2 /*return*/];
                        }
                        console.log("GameInitPollingService: Processing ".concat(events.length, " events"));
                        hasLiveGames = events.some(function (e) { return e.game_status === GameStatus.LIVE; });
                        // preloadGames already filters to LIVE + FINISHED and handles:
                        // - Batching (3 at a time)
                        // - Cache-first logic (skips if cached and not stale)
                        // - TTL based on game status (2 min for live, 7 days for completed)
                        return [4 /*yield*/, gameInitCache.preloadGames(events)];
                    case 2:
                        // preloadGames already filters to LIVE + FINISHED and handles:
                        // - Batching (3 at a time)
                        // - Cache-first logic (skips if cached and not stale)
                        // - TTL based on game status (2 min for live, 7 days for completed)
                        _a.sent();
                        console.log("GameInitPollingService: Preload complete. Has live games: ".concat(hasLiveGames));
                        // Schedule next poll based on whether live games exist
                        this.scheduleNextPoll(hasLiveGames);
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _a.sent();
                        console.error('GameInitPollingService: Error during poll:', error_1);
                        // On error, schedule retry with error interval
                        chrome.alarms.clear(this.ALARM_NAME);
                        chrome.alarms.create(this.ALARM_NAME, {
                            delayInMinutes: this.ERROR_RETRY_INTERVAL_MIN,
                        });
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Schedule next poll based on game states
     * Only polls when live games exist
     */
    GameInitPollingService.prototype.scheduleNextPoll = function (hasLiveGames) {
        // Clear any existing alarm
        chrome.alarms.clear(this.ALARM_NAME);
        if (hasLiveGames) {
            // Schedule next poll at live interval
            chrome.alarms.create(this.ALARM_NAME, {
                delayInMinutes: this.LIVE_INTERVAL_MIN,
            });
            console.log("GameInitPollingService: Scheduled next poll in ".concat(this.LIVE_INTERVAL_MIN * 60, "s"));
        }
        else {
            // No live games - don't schedule (finished games already cached with 7-day TTL)
            console.log('GameInitPollingService: No live games, polling stopped. Will resume when live games detected.');
        }
    };
    /**
     * Force an immediate poll (e.g., when sidepanel opens)
     */
    GameInitPollingService.prototype.forcePoll = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.log('GameInitPollingService: Force poll requested');
                        return [4 /*yield*/, this.poll()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Stop polling (cleanup)
     */
    GameInitPollingService.prototype.stop = function () {
        chrome.alarms.clear(this.ALARM_NAME);
        console.log('GameInitPollingService: Stopped');
    };
    return GameInitPollingService;
}());
export { GameInitPollingService };
