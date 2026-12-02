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
var _a;
var _b;
_b = $RefreshSig$();
import React, { useState, useEffect, useRef } from 'react';
import { Minimize2, Maximize2, EyeOff, Grip } from 'lucide-react';
import { TeamStats } from './TeamStats';
import Draggable from 'react-draggable';
import { BoxScoreHeader } from './BoxScoreHeader';
import { TeamToggle } from './TeamToggle';
import { teamRgbColors } from '@/lib/teamColors';
import userEventTracker from '@/lib/userEventTracker';
export var BoxScore = function (_c) {
    var onClose = _c.onClose, event = _c.event, boxscore = _c.boxscore, rosters = _c.rosters, _d = _c.loading, loading = _d === void 0 ? false : _d;
    _b();
    var _f = useState(false), isMinimized = _f[0], setIsMinimized = _f[1];
    var _g = useState(false), showExtendedStats = _g[0], setShowExtendedStats = _g[1];
    var _h = useState('away'), activeTeam = _h[0], setActiveTeam = _h[1];
    var _j = useState(event), eventData = _j[0], setEventData = _j[1];
    var boxRef = useRef(null);
    var _k = useState({
        homeRoster: [],
        awayRoster: [],
    }), boxscoreData = _k[0], setBoxscoreData = _k[1];
    var _l = useState({
        team: '',
        teamID: '',
        roster: [],
    }), homePlayerSeasonData = _l[0], setHomePlayerSeasonData = _l[1];
    var _m = useState({
        team: '',
        teamID: '',
        roster: [],
    }), awayPlayerSeasonData = _m[0], setAwayPlayerSeasonData = _m[1];
    var _o = useState(loading), isLoading = _o[0], setIsLoading = _o[1];
    // Centralized tooltip state
    var _p = useState({
        visible: false,
        text: '',
        position: { x: 0, y: 0 },
    }), tooltip = _p[0], setTooltip = _p[1];
    // 1) Add controlled drag position + threshold
    var _q = useState({ x: 0, y: 0 }), position = _q[0], setPosition = _q[1];
    var SNAP_THRESHOLD = 50;
    // Function to update the CSS variable --boxscore-width
    var setBoxscoreWidth = function () {
        if (boxRef.current && !isMinimized) {
            // When maximized, capture the current width and set it as the variable
            var width = boxRef.current.getBoundingClientRect().width;
            boxRef.current.style.setProperty('--boxscore-width', "".concat(width, "px"));
        }
    };
    // Methods to show and hide tooltip
    var showTooltip = function (text, event) {
        if (!boxRef.current)
            return;
        // Get the center position of the boxscore
        var boxRect = boxRef.current.getBoundingClientRect();
        var centerX = boxRect.width / 2;
        var centerY = 40; // Position near the top of the boxscore
        setTooltip({
            visible: true,
            text: text,
            position: { x: centerX, y: centerY },
        });
    };
    var hideTooltip = function () {
        setTooltip(function (prev) { return (__assign(__assign({}, prev), { visible: false })); });
    };
    // 2) Snap logic in onStop
    var handleDragStop = function (_e, data) {
        var _c, _d;
        var x = data.x, y = data.y;
        var screenWidth = window.innerWidth;
        var screenHeight = window.innerHeight;
        var boxscoreWidth = ((_c = boxRef.current) === null || _c === void 0 ? void 0 : _c.getBoundingClientRect().width) || 300;
        var boxscoreHeight = ((_d = boxRef.current) === null || _d === void 0 ? void 0 : _d.getBoundingClientRect().height) || 200;
        // Snap top
        if (Math.abs(y) < SNAP_THRESHOLD) {
            y = 0;
        }
        // Snap left
        if (Math.abs(x) < SNAP_THRESHOLD) {
            x = 0;
        }
        // Snap right
        if (Math.abs(screenWidth - boxscoreWidth - x) < SNAP_THRESHOLD) {
            x = screenWidth - boxscoreWidth;
        }
        // Snap bottom
        if (Math.abs(screenHeight - boxscoreHeight - y) < SNAP_THRESHOLD) {
            y = screenHeight - boxscoreHeight;
        }
        setPosition({ x: x, y: y });
    };
    useEffect(function () {
        var _c, _d;
        if (event) {
            // Reset state when a new event is provided
            setEventData(event);
            setIsLoading(true); // Set loading to true initially
            // Reset boxscore data to empty when switching games
            setBoxscoreData({ homeRoster: [], awayRoster: [] });
            setHomePlayerSeasonData({
                team: '',
                teamID: '',
                roster: [],
            });
            setAwayPlayerSeasonData({
                team: '',
                teamID: '',
                roster: [],
            });
            // Then update with new data if available, or keep loading state
            if (boxscore &&
                boxscore.homeRoster &&
                boxscore.homeRoster.length > 0 &&
                boxscore.awayRoster &&
                boxscore.awayRoster.length > 0) {
                setBoxscoreData(boxscore);
                setHomePlayerSeasonData((rosters === null || rosters === void 0 ? void 0 : rosters.homeRoster) || {
                    team: '',
                    teamID: '',
                    roster: [],
                });
                setAwayPlayerSeasonData((rosters === null || rosters === void 0 ? void 0 : rosters.awayRoster) || {
                    team: '',
                    teamID: '',
                    roster: [],
                });
                setIsLoading(loading);
            }
            // Set initial scrollbar colors based on default team (away)
            if ((_d = (_c = event.game_data) === null || _c === void 0 ? void 0 : _c.team) === null || _d === void 0 ? void 0 : _d.away) {
                var teamAbbr = event.game_data.team.away.team_abbreviation;
                var rgbColor = teamRgbColors[teamAbbr] || teamRgbColors.DEFAULT;
                document.documentElement.style.setProperty('--team-color', "rgba(".concat(rgbColor, ", 0.4)"));
                document.documentElement.style.setProperty('--team-color-hover', "rgba(".concat(rgbColor, ", 0.6)"));
            }
        }
        // Capture the width whenever dependencies change
        setBoxscoreWidth();
    }, [event, boxscore, rosters, loading]);
    useEffect(function () {
        var handleMessage = function (event) {
            var _c;
            if (((_c = event.data) === null || _c === void 0 ? void 0 : _c.type) === 'BOXSCORE_UPDATE') {
                var payload = event.data.data;
                console.log('Received boxscore update:', payload);
                // Update state with new boxscore data
                // Safely check if payload.data has homeRoster and awayRoster
                if (payload.data &&
                    Array.isArray(payload.data.homeRoster) &&
                    Array.isArray(payload.data.awayRoster)) {
                    setBoxscoreData(payload.data);
                }
                else {
                    // If data is not in expected shape, log or handle gracefully
                    console.warn('Boxscore data not in expected format', payload.data);
                }
            }
        };
        window.addEventListener('message', handleMessage);
        // Clean up
        return function () {
            window.removeEventListener('message', handleMessage);
        };
    }, [isMinimized]);
    // Effect to update width when minimized state or relevant data changes
    useEffect(function () {
        setBoxscoreWidth();
    }, [isMinimized, showExtendedStats, boxscoreData, rosters, loading]);
    // Effect to handle window resizing
    useEffect(function () {
        var handleResize = function () {
            if (!isMinimized) {
                setBoxscoreWidth();
            }
        };
        window.addEventListener('resize', handleResize);
        return function () {
            window.removeEventListener('resize', handleResize);
        };
    }, [isMinimized]);
    var currentTeam = activeTeam === 'home' ? boxscoreData.homeRoster : boxscoreData.awayRoster;
    return (React.createElement("div", { style: {
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 2147483647,
            pointerEvents: 'none', // Allow underlying elements to be clickable
        } },
        React.createElement(Draggable, { handle: ".gamedash-boxscore-header", bounds: "parent", position: position, onStop: handleDragStop, onDrag: function (_e, data) {
                // Update position continuously so the boxscore follows the mouse
                setPosition({ x: data.x, y: data.y });
            } },
            React.createElement("div", { className: "gamedash-boxscore-container ".concat(isMinimized ? 'minimized' : ''), ref: boxRef, style: { pointerEvents: 'auto' } },
                React.createElement("div", { className: "gamedash-boxscore-header cursor-move" },
                    eventData && eventData.game_data ? (React.createElement(BoxScoreHeader, { homeTeam: eventData.game_data.team.home, awayTeam: eventData.game_data.team.away, isMinimized: isMinimized })) : (React.createElement("div", null, "Loading event data...")),
                    React.createElement("div", { className: "gamedash-header-actions" },
                        React.createElement("div", { className: "group relative" },
                            React.createElement("div", { className: "gamedash-icon-button pl-1 text-white/70 cursor-move" },
                                React.createElement(Grip, { size: 18 })),
                            React.createElement("div", { className: "absolute right-full top-1/2 transform -translate-y-1/2 mr-2\n                          opacity-0 group-hover:opacity-100 transition-opacity\n                          bg-gray-800 text-white text-xs rounded py-1 px-2\n                          pointer-events-none shadow-md\n                          min-w-[80px] text-center z-[9999]" }, "Drag")),
                        React.createElement("div", { className: "group relative" },
                            React.createElement("button", { onClick: function () {
                                    var _c;
                                    var newState = !isMinimized;
                                    // Track minimize/maximize action
                                    userEventTracker.trackButtonClick('boxscore_toggle_size', {
                                        action: newState ? 'maximize' : 'minimize',
                                        event_id: eventData === null || eventData === void 0 ? void 0 : eventData._id,
                                        game_id: (_c = eventData === null || eventData === void 0 ? void 0 : eventData.game_data) === null || _c === void 0 ? void 0 : _c.game_id,
                                    });
                                    setIsMinimized(newState);
                                }, className: "gamedash-icon-button pl-1 text-white/70" }, isMinimized ? (React.createElement(Maximize2, { size: 18 })) : (React.createElement(Minimize2, { size: 18 }))),
                            React.createElement("div", { className: "absolute right-full top-1/2 transform -translate-y-1/2 mr-2\n                          opacity-0 group-hover:opacity-100 transition-opacity\n                          bg-gray-800 text-white text-xs rounded py-1 px-2\n                          pointer-events-none shadow-md\n                          min-w-[80px] text-center z-[9999]" }, isMinimized ? 'Maximize' : 'Minimize')),
                        React.createElement("div", { className: "group relative" },
                            React.createElement("button", { onClick: function () {
                                    var _c;
                                    // Track close action
                                    userEventTracker.trackButtonClick('boxscore_close', {
                                        event_id: eventData === null || eventData === void 0 ? void 0 : eventData._id,
                                        game_id: (_c = eventData === null || eventData === void 0 ? void 0 : eventData.game_data) === null || _c === void 0 ? void 0 : _c.game_id,
                                        team_view: activeTeam,
                                    });
                                    onClose();
                                }, className: "gamedash-icon-button pl-1 text-white/70" },
                                React.createElement(EyeOff, { size: 18 })),
                            React.createElement("div", { className: "absolute right-full top-1/2 transform -translate-y-1/2 mr-2\n                          opacity-0 group-hover:opacity-100 transition-opacity\n                          bg-gray-800 text-white text-xs rounded py-1 px-2\n                          pointer-events-none shadow-md\n                          min-w-[80px] text-center z-[9999]" }, "Hide Box Score")))),
                !isMinimized && (React.createElement("div", { className: "gamedash-boxscore-content relative" },
                    tooltip.visible && (React.createElement("div", { className: "absolute bg-gray-800 text-white text-xs rounded py-1.5 px-3 shadow-lg z-[9999] pointer-events-none transition-opacity duration-200 ease-in-out", style: {
                            left: "".concat(tooltip.position.x, "px"),
                            top: "".concat(tooltip.position.y, "px"),
                            transform: 'translate(-50%, -50%)',
                            opacity: tooltip.visible ? 1 : 0,
                            width: 'auto',
                            maxWidth: '200px',
                            textAlign: 'center',
                        } }, tooltip.text)),
                    loading ? (React.createElement("div", { className: "gamedash-loading-container" },
                        React.createElement("div", { className: "gamedash-loading-spinner" }),
                        React.createElement("span", { className: "gamedash-loading-text" }, "Loading stats..."))) : (React.createElement(React.Fragment, null,
                        eventData && eventData.game_data ? (React.createElement(TeamToggle, { activeTeam: activeTeam, homeTeam: eventData.game_data.team.home, awayTeam: eventData.game_data.team.away, onToggle: setActiveTeam })) : (React.createElement("div", null, "Loading team data...")),
                        React.createElement(TeamStats, { roster: currentTeam !== null && currentTeam !== void 0 ? currentTeam : [], showExtendedStats: showExtendedStats, setShowExtendedStats: setShowExtendedStats, homePlayerSeasonData: homePlayerSeasonData, awayPlayerSeasonData: awayPlayerSeasonData, activeTeam: activeTeam, onShowTooltip: showTooltip, onHideTooltip: hideTooltip })))))))));
};
_a = BoxScore;
$RefreshReg$(_a, "BoxScore");
_b(BoxScore, "qiVe0vC5YCmo+QiANTZciWQBZOY=");
