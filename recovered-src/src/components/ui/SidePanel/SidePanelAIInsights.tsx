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
var _a;
var _b;
_b = $RefreshSig$();
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BrainCircuit, FileChartLine, TrendingUp, Award, Bell, CheckCircle } from 'lucide-react';
import userEventTracker from '../../../lib/userEventTracker';
import { storageUtils } from '../../../lib/utils';
// Define viewport size breakpoints
var ViewportSize;
(function (ViewportSize) {
    ViewportSize["ExtraSmall"] = "xs";
    ViewportSize["Small"] = "sm";
    ViewportSize["Medium"] = "md";
    ViewportSize["Large"] = "lg";
})(ViewportSize || (ViewportSize = {}));
// Use the same storage key as ActionMenu for consistency across components
var COOLDOWN_TIME = 5 * 60; // 5 minutes in seconds
var STORAGE_KEY = 'summaryButtonCooldown';
export var SidePanelAIInsights = function () {
    _b();
    var _c = useState(false), recentSummaryAvailable = _c[0], setRecentSummaryAvailable = _c[1];
    var _d = useState(false), summaryRequested = _d[0], setSummaryRequested = _d[1];
    var _e = useState(false), summaryDisabled = _e[0], setSummaryDisabled = _e[1];
    var _f = useState(0), cooldownRemaining = _f[0], setCooldownRemaining = _f[1];
    var _g = useState(false), isFeatureNotificationSubscribed = _g[0], setIsFeatureNotificationSubscribed = _g[1];
    var _h = useState(false), isBellAnimating = _h[0], setIsBellAnimating = _h[1];
    var _j = useState(ViewportSize.Large), viewportSize = _j[0], setViewportSize = _j[1];
    var containerRef = useRef(null);
    // Helper function to determine viewport size based on width
    var getViewportSize = function (width) {
        if (width < 300)
            return ViewportSize.ExtraSmall;
        if (width < 340)
            return ViewportSize.Small;
        if (width < 450)
            return ViewportSize.Medium;
        return ViewportSize.Large;
    };
    // Measure container width and update viewport size
    useEffect(function () {
        var updateViewportSize = function () {
            if (containerRef.current) {
                var width = containerRef.current.clientWidth;
                setViewportSize(getViewportSize(width));
            }
        };
        // Set initial viewport size
        updateViewportSize();
        // Update viewport size on resize
        var resizeObserver = new ResizeObserver(updateViewportSize);
        if (containerRef.current) {
            resizeObserver.observe(containerRef.current);
        }
        return function () {
            resizeObserver.disconnect();
        };
    }, []);
    // Reset cooldown function
    var resetCooldown = useCallback(function () { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    console.log('Resetting summary cooldown');
                    setSummaryDisabled(false);
                    setCooldownRemaining(0);
                    return [4 /*yield*/, storageUtils.remove(STORAGE_KEY)];
                case 1:
                    _c.sent();
                    return [2 /*return*/];
            }
        });
    }); }, []);
    // Load the cooldown state and check for recent summary from storage on mount
    useEffect(function () {
        var loadCooldownState = function () { return __awaiter(void 0, void 0, void 0, function () {
            var storedData, expiresAt, now, remainingSecs, recentGameSummary, error_1;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 6, , 7]);
                        return [4 /*yield*/, storageUtils.get(STORAGE_KEY)];
                    case 1:
                        storedData = _c.sent();
                        console.log('Stored data:', storedData);
                        if (!storedData) return [3 /*break*/, 4];
                        expiresAt = storedData.expiresAt;
                        console.log('Expires at:', expiresAt);
                        now = Date.now();
                        if (!(expiresAt > now)) return [3 /*break*/, 2];
                        remainingSecs = Math.ceil((expiresAt - now) / 1000);
                        setSummaryDisabled(true);
                        setCooldownRemaining(remainingSecs);
                        console.log('Cooldown active, remaining:', remainingSecs);
                        return [3 /*break*/, 4];
                    case 2: 
                    // Cooldown has expired, clean up storage
                    return [4 /*yield*/, storageUtils.remove(STORAGE_KEY)];
                    case 3:
                        // Cooldown has expired, clean up storage
                        _c.sent();
                        console.log('Cooldown ended, removed from storage');
                        _c.label = 4;
                    case 4: return [4 /*yield*/, storageUtils.get('recentGameSummary')];
                    case 5:
                        recentGameSummary = _c.sent();
                        // Only mark the summary as available if we're not in the middle of a request
                        // and we have a stored summary
                        if (recentGameSummary) {
                            setRecentSummaryAvailable(true);
                            console.log('Recent game summary loaded from storage');
                        }
                        else {
                            setRecentSummaryAvailable(false);
                            console.log('No recent game summary in storage');
                        }
                        return [3 /*break*/, 7];
                    case 6:
                        error_1 = _c.sent();
                        console.error('Error loading cooldown state:', error_1);
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        }); };
        loadCooldownState();
        // Add event listener to update recent summary availability when storage changes
        var handleStorageChange = function () { return __awaiter(void 0, void 0, void 0, function () {
            var recentGameSummary, error_2;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, storageUtils.get('recentGameSummary')];
                    case 1:
                        recentGameSummary = _c.sent();
                        setRecentSummaryAvailable(!!recentGameSummary);
                        console.log('Storage changed - Recent game summary available:', !!recentGameSummary);
                        return [3 /*break*/, 3];
                    case 2:
                        error_2 = _c.sent();
                        console.error('Error checking for recent game summary:', error_2);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        }); };
        // Register for storage update notifications
        window.addEventListener('storage', handleStorageChange);
        return function () {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);
    // Save cooldown state when it changes
    useEffect(function () {
        var saveCooldownState = function () { return __awaiter(void 0, void 0, void 0, function () {
            var expiresAt;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!(cooldownRemaining === COOLDOWN_TIME && summaryDisabled)) return [3 /*break*/, 2];
                        expiresAt = Date.now() + cooldownRemaining * 1000;
                        return [4 /*yield*/, storageUtils.set(STORAGE_KEY, { expiresAt: expiresAt })];
                    case 1:
                        _c.sent();
                        console.log("Saved cooldown to storage, expires in ".concat(cooldownRemaining, "s"));
                        _c.label = 2;
                    case 2: return [2 /*return*/];
                }
            });
        }); };
        saveCooldownState();
    }, [cooldownRemaining, summaryDisabled]);
    // Check if notification preference is saved in storage
    useEffect(function () {
        var loadNotificationPreference = function () { return __awaiter(void 0, void 0, void 0, function () {
            var subscribed;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, storageUtils.get('featureNotificationSubscribed')];
                    case 1:
                        subscribed = _c.sent();
                        setIsFeatureNotificationSubscribed(!!subscribed);
                        return [2 /*return*/];
                }
            });
        }); };
        loadNotificationPreference();
    }, []);
    // Listen for window messages with game summary data
    useEffect(function () {
        var handleMessage = function (event) {
            var _c, _d, _e;
            if (event.data && event.data.type === 'GAME_SUMMARY_RESPONSE') {
                console.log('SidePanelAIInsights received GAME_SUMMARY_RESPONSE:', event.data);
                // Mark summary as available and no longer in requested state
                setRecentSummaryAvailable(true);
                setSummaryRequested(false);
            }
            // Listen for error messages to reset cooldown
            if (event.data &&
                event.data.type === 'gamedash-notification' &&
                ((_c = event.data.notificationData) === null || _c === void 0 ? void 0 : _c.title) === 'Error' &&
                ((_e = (_d = event.data.notificationData) === null || _d === void 0 ? void 0 : _d.message) === null || _e === void 0 ? void 0 : _e.includes('Failed to generate summary'))) {
                console.log('Detected summary error message, resetting cooldown');
                resetCooldown();
                setSummaryRequested(false);
            }
            // Check for explicit reset cooldown messages
            if (event.data && event.data.type === 'RESET_SUMMARY_COOLDOWN') {
                console.log('Received explicit cooldown reset message');
                resetCooldown();
                setSummaryRequested(false);
            }
            // Handle game changes
            if (event.data && event.data.type === 'GAME_CHANGED') {
                console.log('Game changed, reloading state');
                // Set up to reload state on game changes
                var reloadState = function () { return __awaiter(void 0, void 0, void 0, function () {
                    var storedData, expiresAt, now, remainingSecs, error_3;
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0:
                                _c.trys.push([0, 2, , 3]);
                                // Reset summary state for new game
                                setRecentSummaryAvailable(false);
                                setSummaryRequested(false);
                                return [4 /*yield*/, storageUtils.get(STORAGE_KEY)];
                            case 1:
                                storedData = _c.sent();
                                if (storedData) {
                                    expiresAt = storedData.expiresAt;
                                    now = Date.now();
                                    if (expiresAt > now) {
                                        remainingSecs = Math.ceil((expiresAt - now) / 1000);
                                        setSummaryDisabled(true);
                                        setCooldownRemaining(remainingSecs);
                                    }
                                    else {
                                        setSummaryDisabled(false);
                                        setCooldownRemaining(0);
                                    }
                                }
                                else {
                                    setSummaryDisabled(false);
                                    setCooldownRemaining(0);
                                }
                                return [3 /*break*/, 3];
                            case 2:
                                error_3 = _c.sent();
                                console.error('Error reloading state after game change:', error_3);
                                return [3 /*break*/, 3];
                            case 3: return [2 /*return*/];
                        }
                    });
                }); };
                reloadState();
            }
        };
        window.addEventListener('message', handleMessage);
        return function () {
            window.removeEventListener('message', handleMessage);
        };
    }, [resetCooldown]);
    // Handle cooldown timer
    useEffect(function () {
        if (!summaryDisabled)
            return;
        var timer = setInterval(function () {
            setCooldownRemaining(function (prev) {
                if (prev <= 1) {
                    clearInterval(timer);
                    setSummaryDisabled(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return function () { return clearInterval(timer); };
    }, [summaryDisabled]);
    // Format time for display (e.g., "4:59")
    var formatTimeRemaining = function (seconds) {
        var mins = Math.floor(seconds / 60);
        var secs = seconds % 60;
        return "".concat(mins, ":").concat(secs.toString().padStart(2, '0'));
    };
    // Generate new game summary
    var handleGenerateSummary = function () {
        if (summaryDisabled)
            return;
        console.log('Generating new game summary');
        chrome.runtime.sendMessage({ action: 'generate_game_summary' });
        // Start cooldown
        setSummaryDisabled(true);
        setCooldownRemaining(COOLDOWN_TIME);
        // Indicate summary is requested but not yet available
        setSummaryRequested(true);
        // Show notification that summary is being generated
        window.postMessage({
            type: 'gamedash-notification',
            notificationData: {
                type: 'gamedash-admin',
                title: 'GameDash',
                message: 'Generating your AI Game Report...',
                priority: 2,
            },
        }, '*');
    };
    // View existing game summary
    var handleViewSummary = function () {
        console.log('Opening previously generated game summary');
        window.postMessage({
            type: 'ACTION_TRIGGERED',
            action: 'OPEN_GAME_SUMMARY',
            target: 'GAME_SUMMARY_LISTENER',
        }, '*');
    };
    // Handle feature notification subscription
    var handleFeatureNotificationClick = function () { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    if (isFeatureNotificationSubscribed)
                        return [2 /*return*/];
                    // Track button click
                    userEventTracker.trackButtonClick('feature_notification_subscribe_button', {
                        feature: 'ai_predictions'
                    });
                    // Animate bell
                    setIsBellAnimating(true);
                    setTimeout(function () { return setIsBellAnimating(false); }, 600);
                    // Set subscribed state
                    setIsFeatureNotificationSubscribed(true);
                    // Save preference to storage
                    return [4 /*yield*/, storageUtils.set('featureNotificationSubscribed', true)];
                case 1:
                    // Save preference to storage
                    _c.sent();
                    return [2 /*return*/];
            }
        });
    }); };
    // Get button text based on viewport size
    var getButtonText = function (fullText, shortText) {
        if (viewportSize === ViewportSize.ExtraSmall || viewportSize === ViewportSize.Small) {
            return shortText;
        }
        return fullText;
    };
    return (React.createElement("div", { className: "pt-1 px-3 pb-3", ref: containerRef },
        React.createElement("h2", { className: "text-sm font-normal mb-2 uppercase border-b border-gray-800 pb-1 text-center bg-gradient-to-b from-white to-gray-400 text-transparent bg-clip-text" }, "AI Insights"),
        React.createElement("div", { className: "flex flex-col gap-4" },
            React.createElement("div", { className: "bg-blue-900/20 p-4 rounded-lg" },
                React.createElement("div", { className: "flex flex-col gap-3" },
                    recentSummaryAvailable && !summaryRequested && (React.createElement("button", { onClick: handleViewSummary, className: "flex items-center justify-center gap-2 bg-gradient-to-r from-blue-400 to-cyan-500 py-2 px-3 rounded-md hover:opacity-90 transition-opacity ".concat(viewportSize === ViewportSize.ExtraSmall ? 'text-xs' : 'text-sm') },
                        React.createElement(FileChartLine, { className: "".concat(viewportSize === ViewportSize.ExtraSmall || viewportSize === ViewportSize.Small ? 'h-4 w-4' : 'h-5 w-5') }),
                        React.createElement("span", null, getButtonText('View AI Game Report', 'View Report')))),
                    summaryRequested && (React.createElement("button", { disabled: true, className: "flex items-center justify-center gap-2 bg-gradient-to-r from-blue-400 to-cyan-500 py-2 px-3 rounded-md opacity-50 cursor-not-allowed ".concat(viewportSize === ViewportSize.ExtraSmall ? 'text-xs' : 'text-sm') },
                        React.createElement(FileChartLine, { className: "".concat(viewportSize === ViewportSize.ExtraSmall || viewportSize === ViewportSize.Small ? 'h-4 w-4' : 'h-5 w-5') }),
                        React.createElement("span", null, getButtonText('Generating Report...', 'Generating...')))),
                    React.createElement("button", { onClick: handleGenerateSummary, disabled: summaryDisabled || summaryRequested, className: "flex items-center justify-center gap-2 bg-gradient-to-r from-orange-400 to-pink-400 py-2 px-3 rounded-md transition-opacity ".concat(summaryDisabled || summaryRequested ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90', " ").concat(viewportSize === ViewportSize.ExtraSmall ? 'text-xs' : 'text-sm') },
                        React.createElement(BrainCircuit, { className: "".concat(viewportSize === ViewportSize.ExtraSmall || viewportSize === ViewportSize.Small ? 'h-4 w-4' : 'h-5 w-5') }),
                        React.createElement("span", null, recentSummaryAvailable && !summaryRequested
                            ? getButtonText('Generate New Report', 'New Report')
                            : getButtonText('Generate Game Report', 'Generate Report')))),
                React.createElement("p", { className: "".concat(viewportSize === ViewportSize.ExtraSmall ? 'text-xs' : 'text-sm', " text-gray-400 mt-2") }, summaryDisabled
                    ? "Cooldown: ".concat(formatTimeRemaining(cooldownRemaining))
                    : viewportSize === ViewportSize.ExtraSmall || viewportSize === ViewportSize.Small
                        ? 'AI summary of game flow and performance!'
                        : 'AI-powered summary of game flow, player performance, and key moments so far!')),
            React.createElement("div", { className: "bg-gradient-to-br from-indigo-900/40 to-purple-900/40 p-3 rounded-lg border border-indigo-500/30 shadow-lg relative overflow-hidden" },
                React.createElement("div", { className: "absolute top-0 right-0 w-24 h-24 -mr-6 -mt-6 bg-purple-500/10 rounded-full blur-xl" }),
                React.createElement("div", { className: "flex items-center gap-2 mb-2" },
                    React.createElement(TrendingUp, { className: "".concat(viewportSize === ViewportSize.ExtraSmall || viewportSize === ViewportSize.Small ? 'h-4 w-4' : 'h-5 w-5', " text-purple-400") }),
                    React.createElement("h3", { className: "".concat(viewportSize === ViewportSize.ExtraSmall ? 'text-base' : 'text-lg', " font-medium text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300") }, "Launching Soon!")),
                React.createElement("div", { className: "flex flex-col gap-2" },
                    React.createElement("p", { className: "".concat(viewportSize === ViewportSize.ExtraSmall ? 'text-xs' : 'text-sm', " text-gray-300 leading-tight") }, viewportSize === ViewportSize.ExtraSmall || viewportSize === ViewportSize.Small
                        ? 'AI game predictions coming soon:'
                        : 'Get ready for AI-powered game predictions! Our advanced model will forecast:'),
                    React.createElement("div", { className: "flex items-center gap-2 text-sm text-gray-200" },
                        React.createElement(Award, { className: "h-4 w-4 text-amber-400" }),
                        React.createElement("span", { className: viewportSize === ViewportSize.ExtraSmall ? 'text-xs' : 'text-sm' }, "Live Score Predictions")),
                    React.createElement("div", { className: "flex items-center gap-2 text-sm text-gray-200" },
                        React.createElement(Award, { className: "h-4 w-4 text-amber-400" }),
                        React.createElement("span", { className: viewportSize === ViewportSize.ExtraSmall ? 'text-xs' : 'text-sm' }, "Live Player Stats Predictions")),
                    isFeatureNotificationSubscribed ? (React.createElement("div", { className: "mt-1 bg-green-600/20 text-green-300 text-sm py-1.5 px-3 rounded-md border border-green-500/30 flex items-center justify-center gap-1.5" },
                        React.createElement(CheckCircle, { className: "h-3.5 w-3.5" }),
                        React.createElement("span", { className: viewportSize === ViewportSize.ExtraSmall ? 'text-xs' : 'text-sm' }, "You'll Be Notified!"))) : (React.createElement("button", { onClick: handleFeatureNotificationClick, className: "mt-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 py-1.5 px-3 rounded-md border border-purple-500/30 transition-all flex items-center justify-center gap-1.5" },
                        React.createElement(Bell, { className: "h-3.5 w-3.5 ".concat(isBellAnimating ? 'animate-ping' : '') }),
                        React.createElement("span", { className: viewportSize === ViewportSize.ExtraSmall ? 'text-xs' : 'text-sm' }, viewportSize === ViewportSize.ExtraSmall ? 'Notify Me' : 'Get Notified When Live'))))))));
};
_a = SidePanelAIInsights;
$RefreshReg$(_a, "SidePanelAIInsights");
_b(SidePanelAIInsights, "kzbDHqpOW30rtpLbgbdY0rzLa5c=");
