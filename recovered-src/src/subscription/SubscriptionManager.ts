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
import { perfTracker } from '@/lib/performanceTracker';
/**
 * Manages game subscriptions and related operations
 */
var SubscriptionManager = /** @class */ (function () {
    function SubscriptionManager(webSocketManager, gameDataHandler) {
        this.webSocketManager = webSocketManager;
        this.gameDataHandler = gameDataHandler;
    }
    /**
     * Internal implementation for handling subscription
     */
    SubscriptionManager.prototype.handleSubscribeImpl = function (request) {
        return __awaiter(this, void 0, Promise, function () {
            var event, gameId, title, start_time, game_data, type, status, eventGameId, _a, home, away, homeAbv, awayAbv, gameDate, currentGame, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        console.log('Background script received subscribe action:', request);
                        event = request.event, gameId = request.gameId;
                        title = event.title, start_time = event.start_time, game_data = event.game_data, type = event.type, status = event.status;
                        eventGameId = gameId || game_data.game_id;
                        _a = game_data.team, home = _a.home, away = _a.away;
                        homeAbv = home.team_abbreviation;
                        awayAbv = away.team_abbreviation;
                        gameDate = event.date;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 8, , 10]);
                        return [4 /*yield*/, storageUtils.getCurrentSubscribedGame()];
                    case 2:
                        currentGame = _b.sent();
                        if (!(currentGame && currentGame.gameId !== eventGameId)) return [3 /*break*/, 4];
                        console.log("Switching from game ".concat(currentGame.gameId, " to ").concat(eventGameId));
                        // Send unsubscribe action to clear previous game data
                        return [4 /*yield*/, messagePublisher.distributeMessage({
                                action: 'unsubscribe',
                                gameId: currentGame.gameId,
                            })];
                    case 3:
                        // Send unsubscribe action to clear previous game data
                        _b.sent();
                        // Since we're switching games, make sure we close any existing websocket connection
                        this.webSocketManager.closeExistingConnection();
                        _b.label = 4;
                    case 4: return [4 /*yield*/, this.storeAndBroadcastSubscribe(event, eventGameId)];
                    case 5:
                        _b.sent();
                        return [4 /*yield*/, this.gameDataHandler.handleInitialData(eventGameId, gameDate, homeAbv, awayAbv, event)];
                    case 6:
                        _b.sent();
                        // Wait for setupWebSocket to complete - it might need to check the current subscription
                        return [4 /*yield*/, this.webSocketManager.setupWebSocket(eventGameId)];
                    case 7:
                        // Wait for setupWebSocket to complete - it might need to check the current subscription
                        _b.sent();
                        return [3 /*break*/, 10];
                    case 8:
                        error_1 = _b.sent();
                        console.error('Error fetching initial data:', error_1);
                        // Send an error message to the content script
                        return [4 /*yield*/, messagePublisher.distributeMessage({
                                action: 'initialDataError',
                                error: error_1.message,
                                gameId: eventGameId,
                            })];
                    case 9:
                        // Send an error message to the content script
                        _b.sent();
                        return [3 /*break*/, 10];
                    case 10: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles a subscription request for a game
     * @param {any} request - The subscription request
     */
    SubscriptionManager.prototype.handleSubscribe = function (request) {
        var _a;
        return __awaiter(this, void 0, Promise, function () {
            var event, gameId, eventGameId;
            var _this = this;
            return __generator(this, function (_b) {
                event = request.event, gameId = request.gameId;
                eventGameId = gameId || ((_a = event === null || event === void 0 ? void 0 : event.game_data) === null || _a === void 0 ? void 0 : _a.game_id);
                return [2 /*return*/, perfTracker.measure('game_subscribe_total', function () { return _this.handleSubscribeImpl(request); }, { game_id: eventGameId })];
            });
        });
    };
    /**
     * Handles an unsubscribe request for a game
     * @param {any} request - The unsubscribe request
     */
    SubscriptionManager.prototype.handleUnsubscribe = function (request) {
        return __awaiter(this, void 0, Promise, function () {
            var gameId, reason, url, tabId, subscribedGame, subscribedTabId, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        gameId = request.gameId, reason = request.reason, url = request.url, tabId = request.tabId;
                        // Log more detailed information about the unsubscribe request
                        if (reason) {
                            console.log("Unsubscribe request received due to: ".concat(reason).concat(url ? " from URL: ".concat(url) : ''));
                        }
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 11, , 12]);
                        return [4 /*yield*/, storageUtils.getCurrentSubscribedGame()];
                    case 2:
                        subscribedGame = _a.sent();
                        subscribedTabId = subscribedGame === null || subscribedGame === void 0 ? void 0 : subscribedGame.tabId;
                        // For refresh/reload events coming from background script, check if the tab matches
                        if (reason === 'REFRESH' && request.sourceTabId && subscribedTabId) {
                            if (request.sourceTabId !== subscribedTabId) {
                                console.log("Ignoring REFRESH unsubscribe from non-subscribed tab (".concat(request.sourceTabId, " vs ").concat(subscribedTabId, ")"));
                                return [2 /*return*/];
                            }
                        }
                        // Broadcast a message to remove the overlay
                        return [4 /*yield*/, messagePublisher.distributeMessage({ action: 'unsubscribe', gameId: gameId })];
                    case 3:
                        // Broadcast a message to remove the overlay
                        _a.sent();
                        // Close any WebSocket connection
                        this.webSocketManager.closeExistingConnection();
                        if (!gameId) return [3 /*break*/, 5];
                        return [4 /*yield*/, storageUtils.unsubscribeFromGame(gameId)];
                    case 4:
                        _a.sent();
                        console.log("Unsubscribed from specific game: ".concat(gameId));
                        return [3 /*break*/, 7];
                    case 5: 
                    // If no gameId specified, unsubscribe from all games (legacy behavior)
                    return [4 /*yield*/, storageUtils.unsubscribeFromAll()];
                    case 6:
                        // If no gameId specified, unsubscribe from all games (legacy behavior)
                        _a.sent();
                        console.log('Unsubscribed from all games (no specific gameId provided)');
                        _a.label = 7;
                    case 7: 
                    // Also remove the activeWebsocketGameId and subscription mode from storage
                    return [4 /*yield*/, storageUtils.remove('activeWebsocketGameId')];
                    case 8:
                        // Also remove the activeWebsocketGameId and subscription mode from storage
                        _a.sent();
                        return [4 /*yield*/, storageUtils.remove('subscriptionMode')];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, Promise.all([
                                storageUtils.set('subscribed', false),
                                storageUtils.set('currentEvent', null),
                                storageUtils.set('boxScore', null),
                                storageUtils.set('homeRoster', null),
                                storageUtils.set('awayRoster', null),
                                storageUtils.set('homeAdvancedStats', null),
                                storageUtils.set('awayAdvancedStats', null),
                                storageUtils.set('teamStats', null),
                                storageUtils.set('scoreboard', null),
                                storageUtils.set('scoreboardForGame', null),
                                storageUtils.set('recentGameSummary', null),
                            ])];
                    case 10:
                        _a.sent();
                        console.log('Successfully unsubscribed and removed websocket data');
                        return [3 /*break*/, 12];
                    case 11:
                        error_2 = _a.sent();
                        console.error('Error during unsubscribe process:', error_2);
                        return [3 /*break*/, 12];
                    case 12: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Stores the subscription in storage and broadcasts it to clients
     * @param {any} event - The event data
     * @param {string} gameId - The game ID
     */
    SubscriptionManager.prototype.storeAndBroadcastSubscribe = function (event, gameId) {
        return __awaiter(this, void 0, Promise, function () {
            var subscribedGame, error_3, sendError_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 5, , 10]);
                        // Set mode to overlay for regular subscriptions
                        return [4 /*yield*/, storageUtils.set('subscriptionMode', 'overlay')];
                    case 1:
                        // Set mode to overlay for regular subscriptions
                        _a.sent();
                        // Store the subscription using our helper method
                        return [4 /*yield*/, storageUtils.subscribeToGame(gameId, event)];
                    case 2:
                        // Store the subscription using our helper method
                        _a.sent();
                        return [4 /*yield*/, storageUtils.getCurrentSubscribedGame()];
                    case 3:
                        subscribedGame = _a.sent();
                        console.log('After subscribing, subscription status:', subscribedGame);
                        console.log("Sending 'subscribe' message to content scripts with event:", event);
                        // Send 'subscribe' message to render BoxScore with loading state
                        return [4 /*yield*/, messagePublisher.distributeMessage({ action: 'subscribe', event: event, gameId: gameId })];
                    case 4:
                        // Send 'subscribe' message to render BoxScore with loading state
                        _a.sent();
                        return [3 /*break*/, 10];
                    case 5:
                        error_3 = _a.sent();
                        console.error('Error during subscription storage and broadcast:', error_3);
                        _a.label = 6;
                    case 6:
                        _a.trys.push([6, 8, , 9]);
                        return [4 /*yield*/, messagePublisher.distributeMessage({
                                action: 'subscribeError',
                                error: error_3.message,
                                gameId: gameId
                            })];
                    case 7:
                        _a.sent();
                        return [3 /*break*/, 9];
                    case 8:
                        sendError_1 = _a.sent();
                        console.error('Failed to send error message to content scripts:', sendError_1);
                        return [3 /*break*/, 9];
                    case 9: return [3 /*break*/, 10];
                    case 10: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Handles the side panel mode request
     * @param {any} request - The side panel mode request
     */
    SubscriptionManager.prototype.handleSidePanelMode = function (request) {
        return __awaiter(this, void 0, Promise, function () {
            var event, gameId, preSelectedPlayerId, initial_data, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        console.log('Background script received side_panel_mode action:', request);
                        event = request.event, gameId = request.gameId, preSelectedPlayerId = request.preSelectedPlayerId;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 6, , 7]);
                        // Store the game data with a flag indicating side panel mode
                        return [4 /*yield*/, storageUtils.set('subscriptionMode', 'sidepanel')];
                    case 2:
                        // Store the game data with a flag indicating side panel mode
                        _a.sent();
                        return [4 /*yield*/, storageUtils.subscribeToGame(gameId, event)];
                    case 3:
                        _a.sent();
                        // Send a message to notify the side panel to start loading
                        try {
                            console.log('[SidePanelMode] Forwarding to side panel with preSelectedPlayerId:', preSelectedPlayerId);
                            chrome.runtime.sendMessage({
                                action: 'side_panel_mode',
                                gameId: gameId,
                                event: event,
                                preSelectedPlayerId: preSelectedPlayerId
                            });
                        }
                        catch (sendError) {
                            console.error('Error sending side_panel_mode message:', sendError);
                            // Continue execution as this is not critical
                        }
                        // Fetch initial data
                        console.log('[SidePanelMode] Fetching initial data for game:', gameId);
                        return [4 /*yield*/, this.gameDataHandler.handleInitialData(gameId, event.date, event.game_data.team.home.team_abbreviation, event.game_data.team.away.team_abbreviation, event)];
                    case 4:
                        initial_data = _a.sent();
                        console.log('[SidePanelMode] Initial data fetched:', {
                            hasBoxscore: !!(initial_data === null || initial_data === void 0 ? void 0 : initial_data.boxscore),
                            hasScoreboard: !!(initial_data === null || initial_data === void 0 ? void 0 : initial_data.scoreboard),
                            hasTeamStats: !!(initial_data === null || initial_data === void 0 ? void 0 : initial_data.teamStats),
                            hasRosters: !!((initial_data === null || initial_data === void 0 ? void 0 : initial_data.homeRoster) && (initial_data === null || initial_data === void 0 ? void 0 : initial_data.awayRoster)),
                        });
                        // Set up WebSocket
                        console.log('[SidePanelMode] Setting up WebSocket...');
                        return [4 /*yield*/, this.webSocketManager.setupWebSocket(gameId)];
                    case 5:
                        _a.sent();
                        console.log('[SidePanelMode] WebSocket setup complete');
                        // Send a message to notify the side panel about the connected game with the initial data
                        try {
                            console.log('[SidePanelMode] Sending sidepanel_connect message');
                            chrome.runtime.sendMessage({
                                action: 'sidepanel_connect',
                                gameId: gameId,
                                event: event,
                                initial_data: initial_data
                            });
                            console.log('[SidePanelMode] sidepanel_connect message sent successfully');
                        }
                        catch (sendError) {
                            console.error('[SidePanelMode] Error sending sidepanel_connect message:', sendError);
                        }
                        return [3 /*break*/, 7];
                    case 6:
                        error_4 = _a.sent();
                        console.error('[SidePanelMode] Error handling side panel mode:', error_4);
                        // Let the side panel retry data loading directly if background setup fails.
                        try {
                            chrome.runtime.sendMessage({
                                action: 'sidepanel_connect',
                                gameId: gameId,
                                event: event,
                                initial_data: null,
                                error: error_4.message
                            });
                        }
                        catch (sendError) {
                            console.error('Error sending error message to side panel:', sendError);
                        }
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    return SubscriptionManager;
}());
export { SubscriptionManager };
