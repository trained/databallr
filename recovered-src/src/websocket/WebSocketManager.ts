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
import messagePublisher from '../utils/MessageUtils';
import { isScoreboardForSubscribedGame } from '../data/ScoreboardValidator';
import { perfTracker } from '@/lib/performanceTracker';
/**
 * WebSocketManager class to manage WebSocket connections and messages
 */
var WebSocketManager = /** @class */ (function () {
    function WebSocketManager() {
        this.ws = null;
        this.keepAliveIntervalId = null;
        this.scoreboardService = null; // Will be set via setter
        this.badgeManager = null; // Will be set via setter
    }
    /**
     * Set the ScoreboardService dependency
     * @param {any} service - The ScoreboardService instance
     */
    WebSocketManager.prototype.setScoreboardService = function (service) {
        this.scoreboardService = service;
    };
    /**
     * Set the BadgeManager dependency for real-time badge updates
     * @param {BadgeManager} manager - The BadgeManager instance
     */
    WebSocketManager.prototype.setBadgeManager = function (manager) {
        this.badgeManager = manager;
    };
    /**
     * Get the current WebSocket connection
     * @returns {WebSocket|null} - The current WebSocket connection
     */
    WebSocketManager.prototype.getWebSocket = function () {
        return this.ws;
    };
    /**
     * Set up a WebSocket connection for a specific game
     * @param {string} gameId - The game ID to connect to
     * @returns {Promise<WebSocket>} - The WebSocket connection
     */
    WebSocketManager.prototype.setupWebSocket = function (gameId) {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                this.closeExistingConnection();
                console.log('[ESPN] Live updates use polling; WebSocket connections are disabled');
                return [2 /*return*/, null];
            });
        });
    };
    /**
     * Sets up event handlers for a WebSocket connection
     * @param {WebSocket} websocket - The WebSocket connection
     * @param {string} gameId - The game ID
     */
    WebSocketManager.prototype.setupEventHandlers = function (websocket, gameId) {
        websocket.onopen = this.handleOpen.bind(this, websocket, gameId);
        websocket.onmessage = this.handleMessage.bind(this, websocket);
        websocket.onerror = this.handleError.bind(this, websocket, gameId);
        websocket.onclose = this.handleClose.bind(this, websocket, gameId);
    };
    /**
     * Handles WebSocket open event
     * @param {WebSocket} websocket - The WebSocket connection
     * @param {string} gameId - The game ID
     */
    WebSocketManager.prototype.handleOpen = function (websocket, gameId) {
        return __awaiter(this, void 0, Promise, function () {
            var error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        // Track WebSocket connection established (fire-and-forget, don't block critical path)
                        void perfTracker.trackWebSocketConnected();
                        // Store in storage for persistent reference
                        return [4 /*yield*/, storageUtils.set('activeWebsocketGameId', gameId)];
                    case 1:
                        // Store in storage for persistent reference
                        _a.sent();
                        // Setup keep-alive mechanism
                        this.keepAlive(websocket);
                        return [3 /*break*/, 3];
                    case 2:
                        error_2 = _a.sent();
                        console.error('Error in handleOpen:', error_2);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles WebSocket error event
     * @param {WebSocket} websocket - The WebSocket connection
     * @param {string} gameId - The game ID
     * @param {Event} error - The error event
     */
    WebSocketManager.prototype.handleError = function (websocket, gameId, error) {
        return __awaiter(this, void 0, Promise, function () {
            var activeGameId, err_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        console.error('WebSocket error:', error);
                        // Track WebSocket connection error (fire-and-forget)
                        void perfTracker.trackWebSocketError('WebSocket connection error');
                        return [4 /*yield*/, storageUtils.get('activeWebsocketGameId')];
                    case 1:
                        activeGameId = _a.sent();
                        if (!(activeGameId === gameId)) return [3 /*break*/, 3];
                        return [4 /*yield*/, storageUtils.remove('activeWebsocketGameId')];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3: return [3 /*break*/, 5];
                    case 4:
                        err_1 = _a.sent();
                        console.error('Error in handleError:', err_1);
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles WebSocket close event
     * @param {WebSocket} websocket - The WebSocket connection
     * @param {string} gameId - The game ID
     */
    WebSocketManager.prototype.handleClose = function (websocket, gameId) {
        return __awaiter(this, void 0, Promise, function () {
            var activeGameId, err_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        return [4 /*yield*/, storageUtils.get('activeWebsocketGameId')];
                    case 1:
                        activeGameId = _a.sent();
                        if (!(activeGameId === gameId)) return [3 /*break*/, 3];
                        return [4 /*yield*/, storageUtils.remove('activeWebsocketGameId')];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3: return [3 /*break*/, 5];
                    case 4:
                        err_2 = _a.sent();
                        console.error('Error in handleClose:', err_2);
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles WebSocket message event
     * @param {WebSocket} websocket - The WebSocket connection
     * @param {MessageEvent} event - The message event
     */
    WebSocketManager.prototype.handleMessage = function (websocket, event) {
        return __awaiter(this, void 0, Promise, function () {
            var data, lastSummaryRequestTime, currentTime, subscribedGame, subscribedGameId, _a, error_3;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 22, , 23]);
                        // Track first WebSocket message received (fire-and-forget, don't block message processing)
                        void perfTracker.trackWebSocketFirstMessage();
                        // Check if data is undefined or empty
                        if (!event.data) {
                            return [2 /*return*/];
                        }
                        // Handle the keepalive response, which might not be JSON
                        if (event.data === 'pong' || event.data === 'keepalive') {
                            return [2 /*return*/];
                        }
                        data = void 0;
                        try {
                            data = JSON.parse(event.data);
                        }
                        catch (parseError) {
                            return [2 /*return*/]; // Not JSON data, so just ignore it
                        }
                        if (!(data.message === "Endpoint request timed out")) return [3 /*break*/, 5];
                        return [4 /*yield*/, storageUtils.get('lastSummaryRequestTime')];
                    case 1:
                        lastSummaryRequestTime = _b.sent();
                        currentTime = Date.now();
                        if (!(lastSummaryRequestTime && (currentTime - lastSummaryRequestTime < 120000))) return [3 /*break*/, 4];
                        // Send error notification
                        return [4 /*yield*/, messagePublisher.distributeMessage({
                                action: 'summary_error',
                                error: 'AI service is currently overloaded. Please try again later.'
                            })];
                    case 2:
                        // Send error notification
                        _b.sent();
                        // Clear the timestamp to prevent duplicate notifications
                        return [4 /*yield*/, storageUtils.remove('lastSummaryRequestTime')];
                    case 3:
                        // Clear the timestamp to prevent duplicate notifications
                        _b.sent();
                        _b.label = 4;
                    case 4: return [2 /*return*/];
                    case 5: return [4 /*yield*/, storageUtils.getCurrentSubscribedGame()];
                    case 6:
                        subscribedGame = _b.sent();
                        subscribedGameId = subscribedGame === null || subscribedGame === void 0 ? void 0 : subscribedGame.gameId;
                        // For messages with a gameId field, verify it matches the subscribed game
                        if (data.gameId && subscribedGameId && data.gameId !== subscribedGameId) {
                            // If we're receiving messages for a different game than subscribed,
                            // we should close this websocket and reconnect to the correct game
                            // Close current websocket
                            if (this.ws) {
                                this.ws.close();
                            }
                            // Setup a new websocket for the subscribed game
                            this.setupWebSocket(subscribedGameId);
                            return [2 /*return*/];
                        }
                        if (!(data.statusCode && data.body && typeof data.body.summary === 'string')) return [3 /*break*/, 8];
                        // Forward game summary data to content script
                        return [4 /*yield*/, messagePublisher.distributeMessage({
                                action: 'game_summary_response',
                                payload: data,
                            })];
                    case 7:
                        // Forward game summary data to content script
                        _b.sent();
                        return [2 /*return*/];
                    case 8:
                        _a = data.type;
                        switch (_a) {
                            case 'boxscore': return [3 /*break*/, 9];
                            case 'notification': return [3 /*break*/, 11];
                            case 'scoreboard': return [3 /*break*/, 13];
                            case 'plays': return [3 /*break*/, 15];
                            case 'pbp_video_update': return [3 /*break*/, 17];
                            case 'pbp_winprob_update': return [3 /*break*/, 19];
                        }
                        return [3 /*break*/, 21];
                    case 9: return [4 /*yield*/, this.handleBoxscoreMessage(data, subscribedGameId)];
                    case 10:
                        _b.sent();
                        return [3 /*break*/, 21];
                    case 11: return [4 /*yield*/, this.handleNotificationMessage(data, subscribedGameId)];
                    case 12:
                        _b.sent();
                        return [3 /*break*/, 21];
                    case 13: return [4 /*yield*/, this.handleScoreboardMessage(data, subscribedGameId)];
                    case 14:
                        _b.sent();
                        return [3 /*break*/, 21];
                    case 15: return [4 /*yield*/, this.handlePlaysMessage(data, subscribedGameId)];
                    case 16:
                        _b.sent();
                        return [3 /*break*/, 21];
                    case 17: return [4 /*yield*/, this.handlePlayByPlayVideoUpdateMessage(data, subscribedGameId)];
                    case 18:
                        _b.sent();
                        return [3 /*break*/, 21];
                    case 19: return [4 /*yield*/, this.handlePlayByPlayWinProbUpdateMessage(data, subscribedGameId)];
                    case 20:
                        _b.sent();
                        return [3 /*break*/, 21];
                    case 21: return [3 /*break*/, 23];
                    case 22:
                        error_3 = _b.sent();
                        console.error('Error handling WebSocket message:', error_3);
                        return [3 /*break*/, 23];
                    case 23: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles boxscore messages from WebSocket
     * @param {any} data - The boxscore message data
     * @param {string} subscribedGameId - The subscribed game ID
     */
    WebSocketManager.prototype.handleBoxscoreMessage = function (data, subscribedGameId) {
        return __awaiter(this, void 0, Promise, function () {
            var gameId, homeAdvancedStats, awayAdvancedStats, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        gameId = data.gameId;
                        // Verify this boxscore update is for the currently subscribed game
                        if (subscribedGameId && gameId !== subscribedGameId) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, storageUtils.get('homeAdvancedStats')];
                    case 1:
                        homeAdvancedStats = (_a.sent()) || [];
                        return [4 /*yield*/, storageUtils.get('awayAdvancedStats')];
                    case 2:
                        awayAdvancedStats = (_a.sent()) || [];
                        // Always include the existing advanced stats with boxscore updates
                        data.homeAdvancedStats = homeAdvancedStats;
                        data.awayAdvancedStats = awayAdvancedStats;
                        // Forward boxscore data to all subscribers
                        return [4 /*yield*/, messagePublisher.distributeMessage({ action: 'boxscore', payload: data })];
                    case 3:
                        // Forward boxscore data to all subscribers
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_4 = _a.sent();
                        console.error('Error in handleBoxscoreMessage:', error_4);
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles notification messages from WebSocket
     * @param {any} data - The notification message data
     * @param {string} subscribedGameId - The subscribed game ID
     */
    WebSocketManager.prototype.handleNotificationMessage = function (data, subscribedGameId) {
        return __awaiter(this, void 0, Promise, function () {
            var error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        // For notifications, verify it's for the currently subscribed game if it has a gameId
                        if (data.gameId && subscribedGameId && data.gameId !== subscribedGameId) {
                            return [2 /*return*/];
                        }
                        // Forward notification data to all subscribers
                        return [4 /*yield*/, messagePublisher.distributeMessage({ action: 'notification', payload: data })];
                    case 1:
                        // Forward notification data to all subscribers
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_5 = _a.sent();
                        console.error('Error in handleNotificationMessage:', error_5);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles scoreboard messages from WebSocket
     * @param {any} data - The scoreboard message data
     * @param {string} subscribedGameId - The subscribed game ID
     */
    WebSocketManager.prototype.handleScoreboardMessage = function (data, subscribedGameId) {
        var _a, _b;
        return __awaiter(this, void 0, Promise, function () {
            var error_6;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 6, , 7]);
                        // Validate that this scoreboard update is for our subscribed game
                        if (!isScoreboardForSubscribedGame((_b = (_a = data.data) === null || _a === void 0 ? void 0 : _a.scoreboard) === null || _b === void 0 ? void 0 : _b.game_id, subscribedGameId)) {
                            return [2 /*return*/];
                        }
                        if (!this.scoreboardService) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.scoreboardService.processScoreboardUpdate(data, subscribedGameId)];
                    case 1:
                        _c.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        console.warn('ScoreboardService not set in WebSocketManager');
                        _c.label = 3;
                    case 3:
                        if (!this.badgeManager) return [3 /*break*/, 5];
                        return [4 /*yield*/, this.badgeManager.updateBadgeNow()];
                    case 4:
                        _c.sent();
                        _c.label = 5;
                    case 5: return [3 /*break*/, 7];
                    case 6:
                        error_6 = _c.sent();
                        console.error('Error in handleScoreboardMessage:', error_6);
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles play-by-play messages from WebSocket
     * @param {any} data - The play-by-play message data
     * @param {string} subscribedGameId - The subscribed game ID
     */
    WebSocketManager.prototype.handlePlaysMessage = function (data, subscribedGameId) {
        return __awaiter(this, void 0, Promise, function () {
            var gameId, error_7;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        if (!(data.data && data.data.length > 0)) return [3 /*break*/, 2];
                        gameId = data.data[0].gameId;
                        if (subscribedGameId && gameId !== subscribedGameId) {
                            return [2 /*return*/];
                        }
                        // Forward play-by-play data to all subscribers
                        return [4 /*yield*/, messagePublisher.distributeMessage({ action: 'plays', payload: data })];
                    case 1:
                        // Forward play-by-play data to all subscribers
                        _a.sent();
                        return [3 /*break*/, 2];
                    case 2: return [3 /*break*/, 4];
                    case 3:
                        error_7 = _a.sent();
                        console.error('Error in handlePlaysMessage:', error_7);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles play-by-play video update messages from WebSocket
     * @param {any} data - The play-by-play video update message data
     * @param {string} subscribedGameId - The subscribed game ID
     */
    WebSocketManager.prototype.handlePlayByPlayVideoUpdateMessage = function (data, subscribedGameId) {
        return __awaiter(this, void 0, Promise, function () {
            var gameId, error_8;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        // Verify we have video updates to process
                        if (!data.data || data.data.length === 0) {
                            return [2 /*return*/];
                        }
                        gameId = data.gameId || (data.data.data && data.data.data.gameId);
                        // Verify the video update data is for the currently subscribed game
                        if (gameId && gameId !== subscribedGameId) {
                            return [2 /*return*/];
                        }
                        // Forward video update data to all subscribers
                        return [4 /*yield*/, messagePublisher.distributeMessage({ action: 'pbp_video_update', payload: data })];
                    case 1:
                        // Forward video update data to all subscribers
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_8 = _a.sent();
                        console.error('Error in handlePlayByPlayVideoUpdateMessage:', error_8);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles play-by-play win probability update messages from WebSocket
     * @param {any} data - The play-by-play win probability update message data
     * @param {string} subscribedGameId - The subscribed game ID
     */
    WebSocketManager.prototype.handlePlayByPlayWinProbUpdateMessage = function (data, subscribedGameId) {
        return __awaiter(this, void 0, Promise, function () {
            var error_9;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        // Verify the win probability update data is for the currently subscribed game
                        if (data.gameId !== subscribedGameId) {
                            return [2 /*return*/];
                        }
                        // Verify we have win probability updates to process
                        if (!data.data || data.data.length === 0) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, messagePublisher.distributeMessage({ action: 'pbp_winprob_update', payload: data })];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_9 = _a.sent();
                        console.error('Error in handlePlayByPlayWinProbUpdateMessage:', error_9);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Close any existing WebSocket connection
     */
    WebSocketManager.prototype.closeExistingConnection = function () {
        // Clear WebSocket timing state
        perfTracker.clearWebSocketTiming();
        if (this.ws) {
            try {
                // Save reference to gameId before we potentially lose it
                var oldGameId = this.ws.gameId || 'unknown';
                // Store the readyState to verify if it was actually open
                var wasActive = this.ws.readyState === WebSocket.OPEN ||
                    this.ws.readyState === WebSocket.CONNECTING;
                // Close the connection
                this.ws.close();
                // Always set to null regardless of whether close succeeded
                this.ws = null;
            }
            catch (e) {
                console.error('Error closing existing WebSocket:', e);
                // Even if there's an error, reset the ws variable
                this.ws = null;
            }
        }
    };
    /**
     * Set up a keep-alive mechanism to prevent the WebSocket from timing out
     * @param {WebSocket} websocket - The WebSocket to keep alive
     * @returns {number} - The interval ID for the keep-alive mechanism
     */
    WebSocketManager.prototype.keepAlive = function (websocket) {
        var _this = this;
        // Clear any existing keepalive interval
        if (this.keepAliveIntervalId) {
            clearInterval(this.keepAliveIntervalId);
            this.keepAliveIntervalId = null;
        }
        // Store the initial WebSocket and its gameId for reference
        var initialWSGameId = (websocket === null || websocket === void 0 ? void 0 : websocket.gameId) || 'unknown';
        // Reference to the actual WebSocket to use in interval
        var wsRef = websocket;
        var keepAliveIntervalId = setInterval(function () {
            // Check if the WebSocket reference is still valid and open
            if (wsRef && wsRef.readyState === WebSocket.OPEN) {
                try {
                    // Changed from 'keepalive' to JSON string to avoid parsing issues
                    wsRef.send(JSON.stringify({ type: 'keepalive' }));
                }
                catch (error) {
                    console.error('Error sending keepalive:', error);
                    // If send fails, clear interval and null the reference
                    clearInterval(keepAliveIntervalId);
                    _this.keepAliveIntervalId = null;
                    wsRef = null;
                }
            }
            else {
                // Either the WebSocket is null or not in OPEN state
                clearInterval(keepAliveIntervalId);
                _this.keepAliveIntervalId = null;
                wsRef = null;
            }
            // Also check global WebSocket - if our stored one is null but the ref still exists, we should stop
            if (!_this.ws && wsRef) {
                clearInterval(keepAliveIntervalId);
                _this.keepAliveIntervalId = null;
                wsRef = null;
            }
        }, 
        // Set the interval to 20 seconds to prevent the service worker from becoming inactive.
        20 * 1000);
        // Store the interval ID for later reference
        this.keepAliveIntervalId = keepAliveIntervalId;
        // Return the interval ID to allow for manual clearing if needed
        return keepAliveIntervalId;
    };
    /**
     * Send a message through the WebSocket
     * @param {any} message - The message to send
     * @returns {boolean} - Whether the message was sent successfully
     */
    WebSocketManager.prototype.sendMessage = function (message) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            try {
                var messageString = typeof message === 'string' ? message : JSON.stringify(message);
                this.ws.send(messageString);
                return true;
            }
            catch (error) {
                console.error('Error sending WebSocket message:', error);
                return false;
            }
        }
        else {
            console.warn('Cannot send message - WebSocket is not open');
            return false;
        }
    };
    return WebSocketManager;
}());
export { WebSocketManager };
