var _a;
var _b;
_b = $RefreshSig$();
import React, { useRef, useEffect, useState } from 'react';
import { ChevronDown, ArrowLeft } from 'lucide-react';
import { getTeamLogoSrc } from '@/lib/api';
import { getTeamRgbColorWithFallback } from '@/lib/teamColors';
import { formatGameStatus } from '@/lib/utils';
import { SidePanelHorizontalGamesList } from './SidePanelHorizontalGamesList';
export var CollapsibleScoreboard = function (_c) {
    var _d, _e, _f, _g;
    var game = _c.game, teamStats = _c.teamStats, homeTeam = _c.homeTeam, awayTeam = _c.awayTeam, isMinimized = _c.isMinimized, hideScore = _c.hideScore, onToggleMinimize = _c.onToggleMinimize, onBack = _c.onBack, _h = _c.gamesForDate, gamesForDate = _h === void 0 ? [] : _h, selectedDate = _c.selectedDate, onGameSelect = _c.onGameSelect, _j = _c.events, events = _j === void 0 ? [] : _j;
    _b();
    var _k = useState(0), containerWidth = _k[0], setContainerWidth = _k[1];
    var containerRef = useRef(null);
    useEffect(function () {
        if (!containerRef.current)
            return;
        var resizeObserver = new ResizeObserver(function (entries) {
            for (var _i = 0, entries_1 = entries; _i < entries_1.length; _i++) {
                var entry = entries_1[_i];
                setContainerWidth(entry.contentRect.width);
            }
        });
        resizeObserver.observe(containerRef.current);
        return function () {
            resizeObserver.disconnect();
        };
    }, []);
    if (!game)
        return null;
    // Format score display
    var homeScore = hideScore ? '—' : (_e = (_d = game === null || game === void 0 ? void 0 : game.home_team) === null || _d === void 0 ? void 0 : _d.score) !== null && _e !== void 0 ? _e : 0;
    var awayScore = hideScore ? '—' : (_g = (_f = game === null || game === void 0 ? void 0 : game.away_team) === null || _f === void 0 ? void 0 : _f.score) !== null && _g !== void 0 ? _g : 0;
    // Use smaller text size when container width is below 260px
    var scoreTextSize = containerWidth > 0 && containerWidth < 260 ? "text-xl" : "text-2xl";
    // Use smaller margins when container width is below 260px
    var awayTeamMargin = containerWidth > 0 && containerWidth < 260 ? "mr-1" : "mr-2";
    var homeTeamMargin = containerWidth > 0 && containerWidth < 260 ? "ml-1" : "ml-2";
    // Get formatted game status using the utility - finished games show "Final"
    var gameStatus = '';
    if (game.game_status == 3 || (game.game_status_text && game.game_status_text.toLowerCase() === 'final')) {
        gameStatus = 'Final';
    } else {
        gameStatus = formatGameStatus(game.period, game.game_clock) || 'Q1 0:00';
    }
    // For backward compatibility, also keep these variables
    var gameClock = game.game_clock
        ? game.game_clock.replace('PT', '').replace('M', ':').replace('S', '')
        : '00:00';
    var periodDisplay = "Q".concat(game.period || '1');
    // Get team RGB colors for gradient background
    var awayRgbColor = getTeamRgbColorWithFallback(awayTeam.team_abbreviation || 'DEFAULT', homeTeam.team_abbreviation || 'DEFAULT');
    var homeRgbColor = getTeamRgbColorWithFallback(homeTeam.team_abbreviation || 'DEFAULT', awayTeam.team_abbreviation || 'DEFAULT');
    // Determine if the game is live - matches logic from Scoreboard component
    var isLiveGame = game.game_status == 2 ||
        (game.game_status_text && (game.game_status_text.includes('Q') ||
            game.game_status_text.includes('OT')));
    var LivePulse = function () { return (React.createElement("div", { className: "relative flex items-center" },
        React.createElement("div", { className: "relative mr-2" },
            React.createElement("div", { className: "w-2 h-2 bg-red-500 rounded-full animate-pulse" }),
            React.createElement("div", { className: "absolute inset-0 w-2 h-2 bg-red-500 rounded-full animate-ping opacity-100" })))); };
    // Fallback topbar display when horizontal games list is not available
    var topbarFallback = function () { return (React.createElement("div", { className: "flex items-center relative group" },
        React.createElement("div", { className: "w-5 h-5" },
            React.createElement("img", { src: getTeamLogoSrc(awayTeam.team_id), alt: awayTeam.team_abbreviation, className: "w-full h-full object-contain", draggable: "false" })),
        React.createElement("span", { className: "text-white mx-1 text-xs font-medium" }, "VS"),
        React.createElement("div", { className: "w-5 h-5" },
            React.createElement("img", { src: getTeamLogoSrc(homeTeam.team_id), alt: homeTeam.team_abbreviation, className: "w-full h-full object-contain", draggable: "false" })),
        React.createElement("div", { className: "absolute top-full left-1/2 transform -translate-x-1/2 mt-1\n                    px-2 py-1 bg-black/80 backdrop-blur-sm rounded text-white text-xs\n                    opacity-0 group-hover:opacity-100 transition-opacity duration-200\n                    border border-white/10 pointer-events-none z-50" }, gameStatus))); };
    return (React.createElement("div", { className: "sticky top-0 z-50", ref: containerRef },
        React.createElement("div", { className: "w-full bg-black text-white px-2 py-2 flex justify-between items-center shadow-md" }, isMinimized ? (
        // Minimized header with team logos and scores on either side
        React.createElement(React.Fragment, null,
            React.createElement("div", { className: "flex items-center space-x-1 w-[33%] justify-start" },
                React.createElement("div", { className: "relative group" },
                    React.createElement("button", { onClick: onBack, className: "text-gray-400 hover:text-white transition-colors p-0.5 rounded-full hover:bg-gray-800 min-w-[24px] min-h-[24px] flex items-center justify-center", title: "Back" },
                        React.createElement(ArrowLeft, { size: 14 })),
                    React.createElement("div", { className: "absolute top-full left-full mt-1 ml-1\n                              px-2 py-1 bg-black/80 backdrop-blur-sm rounded text-white text-xs\n                              opacity-0 group-hover:opacity-100 transition-opacity duration-200\n                              border border-white/10 pointer-events-none z-[60] whitespace-nowrap" }, "Back")),
                React.createElement("div", { className: "flex items-center min-w-0" },
                    React.createElement("div", { className: "w-5 h-5 mr-1 flex-shrink-0" },
                        React.createElement("img", { src: getTeamLogoSrc(awayTeam.team_id), alt: awayTeam.team_abbreviation, className: "w-full h-full object-contain", draggable: "false" })),
                    React.createElement("span", { className: "font-bold text-xs tabular-nums whitespace-nowrap" }, hideScore ? "—" : awayScore))),
            React.createElement("div", { className: "flex items-center justify-center w-[34%]" },
                isLiveGame && React.createElement(LivePulse, null),
                React.createElement("span", { className: "font-medium text-white text-xs whitespace-nowrap truncate" }, gameStatus)),
            React.createElement("div", { className: "flex items-center justify-end space-x-1 w-[33%]" },
                React.createElement("div", { className: "flex items-center min-w-0" },
                    React.createElement("span", { className: "font-bold text-xs tabular-nums whitespace-nowrap" }, hideScore ? "—" : homeScore),
                    React.createElement("div", { className: "w-5 h-5 ml-1 flex-shrink-0" },
                        React.createElement("img", { src: getTeamLogoSrc(homeTeam.team_id), alt: homeTeam.team_abbreviation, className: "w-full h-full object-contain", draggable: "false" }))),
                React.createElement("div", { className: "relative group" },
                    React.createElement("button", { onClick: onToggleMinimize, className: "text-gray-400 hover:text-white transition-colors p-0.5 rounded-full hover:bg-gray-800 min-w-[24px] min-h-[24px] flex items-center justify-center", title: "Expand" },
                        React.createElement(ChevronDown, { size: 14 })),
                    React.createElement("div", { className: "absolute top-full right-full mt-1 mr-1\n                              px-2 py-1 bg-black/80 backdrop-blur-sm rounded text-white text-xs\n                              opacity-0 group-hover:opacity-100 transition-opacity duration-200\n                              border border-white/10 pointer-events-none z-[60] whitespace-nowrap" }, "Expand scoreboard"))))) : (
        // Expanded header
        React.createElement(React.Fragment, null,
            React.createElement("div", { className: "flex items-center" },
                React.createElement("div", { className: "relative group" },
                    React.createElement("button", { onClick: onBack, className: "text-gray-400 hover:text-white transition-colors p-0.5 rounded-full hover:bg-gray-800 min-w-[24px] min-h-[24px] flex items-center justify-center", title: "Back" },
                        React.createElement(ArrowLeft, { size: 14 })),
                    React.createElement("div", { className: "absolute top-full left-full mt-1 ml-1\n                              px-2 py-1 bg-black/80 backdrop-blur-sm rounded text-white text-xs\n                              opacity-0 group-hover:opacity-100 transition-opacity duration-200\n                              border border-white/10 pointer-events-none z-[60] whitespace-nowrap" }, "Back"))),
            React.createElement("div", { className: "flex items-center justify-center flex-1 min-w-0" }, !isMinimized && gamesForDate && gamesForDate.length > 0 && selectedDate && game && onGameSelect ? (React.createElement(SidePanelHorizontalGamesList, { games: gamesForDate, selectedGameId: game.game_id, onGameSelect: onGameSelect, selectedDate: selectedDate, events: events })) : (topbarFallback()))))),
        !isMinimized && (React.createElement(React.Fragment, null,
            React.createElement("div", { className: "w-full overflow-hidden relative", style: {
                    background: "linear-gradient(90deg, rgba(".concat(awayRgbColor, ",0.9) 0%, rgba(").concat(awayRgbColor, ",0.9) 40%, rgba(").concat(homeRgbColor, ",0.9) 60%, rgba(").concat(homeRgbColor, ",0.9) 100%)"),
                    backdropFilter: 'blur(8px)',
                    boxShadow: 'inset 0 0 20px rgba(0,0,0,0.3)'
                } },
                React.createElement("div", { className: "absolute inset-0 w-full h-full z-[1]", style: {
                        backgroundImage: "radial-gradient(circle, rgba(255, 255, 255, 0.05) 0.8px, transparent 0.8px)",
                        backgroundSize: '8px 8px',
                    } }),
                React.createElement("div", { className: "absolute inset-0 w-full h-full z-[2] pointer-events-none", style: {
                        background: 'linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.4) 100%)',
                    } }),
                React.createElement("div", { className: "flex justify-between items-center py-3 px-3 relative z-[5]" },
                    React.createElement("div", { className: "flex items-center justify-end group" },
                        React.createElement("div", { className: "flex flex-col items-center ".concat(awayTeamMargin) },
                            React.createElement("div", { className: "w-10 h-10 flex items-center justify-center" },
                                React.createElement("img", { src: getTeamLogoSrc(awayTeam.team_id), alt: awayTeam.team_abbreviation, className: "w-8 h-8 drop-shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3", draggable: "false" })),
                            React.createElement("div", { className: "text-xs text-center font-medium text-white mt-0.5 max-w-[40px] truncate" }, awayTeam.team_abbreviation)),
                        React.createElement("div", { className: "".concat(scoreTextSize, " font-bold font-anton tabular-nums transition-all duration-300 group-hover:scale-110 ").concat(game.game_status == 3 && awayScore > homeScore ? "text-white drop-shadow-glow" : "text-white") }, awayScore)),
                    React.createElement("div", { className: "flex-shrink-0 mx-2 flex flex-col items-center" },
                        React.createElement("div", { className: "flex items-center text-xs text-white" },
                            isLiveGame && (React.createElement("div", { className: "flex items-center mr-1" },
                                React.createElement("div", { className: "relative mr-1" },
                                    React.createElement("div", { className: "w-2 h-2 bg-red-500 rounded-full animate-pulse" }),
                                    React.createElement("div", { className: "absolute inset-0 w-2 h-2 bg-red-500 rounded-full animate-ping opacity-70" })))),
                            React.createElement("span", { className: "font-semibold text-center text-xs" }, gameStatus))),
                    React.createElement("div", { className: "flex items-center justify-start group" },
                        React.createElement("div", { className: "".concat(scoreTextSize, " font-bold font-anton tabular-nums transition-all duration-300 group-hover:scale-110 ").concat(game.game_status == 3 && homeScore > awayScore ? "text-white drop-shadow-glow" : "text-white") }, homeScore),
                        React.createElement("div", { className: "flex flex-col items-center ".concat(homeTeamMargin) },
                            React.createElement("div", { className: "w-10 h-10 flex items-center justify-center" },
                                React.createElement("img", { src: getTeamLogoSrc(homeTeam.team_id), alt: homeTeam.team_abbreviation, className: "w-8 h-8 drop-shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3", draggable: "false" })),
                            React.createElement("div", { className: "text-xs text-center font-medium text-white mt-0.5 max-w-[40px] truncate" }, homeTeam.team_abbreviation))))))),
        React.createElement("style", null, "\n        @keyframes pulse {\n          0% { opacity: 0.7; }\n          50% { opacity: 0.3; }\n          100% { opacity: 0.7; }\n        }\n        .drop-shadow-glow {\n          filter: drop-shadow(0 0 5px rgba(255,255,255,0.5));\n        }\n        /* Disable text selection */\n        * {\n          user-select: none;\n          -webkit-user-select: none;\n          -moz-user-select: none;\n          -ms-user-select: none;\n        }\n        /* Custom scrollbar styles */\n        .scrollbar-thin::-webkit-scrollbar {\n          height: 4px;\n          width: 4px;\n        }\n        .scrollbar-thin::-webkit-scrollbar-track {\n          background: rgba(0, 0, 0, 0.2);\n        }\n        .scrollbar-thin::-webkit-scrollbar-thumb {\n          background: rgba(255, 255, 255, 0.2);\n          border-radius: 2px;\n        }\n        .scrollbar-thin::-webkit-scrollbar-thumb:hover {\n          background: rgba(255, 255, 255, 0.3);\n        }\n      ")));
};
_a = CollapsibleScoreboard;
$RefreshReg$(_a, "CollapsibleScoreboard");
_b(CollapsibleScoreboard, "4a5EifqwLpZpJy0ON6BKucTqjb0=");
