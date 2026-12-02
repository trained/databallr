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
import { storageUtils } from '../lib/utils';
import messagePublisher from '../utils/MessageUtils';
import { GameStatus } from '../types/event';
import { isFeatureEnabled } from '../lib/featureFlags';
/**
 * Storage keys for content notification system
 */
var STORAGE_KEYS = {
    SIDEPANEL_OPEN: 'sidepanelOpen',
    NOTIFICATION_PREFERENCES: 'notificationPreferences',
    SEEN_CONTENT_NOTIFICATIONS: 'seenContentNotifications',
    CACHED_EVENTS: 'cachedEvents',
    HAS_SEEN_NOTIFICATION_PROMPT: 'hasSeenNotificationPrompt',
};
/**
 * Default notification preferences
 */
var DEFAULT_PREFERENCES = {
    showCloseGameAlerts: true,
    showGameStartingAlerts: true,
    showPerformanceAlerts: true,
    closeGameAlertsFavoritesOnly: false,
    gameStartingAlertsFavoritesOnly: false,
    performanceAlertsFavoritesOnly: false,
};
/**
 * How long to keep seen notifications (24 hours in ms)
 */
var SEEN_NOTIFICATION_EXPIRY_MS = 24 * 60 * 60 * 1000;
/**
 * Feature flag name for content notifications
 */
var FEATURE_FLAG_NAME = 'content_notifications';
/**
 * ContentNotificationService - Manages notifications shown in the content script
 * when the sidepanel is inactive.
 *
 * Polls cached events from EventsPollingService and analyzes them for
 * notification-worthy conditions (close games, games starting soon, etc.)
 */
var ContentNotificationService = /** @class */ (function () {
    function ContentNotificationService() {
        this.ALARM_NAME = 'content-notifications';
        this.POLL_INTERVAL_MIN = 1; // 60 seconds
    }
    /**
     * Initialize the content notification service
     */
    ContentNotificationService.prototype.initialize = function () {
        return __awaiter(this, void 0, Promise, function () {
            var isEnabled, prefs;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.log('ContentNotificationService: Initializing...');
                        return [4 /*yield*/, isFeatureEnabled(FEATURE_FLAG_NAME)];
                    case 1:
                        isEnabled = _a.sent();
                        if (!isEnabled) {
                            console.log('ContentNotificationService: Feature flag disabled, skipping initialization');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, storageUtils.get(STORAGE_KEYS.NOTIFICATION_PREFERENCES)];
                    case 2:
                        prefs = _a.sent();
                        if (!!prefs) return [3 /*break*/, 4];
                        return [4 /*yield*/, storageUtils.set(STORAGE_KEYS.NOTIFICATION_PREFERENCES, DEFAULT_PREFERENCES)];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4: 
                    // Initial check for notifications
                    return [4 /*yield*/, this.processNotifications()];
                    case 5:
                        // Initial check for notifications
                        _a.sent();
                        // Schedule the alarm
                        this.scheduleNextPoll();
                        console.log('ContentNotificationService: Initialized successfully');
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handle alarm trigger - called by centralized alarm listener
     */
    ContentNotificationService.prototype.handleAlarmTrigger = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.log('ContentNotificationService: Alarm triggered');
                        return [4 /*yield*/, this.processNotifications()];
                    case 1:
                        _a.sent();
                        this.scheduleNextPoll();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Process cached events and generate notifications if conditions are met
     */
    ContentNotificationService.prototype.processNotifications = function () {
        return __awaiter(this, void 0, Promise, function () {
            var isEnabled, hasSeenPrompt, sidepanelOpen, prefs, cachedEvents, notifications, seenIds_1, unseenNotifications, favorites, filteredNotifications, notificationToSend, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 10, , 11]);
                        return [4 /*yield*/, isFeatureEnabled(FEATURE_FLAG_NAME)];
                    case 1:
                        isEnabled = _a.sent();
                        if (!isEnabled) {
                            console.log('ContentNotificationService: Feature flag disabled, skipping processing');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, this.hasSeenNotificationPrompt()];
                    case 2:
                        hasSeenPrompt = _a.sent();
                        if (!hasSeenPrompt) {
                            console.log('ContentNotificationService: Prompt not seen, skipping content notifications');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, storageUtils.get(STORAGE_KEYS.SIDEPANEL_OPEN)];
                    case 3:
                        sidepanelOpen = _a.sent();
                        if (sidepanelOpen === true) {
                            console.log('ContentNotificationService: Sidepanel open, skipping content notifications');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, this.getPreferences()];
                    case 4:
                        prefs = _a.sent();
                        return [4 /*yield*/, storageUtils.get(STORAGE_KEYS.CACHED_EVENTS)];
                    case 5:
                        cachedEvents = _a.sent();
                        if (!cachedEvents || cachedEvents.length === 0) {
                            console.log('ContentNotificationService: No cached events available');
                            return [2 /*return*/];
                        }
                        notifications = this.analyzeEventsForNotifications(cachedEvents);
                        if (notifications.length === 0) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, this.getSeenNotificationIds()];
                    case 6:
                        seenIds_1 = _a.sent();
                        unseenNotifications = notifications.filter(function (n) { return !seenIds_1.includes(n.id); });
                        if (unseenNotifications.length === 0) {
                            console.log('ContentNotificationService: All notifications already seen');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, this.getUserFavorites()];
                    case 7:
                        favorites = _a.sent();
                        filteredNotifications = this.filterByPreferences(unseenNotifications, prefs, favorites);
                        if (filteredNotifications.length === 0) {
                            console.log('ContentNotificationService: No notifications match user preferences');
                            return [2 /*return*/];
                        }
                        notificationToSend = this.prioritizeNotification(filteredNotifications);
                        return [4 /*yield*/, this.sendToContentScript(notificationToSend)];
                    case 8:
                        _a.sent();
                        // 10. Mark as seen
                        return [4 /*yield*/, this.markAsSeen(notificationToSend.id)];
                    case 9:
                        // 10. Mark as seen
                        _a.sent();
                        console.log('ContentNotificationService: Sent notification:', notificationToSend.id, notificationToSend.type);
                        return [3 /*break*/, 11];
                    case 10:
                        error_1 = _a.sent();
                        console.error('ContentNotificationService: Error processing notifications:', error_1);
                        return [3 /*break*/, 11];
                    case 11: return [2 /*return*/];
                }
            });
        });
    };
    ContentNotificationService.prototype.hasSeenNotificationPrompt = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, storageUtils.get(STORAGE_KEYS.HAS_SEEN_NOTIFICATION_PROMPT)];
                    case 1: return [2 /*return*/, (_a.sent()) === true];
                }
            });
        });
    };
    /**
     * Analyze events for notification-worthy conditions
     */
    ContentNotificationService.prototype.analyzeEventsForNotifications = function (events) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
        var notifications = [];
        var now = Date.now();
        for (var _i = 0, events_1 = events; _i < events_1.length; _i++) {
            var event = events_1[_i];
            // Close game check (live game with score diff <= 5 in Q4)
            if (this.isCloseGame(event)) {
                notifications.push(this.buildCloseGameNotification(event));
            }
            // Game starting soon check (within 15 minutes)
            if (this.isGameStartingSoon(event, now)) {
                notifications.push(this.buildGameStartingNotification(event, now));
            }
            // Performance milestone checks (only for live games)
            if (event.game_status === GameStatus.LIVE) {
                // Check home top performer
                if (event.home_top_performer) {
                    var homeTeamId = ((_c = (_b = (_a = event.game_data) === null || _a === void 0 ? void 0 : _a.team) === null || _b === void 0 ? void 0 : _b.home) === null || _c === void 0 ? void 0 : _c.team_id) || '';
                    var homeTeamAbbr = ((_f = (_e = (_d = event.game_data) === null || _d === void 0 ? void 0 : _d.team) === null || _e === void 0 ? void 0 : _e.home) === null || _f === void 0 ? void 0 : _f.team_abbreviation) || 'HOME';
                    var homePerformanceNotifications = this.checkPerformanceMilestones(event.home_top_performer, homeTeamId, homeTeamAbbr, event);
                    notifications.push.apply(notifications, homePerformanceNotifications);
                }
                // Check away top performer
                if (event.away_top_performer) {
                    var awayTeamId = ((_j = (_h = (_g = event.game_data) === null || _g === void 0 ? void 0 : _g.team) === null || _h === void 0 ? void 0 : _h.away) === null || _j === void 0 ? void 0 : _j.team_id) || '';
                    var awayTeamAbbr = ((_m = (_l = (_k = event.game_data) === null || _k === void 0 ? void 0 : _k.team) === null || _l === void 0 ? void 0 : _l.away) === null || _m === void 0 ? void 0 : _m.team_abbreviation) || 'AWAY';
                    var awayPerformanceNotifications = this.checkPerformanceMilestones(event.away_top_performer, awayTeamId, awayTeamAbbr, event);
                    notifications.push.apply(notifications, awayPerformanceNotifications);
                }
            }
        }
        return notifications;
    };
    /**
     * Check if game is a close game (live, Q4, score diff <= 5)
     */
    ContentNotificationService.prototype.isCloseGame = function (event) {
        if (event.game_status !== GameStatus.LIVE)
            return false;
        if (!event.period || event.period < 4)
            return false;
        if (event.home_score === undefined || event.away_score === undefined)
            return false;
        var scoreDiff = Math.abs(event.home_score - event.away_score);
        return scoreDiff <= 5;
    };
    /**
     * Check if game is starting soon (within 15 minutes)
     */
    ContentNotificationService.prototype.isGameStartingSoon = function (event, now) {
        if (event.game_status !== GameStatus.UPCOMING)
            return false;
        if (!event.start_time)
            return false;
        var startTime = new Date(event.start_time).getTime();
        var minutesUntilStart = (startTime - now) / (1000 * 60);
        return minutesUntilStart > 0 && minutesUntilStart <= 15;
    };
    // ==================== Performance Milestone Detection ====================
    /**
     * Check if performer has a triple-double (10+ in pts, reb, and ast)
     */
    ContentNotificationService.prototype.isTripleDouble = function (performer) {
        return (performer.points >= 10 && performer.rebounds >= 10 && performer.assists >= 10);
    };
    /**
     * Check if performer has a 30-point game (30-39 points)
     */
    ContentNotificationService.prototype.isThirtyPointGame = function (performer) {
        return performer.points >= 30 && performer.points < 40;
    };
    /**
     * Check if performer has a 40-point game (40-49 points)
     */
    ContentNotificationService.prototype.isFortyPointGame = function (performer) {
        return performer.points >= 40 && performer.points < 50;
    };
    /**
     * Check if performer has a 50-point game (50+ points)
     */
    ContentNotificationService.prototype.isFiftyPointGame = function (performer) {
        return performer.points >= 50;
    };
    /**
     * Check if performer has a 20/20 game (20+ in two stat categories)
     */
    ContentNotificationService.prototype.isTwentyTwentyGame = function (performer) {
        var categories = [performer.points, performer.rebounds, performer.assists];
        return categories.filter(function (stat) { return stat >= 20; }).length >= 2;
    };
    /**
     * Generate compelling message for performance milestone
     */
    ContentNotificationService.prototype.getPerformanceMessage = function (performer, milestoneType) {
        var firstName = performer.name.split(' ')[0];
        switch (milestoneType) {
            case 'fifty_point_game':
                return "".concat(firstName, " with a 50-piece!");
            case 'forty_point_game':
                return "".concat(firstName, " with a 40-piece!");
            case 'thirty_point_game':
                return "".concat(firstName, " with a 30-piece!");
            case 'triple_double':
                return "".concat(firstName, " with a triple-double!");
            case 'twenty_twenty_game':
                return "".concat(firstName, " with a 20/20 game!");
            default:
                return "".concat(firstName, " is going off!");
        }
    };
    /**
     * Format stat line for display
     */
    ContentNotificationService.prototype.formatStatLine = function (performer) {
        return "".concat(performer.points, " PTS | ").concat(performer.rebounds, " REB | ").concat(performer.assists, " AST");
    };
    /**
     * Check performer for all performance milestones and return notifications
     */
    ContentNotificationService.prototype.checkPerformanceMilestones = function (performer, teamId, teamAbbr, event) {
        var notifications = [];
        // Check in order of impressiveness (most impressive first, mutually exclusive for point games)
        if (this.isFiftyPointGame(performer)) {
            notifications.push(this.buildPerformanceNotification(performer, 'fifty_point_game', teamId, teamAbbr, event));
        }
        else if (this.isFortyPointGame(performer)) {
            notifications.push(this.buildPerformanceNotification(performer, 'forty_point_game', teamId, teamAbbr, event));
        }
        else if (this.isThirtyPointGame(performer)) {
            notifications.push(this.buildPerformanceNotification(performer, 'thirty_point_game', teamId, teamAbbr, event));
        }
        // Triple-double can stack with point milestones
        if (this.isTripleDouble(performer)) {
            notifications.push(this.buildPerformanceNotification(performer, 'triple_double', teamId, teamAbbr, event));
        }
        // 20/20 can stack with point milestones (but is likely redundant with triple-double)
        if (this.isTwentyTwentyGame(performer) && !this.isTripleDouble(performer)) {
            notifications.push(this.buildPerformanceNotification(performer, 'twenty_twenty_game', teamId, teamAbbr, event));
        }
        return notifications;
    };
    /**
     * Build notification data for a performance milestone
     */
    ContentNotificationService.prototype.buildPerformanceNotification = function (performer, milestoneType, teamId, teamAbbr, event) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
        return {
            id: "performance_".concat(milestoneType, "_").concat(performer.player_id, "_").concat(event._id),
            gameId: event._id,
            type: 'performance_alert',
            homeTeamId: ((_c = (_b = (_a = event.game_data) === null || _a === void 0 ? void 0 : _a.team) === null || _b === void 0 ? void 0 : _b.home) === null || _c === void 0 ? void 0 : _c.team_id) || '',
            awayTeamId: ((_f = (_e = (_d = event.game_data) === null || _d === void 0 ? void 0 : _d.team) === null || _e === void 0 ? void 0 : _e.away) === null || _f === void 0 ? void 0 : _f.team_id) || '',
            homeTeamAbbr: ((_j = (_h = (_g = event.game_data) === null || _g === void 0 ? void 0 : _g.team) === null || _h === void 0 ? void 0 : _h.home) === null || _j === void 0 ? void 0 : _j.team_abbreviation) || 'HOME',
            awayTeamAbbr: ((_m = (_l = (_k = event.game_data) === null || _k === void 0 ? void 0 : _k.team) === null || _l === void 0 ? void 0 : _l.away) === null || _m === void 0 ? void 0 : _m.team_abbreviation) || 'AWAY',
            homeScore: event.home_score,
            awayScore: event.away_score,
            message: this.getPerformanceMessage(performer, milestoneType),
            gameTime: event.game_status_text || "Q".concat(event.period),
            timestamp: Date.now(),
            playerId: String(performer.player_id),
            playerName: performer.name,
            playerStats: this.formatStatLine(performer),
            milestoneType: milestoneType,
            teamId: teamId,
            teamAbbr: teamAbbr,
        };
    };
    /**
     * Build notification for close game
     */
    ContentNotificationService.prototype.buildCloseGameNotification = function (event) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
        var homeAbbr = ((_c = (_b = (_a = event.game_data) === null || _a === void 0 ? void 0 : _a.team) === null || _b === void 0 ? void 0 : _b.home) === null || _c === void 0 ? void 0 : _c.team_abbreviation) || 'HOME';
        var awayAbbr = ((_f = (_e = (_d = event.game_data) === null || _d === void 0 ? void 0 : _d.team) === null || _e === void 0 ? void 0 : _e.away) === null || _f === void 0 ? void 0 : _f.team_abbreviation) || 'AWAY';
        var gameTime = event.game_status_text || "Q".concat(event.period);
        return {
            id: "close_game_".concat(event._id, "_").concat(event.period),
            gameId: event._id,
            type: 'close_game',
            homeTeamId: ((_j = (_h = (_g = event.game_data) === null || _g === void 0 ? void 0 : _g.team) === null || _h === void 0 ? void 0 : _h.home) === null || _j === void 0 ? void 0 : _j.team_id) || '',
            awayTeamId: ((_m = (_l = (_k = event.game_data) === null || _k === void 0 ? void 0 : _k.team) === null || _l === void 0 ? void 0 : _l.away) === null || _m === void 0 ? void 0 : _m.team_id) || '',
            homeTeamAbbr: homeAbbr,
            awayTeamAbbr: awayAbbr,
            homeScore: event.home_score,
            awayScore: event.away_score,
            message: "".concat(awayAbbr, " ").concat(event.away_score, " - ").concat(homeAbbr, " ").concat(event.home_score),
            gameTime: gameTime,
            timestamp: Date.now(),
        };
    };
    /**
     * Build notification for game starting soon
     */
    ContentNotificationService.prototype.buildGameStartingNotification = function (event, now) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
        var homeAbbr = ((_c = (_b = (_a = event.game_data) === null || _a === void 0 ? void 0 : _a.team) === null || _b === void 0 ? void 0 : _b.home) === null || _c === void 0 ? void 0 : _c.team_abbreviation) || 'HOME';
        var awayAbbr = ((_f = (_e = (_d = event.game_data) === null || _d === void 0 ? void 0 : _d.team) === null || _e === void 0 ? void 0 : _e.away) === null || _f === void 0 ? void 0 : _f.team_abbreviation) || 'AWAY';
        var startTime = new Date(event.start_time).getTime();
        var minutesUntilStart = Math.round((startTime - now) / (1000 * 60));
        return {
            id: "game_starting_".concat(event._id),
            gameId: event._id,
            type: 'game_starting',
            homeTeamId: ((_j = (_h = (_g = event.game_data) === null || _g === void 0 ? void 0 : _g.team) === null || _h === void 0 ? void 0 : _h.home) === null || _j === void 0 ? void 0 : _j.team_id) || '',
            awayTeamId: ((_m = (_l = (_k = event.game_data) === null || _k === void 0 ? void 0 : _k.team) === null || _l === void 0 ? void 0 : _l.away) === null || _m === void 0 ? void 0 : _m.team_id) || '',
            homeTeamAbbr: homeAbbr,
            awayTeamAbbr: awayAbbr,
            message: "".concat(awayAbbr, " @ ").concat(homeAbbr, " tips off in ").concat(minutesUntilStart, " min"),
            gameTime: "Starting in ".concat(minutesUntilStart, " min"),
            timestamp: Date.now(),
        };
    };
    /**
     * Prioritize notifications (performance alerts > close games > game starting)
     */
    ContentNotificationService.prototype.prioritizeNotification = function (notifications) {
        // Priority order: performance_alert > close_game > game_starting
        var priority = {
            performance_alert: 0,
            close_game: 1,
            game_starting: 2,
            halftime: 3,
        };
        return notifications.sort(function (a, b) { return priority[a.type] - priority[b.type]; })[0];
    };
    /**
     * Get notification preferences (merges stored prefs over defaults for schema migration)
     */
    ContentNotificationService.prototype.getPreferences = function () {
        return __awaiter(this, void 0, Promise, function () {
            var stored;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, storageUtils.get(STORAGE_KEYS.NOTIFICATION_PREFERENCES)];
                    case 1:
                        stored = _a.sent();
                        return [2 /*return*/, __assign(__assign({}, DEFAULT_PREFERENCES), stored)];
                }
            });
        });
    };
    /**
     * Update notification preferences
     */
    ContentNotificationService.prototype.setPreferences = function (prefs) {
        return __awaiter(this, void 0, Promise, function () {
            var current;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getPreferences()];
                    case 1:
                        current = _a.sent();
                        return [4 /*yield*/, storageUtils.set(STORAGE_KEYS.NOTIFICATION_PREFERENCES, __assign(__assign({}, current), prefs))];
                    case 2:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Get seen notification IDs, cleaning up expired ones
     */
    ContentNotificationService.prototype.getSeenNotificationIds = function () {
        return __awaiter(this, void 0, Promise, function () {
            var seen, now, validSeen;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, storageUtils.get(STORAGE_KEYS.SEEN_CONTENT_NOTIFICATIONS)];
                    case 1:
                        seen = (_a.sent()) || [];
                        now = Date.now();
                        validSeen = seen.filter(function (entry) {
                            return now - entry.timestamp < SEEN_NOTIFICATION_EXPIRY_MS;
                        });
                        if (!(validSeen.length !== seen.length)) return [3 /*break*/, 3];
                        return [4 /*yield*/, storageUtils.set(STORAGE_KEYS.SEEN_CONTENT_NOTIFICATIONS, validSeen)];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3: return [2 /*return*/, validSeen.map(function (entry) { return entry.id; })];
                }
            });
        });
    };
    /**
     * Mark a notification as seen
     */
    ContentNotificationService.prototype.markAsSeen = function (notificationId) {
        return __awaiter(this, void 0, Promise, function () {
            var seen;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, storageUtils.get(STORAGE_KEYS.SEEN_CONTENT_NOTIFICATIONS)];
                    case 1:
                        seen = (_a.sent()) || [];
                        seen.push({ id: notificationId, timestamp: Date.now() });
                        return [4 /*yield*/, storageUtils.set(STORAGE_KEYS.SEEN_CONTENT_NOTIFICATIONS, seen)];
                    case 2:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Get user's favorite team IDs from storage
     */
    ContentNotificationService.prototype.getUserFavorites = function () {
        var _a;
        return __awaiter(this, void 0, Promise, function () {
            var userData;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, storageUtils.get('userData')];
                    case 1:
                        userData = _b.sent();
                        return [2 /*return*/, (_a = userData === null || userData === void 0 ? void 0 : userData.favorites) !== null && _a !== void 0 ? _a : []];
                }
            });
        });
    };
    /**
     * Check if a notification involves one of the user's favorite teams
     */
    ContentNotificationService.prototype.involvesFavorite = function (notification, favorites) {
        if (favorites.length === 0)
            return true; // No favorites = show everything
        return (favorites.includes(notification.homeTeamId) ||
            favorites.includes(notification.awayTeamId) ||
            (notification.teamId !== undefined && favorites.includes(notification.teamId)));
    };
    /**
     * Filter notifications based on user preferences and favorites
     */
    ContentNotificationService.prototype.filterByPreferences = function (notifications, prefs, favorites) {
        var _this = this;
        return notifications.filter(function (n) {
            switch (n.type) {
                case 'close_game':
                    return prefs.showCloseGameAlerts &&
                        (!prefs.closeGameAlertsFavoritesOnly || _this.involvesFavorite(n, favorites));
                case 'game_starting':
                    return prefs.showGameStartingAlerts &&
                        (!prefs.gameStartingAlertsFavoritesOnly || _this.involvesFavorite(n, favorites));
                case 'performance_alert':
                    return prefs.showPerformanceAlerts &&
                        (!prefs.performanceAlertsFavoritesOnly || _this.involvesFavorite(n, favorites));
                default:
                    return true;
            }
        });
    };
    /**
     * Send notification to content script via messagePublisher
     */
    ContentNotificationService.prototype.sendToContentScript = function (notification) {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, messagePublisher.distributeMessage({
                            action: 'content_notification',
                            payload: notification,
                        })];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Schedule the next poll
     */
    ContentNotificationService.prototype.scheduleNextPoll = function () {
        chrome.alarms.clear(this.ALARM_NAME);
        chrome.alarms.create(this.ALARM_NAME, { delayInMinutes: this.POLL_INTERVAL_MIN });
    };
    /**
     * Stop the service
     */
    ContentNotificationService.prototype.stop = function () {
        chrome.alarms.clear(this.ALARM_NAME);
        console.log('ContentNotificationService: Stopped');
    };
    /**
     * Clear seen notifications (useful for testing)
     */
    ContentNotificationService.prototype.clearSeenNotifications = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, storageUtils.set(STORAGE_KEYS.SEEN_CONTENT_NOTIFICATIONS, [])];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return ContentNotificationService;
}());
export { ContentNotificationService };
