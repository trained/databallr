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
import React, { useState, useEffect, useRef } from 'react';
import { Minimize2, Maximize2, EyeOff, Grip } from 'lucide-react';
import { PeriodSelector } from './PeriodSelector';
import { PlayFilter } from './PlayFilter';
import Draggable from 'react-draggable';
import { PlayByPlayList } from './PlayByPlayList';
import { PlayByPlayHeader } from './PlayByPlayHeader';
import userEventTracker from '@/lib/userEventTracker';
// Helper function to filter plays
var filterPlays = function (allPlays, periodFilter, typeFilters) {
    var result = __spreadArray([], allPlays, true);
    // Filter by period if selected
    if (periodFilter !== null) {
        result = result.filter(function (play) { return play.period === periodFilter; });
    }
    // Apply action type filters
    var enabledTypes = Object.entries(typeFilters)
        .filter(function (_c) {
        var _ = _c[0], enabled = _c[1];
        return enabled;
    })
        .map(function (_c) {
        var type = _c[0];
        return type;
    });
    if (enabledTypes.length > 0) {
        result = result.filter(function (play) {
            var _c;
            var actionType = ((_c = play.actionType) === null || _c === void 0 ? void 0 : _c.toLowerCase()) || '';
            // Match based on filter categories
            // Scoring plays (2pt, 3pt, freethrow)
            if (enabledTypes.includes('scoring') &&
                (actionType.includes('2pt') ||
                    actionType.includes('3pt') ||
                    actionType.includes('freethrow'))) {
                return true;
            }
            // Defensive plays (blocks and steals)
            if (enabledTypes.includes('defensive') &&
                (actionType.includes('block') || actionType.includes('steal'))) {
                return true;
            }
            // Rebounds
            if (enabledTypes.includes('rebounds') && actionType.includes('rebound')) {
                return true;
            }
            // Other plays (everything else)
            if (enabledTypes.includes('other') &&
                !actionType.includes('2pt') &&
                !actionType.includes('3pt') &&
                !actionType.includes('freethrow') &&
                !actionType.includes('block') &&
                !actionType.includes('steal') &&
                !actionType.includes('rebound')) {
                return true;
            }
            return false;
        });
    }
    return result;
};
export function PlayByPlay(_c) {
    var _d, _f, _g, _h, _j, _k, _l;
    var onClose = _c.onClose, event = _c.event, initialData = _c.initialData, _m = _c.loading, loading = _m === void 0 ? false : _m;
    _b();
    var _o = useState(false), isMinimized = _o[0], setIsMinimized = _o[1];
    var _p = useState((initialData === null || initialData === void 0 ? void 0 : initialData.actions) || []), plays = _p[0], setPlays = _p[1];
    var _q = useState(loading), isLoading = _q[0], setIsLoading = _q[1];
    var _r = useState(null), selectedPeriod = _r[0], setSelectedPeriod = _r[1];
    var _s = useState({
        scoring: true,
        defensive: true,
        rebounds: true,
        other: false,
    }), activeFilters = _s[0], setActiveFilters = _s[1];
    var boxRef = useRef(null);
    var gameId = ((_d = event === null || event === void 0 ? void 0 : event.game_data) === null || _d === void 0 ? void 0 : _d.game_id) || '';
    // Centralized tooltip state
    var _t = useState({
        visible: false,
        text: '',
        position: { x: 0, y: 0 },
    }), tooltip = _t[0], setTooltip = _t[1];
    // Controlled drag position + threshold
    var _u = useState(function () {
        // Calculate initial position: bottom right corner
        var screenWidth = window.innerWidth;
        var screenHeight = window.innerHeight;
        var playByPlayWidth = 1000; // Default width
        var playByPlayHeight = 260; // Approximate height when minimized
        // Position it at the bottom right corner
        var initialX = screenWidth - playByPlayWidth;
        var initialY = screenHeight - playByPlayHeight;
        return { x: initialX, y: initialY };
    }), position = _u[0], setPosition = _u[1];
    var SNAP_THRESHOLD = 50;
    // Function to update the CSS variables for playcard dimensions
    var setPlayByPlayWidth = function () {
        if (boxRef.current) {
            if (!isMinimized) {
                // When maximized, capture the current width and set it as the variable
                var width = boxRef.current.getBoundingClientRect().width;
                document.documentElement.style.setProperty('--playbyplay-width', "".concat(width, "px"));
            }
            // Set the consistent playcard dimensions
            document.documentElement.style.setProperty('--playcard-width', '420px');
            document.documentElement.style.setProperty('--playcard-min-height', '180px');
        }
    };
    // Methods to show and hide tooltip
    var showTooltip = function (text, event) {
        if (!boxRef.current)
            return;
        // Get the center position of the box
        var boxRect = boxRef.current.getBoundingClientRect();
        var centerX = boxRect.width / 2;
        var centerY = 40; // Position near the top of the box
        setTooltip({
            visible: true,
            text: text,
            position: { x: centerX, y: centerY },
        });
    };
    var hideTooltip = function () {
        setTooltip(function (prev) { return (__assign(__assign({}, prev), { visible: false })); });
    };
    // Snap logic in onStop
    var handleDragStop = function (_e, data) {
        var _c, _d;
        var x = data.x, y = data.y;
        var screenWidth = window.innerWidth;
        var screenHeight = window.innerHeight;
        var boxWidth = ((_c = boxRef.current) === null || _c === void 0 ? void 0 : _c.getBoundingClientRect().width) || 420;
        var boxHeight = ((_d = boxRef.current) === null || _d === void 0 ? void 0 : _d.getBoundingClientRect().height) || 180;
        // Snap top
        if (Math.abs(y) < SNAP_THRESHOLD) {
            y = 0;
        }
        // Snap left
        if (Math.abs(x) < SNAP_THRESHOLD) {
            x = 0;
        }
        // Snap right
        if (Math.abs(screenWidth - boxWidth - x) < SNAP_THRESHOLD) {
            x = screenWidth - boxWidth;
        }
        // Snap bottom
        if (Math.abs(screenHeight - boxHeight - y) < SNAP_THRESHOLD) {
            y = screenHeight - boxHeight;
        }
        // Keep playbyplay within window bounds
        x = Math.max(0, Math.min(screenWidth - boxWidth, x));
        y = Math.max(0, Math.min(screenHeight - boxHeight, y));
        setPosition({ x: x, y: y });
        // Track position change
        userEventTracker.track('playbyplay_position_change', {
            event_id: event === null || event === void 0 ? void 0 : event._id,
            game_id: gameId,
            position_x: x,
            position_y: y,
            is_minimized: isMinimized,
        });
    };
    // Load data when event changes or when initialData is received
    useEffect(function () {
        var _c;
        if (event && ((_c = event.game_data) === null || _c === void 0 ? void 0 : _c.game_id)) {
            // Update loading state based on prop
            setIsLoading(loading);
            // Reset plays when switching games
            if (!initialData || initialData.gameId !== event.game_data.game_id) {
                setPlays([]);
            }
            // Check if we already have data in initialData
            if ((initialData === null || initialData === void 0 ? void 0 : initialData.actions) && initialData.actions.length > 0) {
                console.log("Using initialData for play-by-play with ".concat(initialData.actions.length, " plays"));
                setPlays(initialData.actions);
                setIsLoading(false);
            }
        }
        // Capture the width whenever dependencies change
        setPlayByPlayWidth();
    }, [event, initialData, loading]);
    // Helper function to update plays with additional data
    var updatePlaysWithData = function (prevPlays, updates, updateType) {
        // Create a copy of the current plays
        var updatedPlays = __spreadArray([], prevPlays, true);
        // For each update, find the matching play and update it
        updates.forEach(function (update) {
            var actionNumber = update.actionNumber, period = update.period;
            // Find the play index that matches both actionNumber and period
            var playIndex = updatedPlays.findIndex(function (play) {
                return play.actionNumber === actionNumber && play.period === period;
            });
            // If we found a matching play, update it with the appropriate info
            if (playIndex !== -1) {
                if (updateType === 'video') {
                    var videoUuid = update.videoUuid, videoUrl = update.videoUrl;
                    console.log("Updating play at index ".concat(playIndex, " with video data"));
                    updatedPlays[playIndex] = __assign(__assign({}, updatedPlays[playIndex]), { videoUuid: videoUuid || updatedPlays[playIndex].videoUuid, videoUrl: videoUrl || updatedPlays[playIndex].videoUrl });
                }
                else if (updateType === 'winprob') {
                    var winProb = update.winProb;
                    console.log("Updating play at index ".concat(playIndex, " with win probability: ").concat(winProb));
                    updatedPlays[playIndex] = __assign(__assign({}, updatedPlays[playIndex]), { winProb: winProb !== undefined ? winProb : updatedPlays[playIndex].winProb });
                }
            }
            else {
                console.log("No matching play found for action ".concat(actionNumber, " in period ").concat(period));
            }
        });
        return updatedPlays;
    };
    // Listen for play-by-play updates
    useEffect(function () {
        var handleMessage = function (event) {
            var _c, _d, _f, _g, _h, _j;
            if (((_c = event.data) === null || _c === void 0 ? void 0 : _c.type) === 'PLAY_BY_PLAY_UPDATE') {
                var payload = event.data.data;
                console.log('Received play-by-play update:', payload);
                if ((payload === null || payload === void 0 ? void 0 : payload.actions) && Array.isArray(payload.actions)) {
                    setPlays(payload.actions);
                }
                else if (((_d = payload === null || payload === void 0 ? void 0 : payload.data) === null || _d === void 0 ? void 0 : _d.plays) && Array.isArray(payload.data.plays)) {
                    setPlays(payload.data.plays);
                }
                else {
                    console.warn('Play-by-play data not in expected format', payload);
                }
            }
            else if (((_f = event.data) === null || _f === void 0 ? void 0 : _f.type) === 'PBP_PLAYS_UPDATED_DIRECT') {
                var payload = event.data.payload;
                console.log('Received direct play-by-play update:', payload);
                if (((_g = payload === null || payload === void 0 ? void 0 : payload.playByPlayData) === null || _g === void 0 ? void 0 : _g.actions) && Array.isArray(payload.playByPlayData.actions)) {
                    console.log("Updating plays with ".concat(payload.playByPlayData.actions.length, " actions"));
                    setPlays(payload.playByPlayData.actions);
                }
                else {
                    console.warn('Updated play-by-play data not in expected format', payload);
                }
            }
            else if (((_h = event.data) === null || _h === void 0 ? void 0 : _h.type) === 'PLAY_BY_PLAY_VIDEO_UPDATE') {
                var payload_1 = event.data.data;
                console.log('Received play-by-play video update:', payload_1);
                if ((payload_1 === null || payload_1 === void 0 ? void 0 : payload_1.data) && Array.isArray(payload_1.data)) {
                    console.log("Processing ".concat(payload_1.data.length, " video updates, current plays count: ").concat(plays.length));
                    // For debugging, check if we have any matching plays for these video updates
                    payload_1.data.forEach(function (update) {
                        var actionNumber = update.actionNumber, period = update.period;
                        var matchingPlay = plays.find(function (play) {
                            return play.actionNumber === actionNumber && play.period === period;
                        });
                        console.log("Video update for action ".concat(actionNumber, " in period ").concat(period, " - matching play found: ").concat(!!matchingPlay));
                    });
                    // Update existing plays with video information
                    setPlays(function (prevPlays) { return updatePlaysWithData(prevPlays, payload_1.data, 'video'); });
                }
                else {
                    console.log("Cannot process video update - payload.data exists: ".concat(!!(payload_1 === null || payload_1 === void 0 ? void 0 : payload_1.data), ", is array: ").concat(Array.isArray(payload_1 === null || payload_1 === void 0 ? void 0 : payload_1.data)));
                }
            }
            else if (((_j = event.data) === null || _j === void 0 ? void 0 : _j.type) === 'PLAY_BY_PLAY_WINPROB_UPDATE') {
                var payload_2 = event.data.data;
                console.log('Received play-by-play win probability update:', payload_2);
                if ((payload_2 === null || payload_2 === void 0 ? void 0 : payload_2.data) && Array.isArray(payload_2.data)) {
                    console.log("Processing ".concat(payload_2.data.length, " win probability updates, current plays count: ").concat(plays.length));
                    // For debugging, check if we have any matching plays for these win probability updates
                    payload_2.data.forEach(function (update) {
                        var actionNumber = update.actionNumber, period = update.period;
                        var matchingPlay = plays.find(function (play) {
                            return play.actionNumber === actionNumber && play.period === period;
                        });
                        console.log("Win probability update for action ".concat(actionNumber, " in period ").concat(period, " - matching play found: ").concat(!!matchingPlay));
                    });
                    // Update existing plays with win probability information
                    setPlays(function (prevPlays) { return updatePlaysWithData(prevPlays, payload_2.data, 'winprob'); });
                }
                else {
                    console.log("Cannot process win probability update - payload.data exists: ".concat(!!(payload_2 === null || payload_2 === void 0 ? void 0 : payload_2.data), ", is array: ").concat(Array.isArray(payload_2 === null || payload_2 === void 0 ? void 0 : payload_2.data)));
                }
            }
        };
        window.addEventListener('message', handleMessage);
        // Clean up
        return function () {
            window.removeEventListener('message', handleMessage);
        };
    }, [plays]);
    // Effect to update width when minimized state changes
    useEffect(function () {
        setPlayByPlayWidth();
    }, [isMinimized, plays]);
    // Effect to handle window resizing
    useEffect(function () {
        var handleResize = function () {
            var _c, _d;
            if (!isMinimized) {
                setPlayByPlayWidth();
            }
            // Keep playbyplay within window bounds when resizing
            var screenWidth = window.innerWidth;
            var screenHeight = window.innerHeight;
            var boxWidth = ((_c = boxRef.current) === null || _c === void 0 ? void 0 : _c.getBoundingClientRect().width) || 420;
            var boxHeight = ((_d = boxRef.current) === null || _d === void 0 ? void 0 : _d.getBoundingClientRect().height) || 180;
            var x = position.x, y = position.y;
            // Ensure playbyplay is within bounds
            x = Math.max(0, Math.min(screenWidth - boxWidth, x));
            y = Math.max(0, Math.min(screenHeight - boxHeight, y));
            setPosition({ x: x, y: y });
        };
        window.addEventListener('resize', handleResize);
        return function () {
            window.removeEventListener('resize', handleResize);
        };
    }, [isMinimized, position]);
    // Handle filter changes
    var handleFilterChange = function (filterType, enabled) {
        setActiveFilters(function (prev) {
            var _c;
            return (__assign(__assign({}, prev), (_c = {}, _c[filterType] = enabled, _c)));
        });
        userEventTracker.trackButtonClick('playbyplay_filter_changed', {
            event_id: event === null || event === void 0 ? void 0 : event._id,
            game_id: gameId,
            filter_type: filterType,
            enabled: enabled,
        });
    };
    // Handle period changes
    var handlePeriodChange = function (period) {
        setSelectedPeriod(period);
        userEventTracker.trackButtonClick('playbyplay_period_changed', {
            event_id: event === null || event === void 0 ? void 0 : event._id,
            game_id: gameId,
            period: period,
        });
    };
    // Get available periods
    var periods = plays.length
        ? Array.from(new Set(plays.map(function (play) { return play.period; })))
            .filter(Boolean)
            .map(Number)
            .sort()
        : [];
    // Handle play click
    var handlePlayClick = function (play) {
        userEventTracker.trackButtonClick('play_item_click', {
            event_id: event === null || event === void 0 ? void 0 : event._id,
            game_id: gameId,
            action_type: play.actionType,
            action_number: play.actionNumber,
            player_id: play.personId,
            period: play.period,
        });
        // Here you could implement highlighting the play or showing more details
        console.log('Play clicked:', play);
    };
    return (React.createElement(React.Fragment, null,
        React.createElement("style", null, "\n        .no-scrollbar::-webkit-scrollbar {\n          display: none;\n        }\n        .no-scrollbar {\n          -ms-overflow-style: none;\n          scrollbar-width: none;\n        }\n      "),
        React.createElement("div", { style: {
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                zIndex: 2147483647,
                pointerEvents: 'none', // Allow underlying elements to be clickable
            } },
            React.createElement(Draggable, { handle: ".playbyplay-handle", bounds: "parent", position: position, onStop: handleDragStop, onDrag: function (_e, data) {
                    // Update position continuously so the box follows the mouse
                    setPosition({ x: data.x, y: data.y });
                } },
                React.createElement("div", { className: "".concat(isMinimized ? 'minimized' : '', " flex flex-col max-h-[80vh] transition-all duration-300 ease-in-out"), ref: boxRef, style: {
                        pointerEvents: 'auto',
                        width: isMinimized ? 'var(--playcard-width, 420px)' : '85vw',
                        maxWidth: isMinimized ? 'var(--playcard-width, 420px)' : '1000px',
                        backgroundColor: 'rgba(0, 0, 0, 0.75)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '12px',
                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)',
                        overflow: 'hidden',
                        position: 'absolute',
                    } },
                    React.createElement("div", { className: "flex items-center justify-between p-3 cursor-move relative z-50 bg-black playbyplay-handle", style: { borderBottom: '1px solid rgba(255, 255, 255, 0.1)' } },
                        event && event.game_data ? (React.createElement(PlayByPlayHeader, { homeTeam: event.game_data.team.home, awayTeam: event.game_data.team.away, isMinimized: isMinimized })) : (React.createElement("div", { className: "text-white" }, "Loading event data...")),
                        React.createElement("div", { className: "flex items-center justify-end gap-3 pr-2 relative z-50 min-w-[200px]" },
                            !isMinimized && (React.createElement(React.Fragment, null,
                                React.createElement(PeriodSelector, { periods: periods.length > 0 ? periods : [1, 2, 3, 4], selectedPeriod: selectedPeriod, onPeriodChange: handlePeriodChange }),
                                React.createElement(PlayFilter, { activeFilters: activeFilters, onFilterChange: handleFilterChange }))),
                            React.createElement("div", { className: "group relative" },
                                React.createElement("div", { className: "p-1 flex items-center justify-center rounded hover:bg-white/10 transition-all pl-1 text-white/70 cursor-move" },
                                    React.createElement(Grip, { size: 18 })),
                                React.createElement("div", { className: "absolute right-full top-1/2 transform -translate-y-1/2 mr-2\n                          opacity-0 group-hover:opacity-100 transition-opacity\n                          bg-gray-800 text-white text-xs rounded py-1 px-2\n                          pointer-events-none shadow-md\n                          min-w-[80px] text-center z-[9999]" }, "Drag")),
                            React.createElement("div", { className: "group relative" },
                                React.createElement("button", { onClick: function () {
                                        var newState = !isMinimized;
                                        // Track minimize/maximize action
                                        userEventTracker.trackButtonClick('playbyplay_toggle_size', {
                                            action: newState ? 'maximize' : 'minimize',
                                            event_id: event === null || event === void 0 ? void 0 : event._id,
                                            game_id: gameId,
                                        });
                                        setIsMinimized(newState);
                                    }, className: "p-1 flex items-center justify-center rounded hover:bg-white/10 transition-all pl-1 text-white/70" }, isMinimized ? (React.createElement(Maximize2, { size: 18 })) : (React.createElement(Minimize2, { size: 18 }))),
                                React.createElement("div", { className: "absolute right-full top-1/2 transform -translate-y-1/2 mr-2\n                          opacity-0 group-hover:opacity-100 transition-opacity\n                          bg-gray-800 text-white text-xs rounded py-1 px-2\n                          pointer-events-none shadow-md\n                          min-w-[80px] text-center z-[9999]" }, isMinimized ? 'Maximize' : 'Minimize')),
                            React.createElement("div", { className: "group relative" },
                                React.createElement("button", { onClick: function () {
                                        // Track close action
                                        userEventTracker.trackButtonClick('playbyplay_close', {
                                            event_id: event === null || event === void 0 ? void 0 : event._id,
                                            game_id: gameId,
                                        });
                                        onClose();
                                    }, className: "p-1 flex items-center justify-center rounded hover:bg-white/10 transition-all pl-1 text-white/70" },
                                    React.createElement(EyeOff, { size: 18 })),
                                React.createElement("div", { className: "absolute right-full top-1/2 transform -translate-y-1/2 mr-2\n                          opacity-0 group-hover:opacity-100 transition-opacity\n                          bg-gray-800 text-white text-xs rounded py-1 px-2\n                          pointer-events-none shadow-md\n                          min-w-[80px] text-center z-[9999]" }, "Hide Play-By-Play")))),
                    !isMinimized && (React.createElement("div", { className: "relative flex-1 flex flex-col overflow-hidden", style: {
                            backgroundColor: 'rgba(0, 0, 0, 0.9)',
                            padding: '0',
                            minHeight: 'var(--playcard-min-height, 180px)',
                        } },
                        tooltip.visible && (React.createElement("div", { className: "absolute bg-gray-800 text-white text-xs rounded py-1.5 px-3 shadow-lg z-[9999] pointer-events-none transition-opacity duration-200 ease-in-out", style: {
                                left: "".concat(tooltip.position.x, "px"),
                                top: "".concat(tooltip.position.y, "px"),
                                transform: 'translate(-50%, -50%)',
                                opacity: tooltip.visible ? 1 : 0,
                                width: 'auto',
                                maxWidth: '200px',
                                textAlign: 'center',
                            } }, tooltip.text)),
                        React.createElement(PlayByPlayList, { plays: filterPlays(plays, selectedPeriod, activeFilters), gameId: gameId, onPlayClick: handlePlayClick, loading: isLoading, homeTeamId: (_h = (_g = (_f = event === null || event === void 0 ? void 0 : event.game_data) === null || _f === void 0 ? void 0 : _f.team) === null || _g === void 0 ? void 0 : _g.home) === null || _h === void 0 ? void 0 : _h.team_id, awayTeamId: (_l = (_k = (_j = event === null || event === void 0 ? void 0 : event.game_data) === null || _j === void 0 ? void 0 : _j.team) === null || _k === void 0 ? void 0 : _k.away) === null || _l === void 0 ? void 0 : _l.team_id }))))))));
}
_a = PlayByPlay;
$RefreshReg$(_a, "PlayByPlay");
_b(PlayByPlay, "1GuIY5kJVXCtd0bRA5CIJFhyN4w=");
