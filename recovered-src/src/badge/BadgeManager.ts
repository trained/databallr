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
import { getEventStatus } from '../lib/eventStatus';
import { formatCountdownBadge, findNextLiveOrUpcomingEvent, calculateTimeUntilStart, } from './badgeUtils';
import { storageUtils } from '../lib/utils';
/**
 * Manages Chrome extension badge display for live games and countdowns.
 * Badge updates are driven by EventsPollingService (via updateFromEvents).
 * Also supports immediate updates on user actions (handleGameSubscription).
 */
var BadgeManager = /** @class */ (function () {
    function BadgeManager() {
    }
    /**
     * Initialize badge manager (polling is handled by EventsPollingService)
     */
    BadgeManager.prototype.initialize = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                console.log('BadgeManager: Initialized (polling handled by EventsPollingService)');
                return [2 /*return*/];
            });
        });
    };
    /**
     * Update badge based on events data from EventsPollingService
     * This is the primary method for updating the badge
     */
    BadgeManager.prototype.updateFromEvents = function (events) {
        return __awaiter(this, void 0, Promise, function () {
            var result, event, status, awayTeam, homeTeam, timeUntil, badgeText, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 11, , 12]);
                        if (!!(events === null || events === void 0 ? void 0 : events.length)) return [3 /*break*/, 2];
                        console.log('BadgeManager: No events provided');
                        return [4 /*yield*/, this.clearBadge()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                    case 2:
                        result = findNextLiveOrUpcomingEvent(events);
                        if (!!result) return [3 /*break*/, 4];
                        console.log('BadgeManager: No live or upcoming events (within 24h)');
                        return [4 /*yield*/, this.clearBadge()];
                    case 3:
                        _a.sent();
                        return [2 /*return*/];
                    case 4:
                        event = result.event, status = result.status;
                        awayTeam = event.game_data.team.away.team_abbreviation;
                        homeTeam = event.game_data.team.home.team_abbreviation;
                        if (!(status === 'live')) return [3 /*break*/, 6];
                        console.log("BadgeManager: Setting LIVE badge for ".concat(awayTeam, " @ ").concat(homeTeam));
                        return [4 /*yield*/, this.setBadge('Live', '#DC2626')];
                    case 5:
                        _a.sent(); // Red background for live games
                        return [3 /*break*/, 10];
                    case 6:
                        if (!(status === 'upcoming')) return [3 /*break*/, 10];
                        timeUntil = calculateTimeUntilStart(event.start_time);
                        badgeText = formatCountdownBadge(timeUntil);
                        if (!badgeText) return [3 /*break*/, 8];
                        console.log("BadgeManager: Setting countdown badge \"".concat(badgeText, "\" for ").concat(awayTeam, " @ ").concat(homeTeam));
                        return [4 /*yield*/, this.setBadge(badgeText, '#2563EB')];
                    case 7:
                        _a.sent(); // Blue background for upcoming games
                        return [3 /*break*/, 10];
                    case 8:
                        console.log('BadgeManager: Event is >24h away, clearing badge');
                        return [4 /*yield*/, this.clearBadge()];
                    case 9:
                        _a.sent();
                        _a.label = 10;
                    case 10: return [3 /*break*/, 12];
                    case 11:
                        error_1 = _a.sent();
                        console.error('BadgeManager: Error updating badge from events:', error_1);
                        return [3 /*break*/, 12];
                    case 12: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handle immediate badge update when user subscribes to a game
     * Bypasses throttling to ensure immediate visual feedback
     */
    BadgeManager.prototype.handleGameSubscription = function (gameId, startTime) {
        return __awaiter(this, void 0, Promise, function () {
            var status, timeUntil, badgeText, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 10, , 11]);
                        console.log("BadgeManager: Game subscribed - ID: ".concat(gameId));
                        status = getEventStatus(startTime);
                        if (!(status === 'live')) return [3 /*break*/, 2];
                        console.log('BadgeManager: Subscribed game is LIVE, showing badge');
                        return [4 /*yield*/, this.setBadge('Live', '#DC2626')];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 9];
                    case 2:
                        if (!(status === 'upcoming')) return [3 /*break*/, 7];
                        timeUntil = calculateTimeUntilStart(startTime);
                        badgeText = formatCountdownBadge(timeUntil);
                        if (!badgeText) return [3 /*break*/, 4];
                        console.log("BadgeManager: Subscribed game upcoming, showing countdown \"".concat(badgeText, "\""));
                        return [4 /*yield*/, this.setBadge(badgeText, '#2563EB')];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        console.log('BadgeManager: Subscribed game is >24h away');
                        return [4 /*yield*/, this.clearBadge()];
                    case 5:
                        _a.sent();
                        _a.label = 6;
                    case 6: return [3 /*break*/, 9];
                    case 7:
                        console.log('BadgeManager: Subscribed game is finished');
                        return [4 /*yield*/, this.clearBadge()];
                    case 8:
                        _a.sent();
                        _a.label = 9;
                    case 9: return [3 /*break*/, 11];
                    case 10:
                        error_2 = _a.sent();
                        console.error('BadgeManager: Error handling game subscription:', error_2);
                        return [3 /*break*/, 11];
                    case 11: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Trigger immediate badge update from cached events
     * Used when user actions require immediate visual feedback (e.g., unsubscribe)
     * @param _force - Unused parameter for API compatibility
     */
    BadgeManager.prototype.updateBadgeNow = function (_force) {
        return __awaiter(this, void 0, Promise, function () {
            var events, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 6, , 7]);
                        console.log('BadgeManager: Immediate badge update requested');
                        return [4 /*yield*/, storageUtils.get('cachedEvents')];
                    case 1:
                        events = _a.sent();
                        if (!(events && Array.isArray(events))) return [3 /*break*/, 3];
                        return [4 /*yield*/, this.updateFromEvents(events)];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 3:
                        console.log('BadgeManager: No cached events available');
                        return [4 /*yield*/, this.clearBadge()];
                    case 4:
                        _a.sent();
                        _a.label = 5;
                    case 5: return [3 /*break*/, 7];
                    case 6:
                        error_3 = _a.sent();
                        console.error('BadgeManager: Error in updateBadgeNow:', error_3);
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Set badge with text and background color
     * Wrapper for chrome.action.setBadgeText() and setBadgeBackgroundColor()
     */
    BadgeManager.prototype.setBadge = function (text, color) {
        return __awaiter(this, void 0, Promise, function () {
            var error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, chrome.action.setBadgeText({ text: text })];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, chrome.action.setBadgeBackgroundColor({ color: color })];
                    case 2:
                        _a.sent();
                        console.log("BadgeManager: Badge updated - Text: \"".concat(text, "\", Color: ").concat(color));
                        return [3 /*break*/, 4];
                    case 3:
                        error_4 = _a.sent();
                        console.error('BadgeManager: Error setting badge:', error_4);
                        throw error_4;
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Clear badge (set empty text)
     */
    BadgeManager.prototype.clearBadge = function () {
        return __awaiter(this, void 0, Promise, function () {
            var error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, chrome.action.setBadgeText({ text: '' })];
                    case 1:
                        _a.sent();
                        console.log('BadgeManager: Badge cleared');
                        return [3 /*break*/, 3];
                    case 2:
                        error_5 = _a.sent();
                        console.error('BadgeManager: Error clearing badge:', error_5);
                        throw error_5;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    return BadgeManager;
}());
export { BadgeManager };
