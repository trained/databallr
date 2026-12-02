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
import { storageUtils } from '../../lib/utils';
import messagePublisher from '../../utils/MessageUtils';
import { gameInitCache } from '../../cache/GameInitCache';
import { fetchEventsForDateCached } from '../../lib/api';
/**
 * Routes messages to appropriate handlers based on action type
 */
var MessageRouter = /** @class */ (function () {
    function MessageRouter(subscriptionManager, scoreboardService, webSocketManager, badgeManager) {
        this.subscriptionManager = subscriptionManager;
        this.scoreboardService = scoreboardService;
        this.webSocketManager = webSocketManager;
        this.badgeManager = badgeManager;
    }
    /**
     * Routes a message to the appropriate handler
     * @param {any} request - The message request
     * @param {any} sender - The sender of the message
     * @param {function} sendResponse - Function to send a response
     * @returns {boolean} - Whether the message was handled asynchronously
     */
    MessageRouter.prototype.routeMessage = function (request, sender, sendResponse) {
        var _a;
        return __awaiter(this, void 0, Promise, function () {
            var error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 19, , 20]);
                        if (!(request.action === 'subscribe')) return [3 /*break*/, 4];
                        return [4 /*yield*/, this.subscriptionManager.handleSubscribe(request)];
                    case 1:
                        _b.sent();
                        if (!((_a = request.event) === null || _a === void 0 ? void 0 : _a.start_time)) return [3 /*break*/, 3];
                        return [4 /*yield*/, this.badgeManager.handleGameSubscription(request.gameId, request.event.start_time)];
                    case 2:
                        _b.sent();
                        _b.label = 3;
                    case 3:
                        sendResponse({ success: true });
                        return [2 /*return*/, true];
                    case 4:
                        if (!(request.action === 'unsubscribe')) return [3 /*break*/, 7];
                        return [4 /*yield*/, this.subscriptionManager.handleUnsubscribe(request)];
                    case 5:
                        _b.sent();
                        // Update badge when user unsubscribes - show next available game
                        return [4 /*yield*/, this.badgeManager.updateBadgeNow(true)];
                    case 6:
                        // Update badge when user unsubscribes - show next available game
                        _b.sent();
                        sendResponse({ success: true });
                        return [2 /*return*/, true];
                    case 7:
                        if (!(request.action === 'side_panel_mode')) return [3 /*break*/, 9];
                        return [4 /*yield*/, this.subscriptionManager.handleSidePanelMode(request)];
                    case 8:
                        _b.sent();
                        sendResponse({ success: true });
                        return [2 /*return*/, true];
                    case 9:
                        if (!(request.action === 'render_video_player')) return [3 /*break*/, 11];
                        console.log('Background script received render_video_player action:', request);
                        return [4 /*yield*/, messagePublisher.distributeMessage({
                                action: 'render_video_player',
                                gameId: request.gameId,
                            })];
                    case 10:
                        _b.sent();
                        sendResponse({ success: true });
                        return [2 /*return*/, true];
                    case 11:
                        if (!(request.action === 'generate_game_summary')) return [3 /*break*/, 13];
                        return [4 /*yield*/, this.handleGameSummaryRequest(request)];
                    case 12:
                        _b.sent();
                        sendResponse({ success: true });
                        return [2 /*return*/, true];
                    case 13:
                        if (!(request.action === 'content_ready')) return [3 /*break*/, 15];
                        return [4 /*yield*/, this.handleContentReady(request, sender)];
                    case 14:
                        _b.sent();
                        sendResponse({ success: true });
                        return [2 /*return*/, true];
                    case 15:
                        if (request.action === 'forward_to_sidepanel') {
                            console.log('Background received forward_to_sidepanel request:', request.originalAction);
                            // Forward the original action to the side panel
                            chrome.runtime.sendMessage({
                                action: request.originalAction,
                                payload: request.payload
                            }).catch(function (error) {
                                var _a;
                                // Silently ignore "Receiving end does not exist" - side panel may not be open
                                if (!((_a = error.message) === null || _a === void 0 ? void 0 : _a.includes('Receiving end does not exist'))) {
                                    console.error('Error forwarding to side panel:', error);
                                }
                            });
                            console.log('Forwarded message to side panel:', request.originalAction);
                            sendResponse({ success: true });
                            return [2 /*return*/, true];
                        }
                        if (request.action === 'api_proxy') {
                            console.log('Ignoring api_proxy request in router, handled by api-proxy');
                            return [2 /*return*/, true];
                        }
                        if (request.action === 'preload_games') {
                            // Fire and forget - don't await, respond immediately
                            this.handlePreloadGames();
                        }
                        if (!(request.action === 'open_sidepanel')) return [3 /*break*/, 18];
                        if (!request.gameId) return [3 /*break*/, 17];
                        return [4 /*yield*/, storageUtils.set('pendingGameId', request.gameId)];
                    case 16:
                        _b.sent();
                        console.log('[MessageRouter] Stored pendingGameId for auto-connect:', request.gameId);
                        _b.label = 17;
                    case 17:
                        chrome.windows.getCurrent(function (w) { return chrome.sidePanel.open({ windowId: w.id }); });
                        sendResponse({ success: true });
                        return [2 /*return*/, true];
                    case 18:
                        // If we reach here, we don't know how to handle this message
                        sendResponse({ success: false, error: 'Unknown action type' });
                        return [2 /*return*/, false]; // Message was not handled asynchronously
                    case 19:
                        error_1 = _b.sent();
                        // Send error response
                        console.error('Error handling message:', error_1);
                        sendResponse({
                            success: false,
                            error: (error_1 instanceof Error) ? error_1.message : 'Unknown error'
                        });
                        return [2 /*return*/, true];
                    case 20: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles a game summary generation request
     * @param {any} request - The game summary request
     */
    MessageRouter.prototype.handleGameSummaryRequest = function (request) {
        return __awaiter(this, void 0, Promise, function () {
            var storageError_1, subscribedGame, activeWebsocketGameId, getGameError_1, getWsIdError_1, gameId_1, ws, error_2, msgError_1, newWs, error_3, msgError_2, ws, storageError_2, msgError_3, error_4, msgError_4, error_5, msgError_5;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 43, , 48]);
                        console.log('Background script received generate_game_summary action:', request);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, storageUtils.set('lastSummaryRequestTime', Date.now())];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        storageError_1 = _a.sent();
                        console.error('Error storing summary request timestamp:', storageError_1);
                        return [3 /*break*/, 4];
                    case 4:
                        subscribedGame = void 0;
                        activeWebsocketGameId = void 0;
                        _a.label = 5;
                    case 5:
                        _a.trys.push([5, 7, , 8]);
                        return [4 /*yield*/, storageUtils.getCurrentSubscribedGame()];
                    case 6:
                        subscribedGame = _a.sent();
                        console.log('Current subscribed game from storage:', subscribedGame);
                        return [3 /*break*/, 8];
                    case 7:
                        getGameError_1 = _a.sent();
                        console.error('Error getting subscribed game:', getGameError_1);
                        subscribedGame = null;
                        return [3 /*break*/, 8];
                    case 8:
                        _a.trys.push([8, 10, , 11]);
                        return [4 /*yield*/, storageUtils.get('activeWebsocketGameId')];
                    case 9:
                        activeWebsocketGameId = _a.sent();
                        console.log('Active WebSocket gameId from storage:', activeWebsocketGameId);
                        return [3 /*break*/, 11];
                    case 10:
                        getWsIdError_1 = _a.sent();
                        console.error('Error getting active WebSocket gameId:', getWsIdError_1);
                        activeWebsocketGameId = null;
                        return [3 /*break*/, 11];
                    case 11:
                        if (!(subscribedGame || activeWebsocketGameId)) return [3 /*break*/, 29];
                        gameId_1 = subscribedGame
                            ? subscribedGame.gameId
                            : activeWebsocketGameId;
                        console.log("Generating game summary for game ".concat(gameId_1));
                        ws = void 0;
                        try {
                            ws = this.webSocketManager.getWebSocket();
                        }
                        catch (getWsError) {
                            console.error('Error getting WebSocket:', getWsError);
                            ws = null;
                        }
                        if (!(ws && ws.readyState === WebSocket.OPEN)) return [3 /*break*/, 20];
                        console.log('Active WebSocket connection found, sending summary request');
                        _a.label = 12;
                    case 12:
                        _a.trys.push([12, 14, , 19]);
                        // Send the on-demand-summary action to the websocket
                        this.webSocketManager.sendMessage({
                            action: 'on-demand-summary',
                            data: {
                                gameId: gameId_1,
                            },
                        });
                        // Notify user that the request is being processed
                        return [4 /*yield*/, messagePublisher.distributeMessage({
                                action: 'summary_requesting',
                                message: 'Requesting game summary...',
                            })];
                    case 13:
                        // Notify user that the request is being processed
                        _a.sent();
                        return [3 /*break*/, 19];
                    case 14:
                        error_2 = _a.sent();
                        console.error('Error sending summary request:', error_2);
                        _a.label = 15;
                    case 15:
                        _a.trys.push([15, 17, , 18]);
                        return [4 /*yield*/, messagePublisher.distributeMessage({
                                action: 'summary_error',
                                error: 'Error sending summary request: ' + error_2.message,
                            })];
                    case 16:
                        _a.sent();
                        return [3 /*break*/, 18];
                    case 17:
                        msgError_1 = _a.sent();
                        console.error('Error sending error message:', msgError_1);
                        return [3 /*break*/, 18];
                    case 18: return [3 /*break*/, 19];
                    case 19: return [3 /*break*/, 28];
                    case 20:
                        // Try to reconnect the websocket if it's closed or doesn't exist
                        console.log('No active WebSocket connection, attempting to reconnect');
                        _a.label = 21;
                    case 21:
                        _a.trys.push([21, 23, , 28]);
                        return [4 /*yield*/, this.webSocketManager.setupWebSocket(gameId_1)];
                    case 22:
                        newWs = _a.sent();
                        if (!newWs) return [3 /*break*/, 28];
                        // Set up event handlers for the new WebSocket
                        newWs.onopen = function () {
                            try {
                                console.log('WebSocket reconnected, sending summary request');
                                _this.webSocketManager.sendMessage({
                                    action: 'on-demand-summary',
                                    data: {
                                        gameId: gameId_1,
                                    },
                                });
                                // Use messagePublisher in async context
                                (function () { return __awaiter(_this, void 0, void 0, function () {
                                    var msgError_6;
                                    return __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0:
                                                _a.trys.push([0, 2, , 3]);
                                                return [4 /*yield*/, messagePublisher.distributeMessage({
                                                        action: 'summary_requesting',
                                                        message: 'Requesting game summary...',
                                                    })];
                                            case 1:
                                                _a.sent();
                                                return [3 /*break*/, 3];
                                            case 2:
                                                msgError_6 = _a.sent();
                                                console.error('Error sending requesting message:', msgError_6);
                                                return [3 /*break*/, 3];
                                            case 3: return [2 /*return*/];
                                        }
                                    });
                                }); })();
                            }
                            catch (error) {
                                console.error('Error in WebSocket open handler:', error);
                            }
                        };
                        // Handle connection error
                        newWs.onerror = function (error) {
                            console.error('Error reconnecting WebSocket:', error);
                            // Use messagePublisher in async context
                            (function () { return __awaiter(_this, void 0, void 0, function () {
                                var msgError_7;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            _a.trys.push([0, 2, , 3]);
                                            return [4 /*yield*/, messagePublisher.distributeMessage({
                                                    action: 'summary_error',
                                                    error: 'Failed to connect to game server. Please try again.',
                                                })];
                                        case 1:
                                            _a.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            msgError_7 = _a.sent();
                                            console.error('Error sending error message:', msgError_7);
                                            return [3 /*break*/, 3];
                                        case 3: return [2 /*return*/];
                                    }
                                });
                            }); })();
                        };
                        return [3 /*break*/, 28];
                    case 23:
                        error_3 = _a.sent();
                        console.error('Failed to reconnect WebSocket:', error_3);
                        _a.label = 24;
                    case 24:
                        _a.trys.push([24, 26, , 27]);
                        return [4 /*yield*/, messagePublisher.distributeMessage({
                                action: 'summary_error',
                                error: 'Cannot connect to game server: ' + error_3.message,
                            })];
                    case 25:
                        _a.sent();
                        return [3 /*break*/, 27];
                    case 26:
                        msgError_2 = _a.sent();
                        console.error('Error sending error message:', msgError_2);
                        return [3 /*break*/, 27];
                    case 27: return [3 /*break*/, 28];
                    case 28: return [3 /*break*/, 42];
                    case 29:
                        console.error('No subscribed game or active WebSocket found');
                        ws = void 0;
                        try {
                            ws = this.webSocketManager.getWebSocket();
                        }
                        catch (getWsError) {
                            console.error('Error getting WebSocket:', getWsError);
                            ws = null;
                        }
                        if (!ws) return [3 /*break*/, 39];
                        console.log('WebSocket exists but no game data found. WebSocket state:', ws.readyState);
                        if (!ws.gameId) return [3 /*break*/, 39];
                        console.log("Found gameId ".concat(ws.gameId, " on WebSocket object, using it"));
                        _a.label = 30;
                    case 30:
                        _a.trys.push([30, 38, , 39]);
                        this.webSocketManager.sendMessage({
                            action: 'on-demand-summary',
                            data: {
                                gameId: ws.gameId,
                            },
                        });
                        _a.label = 31;
                    case 31:
                        _a.trys.push([31, 33, , 34]);
                        return [4 /*yield*/, storageUtils.set('activeWebsocketGameId', ws.gameId)];
                    case 32:
                        _a.sent();
                        return [3 /*break*/, 34];
                    case 33:
                        storageError_2 = _a.sent();
                        console.error('Error storing activeWebsocketGameId:', storageError_2);
                        return [3 /*break*/, 34];
                    case 34:
                        _a.trys.push([34, 36, , 37]);
                        return [4 /*yield*/, messagePublisher.distributeMessage({
                                action: 'summary_requesting',
                                message: 'Requesting game summary...',
                            })];
                    case 35:
                        _a.sent();
                        return [3 /*break*/, 37];
                    case 36:
                        msgError_3 = _a.sent();
                        console.error('Error sending requesting message:', msgError_3);
                        return [3 /*break*/, 37];
                    case 37: return [2 /*return*/]; // Early return since we're handling it
                    case 38:
                        error_4 = _a.sent();
                        console.error('Error sending summary request with websocket gameId:', error_4);
                        return [3 /*break*/, 39];
                    case 39:
                        _a.trys.push([39, 41, , 42]);
                        return [4 /*yield*/, messagePublisher.distributeMessage({
                                action: 'summary_error',
                                error: 'No subscribed game found. Please subscribe to a game before generating a summary.',
                            })];
                    case 40:
                        _a.sent();
                        return [3 /*break*/, 42];
                    case 41:
                        msgError_4 = _a.sent();
                        console.error('Error sending error message:', msgError_4);
                        return [3 /*break*/, 42];
                    case 42: return [3 /*break*/, 48];
                    case 43:
                        error_5 = _a.sent();
                        console.error('Uncaught error in handleGameSummaryRequest:', error_5);
                        _a.label = 44;
                    case 44:
                        _a.trys.push([44, 46, , 47]);
                        return [4 /*yield*/, messagePublisher.distributeMessage({
                                action: 'summary_error',
                                error: 'An unexpected error occurred while generating the game summary. Please try again.',
                            })];
                    case 45:
                        _a.sent();
                        return [3 /*break*/, 47];
                    case 46:
                        msgError_5 = _a.sent();
                        console.error('Error sending error message:', msgError_5);
                        return [3 /*break*/, 47];
                    case 47: return [3 /*break*/, 48];
                    case 48: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles content ready messages from content scripts
     * @param {any} request - The content ready request
     * @param {any} sender - The sender of the message
     */
    MessageRouter.prototype.handleContentReady = function (request, sender) {
        return __awaiter(this, void 0, Promise, function () {
            var subscribedGame, gameId, eventData, tabId, subscriptionMode;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.log('Background script received content_ready action:', request);
                        return [4 /*yield*/, storageUtils.getCurrentSubscribedGame()];
                    case 1:
                        subscribedGame = _a.sent();
                        if (!subscribedGame) return [3 /*break*/, 3];
                        gameId = subscribedGame.gameId, eventData = subscribedGame.eventData, tabId = subscribedGame.tabId;
                        console.log("Restoring subscription for game ".concat(gameId, " with event:"), eventData);
                        return [4 /*yield*/, storageUtils.get('subscriptionMode')];
                    case 2:
                        subscriptionMode = _a.sent();
                        console.log("Current subscription mode: ".concat(subscriptionMode || 'overlay (default)'));
                        // Only restore the subscription on the same tab that originally subscribed
                        // or if the current tab matches the expected tabId
                        if (sender.tab.id === tabId) {
                            console.log("Current tab (".concat(sender.tab.id, ") matches subscribed tab (").concat(tabId, "), restoring UI"));
                            // If in side panel mode, we don't need to restore the overlay UI in the content script
                            if (subscriptionMode === 'sidepanel') {
                                console.log('Not restoring overlay UI - this is Side Panel Mode');
                                return [2 /*return*/];
                            }
                            // Re-send the "subscribe" action for this game
                            chrome.tabs.sendMessage(sender.tab.id, {
                                action: 'subscribe',
                                event: eventData,
                                gameId: gameId,
                            }).catch(function (error) {
                                var _a;
                                // Silently ignore "Receiving end does not exist" - content script may not be ready
                                if (!((_a = error.message) === null || _a === void 0 ? void 0 : _a.includes('Receiving end does not exist'))) {
                                    console.error('Error sending subscribe to content script:', error);
                                }
                            });
                        }
                        else {
                            console.log("Current tab (".concat(sender.tab.id, ") does not match subscribed tab (").concat(tabId, "), not restoring UI"));
                        }
                        _a.label = 3;
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles pre-loading game data for today and yesterday (fire and forget)
     */
    MessageRouter.prototype.handlePreloadGames = function () {
        return __awaiter(this, void 0, Promise, function () {
            var startTime, today, t1, todayEvents, t2, yesterday, t3, yesterdayEvents, t4, error_6;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        startTime = performance.now();
                        console.log('[Preload] Starting...');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 8, , 9]);
                        today = new Date();
                        t1 = performance.now();
                        return [4 /*yield*/, fetchEventsForDateCached(today)];
                    case 2:
                        todayEvents = (_a.sent()) || [];
                        console.log("[Preload] Today events fetched in ".concat((performance.now() - t1).toFixed(0), "ms (").concat(todayEvents.length, " games)"));
                        if (!(todayEvents.length > 0)) return [3 /*break*/, 4];
                        t2 = performance.now();
                        return [4 /*yield*/, gameInitCache.preloadGames(todayEvents)];
                    case 3:
                        _a.sent();
                        console.log("[Preload] Today cache filled in ".concat((performance.now() - t2).toFixed(0), "ms"));
                        _a.label = 4;
                    case 4:
                        yesterday = new Date(today);
                        yesterday.setDate(yesterday.getDate() - 1);
                        t3 = performance.now();
                        return [4 /*yield*/, fetchEventsForDateCached(yesterday)];
                    case 5:
                        yesterdayEvents = (_a.sent()) || [];
                        console.log("[Preload] Yesterday events fetched in ".concat((performance.now() - t3).toFixed(0), "ms (").concat(yesterdayEvents.length, " games)"));
                        if (!(yesterdayEvents.length > 0)) return [3 /*break*/, 7];
                        t4 = performance.now();
                        return [4 /*yield*/, gameInitCache.preloadGames(yesterdayEvents)];
                    case 6:
                        _a.sent();
                        console.log("[Preload] Yesterday cache filled in ".concat((performance.now() - t4).toFixed(0), "ms"));
                        _a.label = 7;
                    case 7:
                        console.log("[Preload] TOTAL: ".concat((performance.now() - startTime).toFixed(0), "ms"));
                        return [3 /*break*/, 9];
                    case 8:
                        error_6 = _a.sent();
                        console.error("[Preload] Error after ".concat((performance.now() - startTime).toFixed(0), "ms:"), error_6);
                        return [3 /*break*/, 9];
                    case 9: return [2 /*return*/];
                }
            });
        });
    };
    return MessageRouter;
}());
export { MessageRouter };
