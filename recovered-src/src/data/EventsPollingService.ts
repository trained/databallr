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
import { fetchEvents } from '../lib/api';
import { getEventStatus } from '../lib/eventStatus';
import { storageUtils } from '../lib/utils';
// Storage keys
var STORAGE_KEYS = {
    CACHED_EVENTS: 'cachedEvents',
    CACHED_EVENTS_TIMESTAMP: 'cachedEventsTimestamp',
};
/**
 * Unified events polling service using chrome.alarms for service worker resilience.
 * Replaces BadgeManager's polling with centralized approach.
 * Adaptive polling: 60s (live) -> 5 min (upcoming) -> 4 hours (no games)
 */
var EventsPollingService = /** @class */ (function () {
    function EventsPollingService(badgeManager) {
        this.ALARM_NAME = 'poll-events';
        // Adaptive intervals (in minutes for chrome.alarms)
        this.LIVE_INTERVAL_MIN = 1; // 60 seconds
        this.UPCOMING_INTERVAL_MIN = 5; // 5 minutes
        this.NO_GAMES_INTERVAL_MIN = 240; // 4 hours
        this.badgeManager = badgeManager;
    }
    /**
     * Initialize polling service - start first poll
     * Note: Alarm listener is registered centrally in Background/index.js to prevent duplicates
     */
    EventsPollingService.prototype.initialize = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.log('EventsPollingService: Initializing...');
                        // Initial fetch + schedule next poll
                        return [4 /*yield*/, this.poll()];
                    case 1:
                        // Initial fetch + schedule next poll
                        _a.sent();
                        console.log('EventsPollingService: Initialized successfully');
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handle alarm trigger - called by centralized alarm listener
     */
    EventsPollingService.prototype.handleAlarmTrigger = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.log('EventsPollingService: Alarm triggered, polling...');
                        return [4 /*yield*/, this.poll()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Main polling function - fetches events, updates storage, badge, and broadcasts
     */
    EventsPollingService.prototype.poll = function () {
        return __awaiter(this, void 0, Promise, function () {
            var events, hasLiveGames, hasUpcomingGames, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 5, , 6]);
                        console.log('EventsPollingService: Fetching events...');
                        return [4 /*yield*/, fetchEvents()];
                    case 1:
                        events = _a.sent();
                        console.log("EventsPollingService: Fetched ".concat(events.length, " events"));
                        hasLiveGames = events.some(function (e) { return getEventStatus(e.start_time, e.game_status) === 'live'; });
                        hasUpcomingGames = events.some(function (e) { return getEventStatus(e.start_time, e.game_status) === 'upcoming'; });
                        // 3. Store in chrome.storage.local via storageUtils
                        return [4 /*yield*/, this.storeEvents(events)];
                    case 2:
                        // 3. Store in chrome.storage.local via storageUtils
                        _a.sent();
                        // 4. Update badge based on events data
                        return [4 /*yield*/, this.badgeManager.updateFromEvents(events)];
                    case 3:
                        // 4. Update badge based on events data
                        _a.sent();
                        // 5. Broadcast to sidepanel if open
                        return [4 /*yield*/, this.broadcastEventsUpdate(events)];
                    case 4:
                        // 5. Broadcast to sidepanel if open
                        _a.sent();
                        // 6. Schedule next poll with appropriate interval
                        this.scheduleNextPoll(hasLiveGames, hasUpcomingGames);
                        return [3 /*break*/, 6];
                    case 5:
                        error_1 = _a.sent();
                        console.error('EventsPollingService: Error during poll:', error_1);
                        // On error, schedule retry with upcoming interval (5 min)
                        this.scheduleNextPoll(false, true);
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Store events in chrome.storage.local for sidepanel to read
     */
    EventsPollingService.prototype.storeEvents = function (events) {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, storageUtils.set(STORAGE_KEYS.CACHED_EVENTS, events)];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, storageUtils.set(STORAGE_KEYS.CACHED_EVENTS_TIMESTAMP, Date.now())];
                    case 2:
                        _a.sent();
                        console.log('EventsPollingService: Events stored in storage');
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Broadcast events update to sidepanel via runtime message
     */
    EventsPollingService.prototype.broadcastEventsUpdate = function (events) {
        return __awaiter(this, void 0, Promise, function () {
            var error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, chrome.runtime.sendMessage({
                                action: 'events_updated',
                                events: events,
                                timestamp: Date.now(),
                            })];
                    case 1:
                        _a.sent();
                        console.log('EventsPollingService: Broadcast events_updated');
                        return [3 /*break*/, 3];
                    case 2:
                        error_2 = _a.sent();
                        // Sidepanel not open - this is expected, not an error
                        console.log('EventsPollingService: No sidepanel to broadcast to');
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Schedule next poll with adaptive interval based on game states
     */
    EventsPollingService.prototype.scheduleNextPoll = function (hasLiveGames, hasUpcomingGames) {
        // Clear any existing alarm
        chrome.alarms.clear(this.ALARM_NAME);
        // Determine interval
        var intervalMin;
        if (hasLiveGames) {
            intervalMin = this.LIVE_INTERVAL_MIN;
            console.log('EventsPollingService: Live games detected, polling every 60s');
        }
        else if (hasUpcomingGames) {
            intervalMin = this.UPCOMING_INTERVAL_MIN;
            console.log('EventsPollingService: Upcoming games only, polling every 5 min');
        }
        else {
            intervalMin = this.NO_GAMES_INTERVAL_MIN;
            console.log('EventsPollingService: No games, polling every 4 hours');
        }
        // Schedule alarm
        chrome.alarms.create(this.ALARM_NAME, { delayInMinutes: intervalMin });
    };
    /**
     * Force an immediate poll (e.g., when sidepanel opens)
     */
    EventsPollingService.prototype.forcePoll = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.log('EventsPollingService: Force poll requested');
                        return [4 /*yield*/, this.poll()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Get cached events from storage
     */
    EventsPollingService.prototype.getCachedEvents = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, storageUtils.get(STORAGE_KEYS.CACHED_EVENTS)];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    /**
     * Get cached events timestamp
     */
    EventsPollingService.prototype.getCachedEventsTimestamp = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, storageUtils.get(STORAGE_KEYS.CACHED_EVENTS_TIMESTAMP)];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    /**
     * Stop polling (cleanup)
     */
    EventsPollingService.prototype.stop = function () {
        chrome.alarms.clear(this.ALARM_NAME);
        console.log('EventsPollingService: Stopped');
    };
    return EventsPollingService;
}());
export { EventsPollingService };
