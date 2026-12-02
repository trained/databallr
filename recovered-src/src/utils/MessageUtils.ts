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
/**
 * MessagePublisher handles all message distribution in the extension,
 * with awareness of different contexts (content script, side panel) and subscription modes.
 */
var MessagePublisher = /** @class */ (function () {
    function MessagePublisher() {
        this.messageQueue = new Map();
        this.subscribers = new Map();
    }
    /**
     * Registers a callback for a specific topic/action
     * @param topic - The message topic to subscribe to
     * @param callback - Function to call when a message is received
     * @returns Unsubscribe function
     */
    MessagePublisher.prototype.subscribe = function (topic, callback) {
        var _this = this;
        var _a;
        if (!this.subscribers.has(topic)) {
            this.subscribers.set(topic, new Set());
        }
        (_a = this.subscribers.get(topic)) === null || _a === void 0 ? void 0 : _a.add(callback);
        return function () { return _this.unsubscribe(topic, callback); };
    };
    /**
     * Removes a subscription for a specific topic
     * @param topic - The message topic
     * @param callback - The callback to remove
     */
    MessagePublisher.prototype.unsubscribe = function (topic, callback) {
        var topicSubscribers = this.subscribers.get(topic);
        if (topicSubscribers) {
            topicSubscribers.delete(callback);
        }
    };
    /**
     * Publishes a message to all in-memory subscribers of a topic
     * @param topic - The message topic
     * @param payload - The message payload
     */
    MessagePublisher.prototype.publish = function (topic, payload) {
        var topicSubscribers = this.subscribers.get(topic);
        if (topicSubscribers) {
            topicSubscribers.forEach(function (callback) { return callback(payload); });
        }
    };
    /**
     * Distributes a message to appropriate contexts based on subscription mode
     * This is the main entry point for all message distribution
     * @param message - The message to distribute
     */
    MessagePublisher.prototype.distributeMessage = function (message) {
        return __awaiter(this, void 0, Promise, function () {
            var subscriptionMode, subscribedGame, alwaysBroadcastActions;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, storageUtils.get('subscriptionMode')];
                    case 1:
                        subscriptionMode = _a.sent();
                        return [4 /*yield*/, storageUtils.getCurrentSubscribedGame()];
                    case 2:
                        subscribedGame = _a.sent();
                        // Always publish to in-memory subscribers
                        this.publish('broadcast', message);
                        if (message.action) {
                            this.publish(message.action, message);
                        }
                        // Content script delivery (overlay mode)
                        if (subscriptionMode === 'overlay' || !subscriptionMode) {
                            if (subscribedGame === null || subscribedGame === void 0 ? void 0 : subscribedGame.tabId) {
                                this.sendOrQueueMessage(subscribedGame.tabId, message);
                            }
                            else {
                                this.sendToActiveTab(message);
                            }
                        }
                        // Side panel delivery (sidepanel mode)
                        if (subscriptionMode === 'sidepanel') {
                            chrome.runtime.sendMessage(message)
                                .catch(function (error) {
                                console.warn('Error sending message to side panel:', error);
                                _this.queueMessage('sidepanel', message);
                            });
                        }
                        alwaysBroadcastActions = ['summary_update', 'notification'];
                        if (alwaysBroadcastActions.includes(message.action)) {
                            if (subscriptionMode === 'sidepanel' && (subscribedGame === null || subscribedGame === void 0 ? void 0 : subscribedGame.tabId)) {
                                this.sendOrQueueMessage(subscribedGame.tabId, message);
                            }
                            else if (subscriptionMode === 'overlay') {
                                chrome.runtime.sendMessage(message).catch(function () {
                                    _this.queueMessage('sidepanel', message);
                                });
                            }
                        }
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Sends a message to a tab, queuing it if delivery fails
     * @param tabId - The ID of the tab to send the message to
     * @param msg - The message to send
     */
    MessagePublisher.prototype.sendOrQueueMessage = function (tabId, msg) {
        var _this = this;
        chrome.tabs.sendMessage(tabId, msg, function (response) {
            if (chrome.runtime.lastError) {
                console.warn('Could not deliver message:', msg, chrome.runtime.lastError.message);
                _this.queueMessage("tab:".concat(tabId), msg);
            }
            else {
                console.log('Delivered message to tab', tabId, 'with response', response);
            }
        });
    };
    /**
     * Sends a message to the active tab in the current window
     * @param msg - The message to send
     */
    MessagePublisher.prototype.sendToActiveTab = function (msg) {
        var _this = this;
        chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
            tabs.forEach(function (tab) {
                if (tab.id) {
                    _this.sendOrQueueMessage(tab.id, msg);
                }
            });
        });
    };
    /**
     * Queues a message for later delivery
     * @param recipient - Target for the message (tab ID or context)
     * @param msg - The message to queue
     */
    MessagePublisher.prototype.queueMessage = function (recipient, msg) {
        var _a;
        if (!this.messageQueue.has(recipient)) {
            this.messageQueue.set(recipient, []);
        }
        (_a = this.messageQueue.get(recipient)) === null || _a === void 0 ? void 0 : _a.push(msg);
        // Persist queued messages for important types
        if (['boxscore', 'scoreboard', 'summary_update'].includes(msg.action)) {
            this.persistQueuedMessages();
        }
    };
    /**
     * Persists queued messages to storage
     */
    MessagePublisher.prototype.persistQueuedMessages = function () {
        return __awaiter(this, void 0, Promise, function () {
            var queueObj;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        queueObj = {};
                        this.messageQueue.forEach(function (messages, recipient) {
                            queueObj[recipient] = messages;
                        });
                        return [4 /*yield*/, storageUtils.set('messageQueue', queueObj)];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Attempts to deliver queued messages
     */
    MessagePublisher.prototype.processMessageQueue = function () {
        return __awaiter(this, void 0, Promise, function () {
            var storedQueues, sidePanelMessages;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, storageUtils.get('messageQueue')];
                    case 1:
                        storedQueues = (_a.sent()) || {};
                        // Merge with in-memory queue
                        Object.entries(storedQueues).forEach(function (_a) {
                            var _b;
                            var recipient = _a[0], messages = _a[1];
                            if (!_this.messageQueue.has(recipient)) {
                                _this.messageQueue.set(recipient, []);
                            }
                            (_b = _this.messageQueue.get(recipient)) === null || _b === void 0 ? void 0 : _b.push.apply(_b, messages);
                        });
                        // Process tab-specific queues
                        this.messageQueue.forEach(function (messages, recipient) {
                            if (recipient.startsWith('tab:')) {
                                var tabId_1 = parseInt(recipient.split(':')[1]);
                                messages.forEach(function (msg) {
                                    _this.sendOrQueueMessage(tabId_1, msg);
                                });
                                _this.messageQueue.set(recipient, []);
                            }
                        });
                        sidePanelMessages = this.messageQueue.get('sidepanel') || [];
                        sidePanelMessages.forEach(function (msg) {
                            chrome.runtime.sendMessage(msg).catch(function () {
                                // Keep in queue if delivery fails
                                return;
                            });
                        });
                        this.messageQueue.set('sidepanel', []);
                        // Update persisted queue
                        return [4 /*yield*/, this.persistQueuedMessages()];
                    case 2:
                        // Update persisted queue
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return MessagePublisher;
}());
export { MessagePublisher };
// Create a singleton instance
var messagePublisher = new MessagePublisher();
/**
 * Legacy function for backwards compatibility
 */
export function broadcastMessageToAll(msg) {
    return __awaiter(this, void 0, Promise, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, messagePublisher.distributeMessage(msg)];
                case 1:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    });
}
// Export the singleton instance
export default messagePublisher;
