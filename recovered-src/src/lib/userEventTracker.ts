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
// src/lib/userEventTracker.ts
import { getCurrentUser, getUserId } from './auth';
import analytics from './analytics';
import { storageUtils } from './utils';
// #DevMode
// Test mode flag - set to true to log events instead of sending to API
var TEST_MODE = false;
// Debug mode for development logging - set to false in production
var DEBUG_MODE = false;
// Constants
var SESSION_TIMEOUT = 120 * 60 * 1000; // 2 hours in milliseconds
var SESSION_STORAGE_KEY = 'userEventSession';
var EVENT_QUEUE_STORAGE_KEY = 'userEventQueue';
var BATCH_SIZE = 10; // Maximum number of events to send in one batch
var SEND_INTERVAL = 5000; // 5 seconds
var UserEventTracker = /** @class */ (function () {
    function UserEventTracker() {
        this.sessionData = null;
        this.eventQueue = [];
        this.sendIntervalId = null;
        this.isInitialized = false;
        this.fallbackMode = false; // Flag for when backend is unavailable
        this.initialize();
    }
    /**
     * Initialize the tracker
     */
    UserEventTracker.prototype.initialize = function () {
        return __awaiter(this, void 0, Promise, function () {
            var error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        // Load session and event queue from storage
                        return [4 /*yield*/, this.loadFromStorage()];
                    case 1:
                        // Load session and event queue from storage
                        _a.sent();
                        // Create or update session
                        return [4 /*yield*/, this.ensureSession()];
                    case 2:
                        // Create or update session
                        _a.sent();
                        // Start the interval for sending batched events
                        this.startSendInterval();
                        // Listen for extension lifecycle events
                        this.registerLifecycleListeners();
                        this.isInitialized = true;
                        if (DEBUG_MODE)
                            console.log('[EventTracker] Initialized successfully');
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _a.sent();
                        console.error('[EventTracker] Initialization error:', error_1);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Track a user event
     */
    UserEventTracker.prototype.track = function (eventType, properties) {
        var _a, _b;
        if (properties === void 0) { properties = {}; }
        return __awaiter(this, void 0, Promise, function () {
            var user, userId, now, isoTimestamp, event, error_2;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 5, , 6]);
                        // Ensure we have a session
                        return [4 /*yield*/, this.ensureSession()];
                    case 1:
                        // Ensure we have a session
                        _c.sent();
                        return [4 /*yield*/, getCurrentUser()];
                    case 2:
                        user = _c.sent();
                        return [4 /*yield*/, getUserId()];
                    case 3:
                        userId = _c.sent();
                        now = Date.now();
                        isoTimestamp = new Date(now).toISOString();
                        event = {
                            // Primary keys
                            user_id: userId,
                            event_at: "".concat(eventType, "#").concat(isoTimestamp),
                            // GSI fields
                            event_type: eventType,
                            user_sort: userId ? "".concat(userId, "#").concat(isoTimestamp) : undefined,
                            // Other fields
                            session_id: ((_a = this.sessionData) === null || _a === void 0 ? void 0 : _a.session_id) || 'unknown',
                            timestamp: now,
                            properties: __assign(__assign({}, properties), { source: 'chrome_extension', version: this.getExtensionVersion() }),
                        };
                        // TEST MODE: Log the event creation
                        if (TEST_MODE && DEBUG_MODE) {
                            console.log("[EventTracker] TEST MODE - Created event:", {
                                event_type: eventType,
                                user_id: userId || 'anonymous',
                                event_at: event.event_at,
                                properties: Object.keys(properties).length > 0 ? properties : '(none)',
                            });
                        }
                        // Track in Mixpanel with appropriate user info
                        if (user) {
                            // Identify the authenticated user
                            analytics.identify(userId, {
                                $email: user.email,
                                $name: user.name,
                                avatar: user.avatar,
                                is_guest: false
                            });
                        }
                        else {
                            // Identify as guest user
                            analytics.identify(userId, {
                                $name: 'Guest User',
                                is_guest: true
                            });
                        }
                        // Track in Mixpanel
                        analytics.track(eventType, __assign(__assign({}, properties), { user_id: userId, session_id: (_b = this.sessionData) === null || _b === void 0 ? void 0 : _b.session_id, timestamp: Date.now() }));
                        // Add to queue for backend
                        this.eventQueue.push(event);
                        // Update session last activity time
                        this.updateSessionActivity();
                        // Save current queue to storage
                        return [4 /*yield*/, this.saveToStorage()];
                    case 4:
                        // Save current queue to storage
                        _c.sent();
                        // If we've reached the batch size, send immediately
                        if (this.eventQueue.length >= BATCH_SIZE) {
                            this.sendEvents();
                        }
                        return [3 /*break*/, 6];
                    case 5:
                        error_2 = _c.sent();
                        console.error('[EventTracker] Error tracking event:', error_2);
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Track a page view event
     */
    UserEventTracker.prototype.trackPageView = function (pageName, properties) {
        if (properties === void 0) { properties = {}; }
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.track('page_view', __assign({ page: pageName }, properties))];
            });
        });
    };
    /**
     * Track a button click event
     */
    UserEventTracker.prototype.trackButtonClick = function (buttonId, properties) {
        if (properties === void 0) { properties = {}; }
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.track('button_click', __assign({ button_id: buttonId }, properties))];
            });
        });
    };
    /**
     * Track game subscription/session
     */
    UserEventTracker.prototype.trackGameSubscription = function (gameId, action, properties) {
        if (properties === void 0) { properties = {}; }
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.track("game_".concat(action), __assign({ game_id: gameId }, properties))];
            });
        });
    };
    /**
     * Track authentication events
     */
    UserEventTracker.prototype.trackAuth = function (action, method, properties) {
        if (properties === void 0) { properties = {}; }
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.track("auth_".concat(action), __assign({ method: method }, properties))];
            });
        });
    };
    /**
     * Start a new session or continue existing one
     */
    UserEventTracker.prototype.ensureSession = function () {
        return __awaiter(this, void 0, Promise, function () {
            var currentTime, user, userId, isoTimestamp;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        currentTime = Date.now();
                        if (!(this.sessionData &&
                            this.sessionData.is_active &&
                            currentTime - this.sessionData.last_activity_time < SESSION_TIMEOUT)) return [3 /*break*/, 2];
                        this.sessionData.last_activity_time = currentTime;
                        return [4 /*yield*/, this.saveToStorage()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                    case 2:
                        // Create a new session
                        this.sessionData = {
                            session_id: this.generateSessionId(),
                            start_time: currentTime,
                            last_activity_time: currentTime,
                            is_active: true,
                        };
                        return [4 /*yield*/, getCurrentUser()];
                    case 3:
                        user = _a.sent();
                        return [4 /*yield*/, getUserId()];
                    case 4:
                        userId = _a.sent();
                        isoTimestamp = new Date(currentTime).toISOString();
                        // Log session start event
                        this.eventQueue.push({
                            // Primary keys
                            user_id: userId,
                            event_at: "session_start#".concat(isoTimestamp),
                            // GSI fields
                            event_type: 'session_start',
                            user_sort: userId ? "".concat(userId, "#").concat(isoTimestamp) : undefined,
                            // Other fields
                            session_id: this.sessionData.session_id,
                            timestamp: currentTime,
                            properties: {
                                source: 'chrome_extension',
                                version: this.getExtensionVersion(),
                            },
                        });
                        return [4 /*yield*/, this.saveToStorage()];
                    case 5:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Update the last activity time of the current session
     */
    UserEventTracker.prototype.updateSessionActivity = function () {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!this.sessionData) return [3 /*break*/, 2];
                        this.sessionData.last_activity_time = Date.now();
                        return [4 /*yield*/, this.saveToStorage()];
                    case 1:
                        _a.sent();
                        _a.label = 2;
                    case 2: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * End the current session
     */
    UserEventTracker.prototype.endSession = function () {
        return __awaiter(this, void 0, Promise, function () {
            var currentTime, isoTimestamp, user, userId;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!(this.sessionData && this.sessionData.is_active)) return [3 /*break*/, 5];
                        currentTime = Date.now();
                        isoTimestamp = new Date(currentTime).toISOString();
                        return [4 /*yield*/, getCurrentUser()];
                    case 1:
                        user = _a.sent();
                        return [4 /*yield*/, getUserId()];
                    case 2:
                        userId = _a.sent();
                        // Log session end event
                        this.eventQueue.push({
                            // Primary keys
                            user_id: userId,
                            event_at: "session_end#".concat(isoTimestamp),
                            // GSI fields
                            event_type: 'session_end',
                            user_sort: userId ? "".concat(userId, "#").concat(isoTimestamp) : undefined,
                            // Other fields
                            session_id: this.sessionData.session_id,
                            timestamp: currentTime,
                            properties: {
                                session_duration_ms: currentTime - this.sessionData.start_time,
                                source: 'chrome_extension',
                                version: this.getExtensionVersion(),
                            },
                        });
                        // Mark session as inactive
                        this.sessionData.is_active = false;
                        return [4 /*yield*/, this.saveToStorage()];
                    case 3:
                        _a.sent();
                        // Send any remaining events immediately
                        return [4 /*yield*/, this.sendEvents()];
                    case 4:
                        // Send any remaining events immediately
                        _a.sent();
                        if (DEBUG_MODE)
                            console.log('[EventTracker] Session ended:', this.sessionData.session_id);
                        _a.label = 5;
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Generate a unique session ID
     */
    UserEventTracker.prototype.generateSessionId = function () {
        return ('session_' +
            Date.now().toString(36) +
            Math.random().toString(36).substr(2, 5));
    };
    /**
     * Safely get the extension version
     */
    UserEventTracker.prototype.getExtensionVersion = function () {
        try {
            if (chrome.runtime) {
                return chrome.runtime.getManifest().version;
            }
            return 'unknown';
        }
        catch (error) {
            if (DEBUG_MODE)
                console.warn('[EventTracker] Unable to get extension version:', error);
            return 'unknown';
        }
    };
    /**
     * Start the interval for sending batched events
     */
    UserEventTracker.prototype.startSendInterval = function () {
        var _this = this;
        if (this.sendIntervalId !== null) {
            clearInterval(this.sendIntervalId);
        }
        // Use setInterval directly (works in both window and service worker contexts)
        this.sendIntervalId = setInterval(function () {
            _this.sendEvents();
        }, SEND_INTERVAL);
    };
    /**
     * Send queued events to the backend
     * NOTE: Currently in test mode - logging events instead of sending to API
     */
    UserEventTracker.prototype.sendEvents = function () {
        return __awaiter(this, void 0, Promise, function () {
            var eventsToSend, response, error_3, isContextInvalidated, isMessagePortClosed, isReceivingEndMissing;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // Skip if queue is empty
                        if (this.eventQueue.length === 0)
                            return [2 /*return*/];
                        eventsToSend = __spreadArray([], this.eventQueue, true);
                        if (!TEST_MODE) return [3 /*break*/, 2];
                        if (DEBUG_MODE) {
                            console.log("[EventTracker] TEST MODE - Would send ".concat(eventsToSend.length, " events to API:"));
                            console.table(eventsToSend.map(function (event) { return ({
                                user_id: event.user_id || 'anonymous',
                                event_type: event.event_type,
                                event_at: event.event_at,
                                session_id: event.session_id.substring(0, 8) + '...',
                                timestamp: new Date(event.timestamp).toISOString(),
                                properties: JSON.stringify(event.properties).substring(0, 50) + '...',
                            }); }));
                        }
                        // Clear the queue
                        this.eventQueue = [];
                        return [4 /*yield*/, this.saveToStorage()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                    case 2:
                        _a.trys.push([2, 5, , 9]);
                        // Check if extension context is still valid before proceeding
                        if (!chrome.runtime) {
                            if (DEBUG_MODE)
                                console.warn('[EventTracker] Extension context invalid, skipping send');
                            return [2 /*return*/];
                        }
                        // Take events from the queue
                        this.eventQueue = [];
                        return [4 /*yield*/, this.saveToStorage()];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, new Promise(function (resolve, reject) {
                                try {
                                    chrome.runtime.sendMessage({
                                        action: 'api_proxy',
                                        endpoint: 'track',
                                        method: 'POST',
                                        body: { events: eventsToSend },
                                        headers: {
                                            'Content-Type': 'application/json',
                                        },
                                        keepalive: true,
                                    }, function (response) {
                                        if (chrome.runtime.lastError) {
                                            reject(new Error(chrome.runtime.lastError.message));
                                            return;
                                        }
                                        if (!response) {
                                            reject(new Error('No response from background script'));
                                            return;
                                        }
                                        if (!response.ok) {
                                            reject(new Error(response.error ||
                                                "Request failed with status ".concat(response.status)));
                                            return;
                                        }
                                        resolve(response.data);
                                    });
                                }
                                catch (err) {
                                    // Catch "Extension context invalidated" errors that happen during sendMessage
                                    if (err instanceof Error &&
                                        err.message.includes('Extension context invalidated')) {
                                        if (DEBUG_MODE) {
                                            console.log('[EventTracker] Extension context no longer valid, operation canceled');
                                        }
                                        reject(err);
                                    }
                                    else {
                                        reject(err);
                                    }
                                }
                            })];
                    case 4:
                        response = _a.sent();
                        // Proxy fetch returns the data directly, not the response object
                        if (DEBUG_MODE)
                            console.log("Successfully sent ".concat(eventsToSend.length, " events via proxy"));
                        this.fallbackMode = false;
                        return [3 /*break*/, 9];
                    case 5:
                        error_3 = _a.sent();
                        // Check for extension lifecycle errors that we can safely ignore
                        if (error_3 instanceof Error) {
                            isContextInvalidated = error_3.message.includes('Extension context invalidated');
                            isMessagePortClosed = error_3.message.includes('message port closed');
                            isReceivingEndMissing = error_3.message.includes('Receiving end does not exist');
                            if (isContextInvalidated || isMessagePortClosed || isReceivingEndMissing) {
                                if (DEBUG_MODE) {
                                    console.log('[EventTracker] Extension messaging unavailable (likely during refresh/unload), operation canceled');
                                }
                                return [2 /*return*/]; // Don't try to recover, extension is shutting down or reloading
                            }
                        }
                        console.error('[EventTracker] Error sending events:', error_3);
                        if (!this.fallbackMode) return [3 /*break*/, 6];
                        this.sendEventsToSupabase(this.eventQueue);
                        return [3 /*break*/, 8];
                    case 6:
                        // Put events back in queue and mark fallback mode
                        this.eventQueue = __spreadArray([], eventsToSend, true); // Use the events we tried to send
                        this.fallbackMode = true;
                        return [4 /*yield*/, this.saveToStorage()];
                    case 7:
                        _a.sent();
                        _a.label = 8;
                    case 8: return [3 /*break*/, 9];
                    case 9: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Fallback method to send events directly to Supabase
     * NOTE: Currently in test mode - just logging events
     */
    UserEventTracker.prototype.sendEventsToSupabase = function (events) {
        return __awaiter(this, void 0, Promise, function () {
            var error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 4]);
                        // TEST MODE: Log fallback events
                        if (TEST_MODE && DEBUG_MODE) {
                            console.log('[EventTracker] TEST MODE - Supabase fallback would receive:', events.length, 'events');
                            console.table(events.map(function (event) { return ({
                                user_id: event.user_id || 'anonymous',
                                event_type: event.event_type,
                                event_at: event.event_at,
                                timestamp: new Date(event.timestamp).toISOString(),
                            }); }));
                        }
                        // Clear the queue after "logging" to console
                        this.eventQueue = [];
                        return [4 /*yield*/, this.saveToStorage()];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 2:
                        error_4 = _a.sent();
                        console.error('[EventTracker] Error in Supabase fallback:', error_4);
                        // Keep events in queue to retry later
                        this.eventQueue = __spreadArray(__spreadArray([], events, true), this.eventQueue, true);
                        return [4 /*yield*/, this.saveToStorage()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Load session and queue from chrome storage
     */
    UserEventTracker.prototype.loadFromStorage = function () {
        var _a;
        return __awaiter(this, void 0, Promise, function () {
            var _b, queueData, error_5;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 3, , 4]);
                        // Load session data
                        _b = this;
                        return [4 /*yield*/, storageUtils.get(SESSION_STORAGE_KEY)];
                    case 1:
                        // Load session data
                        _b.sessionData = _c.sent();
                        return [4 /*yield*/, storageUtils.get(EVENT_QUEUE_STORAGE_KEY)];
                    case 2:
                        queueData = _c.sent();
                        this.eventQueue = queueData || [];
                        if (DEBUG_MODE) {
                            console.log('[EventTracker] Loaded from storage:', {
                                sessionActive: (_a = this.sessionData) === null || _a === void 0 ? void 0 : _a.is_active,
                                queueSize: this.eventQueue.length,
                            });
                        }
                        return [3 /*break*/, 4];
                    case 3:
                        error_5 = _c.sent();
                        console.error('[EventTracker] Error loading from storage:', error_5);
                        // Initialize with empty values if loading fails
                        this.sessionData = null;
                        this.eventQueue = [];
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Save session and queue to chrome storage
     */
    UserEventTracker.prototype.saveToStorage = function () {
        return __awaiter(this, void 0, Promise, function () {
            var error_6;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        if (!this.sessionData) return [3 /*break*/, 2];
                        return [4 /*yield*/, storageUtils.set(SESSION_STORAGE_KEY, this.sessionData)];
                    case 1:
                        _a.sent();
                        _a.label = 2;
                    case 2: 
                    // Save event queue
                    return [4 /*yield*/, storageUtils.set(EVENT_QUEUE_STORAGE_KEY, this.eventQueue)];
                    case 3:
                        // Save event queue
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_6 = _a.sent();
                        console.error('[EventTracker] Error saving to storage:', error_6);
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Register listeners for extension lifecycle events
     */
    UserEventTracker.prototype.registerLifecycleListeners = function () {
        var _this = this;
        // Handle tab visibility changes
        if (typeof document !== 'undefined') {
            document.addEventListener('visibilitychange', function () {
                if (document.visibilityState === 'hidden') {
                    // When tab becomes hidden, send queued events immediately
                    _this.sendEvents();
                }
            });
        }
        // Handle beforeunload event
        if (typeof window !== 'undefined') {
            window.addEventListener('beforeunload', function (event) {
                // End the session without awaiting
                _this.endSession().catch(function (e) {
                    if (e.message &&
                        e.message.includes('Extension context invalidated')) {
                        if (DEBUG_MODE) {
                            console.log('[EventTracker] Extension context invalidated during endSession');
                        }
                    }
                    else {
                        console.error('[EventTracker] Error in endSession:', e);
                    }
                });
                // TEST MODE: Log events instead of using sendBeacon
                if (TEST_MODE && DEBUG_MODE && _this.eventQueue.length > 0) {
                    console.log('[EventTracker] TEST MODE - Final events that would be sent:', _this.eventQueue);
                }
                // Use chrome.runtime to send final events through the background script
                if (_this.eventQueue.length > 0) {
                    try {
                        // Check if extension context is still valid
                        if (!chrome.runtime) {
                            if (DEBUG_MODE) {
                                console.warn('[EventTracker] Extension context invalid during unload, skipping send');
                            }
                            return;
                        }
                        // Don't wait for the response during unload, as the page is being destroyed
                        // Set keepalive to true to ensure the request completes
                        chrome.runtime.sendMessage({
                            action: 'api_proxy',
                            endpoint: 'track',
                            method: 'POST',
                            body: { events: _this.eventQueue },
                            headers: { 'Content-Type': 'application/json' },
                            keepalive: true,
                        });
                        if (DEBUG_MODE) {
                            console.log("[EventTracker] Sent ".concat(_this.eventQueue.length, " final events to background script during unload"));
                        }
                        // Don't try to clear queue or save to storage - those operations may fail during unload
                        _this.eventQueue = [];
                    }
                    catch (error) {
                        // Special handling for context invalidation
                        if (error instanceof Error &&
                            error.message.includes('Extension context invalidated')) {
                            if (DEBUG_MODE) {
                                console.log('[EventTracker] Extension context no longer valid during unload');
                            }
                        }
                        else {
                            console.error('[EventTracker] Error sending final events during unload:', error);
                        }
                    }
                }
                else if (DEBUG_MODE) {
                    console.log('[EventTracker] No events to send during unload');
                }
            });
        }
    };
    return UserEventTracker;
}());
// Create a singleton instance
var userEventTracker = new UserEventTracker();
export default userEventTracker;
