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
var _a, _b, _c;
var _d, _f;
_d = $RefreshSig$();
_f = $RefreshSig$();
import React, { useState, useRef, useEffect } from 'react';
import Draggable from 'react-draggable';
import { ChevronDown, Maximize2, Minimize2, EyeOff, Grip } from 'lucide-react';
import StatBar from './StatBar';
import { storageUtils, formatGameStatus, isPreGameClock } from 'utils';
import { getTeamRgbColorWithFallback, } from '../../../lib/teamColors';
import { getCurrentUser } from '@/lib/auth';
import userEventTracker from '../../../lib/userEventTracker';
var AnimatedScore = function (_g) {
    var score = _g.score, _h = _g.className, className = _h === void 0 ? '' : _h;
    _d();
    var _j = useState(score), displayScore = _j[0], setDisplayScore = _j[1];
    var prevScoreRef = useRef(score);
    var _k = useState(false), isAnimating = _k[0], setIsAnimating = _k[1];
    useEffect(function () {
        if (score !== prevScoreRef.current) {
            setIsAnimating(true);
            var timeout_1 = setTimeout(function () {
                setDisplayScore(score);
                setIsAnimating(false);
                prevScoreRef.current = score;
            }, 300);
            return function () { return clearTimeout(timeout_1); };
        }
    }, [score]);
    return (React.createElement("div", { className: "relative overflow-hidden ".concat(className) },
        React.createElement("div", { className: "transition-transform duration-300 ".concat(isAnimating ? 'transform -translate-y-full opacity-0' : '') }, displayScore),
        isAnimating && (React.createElement("div", { className: "absolute inset-0 transition-transform duration-300 transform translate-y-full opacity-100" }, score))));
};
_a = AnimatedScore;
$RefreshReg$(_a, "AnimatedScore");
_d(AnimatedScore, "gc/9BRLEV3/5ajdWIpXiwiqBCoE=");
var LivePulse = function () { return (React.createElement("div", { className: "relative flex items-center" },
    React.createElement("div", { className: "relative mr-2" },
        React.createElement("div", { className: "w-2 h-2 bg-red-500 rounded-full animate-pulse" }),
        React.createElement("div", { className: "absolute inset-0 w-2 h-2 bg-red-500 rounded-full animate-ping opacity-100" })))); };
_b = LivePulse;
$RefreshReg$(_b, "LivePulse");
export var Scoreboard = function (_g) {
    var _h, _j, _k, _l, _m, _o, _p;
    var game = _g.game, teamStatsProp = _g.teamStats, _q = _g.hideScore, hideScore = _q === void 0 ? false : _q;
    _f();
    var _r = useState(false), showStats = _r[0], setShowStats = _r[1];
    var _s = useState(false), showPeriods = _s[0], setShowPeriods = _s[1];
    var _t = useState('stats'), activeTab = _t[0], setActiveTab = _t[1];
    var _u = useState(null), loadedTeamStats = _u[0], setLoadedTeamStats = _u[1];
    var _v = useState(false), isLoading = _v[0], setIsLoading = _v[1];
    var _w = useState(game), gameData = _w[0], setGameData = _w[1];
    var _x = useState(false), isMinimized = _x[0], setIsMinimized = _x[1];
    var _y = useState(true), isVisible = _y[0], setIsVisible = _y[1];
    var _z = useState([]), favorites = _z[0], setFavorites = _z[1];
    var nodeRef = useRef(null);
    var statsRef = useRef(null);
    // Centralized tooltip state
    var _0 = useState({
        visible: false,
        text: '',
        position: { x: 0, y: 0 },
    }), tooltip = _0[0], setTooltip = _0[1];
    var hideScoreboard = function () { return __awaiter(void 0, void 0, void 0, function () {
        var componentVisibility, error_1;
        return __generator(this, function (_g) {
            switch (_g.label) {
                case 0:
                    console.log('Scoreboard close button clicked');
                    // Track the user action of hiding the scoreboard
                    userEventTracker.track('scoreboard_visibility_change', {
                        action: 'hide',
                        game_id: gameData === null || gameData === void 0 ? void 0 : gameData.game_id,
                        away_team: gameData === null || gameData === void 0 ? void 0 : gameData.away_team.team_tricode,
                        home_team: gameData === null || gameData === void 0 ? void 0 : gameData.home_team.team_tricode,
                        method: 'button_click',
                        current_view_state: isMinimized ? 'minimized' : 'expanded',
                    });
                    setIsVisible(false);
                    window.postMessage({
                        type: 'TOGGLE_COMPONENT',
                        component: 'scoreboard',
                        visible: false,
                    }, '*');
                    _g.label = 1;
                case 1:
                    _g.trys.push([1, 5, , 6]);
                    return [4 /*yield*/, storageUtils.get('componentVisibility')];
                case 2:
                    componentVisibility = (_g.sent()) || {};
                    componentVisibility.scoreboard = false;
                    return [4 /*yield*/, storageUtils.set('componentVisibility', componentVisibility)];
                case 3:
                    _g.sent();
                    // Also update standalone visibility setting as fallback
                    return [4 /*yield*/, storageUtils.set('scoreboardVisible', false)];
                case 4:
                    // Also update standalone visibility setting as fallback
                    _g.sent();
                    return [3 /*break*/, 6];
                case 5:
                    error_1 = _g.sent();
                    console.error('Error updating scoreboard visibility:', error_1);
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        });
    }); };
    // Add controlled drag position + threshold
    var _1 = useState(function () {
        // Calculate initial position: center horizontally, slightly below top edge
        var screenWidth = window.innerWidth;
        var scoreboardWidth = 600; // Default width of the scoreboard
        var boxscorePosition = 540; // Position where boxscore starts from left
        // Calculate centered position
        var initialX = (screenWidth - scoreboardWidth) / 2;
        // Check if centered position would overlap with boxscore
        // If the scoreboard would overlap with boxscore position
        if (initialX < boxscorePosition && initialX + scoreboardWidth > boxscorePosition) {
            // Adjust to position to the right of boxscore
            initialX = boxscorePosition + 20; // 20px gap from the boxscore
        }
        var initialY = 20; // Slightly below the top edge
        return { x: initialX, y: initialY };
    }), position = _1[0], setPosition = _1[1];
    var SNAP_THRESHOLD = 30;
    // Methods to show and hide tooltip
    var showTooltip = function (text, event) {
        if (!nodeRef.current)
            return;
        // Get the position depending on whether the scoreboard is minimized or not
        // When minimized, show at top center. When maximized, show near bottom above controlbar
        var rect = nodeRef.current.getBoundingClientRect();
        var centerX = rect.width / 2;
        // Positioning tooltip lower on the scoreboard, just above the control bar
        var centerY = isMinimized ? 20 : rect.height - 50; // Position it lower when maximized
        setTooltip({
            visible: true,
            text: text,
            position: { x: centerX, y: centerY },
        });
    };
    var hideTooltip = function () {
        setTooltip(function (prev) { return (__assign(__assign({}, prev), { visible: false })); });
    };
    // Keep track of the current game ID for updates
    var gameIdRef = useRef((_h = game === null || game === void 0 ? void 0 : game.game_id) !== null && _h !== void 0 ? _h : '');
    // Load favorites
    useEffect(function () {
        var loadFavorites = function () { return __awaiter(void 0, void 0, void 0, function () {
            var user;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0: return [4 /*yield*/, getCurrentUser()];
                    case 1:
                        user = _g.sent();
                        if (user && user.favorites) {
                            setFavorites(user.favorites);
                        }
                        return [2 /*return*/];
                }
            });
        }); };
        loadFavorites();
    }, []);
    // Load component visibility on mount
    useEffect(function () {
        var loadScoreboardVisibility = function () { return __awaiter(void 0, void 0, void 0, function () {
            var componentVisibility, visibility, error_2;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        _g.trys.push([0, 5, , 6]);
                        return [4 /*yield*/, storageUtils.get('componentVisibility')];
                    case 1:
                        componentVisibility = _g.sent();
                        if (!(componentVisibility &&
                            componentVisibility.scoreboard !== undefined)) return [3 /*break*/, 2];
                        setIsVisible(componentVisibility.scoreboard);
                        return [3 /*break*/, 4];
                    case 2: return [4 /*yield*/, storageUtils.get('scoreboardVisible')];
                    case 3:
                        visibility = _g.sent();
                        if (visibility !== undefined) {
                            setIsVisible(visibility);
                        }
                        _g.label = 4;
                    case 4: return [3 /*break*/, 6];
                    case 5:
                        error_2 = _g.sent();
                        console.error('Error loading scoreboard visibility:', error_2);
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        }); };
        loadScoreboardVisibility();
    }, []);
    // Handle drag stop with window boundaries, no center snapping
    var handleDragStop = function (_e, data) {
        var _g, _h;
        var x = data.x, y = data.y;
        var screenWidth = window.innerWidth;
        var screenHeight = window.innerHeight;
        var scoreboardWidth = ((_g = nodeRef.current) === null || _g === void 0 ? void 0 : _g.getBoundingClientRect().width) || 600;
        var scoreboardHeight = ((_h = nodeRef.current) === null || _h === void 0 ? void 0 : _h.getBoundingClientRect().height) || 200;
        // Snap top
        if (Math.abs(y) < SNAP_THRESHOLD) {
            y = 0;
        }
        // Snap left
        if (Math.abs(x) < SNAP_THRESHOLD) {
            x = 0;
        }
        // Snap right
        if (Math.abs(screenWidth - scoreboardWidth - x) < SNAP_THRESHOLD) {
            x = screenWidth - scoreboardWidth;
        }
        // Snap bottom
        if (Math.abs(screenHeight - scoreboardHeight - y) < SNAP_THRESHOLD) {
            y = screenHeight - scoreboardHeight;
        }
        // Keep scoreboard within window bounds
        x = Math.max(0, Math.min(screenWidth - scoreboardWidth, x));
        y = Math.max(0, Math.min(screenHeight - scoreboardHeight, y));
        setPosition({ x: x, y: y });
    };
    // Function to render a star icon for favorited teams
    var renderFavoriteStar = function (teamAbbreviation) {
        if (favorites.includes(teamAbbreviation)) {
            return (React.createElement("span", { className: "text-white inline-block ml-1 text-xs align-middle brightness-110", title: "Favorite Team", style: { textShadow: '0 0 5px rgba(255,255,255,0.6)' } }, "\u2605"));
        }
        return null;
    };
    var isLiveScoreboard = (gameData === null || gameData === void 0 ? void 0 : gameData.game_status) == 2 ||
        ((_j = gameData === null || gameData === void 0 ? void 0 : gameData.game_status_text) === null || _j === void 0 ? void 0 : _j.includes('Q')) ||
        ((_k = gameData === null || gameData === void 0 ? void 0 : gameData.game_status_text) === null || _k === void 0 ? void 0 : _k.includes('OT'));
    // Check if we have a pre-game clock format despite being marked as live
    // Use the utility function to check if the game clock is in pre-game format
    var hasPreGameClock = isLiveScoreboard &&
        (gameData === null || gameData === void 0 ? void 0 : gameData.game_clock) &&
        isPreGameClock(gameData.game_clock);
    // Handle window resizing to keep scoreboard within bounds
    useEffect(function () {
        var handleResize = function () {
            var _g, _h;
            var screenWidth = window.innerWidth;
            var screenHeight = window.innerHeight;
            var scoreboardWidth = ((_g = nodeRef.current) === null || _g === void 0 ? void 0 : _g.getBoundingClientRect().width) || 600;
            var scoreboardHeight = ((_h = nodeRef.current) === null || _h === void 0 ? void 0 : _h.getBoundingClientRect().height) || 200;
            var boxscorePosition = 540; // Position where boxscore starts from left
            var x = position.x, y = position.y;
            // Check if centered position would overlap with boxscore
            var centeredX = (screenWidth - scoreboardWidth) / 2;
            if (x === centeredX && centeredX < boxscorePosition && centeredX + scoreboardWidth > boxscorePosition) {
                // If it was in center position and would now overlap, adjust to the right of boxscore
                x = boxscorePosition + 20; // 20px gap from the boxscore
            }
            // Ensure scoreboard is within bounds
            x = Math.max(0, Math.min(screenWidth - scoreboardWidth, x));
            y = Math.max(0, Math.min(screenHeight - scoreboardHeight, y));
            setPosition({ x: x, y: y });
        };
        window.addEventListener('resize', handleResize);
        return function () {
            window.removeEventListener('resize', handleResize);
        };
    }, [position]);
    // Listen for updates
    useEffect(function () {
        // Update the ref when game prop changes
        if (game === null || game === void 0 ? void 0 : game.game_id) {
            gameIdRef.current = game.game_id;
            setGameData(game);
        }
        if (teamStatsProp) {
            setLoadedTeamStats(teamStatsProp);
        }
        var handleUpdates = function (event) {
            var _g, _h, _j, _k;
            // Handle scoreboard and team stats updates
            if (((_g = event.data) === null || _g === void 0 ? void 0 : _g.type) === 'SCOREBOARD_UPDATE') {
                var scoreboardForGame = (_h = event.data.data) === null || _h === void 0 ? void 0 : _h.scoreboard;
                // Add null check for team_stats before accessing data property
                var teamStatsForGame = (_k = (_j = event.data.data) === null || _j === void 0 ? void 0 : _j.team_stats) === null || _k === void 0 ? void 0 : _k.data;
                if (scoreboardForGame) {
                    console.log("[Scoreboard] Received update for game ".concat(gameData === null || gameData === void 0 ? void 0 : gameData.game_id, ":"), scoreboardForGame);
                    setGameData(scoreboardForGame);
                }
                if (teamStatsForGame) {
                    console.log("[Scoreboard] Received team stats update for game ".concat(gameData === null || gameData === void 0 ? void 0 : gameData.game_id, ":"), teamStatsForGame);
                    setLoadedTeamStats(teamStatsForGame);
                }
            }
        };
        window.addEventListener('message', handleUpdates);
        return function () {
            window.removeEventListener('message', handleUpdates);
        };
    }, [game, gameData === null || gameData === void 0 ? void 0 : gameData.game_id, teamStatsProp]);
    useEffect(function () {
        var loadTeamStats = function () { return __awaiter(void 0, void 0, void 0, function () {
            var stats, error_3;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        if (!(showStats && !teamStatsProp && !loadedTeamStats && !isLoading)) return [3 /*break*/, 5];
                        setIsLoading(true);
                        _g.label = 1;
                    case 1:
                        _g.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, storageUtils.get("teamStats")];
                    case 2:
                        stats = _g.sent();
                        if (stats) {
                            setLoadedTeamStats(stats);
                        }
                        return [3 /*break*/, 5];
                    case 3:
                        error_3 = _g.sent();
                        console.error('Error loading team stats from storage:', error_3);
                        return [3 /*break*/, 5];
                    case 4:
                        setIsLoading(false);
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        }); };
        loadTeamStats();
    }, [showStats, gameData === null || gameData === void 0 ? void 0 : gameData.game_id, teamStatsProp]);
    // Get RGB color values for the gradient with fallback for similar colors
    var awayRgbColor = getTeamRgbColorWithFallback((gameData === null || gameData === void 0 ? void 0 : gameData.away_team.team_tricode) || 'DEFAULT', (gameData === null || gameData === void 0 ? void 0 : gameData.home_team.team_tricode) || 'DEFAULT');
    var homeRgbColor = getTeamRgbColorWithFallback((gameData === null || gameData === void 0 ? void 0 : gameData.home_team.team_tricode) || 'DEFAULT', (gameData === null || gameData === void 0 ? void 0 : gameData.away_team.team_tricode) || 'DEFAULT');
    // Don't render anything if not visible
    if (!isVisible) {
        return null;
    }
    if (!gameData) {
        // Calculate center position for loading state with boxscore avoidance logic
        var screenWidth = window.innerWidth;
        var scoreboardWidth = 600;
        var boxscorePosition = 540; // Position where boxscore starts from left
        // Calculate centered position
        var initialX = (screenWidth - scoreboardWidth) / 2;
        // Check if centered position would overlap with boxscore
        if (initialX < boxscorePosition && initialX + scoreboardWidth > boxscorePosition) {
            // Adjust to position to the right of boxscore
            initialX = boxscorePosition + 20; // 20px gap from the boxscore
        }
        var initialY = 20; // Slightly below the top edge
        return (React.createElement("div", { style: {
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                zIndex: 2147483647,
                pointerEvents: 'none',
            } },
            React.createElement("div", { style: {
                    position: 'absolute',
                    left: initialX,
                    top: initialY,
                    pointerEvents: 'auto',
                }, className: "w-[600px] rounded-2xl bg-black/80 backdrop-blur-sm p-6 text-white overflow-hidden filter drop-shadow-[0_0_15px_rgba(0,0,0,0.5)]" },
                React.createElement("div", { className: "flex items-center justify-center space-x-3" },
                    React.createElement("div", { className: "animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white" }),
                    React.createElement("div", { className: "text-center text-gray-300" }, "Loading scoreboard data...")))));
    }
    return (React.createElement("div", { style: {
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 2147483647,
            pointerEvents: 'none', // Allow click through to underlying elements
        } },
        React.createElement(Draggable, { handle: ".handle", nodeRef: nodeRef, position: position, bounds: "parent", onStop: handleDragStop, onDrag: function (_e, data) {
                // Update position continuously so the scoreboard follows the mouse
                setPosition({ x: data.x, y: data.y });
            } },
            React.createElement("div", { ref: nodeRef, className: "w-[600px] rounded-2xl text-white overflow-hidden filter drop-shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all duration-300", style: {
                    boxShadow: "0 10px 25px -5px rgba(".concat(isLiveScoreboard ? awayRgbColor : '0,0,0', ", 0.3),\n                        0 10px 10px -5px rgba(").concat(isLiveScoreboard ? homeRgbColor : '0,0,0', ", 0.3)"),
                    backdropFilter: 'blur(8px)',
                    pointerEvents: 'auto', // Enable interactions within the scoreboard
                } },
                tooltip.visible && (React.createElement("div", { className: "absolute bg-gray-800 text-white text-xs rounded py-1.5 px-3 shadow-lg z-[9999] pointer-events-none transition-opacity duration-200 ease-in-out", style: {
                        left: "".concat(tooltip.position.x, "px"),
                        top: "".concat(tooltip.position.y, "px"),
                        transform: 'translate(-50%, 0)',
                        opacity: tooltip.visible ? 1 : 0,
                        width: 'auto',
                        maxWidth: '200px',
                        textAlign: 'center',
                        backdropFilter: 'blur(2px)',
                        border: '1px solid rgba(255,255,255,0.1)',
                    } }, tooltip.text)),
                isMinimized ? (
                // Minimized view
                React.createElement("div", { className: "bg-black handle cursor-move relative overflow-hidden h-12 flex items-center px-3" },
                    React.createElement("div", { className: "absolute inset-0 w-full h-full z-[1]", style: {
                            backgroundImage: "radial-gradient(circle, rgba(255, 255, 255, 0.05) 0.8px, transparent 0.8px)",
                            backgroundSize: '8px 8px',
                        } }),
                    React.createElement("div", { className: "flex items-center w-[30%] justify-start relative z-[5]" },
                        React.createElement("div", { className: "w-8 h-8 mr-2" },
                            React.createElement("img", { src: "https://cdn.nba.com/logos/nba/".concat(gameData === null || gameData === void 0 ? void 0 : gameData.away_team.team_id, "/global/L/logo.svg"), alt: gameData === null || gameData === void 0 ? void 0 : gameData.away_team.team_name, className: "w-full h-full object-contain", draggable: "false" })),
                        React.createElement("div", { className: "flex items-center" },
                            React.createElement("span", { className: "font-bold font-anton" }, hideScore ? "--" : gameData === null || gameData === void 0 ? void 0 : gameData.away_team.score),
                            renderFavoriteStar(gameData === null || gameData === void 0 ? void 0 : gameData.away_team.team_tricode))),
                    React.createElement("div", { className: "flex items-center justify-center w-[40%] relative z-[5]" },
                        (isLiveScoreboard || ((_l = loadedTeamStats === null || loadedTeamStats === void 0 ? void 0 : loadedTeamStats.period) !== null && _l !== void 0 ? _l : 0) > 0) && (React.createElement(LivePulse, null)),
                        React.createElement("span", { className: "text-sm font-medium mx-2" }, ((_m = loadedTeamStats === null || loadedTeamStats === void 0 ? void 0 : loadedTeamStats.period) !== null && _m !== void 0 ? _m : 0) > 0 &&
                            (loadedTeamStats === null || loadedTeamStats === void 0 ? void 0 : loadedTeamStats.game_clock)
                            ? formatGameStatus(loadedTeamStats.period, loadedTeamStats.game_clock)
                            : isLiveScoreboard
                                ? hasPreGameClock
                                    ? (gameData === null || gameData === void 0 ? void 0 : gameData.period)
                                        ? "Q".concat(gameData.period)
                                        : gameData === null || gameData === void 0 ? void 0 : gameData.game_status_text
                                    : formatGameStatus(gameData === null || gameData === void 0 ? void 0 : gameData.period, gameData === null || gameData === void 0 ? void 0 : gameData.game_clock) || (gameData === null || gameData === void 0 ? void 0 : gameData.game_status_text)
                                : gameData === null || gameData === void 0 ? void 0 : gameData.game_status_text),
                        React.createElement("div", { className: "flex items-center space-x-1" },
                            React.createElement("div", { className: "text-white/70 hover:text-white p-1 transition-colors cursor-move group relative", onMouseEnter: function (e) { return showTooltip('Drag', e); }, onMouseLeave: hideTooltip },
                                React.createElement(Grip, { size: 18 })),
                            React.createElement("button", { onClick: function () {
                                    userEventTracker.track('scoreboard_resize', {
                                        action: 'maximize',
                                        game_id: gameData === null || gameData === void 0 ? void 0 : gameData.game_id,
                                        away_team: gameData === null || gameData === void 0 ? void 0 : gameData.away_team.team_tricode,
                                        home_team: gameData === null || gameData === void 0 ? void 0 : gameData.home_team.team_tricode,
                                    });
                                    setIsMinimized(false);
                                }, className: "text-white/70 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors group relative", onMouseEnter: function (e) { return showTooltip('Maximize', e); }, onMouseLeave: hideTooltip },
                                React.createElement(Maximize2, { size: 18 })),
                            React.createElement("button", { onClick: hideScoreboard, className: "text-white/70 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors group relative", onMouseEnter: function (e) { return showTooltip('Hide Scoreboard', e); }, onMouseLeave: hideTooltip },
                                React.createElement(EyeOff, { size: 18 })))),
                    React.createElement("div", { className: "flex items-center w-[30%] justify-end relative z-[5]" },
                        React.createElement("div", { className: "flex items-center" },
                            React.createElement("span", { className: "font-bold font-anton" }, hideScore ? "--" : gameData === null || gameData === void 0 ? void 0 : gameData.home_team.score),
                            renderFavoriteStar(gameData === null || gameData === void 0 ? void 0 : gameData.home_team.team_tricode)),
                        React.createElement("div", { className: "w-8 h-8 ml-2" },
                            React.createElement("img", { src: "https://cdn.nba.com/logos/nba/".concat(gameData === null || gameData === void 0 ? void 0 : gameData.home_team.team_id, "/global/L/logo.svg"), alt: gameData === null || gameData === void 0 ? void 0 : gameData.home_team.team_name, className: "w-full h-full object-contain", draggable: "false" }))))) : (
                // Maximized view header
                React.createElement("div", { className: "handle cursor-move p-2 relative border-white/10" },
                    React.createElement("div", { className: "absolute inset-0 w-full h-full backdrop-blur-md", style: {
                            background: "linear-gradient(to right, \n                  rgb(".concat(awayRgbColor, ") 0%, \n                  rgb(").concat(awayRgbColor, ") 40%, \n                  rgb(").concat(awayRgbColor, ") 40%, \n                  rgb(").concat(homeRgbColor, ") 60%, \n                  rgb(").concat(homeRgbColor, ") 60%, \n                  rgb(").concat(homeRgbColor, ") 100%)"),
                            opacity: 0.8,
                            backdropFilter: 'blur(8px)',
                        } }),
                    React.createElement("div", { className: "absolute inset-0 w-full h-full z-[1]", style: {
                            backgroundImage: "radial-gradient(circle, rgba(255, 255, 255, 0.05) 0.8px, transparent 0.8px)",
                            backgroundSize: '8px 8px',
                        } }),
                    React.createElement("div", { className: "flex justify-center items-center relative z-[5] h-6" },
                        React.createElement(Grip, { size: 20, className: "text-white/70" })))),
                !isMinimized && (React.createElement("div", { className: "flex relative overflow-hidden" },
                    React.createElement("div", { className: "absolute inset-0 w-full h-full z-[4] pointer-events-none", style: {
                            background: 'linear-gradient(to bottom, transparent 60%, rgba(0,0,0,0.4) 100%)',
                        } }),
                    React.createElement("div", { className: "w-[40%] py-4 flex flex-col items-center justify-center transition-all duration-300 group relative overflow-hidden" },
                        React.createElement("div", { className: "absolute inset-0 w-full h-full transition-all duration-300 group-hover:opacity-90 backdrop-blur-md", style: {
                                backgroundColor: "rgb(".concat(awayRgbColor, ")"),
                                opacity: 0.8,
                            } }),
                        React.createElement("div", { className: "absolute inset-0 w-full h-full z-[1]", style: {
                                backgroundImage: "radial-gradient(circle, rgba(255, 255, 255, 0.05) 0.8px, transparent 0.8px)",
                                backgroundSize: '8px 8px',
                            } }),
                        React.createElement("div", { className: "flex flex-col items-center justify-center z-[5]" },
                            React.createElement("div", { className: "h-[4rem] flex items-center justify-center mb-2" }, hideScore ? (React.createElement("div", { className: "text-6xl font-bold font-anton mb-0 transition-all duration-300 group-hover:scale-110" }, "--")) : (React.createElement(AnimatedScore, { score: gameData === null || gameData === void 0 ? void 0 : gameData.away_team.score, className: "text-6xl font-bold font-anton mb-0 transition-all duration-300 group-hover:scale-110" }))),
                            React.createElement("img", { src: "https://cdn.nba.com/logos/nba/".concat(gameData === null || gameData === void 0 ? void 0 : gameData.away_team.team_id, "/global/L/logo.svg"), alt: gameData === null || gameData === void 0 ? void 0 : gameData.away_team.team_name, className: "w-11 h-11 mb-1 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 drop-shadow-lg", draggable: "false" }),
                            React.createElement("div", { className: "text-center" },
                                React.createElement("div", { className: "text-sm font-medium flex items-center justify-center" }, gameData === null || gameData === void 0 ? void 0 :
                                    gameData.away_team.team_city,
                                    ' ', gameData === null || gameData === void 0 ? void 0 :
                                    gameData.away_team.team_name,
                                    renderFavoriteStar(gameData === null || gameData === void 0 ? void 0 : gameData.away_team.team_tricode)),
                                React.createElement("div", { className: "text-xs text-gray-300" }, gameData === null || gameData === void 0 ? void 0 :
                                    gameData.away_team.wins,
                                    "-", gameData === null || gameData === void 0 ? void 0 :
                                    gameData.away_team.losses)))),
                    React.createElement("div", { className: "w-[20%] flex items-center justify-center relative overflow-hidden" },
                        React.createElement("div", { className: "absolute inset-0 w-full h-full backdrop-blur-md", style: {
                                background: "linear-gradient(to right, rgb(".concat(awayRgbColor, "), rgb(").concat(homeRgbColor, "))"),
                                opacity: 0.8,
                                backdropFilter: 'blur(8px)',
                            } }),
                        React.createElement("div", { className: "absolute inset-0 w-full h-full z-[1]", style: {
                                backgroundImage: "radial-gradient(circle, rgba(255, 255, 255, 0.05) 0.8px, transparent 0.8px)",
                                backgroundSize: '8px 8px',
                            } }),
                        React.createElement("div", { className: "absolute inset-0 opacity-20", style: {
                                backgroundImage: isLiveScoreboard
                                    ? "radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, transparent 70%)"
                                    : 'none',
                                animation: isLiveScoreboard ? 'pulse 2s infinite' : 'none',
                            } }),
                        React.createElement("div", { className: "text-center z-[5] p-2 rounded-lg" },
                            React.createElement("div", { className: "flex items-center justify-center" },
                                (isLiveScoreboard ||
                                    ((_o = loadedTeamStats === null || loadedTeamStats === void 0 ? void 0 : loadedTeamStats.period) !== null && _o !== void 0 ? _o : 0) > 0) && React.createElement(LivePulse, null),
                                React.createElement("div", { className: "text-lg font-bold drop-shadow-md text-white" }, ((_p = loadedTeamStats === null || loadedTeamStats === void 0 ? void 0 : loadedTeamStats.period) !== null && _p !== void 0 ? _p : 0) > 0 &&
                                    (loadedTeamStats === null || loadedTeamStats === void 0 ? void 0 : loadedTeamStats.game_clock)
                                    ? formatGameStatus(loadedTeamStats.period, loadedTeamStats.game_clock)
                                    : isLiveScoreboard
                                        ? hasPreGameClock
                                            ? (gameData === null || gameData === void 0 ? void 0 : gameData.period)
                                                ? "Q".concat(gameData.period)
                                                : gameData === null || gameData === void 0 ? void 0 : gameData.game_status_text
                                            : formatGameStatus(gameData === null || gameData === void 0 ? void 0 : gameData.period, gameData === null || gameData === void 0 ? void 0 : gameData.game_clock) || (gameData === null || gameData === void 0 ? void 0 : gameData.game_status_text)
                                        : gameData === null || gameData === void 0 ? void 0 : gameData.game_status_text)))),
                    React.createElement("div", { className: "w-[40%] py-4 flex flex-col items-center justify-center transition-all duration-300 group relative overflow-hidden" },
                        React.createElement("div", { className: "absolute inset-0 w-full h-full transition-all duration-300 group-hover:opacity-90 backdrop-blur-md", style: {
                                backgroundColor: "rgb(".concat(homeRgbColor, ")"),
                                opacity: 0.8,
                                backdropFilter: 'blur(8px)',
                            } }),
                        React.createElement("div", { className: "absolute inset-0 w-full h-full z-[1]", style: {
                                backgroundImage: "radial-gradient(circle, rgba(255, 255, 255, 0.05) 0.8px, transparent 0.8px)",
                                backgroundSize: '8px 8px',
                            } }),
                        React.createElement("div", { className: "flex flex-col items-center justify-center z-[5]" },
                            React.createElement("div", { className: "h-[4rem] flex items-center justify-center mb-2" }, hideScore ? (React.createElement("div", { className: "text-6xl font-bold font-anton mb-0 transition-all duration-300 group-hover:scale-110" }, "--")) : (React.createElement(AnimatedScore, { score: gameData === null || gameData === void 0 ? void 0 : gameData.home_team.score, className: "text-6xl font-bold font-anton mb-0 transition-all duration-300 group-hover:scale-110" }))),
                            React.createElement("img", { src: "https://cdn.nba.com/logos/nba/".concat(gameData === null || gameData === void 0 ? void 0 : gameData.home_team.team_id, "/global/L/logo.svg"), alt: gameData === null || gameData === void 0 ? void 0 : gameData.home_team.team_name, className: "w-11 h-11 mb-1 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 drop-shadow-lg", draggable: "false" }),
                            React.createElement("div", { className: "text-center" },
                                React.createElement("div", { className: "text-sm font-medium flex items-center justify-center" }, gameData === null || gameData === void 0 ? void 0 :
                                    gameData.home_team.team_city,
                                    ' ', gameData === null || gameData === void 0 ? void 0 :
                                    gameData.home_team.team_name,
                                    renderFavoriteStar(gameData === null || gameData === void 0 ? void 0 : gameData.home_team.team_tricode)),
                                React.createElement("div", { className: "text-xs text-gray-300" }, gameData === null || gameData === void 0 ? void 0 :
                                    gameData.home_team.wins,
                                    "-", gameData === null || gameData === void 0 ? void 0 :
                                    gameData.home_team.losses)))))),
                !isMinimized && (React.createElement("div", { className: "bg-black/80 backdrop-blur-sm relative" },
                    React.createElement("div", { className: "grid grid-cols-5 border-t border-white/10 relative z-[5]" },
                        React.createElement("button", { onClick: function () {
                                // Track button click
                                userEventTracker.trackButtonClick('scoreboard_team_stats_toggle', {
                                    action: showStats ? 'hide' : 'show',
                                    game_id: gameData === null || gameData === void 0 ? void 0 : gameData.game_id,
                                    away_team: gameData === null || gameData === void 0 ? void 0 : gameData.away_team.team_tricode,
                                    home_team: gameData === null || gameData === void 0 ? void 0 : gameData.home_team.team_tricode,
                                });
                                setActiveTab('stats');
                                setShowStats(!showStats);
                                if (showPeriods)
                                    setShowPeriods(false);
                            }, className: "col-span-2 flex items-center justify-center space-x-2 text-xs py-1.5 transition-colors ".concat(showStats && activeTab === 'stats'
                                ? 'bg-blue-500/30 text-white'
                                : 'bg-white/5 hover:bg-white/10 text-white/70 hover:text-white'), onMouseEnter: function (e) {
                                return showTooltip(showStats ? 'Hide Team Stats' : 'Show Team Stats', e);
                            }, onMouseLeave: hideTooltip },
                            React.createElement("span", { className: "font-medium" }, "Team Stats"),
                            React.createElement("div", { className: "transition-transform duration-300", style: {
                                    transform: showStats ? 'rotate(180deg)' : 'rotate(0deg)',
                                } },
                                React.createElement(ChevronDown, { size: 18 }))),
                        React.createElement("div", { className: "col-span-1 flex items-center justify-center space-x-1 py-1.5" },
                            React.createElement("button", { onClick: function () {
                                    userEventTracker.track('scoreboard_resize', {
                                        action: 'minimize',
                                        game_id: gameData === null || gameData === void 0 ? void 0 : gameData.game_id,
                                        away_team: gameData === null || gameData === void 0 ? void 0 : gameData.away_team.team_tricode,
                                        home_team: gameData === null || gameData === void 0 ? void 0 : gameData.home_team.team_tricode,
                                    });
                                    setIsMinimized(true);
                                }, className: "text-white/70 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors group relative", onMouseEnter: function (e) { return showTooltip('Minimize', e); }, onMouseLeave: hideTooltip },
                                React.createElement(Minimize2, { size: 18 })),
                            React.createElement("button", { onClick: hideScoreboard, className: "text-white/70 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors group relative", onMouseEnter: function (e) { return showTooltip('Hide Scoreboard', e); }, onMouseLeave: hideTooltip },
                                React.createElement(EyeOff, { size: 18 }))),
                        React.createElement("button", { onClick: function () {
                                // Track button click
                                userEventTracker.trackButtonClick('scoreboard_periods_toggle', {
                                    action: showPeriods ? 'hide' : 'show',
                                    game_id: gameData === null || gameData === void 0 ? void 0 : gameData.game_id,
                                    away_team: gameData === null || gameData === void 0 ? void 0 : gameData.away_team.team_tricode,
                                    home_team: gameData === null || gameData === void 0 ? void 0 : gameData.home_team.team_tricode,
                                });
                                setActiveTab('periods');
                                setShowPeriods(!showPeriods);
                                if (showStats)
                                    setShowStats(false);
                            }, className: "col-span-2 flex items-center justify-center space-x-2 text-xs py-1.5 transition-colors ".concat(showPeriods && activeTab === 'periods'
                                ? 'bg-blue-500/30 text-white'
                                : 'bg-white/5 hover:bg-white/10 text-white/70 hover:text-white'), onMouseEnter: function (e) {
                                return showTooltip(showPeriods
                                    ? 'Hide Score By Period'
                                    : 'Show Score By Period', e);
                            }, onMouseLeave: hideTooltip },
                            React.createElement("span", { className: "font-medium" }, "Score By Period"),
                            React.createElement("div", { className: "transition-transform duration-300", style: {
                                    transform: showPeriods
                                        ? 'rotate(180deg)'
                                        : 'rotate(0deg)',
                                } },
                                React.createElement(ChevronDown, { size: 18 })))),
                    React.createElement("div", { ref: statsRef, className: "overflow-hidden transition-[max-height] duration-500 ease-in-out", style: {
                            maxHeight: showStats || showPeriods
                                ? isLoading
                                    ? '100px'
                                    : loadedTeamStats || teamStatsProp
                                        ? '300px'
                                        : '60px'
                                : '0px',
                        } },
                        React.createElement("div", { className: "px-4 pb-4 relative z-[5]" },
                            activeTab === 'stats' && (React.createElement(React.Fragment, null, isLoading ? (React.createElement("div", { className: "flex justify-center p-4" },
                                React.createElement("div", { className: "animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white" }))) : teamStatsProp || loadedTeamStats ? (React.createElement("div", { className: "max-h-[300px] overflow-y-auto stats-scroll bg-black/30 rounded-lg" }, (function () {
                                var _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8, _9, _10, _11, _12, _13, _14, _15;
                                var stats = loadedTeamStats || teamStatsProp;
                                return (React.createElement(React.Fragment, null,
                                    React.createElement(StatBar, { label: "Largest Lead", value1: ((_g = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _g === void 0 ? void 0 : _g.biggest_lead) || 0, value2: ((_h = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _h === void 0 ? void 0 : _h.biggest_lead) || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Field Goal %", value1: (((_j = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _j === void 0 ? void 0 : _j.field_goals_percentage) || 0) * 100, value2: (((_k = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _k === void 0 ? void 0 : _k.field_goals_percentage) || 0) * 100, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Three Point %", value1: (((_l = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _l === void 0 ? void 0 : _l.three_pointers_percentage) || 0) * 100, value2: (((_m = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _m === void 0 ? void 0 : _m.three_pointers_percentage) || 0) * 100, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Free Throw %", value1: (((_o = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _o === void 0 ? void 0 : _o.free_throws_percentage) || 0) * 100, value2: (((_p = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _p === void 0 ? void 0 : _p.free_throws_percentage) || 0) * 100, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Rebounds", value1: ((_q = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _q === void 0 ? void 0 : _q.rebounds_total) || 0, value2: ((_r = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _r === void 0 ? void 0 : _r.rebounds_total) || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Offensive Rebounds", value1: ((_s = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _s === void 0 ? void 0 : _s.rebounds_offensive) || 0, value2: ((_t = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _t === void 0 ? void 0 : _t.rebounds_offensive) || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Defensive Rebounds", value1: ((_u = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _u === void 0 ? void 0 : _u.rebounds_defensive) || 0, value2: ((_v = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _v === void 0 ? void 0 : _v.rebounds_defensive) || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Assists", value1: ((_w = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _w === void 0 ? void 0 : _w.assists) || 0, value2: ((_x = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _x === void 0 ? void 0 : _x.assists) || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Blocks", value1: ((_y = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _y === void 0 ? void 0 : _y.blocks) || 0, value2: ((_z = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _z === void 0 ? void 0 : _z.blocks) || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Steals", value1: ((_0 = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _0 === void 0 ? void 0 : _0.steals) || 0, value2: ((_1 = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _1 === void 0 ? void 0 : _1.steals) || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Turnovers", value1: ((_2 = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _2 === void 0 ? void 0 : _2.turnovers) || 0, value2: ((_3 = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _3 === void 0 ? void 0 : _3.turnovers) || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Points Off Turnovers", value1: ((_4 = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _4 === void 0 ? void 0 : _4.points_from_turnovers) || 0, value2: ((_5 = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _5 === void 0 ? void 0 : _5.points_from_turnovers) || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Bench Points", value1: ((_6 = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _6 === void 0 ? void 0 : _6.bench_points) || 0, value2: ((_7 = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _7 === void 0 ? void 0 : _7.bench_points) || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Points in the Paint", value1: ((_8 = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _8 === void 0 ? void 0 : _8.points_in_the_paint) || 0, value2: ((_9 = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _9 === void 0 ? void 0 : _9.points_in_the_paint) || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Fast Break Points", value1: ((_10 = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _10 === void 0 ? void 0 : _10.points_fast_break) ||
                                            0, value2: ((_11 = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _11 === void 0 ? void 0 : _11.points_fast_break) ||
                                            0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Second Chance Points", value1: ((_12 = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _12 === void 0 ? void 0 : _12.points_second_chance) || 0, value2: ((_13 = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _13 === void 0 ? void 0 : _13.points_second_chance) || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
                                    React.createElement(StatBar, { label: "Fouls", value1: ((_14 = stats === null || stats === void 0 ? void 0 : stats.away_team_stats) === null || _14 === void 0 ? void 0 : _14.fouls_personal) || 0, value2: ((_15 = stats === null || stats === void 0 ? void 0 : stats.home_team_stats) === null || _15 === void 0 ? void 0 : _15.fouls_personal) || 0, team1Color: awayRgbColor, team2Color: homeRgbColor })));
                            })())) : (React.createElement("div", { className: "text-center p-4 text-gray-400" }, "Stats not available for this game")))),
                            activeTab === 'periods' && (React.createElement("div", { className: "max-h-[300px] overflow-y-auto stats-scroll bg-black/30 rounded-lg p-3" }, (gameData === null || gameData === void 0 ? void 0 : gameData.away_team.periods) &&
                                (gameData === null || gameData === void 0 ? void 0 : gameData.home_team.periods) &&
                                gameData.away_team.periods.length > 0 ? (React.createElement("div", { className: "w-full" },
                                React.createElement("table", { className: "w-full text-sm" },
                                    React.createElement("thead", null,
                                        React.createElement("tr", { className: "border-b border-white/10" },
                                            React.createElement("th", { className: "text-left p-2 text-white/70" }, "Team"),
                                            gameData.away_team.periods.map(function (period, index) { return (React.createElement("th", { key: index, className: "text-center p-2 text-white/70" }, period.period_type === 'REGULAR'
                                                ? "Q".concat(period.period)
                                                : "OT".concat(period.period - 4))); }),
                                            React.createElement("th", { className: "text-center p-2 text-white/70" }, "Total"))),
                                    React.createElement("tbody", null,
                                        React.createElement("tr", { className: "border-b border-white/10 hover:bg-white/5 group" },
                                            React.createElement("td", { className: "p-2 flex items-center" },
                                                React.createElement("div", { className: "w-6 h-6 mr-2 flex-shrink-0" },
                                                    React.createElement("img", { src: "https://cdn.nba.com/logos/nba/".concat(gameData.away_team.team_id, "/global/L/logo.svg"), alt: gameData.away_team.team_name, className: "w-full h-full object-contain" })),
                                                React.createElement("div", { className: "flex items-center" },
                                                    React.createElement("span", { className: "text-xs" }, gameData.away_team.team_tricode),
                                                    renderFavoriteStar(gameData.away_team.team_tricode))),
                                            gameData.away_team.periods.map(function (period, index) {
                                                var awayScore = period.score;
                                                var homeScore = gameData.home_team.periods[index].score;
                                                var diff = awayScore - homeScore;
                                                var diffText = diff > 0 ? "+".concat(diff) : diff < 0 ? "".concat(diff) : '';
                                                var diffClass = diff > 0 ? 'text-green-400' : diff < 0 ? 'text-red-400' : '';
                                                return (React.createElement("td", { key: index, className: "text-center p-2 relative group/period" },
                                                    React.createElement("span", null, period.score),
                                                    React.createElement("span", { className: "absolute top-[-18px] left-0 right-0 opacity-0 group-hover/period:opacity-100 transition-opacity duration-300 text-xs font-bold px-1 py-0.5 rounded bg-black/70 ".concat(diffClass) }, diffText)));
                                            }),
                                            React.createElement("td", { className: "text-center p-2 font-bold font-anton" }, gameData.away_team.score)),
                                        React.createElement("tr", { className: "hover:bg-white/5 group" },
                                            React.createElement("td", { className: "p-2 flex items-center" },
                                                React.createElement("div", { className: "w-6 h-6 mr-2 flex-shrink-0" },
                                                    React.createElement("img", { src: "https://cdn.nba.com/logos/nba/".concat(gameData.home_team.team_id, "/global/L/logo.svg"), alt: gameData.home_team.team_name, className: "w-full h-full object-contain" })),
                                                React.createElement("div", { className: "flex items-center" },
                                                    React.createElement("span", { className: "text-xs" }, gameData.home_team.team_tricode),
                                                    renderFavoriteStar(gameData.home_team.team_tricode))),
                                            gameData.home_team.periods.map(function (period, index) {
                                                var homeScore = period.score;
                                                var awayScore = gameData.away_team.periods[index].score;
                                                var diff = homeScore - awayScore;
                                                var diffText = diff > 0 ? "+".concat(diff) : diff < 0 ? "".concat(diff) : '';
                                                var diffClass = diff > 0 ? 'text-green-400' : diff < 0 ? 'text-red-400' : '';
                                                return (React.createElement("td", { key: index, className: "text-center p-2 relative group/period" },
                                                    React.createElement("span", null, period.score),
                                                    React.createElement("span", { className: "absolute top-[-18px] left-0 right-0 opacity-0 group-hover/period:opacity-100 transition-opacity duration-300 text-xs font-bold px-1 py-0.5 rounded bg-black/70 ".concat(diffClass) }, diffText)));
                                            }),
                                            React.createElement("td", { className: "text-center p-2 font-bold font-anton" }, gameData.home_team.score)))))) : (React.createElement("div", { className: "text-center p-4 text-gray-400" }, "Period scores not available for this game")))))))),
                React.createElement("style", null, "\n            @keyframes pulse {\n              0% {\n                opacity: 0.7;\n              }\n              50% {\n                opacity: 0.7;\n              }\n              100% {\n                opacity: 0.7;\n              }\n            }\n            .stats-scroll::-webkit-scrollbar {\n              width: 8px;\n            }\n            .stats-scroll::-webkit-scrollbar-track {\n              background: rgba(0, 0, 0, 0.1);\n              border-radius: 4px;\n            }\n            .stats-scroll::-webkit-scrollbar-thumb {\n              background: rgba(255, 255, 255, 0.2);\n              border-radius: 4px;\n            }\n            .stats-scroll::-webkit-scrollbar-thumb:hover {\n              background: rgba(255, 255, 255, 0.3);\n            }\n            /* Disable text selection */\n            * {\n              user-select: none;\n              -webkit-user-select: none;\n              -moz-user-select: none;\n              -ms-user-select: none;\n            }\n          ")))));
};
_c = Scoreboard;
$RefreshReg$(_c, "Scoreboard");
_f(Scoreboard, "8Yy7gR6Av+VCOCCv8XoUaPdkgzY=");
export default Scoreboard;
