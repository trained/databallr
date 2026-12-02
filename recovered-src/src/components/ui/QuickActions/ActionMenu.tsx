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
var _a;
var _b;
_b = $RefreshSig$();
import React, { useState, useEffect, useCallback } from 'react';
import { FileChartLine, TimerReset, BrainCircuit, Eye, EyeOff, OctagonX, } from 'lucide-react';
import { ActionMenuItem } from 'ui/QuickActions/ActionMenuItem';
import { storageUtils } from 'utils';
// Define the rainbow animation
var rainbowStyle = "\n  @keyframes rainbow {\n    0% { background-position: 0% 50%; }\n    50% { background-position: 100% 50%; }\n    100% { background-position: 0% 50%; }\n  }\n";
var COOLDOWN_TIME = 5 * 60; // 5 minutes in seconds
var STORAGE_KEY = 'summaryButtonCooldown';
export function ActionMenu(_c) {
    var _this = this;
    var isOpen = _c.isOpen, onClose = _c.onClose;
    _b();
    var _d = useState(false), summaryDisabled = _d[0], setSummaryDisabled = _d[1];
    var _e = useState(0), cooldownRemaining = _e[0], setCooldownRemaining = _e[1];
    var _f = useState(false), recentSummaryAvailable = _f[0], setRecentSummaryAvailable = _f[1];
    // Reset cooldown function
    var resetCooldown = useCallback(function () { return __awaiter(_this, void 0, void 0, function () {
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
        var loadCooldownState = function () { return __awaiter(_this, void 0, void 0, function () {
            var storedData, expiresAt, now, remainingSecs, recentSummary, error_1;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 6, , 7]);
                        return [4 /*yield*/, storageUtils.get(STORAGE_KEY)];
                    case 1:
                        storedData = _c.sent();
                        if (!storedData) return [3 /*break*/, 4];
                        expiresAt = storedData.expiresAt;
                        now = Date.now();
                        if (!(expiresAt > now)) return [3 /*break*/, 2];
                        remainingSecs = Math.ceil((expiresAt - now) / 1000);
                        setSummaryDisabled(true);
                        setCooldownRemaining(remainingSecs);
                        return [3 /*break*/, 4];
                    case 2: 
                    // Cooldown has expired, clean up storage
                    return [4 /*yield*/, storageUtils.remove(STORAGE_KEY)];
                    case 3:
                        // Cooldown has expired, clean up storage
                        _c.sent();
                        _c.label = 4;
                    case 4: return [4 /*yield*/, storageUtils.get('recentGameSummary')];
                    case 5:
                        recentSummary = _c.sent();
                        setRecentSummaryAvailable(!!recentSummary);
                        console.log('Recent game summary available:', !!recentSummary);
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
        var handleStorageChange = function () { return __awaiter(_this, void 0, void 0, function () {
            var recentSummary, error_2;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, storageUtils.get('recentGameSummary')];
                    case 1:
                        recentSummary = _c.sent();
                        setRecentSummaryAvailable(!!recentSummary);
                        console.log('Storage changed - Recent game summary available:', !!recentSummary);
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
    // Listen for summary error events to reset cooldown and game summary responses
    useEffect(function () {
        var handleWindowMessage = function (event) {
            var _c, _d, _e;
            // Check for error notification messages
            if (event.data &&
                event.data.type === 'gamedash-notification' &&
                ((_c = event.data.notificationData) === null || _c === void 0 ? void 0 : _c.title) === 'Error' &&
                ((_e = (_d = event.data.notificationData) === null || _d === void 0 ? void 0 : _d.message) === null || _e === void 0 ? void 0 : _e.includes('Failed to generate summary'))) {
                console.log('Detected summary error message, resetting cooldown');
                resetCooldown();
            }
            // Also check for explicit reset cooldown messages
            if (event.data && event.data.type === 'RESET_SUMMARY_COOLDOWN') {
                console.log('Received explicit cooldown reset message');
                resetCooldown();
            }
            // Listen for successful game summary responses to update availability state
            if (event.data &&
                event.data.type === 'GAME_SUMMARY_RESPONSE' &&
                event.data.payload) {
                console.log('ActionMenu detected new game summary response');
                setRecentSummaryAvailable(true);
            }
        };
        window.addEventListener('message', handleWindowMessage);
        return function () {
            window.removeEventListener('message', handleWindowMessage);
        };
    }, [resetCooldown]);
    // Save cooldown state to storage whenever it changes
    useEffect(function () {
        var saveCooldownState = function () { return __awaiter(_this, void 0, void 0, function () {
            var expiresAt;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!(cooldownRemaining > 0 && summaryDisabled)) return [3 /*break*/, 2];
                        expiresAt = Date.now() + cooldownRemaining * 1000;
                        return [4 /*yield*/, storageUtils.set(STORAGE_KEY, { expiresAt: expiresAt })];
                    case 1:
                        _c.sent();
                        return [3 /*break*/, 4];
                    case 2:
                        if (!(cooldownRemaining === 0 && !summaryDisabled)) return [3 /*break*/, 4];
                        // Clean up storage when cooldown is done
                        return [4 /*yield*/, storageUtils.remove(STORAGE_KEY)];
                    case 3:
                        // Clean up storage when cooldown is done
                        _c.sent();
                        _c.label = 4;
                    case 4: return [2 /*return*/];
                }
            });
        }); };
        saveCooldownState();
    }, [cooldownRemaining, summaryDisabled]);
    // Effect to handle countdown timer
    useEffect(function () {
        var timerId;
        if (cooldownRemaining > 0) {
            timerId = setInterval(function () {
                setCooldownRemaining(function (prev) {
                    if (prev <= 1) {
                        setSummaryDisabled(false);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return function () {
            if (timerId)
                clearInterval(timerId);
        };
    }, [cooldownRemaining]);
    // Format seconds to MM:SS
    var formatTimeRemaining = function (seconds) {
        var mins = Math.floor(seconds / 60);
        var secs = seconds % 60;
        return "".concat(mins, ":").concat(secs < 10 ? '0' : '').concat(secs);
    };
    var _g = useState(true), scoreboardVisible = _g[0], setScoreboardVisible = _g[1];
    var _h = useState(true), boxScoreVisible = _h[0], setBoxScoreVisible = _h[1];
    // Load component visibility on mount
    useEffect(function () {
        var loadComponentVisibility = function () { return __awaiter(_this, void 0, void 0, function () {
            var componentVisibility, visibility, boxScoreHidden, error_3;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 6, , 7]);
                        return [4 /*yield*/, storageUtils.get('componentVisibility')];
                    case 1:
                        componentVisibility = _c.sent();
                        if (!componentVisibility) return [3 /*break*/, 2];
                        setScoreboardVisible(componentVisibility.scoreboard);
                        setBoxScoreVisible(componentVisibility.boxScore);
                        return [3 /*break*/, 5];
                    case 2: return [4 /*yield*/, storageUtils.get('scoreboardVisible')];
                    case 3:
                        visibility = _c.sent();
                        if (visibility !== undefined) {
                            setScoreboardVisible(visibility);
                        }
                        return [4 /*yield*/, storageUtils.get('boxScoreHidden')];
                    case 4:
                        boxScoreHidden = _c.sent();
                        if (boxScoreHidden !== undefined) {
                            setBoxScoreVisible(!boxScoreHidden);
                        }
                        _c.label = 5;
                    case 5: return [3 /*break*/, 7];
                    case 6:
                        error_3 = _c.sent();
                        console.error('Error loading component visibility:', error_3);
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        }); };
        loadComponentVisibility();
    }, []);
    // Listen for component visibility updates
    useEffect(function () {
        var handleComponentToggle = function (event) { return __awaiter(_this, void 0, void 0, function () {
            var _c, type, component, visible;
            return __generator(this, function (_d) {
                // Only process messages from the same window
                if (event.source !== window)
                    return [2 /*return*/];
                _c = event.data, type = _c.type, component = _c.component, visible = _c.visible;
                // Handle TOGGLE_COMPONENT messages
                if (type === 'TOGGLE_COMPONENT') {
                    console.log("ActionMenu received toggle for ".concat(component, ", visible: ").concat(visible));
                    // Update our local state based on which component was toggled
                    if (component === 'boxScore') {
                        setBoxScoreVisible(visible);
                    }
                    else if (component === 'scoreboard') {
                        setScoreboardVisible(visible);
                    }
                }
                return [2 /*return*/];
            });
        }); };
        window.addEventListener('message', handleComponentToggle);
        return function () {
            window.removeEventListener('message', handleComponentToggle);
        };
    }, []);
    // Split game summary into two separate actions when a previous summary exists
    var summaryActions = recentSummaryAvailable
        ? [
            // View previous summary button
            {
                id: 'view-game-summary',
                label: '📄 View AI Game Report',
                description: 'Open the previously generated game summary',
                icon: FileChartLine,
                color: 'from-blue-400 to-cyan-500',
                onClick: function () {
                    console.log('Opening previously generated game summary');
                    window.postMessage({
                        type: 'ACTION_TRIGGERED',
                        action: 'OPEN_GAME_SUMMARY',
                        target: 'GAME_SUMMARY_LISTENER',
                    }, '*');
                    onClose();
                },
                disabled: false,
            },
            // Generate new summary button (with cooldown)
            {
                id: 'game-summary',
                label: '✨ New AI Game Report',
                description: summaryDisabled
                    ? "Wait ".concat(formatTimeRemaining(cooldownRemaining))
                    : 'Generate a fresh game summary',
                icon: BrainCircuit,
                color: 'from-orange-400 to-pink-400',
                onClick: function () {
                    if (summaryDisabled)
                        return;
                    console.log('Generating new game summary');
                    chrome.runtime.sendMessage({ action: 'generate_game_summary' });
                    onClose();
                    // Start cooldown
                    setSummaryDisabled(true);
                    setCooldownRemaining(COOLDOWN_TIME);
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
                },
                disabled: summaryDisabled,
                cooldown: summaryDisabled ? cooldownRemaining : 0,
            },
        ]
        : [
            // Single button when no previous summary exists
            {
                id: 'game-summary',
                label: '✨ AI Game Report',
                description: summaryDisabled
                    ? "Wait ".concat(formatTimeRemaining(cooldownRemaining))
                    : 'Generate a live summary of game action!',
                icon: FileChartLine,
                color: 'from-orange-400 to-pink-400',
                onClick: function () {
                    if (summaryDisabled)
                        return;
                    console.log('Generating new game summary');
                    chrome.runtime.sendMessage({ action: 'generate_game_summary' });
                    onClose();
                    // Start cooldown
                    setSummaryDisabled(true);
                    setCooldownRemaining(COOLDOWN_TIME);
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
                },
                disabled: summaryDisabled,
                cooldown: summaryDisabled ? cooldownRemaining : 0,
            },
        ];
    var actions = __spreadArray(__spreadArray([], summaryActions, true), [
        // {
        //   id: 'test-player-notification',
        //   label: 'Test Player Notification',
        //   description: 'Show a test notification with player headshot',
        //   icon: BrainCircuit,
        //   color: 'from-blue-400 to-indigo-500',
        //   onClick: () => {
        //     console.log('Triggering test player notification');
        //     window.postMessage(
        //       {
        //         type: 'gamedash-notification',
        //         notificationData: {
        //           type: 'hot_streak',
        //           title: 'Hot Streak',
        //           message: 'Curry is on fire!',
        //           priority: 2,
        //           metadata: {
        //             playerId: '201939', // LeBron James
        //             playerName: 'Steph Curry',
        //             streakCount: 4,
        //             playerStats: '12 pts in last 2 minutes'
        //           }
        //         }
        //       },
        //       '*'
        //     );
        //     onClose();
        //   },
        //   disabled: false,
        // },
        // {
        //   id: 'test-team-notification',
        //   label: 'Test Team Notification',
        //   description: 'Show a test notification with team logo',
        //   icon: BrainCircuit,
        //   color: 'from-purple-400 to-indigo-400',
        //   onClick: () => {
        //     console.log('Triggering test team notification');
        //     window.postMessage(
        //       {
        //         type: 'gamedash-notification',
        //         notificationData: {
        //           type: 'momentum_swing',
        //           title: 'Momentum Update',
        //           message: 'Lakers are on a 10-2 run!',
        //           priority: 3,
        //           metadata: {
        //             teamId: '1610612747', // Lakers
        //             teamAbbreviation: 'LAL'
        //           }
        //         }
        //       },
        //       '*'
        //     );
        //     onClose();
        //   },
        //   disabled: false,
        // },
        // {
        //   id: 'test-butterfingers-notification',
        //   label: 'Test Butterfingers',
        //   description: 'Show a butterfingers notification with team logo',
        //   icon: BrainCircuit,
        //   color: 'from-red-400 to-orange-400',
        //   onClick: () => {
        //     console.log('Triggering butterfingers notification');
        //     window.postMessage(
        //       {
        //         type: 'gamedash-notification',
        //         notificationData: {
        //           type: 'butterfingers',
        //           title: 'Butterfingers',
        //           message: 'Celtics have turned the ball over 3 times in a row!',
        //           priority: 4,
        //           metadata: {
        //             teamId: '1610612738', // Celtics
        //             teamAbbreviation: 'BOS'
        //           }
        //         }
        //       },
        //       '*'
        //     );
        //     onClose();
        //   },
        //   disabled: false,
        // },
        // {
        //   id: 'test-clutch-notification',
        //   label: 'Test Clutch Play',
        //   description: 'Show a clutch notification with player headshot',
        //   icon: BrainCircuit,
        //   color: 'from-emerald-400 to-teal-500',
        //   onClick: () => {
        //     console.log('Triggering clutch notification');
        //     window.postMessage(
        //       {
        //         type: 'gamedash-notification',
        //         notificationData: {
        //           type: 'clutch',
        //           title: 'Clutch Play',
        //           message: 'Steph Curry hits a game-tying 3-pointer!',
        //           priority: 1,
        //           metadata: {
        //             playerId: '201939', // Steph Curry
        //             playerName: 'Stephen Curry',
        //             playerStats: '28 pts, 6/9 from three, 5 ast'
        //           }
        //         }
        //       },
        //       '*'
        //     );
        //     onClose();
        //   },
        //   disabled: false,
        // },
        {
            id: 'predictions',
            label: '✨ AI Predictions',
            description: 'COMING SOON',
            secondaryDescription: 'See the future of the game before it happens!',
            icon: BrainCircuit,
            color: 'from-purple-400 to-indigo-400',
            onClick: function () {
                console.log('AI Predictions clicked but disabled');
            },
            disabled: true,
        },
        {
            id: 'time-machine',
            label: '✨ Time Machine',
            description: 'COMING SOON',
            secondaryDescription: 'Rewind the game and catch up on live stats at your pace!',
            icon: TimerReset,
            color: 'from-blue-300 to-blue-500',
            onClick: function () {
                console.log('Time Machine clicked but disabled');
            },
            disabled: true,
        },
        {
            id: 'boxscore',
            label: boxScoreVisible ? 'Hide Box Score' : 'Show Box Score',
            description: boxScoreVisible
                ? 'Hide the Box Score panel'
                : 'Show the Box Score panel',
            icon: boxScoreVisible ? EyeOff : Eye,
            color: 'from-blue-400 to-cyan-500',
            onClick: function () {
                console.log('Toggling BoxScore visibility');
                // Send message to toggle the BoxScore
                window.postMessage({
                    type: 'TOGGLE_COMPONENT',
                    component: 'boxScore',
                    visible: !boxScoreVisible,
                }, '*');
                // Also update the legacy boxScoreHidden flag for backwards compatibility
                storageUtils.set('boxScoreHidden', boxScoreVisible);
                // Update local state for the label
                setBoxScoreVisible(!boxScoreVisible);
                onClose();
            },
            disabled: false,
        },
        {
            id: 'scoreboard',
            label: scoreboardVisible ? 'Hide Scoreboard' : 'Show Scoreboard',
            description: scoreboardVisible
                ? 'Hide the Scoreboard panel'
                : 'Show the Scoreboard panel',
            icon: scoreboardVisible ? EyeOff : Eye,
            color: 'from-green-400 to-emerald-500',
            onClick: function () {
                console.log('Toggling scoreboard visibility');
                // Send message to toggle the scoreboard with the new format
                window.postMessage({
                    type: 'TOGGLE_COMPONENT',
                    component: 'scoreboard',
                    visible: !scoreboardVisible,
                }, '*');
                // Update local state for the label
                setScoreboardVisible(!scoreboardVisible);
                onClose();
            },
            disabled: false,
        },
        {
            id: 'disconnect',
            label: 'Disconnect',
            description: 'Disconnect from UI and live updates',
            icon: OctagonX,
            color: 'from-red-700 to-red-900',
            onClick: function () {
                console.log('Disconnecting from GameDash');
                // Send message directly to background script (like the popup does)
                chrome.runtime.sendMessage({
                    action: 'unsubscribe',
                    reason: 'user_disconnect',
                });
                // Also send the window message for backward compatibility
                window.postMessage({
                    type: 'GAMEDASH_DISCONNECT',
                }, '*');
                onClose();
            },
            disabled: false,
        },
    ], false);
    return (React.createElement(React.Fragment, null,
        React.createElement("style", { dangerouslySetInnerHTML: { __html: rainbowStyle } }),
        React.createElement("div", { style: { backgroundColor: 'rgba(0, 0, 0, 0.7)' }, className: "w-80 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-800/50 overflow-hidden z-[2147483650]" }, actions.map(function (action, index) { return (React.createElement(ActionMenuItem, __assign({ key: action.id }, action, { delay: index * 100 }))); }))));
}
_a = ActionMenu;
$RefreshReg$(_a, "ActionMenu");
_b(ActionMenu, "L1Hu91esyt9jHIp6TngTQQf69CE=");
