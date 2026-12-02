var _a, _b;
var _c;
_c = $RefreshSig$();
import React, { useRef, useState, useEffect } from 'react';
import { getTeamLogoSrc } from '@/lib/api';
import { formatGameStatus } from '@/lib/utils';
var LivePulse = function () { return (React.createElement("div", { className: "flex items-center mr-1" },
    React.createElement("div", { className: "w-1.5 h-1.5 bg-red-500 rounded-full" }))); };
_a = LivePulse;
$RefreshReg$(_a, "LivePulse");
export var SidePanelHorizontalGameItem = function (_d) {
    var _e, _f, _g, _h, _j, _k, _l, _m;
    var game = _d.game, isSelected = _d.isSelected, onClick = _d.onClick, homeTeamAbbreviation = _d.homeTeamAbbreviation, awayTeamAbbreviation = _d.awayTeamAbbreviation;
    _c();
    // Determine game state from status code and text
    var getGameState = function () {
        var _d;
        var statusStr = String(game.game_status);
        var statusText = ((_d = game.game_status_text) === null || _d === void 0 ? void 0 : _d.toLowerCase()) || '';
        if (statusStr === "1")
            return 'upcoming';
        if (statusStr === "3" || statusText.includes('final'))
            return 'finished';
        if (statusStr === "2" || statusText.includes('q') || statusText.includes('ot'))
            return 'live';
        return 'upcoming'; // Default to upcoming if unknown
    };
    var gameState = getGameState();
    var isUpcoming = gameState === 'upcoming';
    var isLive = gameState === 'live';
    var isFinished = gameState === 'finished';
    // Score helpers
    var homeScore = (_e = game.home_team) === null || _e === void 0 ? void 0 : _e.score;
    var awayScore = (_f = game.away_team) === null || _f === void 0 ? void 0 : _f.score;
    var hasHomeScore = homeScore !== undefined && homeScore !== null;
    var hasAwayScore = awayScore !== undefined && awayScore !== null;
    var homeIsWinner = isFinished && hasHomeScore && hasAwayScore && (homeScore !== null && homeScore !== void 0 ? homeScore : 0) > (awayScore !== null && awayScore !== void 0 ? awayScore : 0);
    var awayIsWinner = isFinished && hasHomeScore && hasAwayScore && (awayScore !== null && awayScore !== void 0 ? awayScore : 0) > (homeScore !== null && homeScore !== void 0 ? homeScore : 0);
    // Format start time for upcoming games (e.g., "7:30 PM")
    var getUpcomingTimeDisplay = function () {
        var timeString = game.game_time_utc || game.game_et;
        if (!timeString)
            return game.game_status_text || 'TBD';
        try {
            return new Date(timeString).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
        }
        catch (_d) {
            return game.game_status_text || 'TBD';
        }
    };
    // Get the appropriate status display based on game state
    var getStatusDisplay = function () {
        if (isUpcoming)
            return getUpcomingTimeDisplay();
        if (isFinished)
            return 'FINAL';
        return formatGameStatus(game.period, game.game_clock) || game.game_status_text || '';
    };
    var statusDisplay = getStatusDisplay();
    // Get team abbreviations for tooltip - follow EventCard pattern
    // Use abbreviation from props (from events), fallback to team_tricode from scoreboard
    var homeTeamAbbr = homeTeamAbbreviation || ((_g = game.home_team) === null || _g === void 0 ? void 0 : _g.team_tricode) || '';
    var awayTeamAbbr = awayTeamAbbreviation || ((_h = game.away_team) === null || _h === void 0 ? void 0 : _h.team_tricode) || '';
    var tooltipText = awayTeamAbbr && homeTeamAbbr ? "".concat(awayTeamAbbr, " vs ").concat(homeTeamAbbr) : '';
    var buttonRef = useRef(null);
    var _o = useState(null), tooltipPosition = _o[0], setTooltipPosition = _o[1];
    var _p = useState(false), showTooltip = _p[0], setShowTooltip = _p[1];
    var hoverTimeoutRef = useRef(null);
    // Handle mouse enter with delay
    var handleMouseEnter = function () {
        // Clear any existing timeout
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
        }
        // Set a delay before showing tooltip (500ms)
        hoverTimeoutRef.current = setTimeout(function () {
            if (buttonRef.current) {
                var rect = buttonRef.current.getBoundingClientRect();
                setTooltipPosition({
                    x: rect.left + rect.width / 2,
                    y: rect.top + rect.height + 4, // 4px below the button
                });
                setShowTooltip(true);
            }
        }, 500);
    };
    // Handle mouse leave - hide tooltip immediately and clear timeout
    var handleMouseLeave = function () {
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
            hoverTimeoutRef.current = null;
        }
        setShowTooltip(false);
        setTooltipPosition(null);
    };
    // Hide tooltip on scroll
    useEffect(function () {
        var handleScroll = function () {
            // Clear any pending timeout
            if (hoverTimeoutRef.current) {
                clearTimeout(hoverTimeoutRef.current);
                hoverTimeoutRef.current = null;
            }
            // Hide tooltip immediately
            setShowTooltip(false);
            setTooltipPosition(null);
        };
        window.addEventListener('horizontal-games-scroll', handleScroll);
        return function () {
            window.removeEventListener('horizontal-games-scroll', handleScroll);
            if (hoverTimeoutRef.current) {
                clearTimeout(hoverTimeoutRef.current);
            }
        };
    }, []);
    // Button styling based on game state
    var getButtonClassName = function () {
        var base = 'flex items-center gap-1.5 px-2 py-1.5 rounded-full transition-all duration-200 min-w-fit';
        if (isUpcoming) {
            return "".concat(base, " bg-gray-900/40 border border-transparent opacity-60 cursor-default");
        }
        if (isSelected) {
            return "".concat(base, " bg-gray-900/60 border border-blue-500");
        }
        return "".concat(base, " bg-gray-900/60 border border-transparent hover:bg-gray-800 hover:border-gray-700");
    };
    // Render score section for live/finished games
    var renderScores = function () { return (React.createElement(React.Fragment, null,
        React.createElement("span", { className: "text-xs tabular-nums whitespace-nowrap ".concat(awayIsWinner ? 'text-white font-black' : 'text-white font-semibold') }, hasAwayScore ? awayScore : '—'),
        React.createElement("div", { className: "flex items-center gap-0.5 min-w-fit" },
            isLive && React.createElement(LivePulse, null),
            React.createElement("span", { className: "text-xs font-bold text-gray-300 whitespace-nowrap" }, statusDisplay)),
        React.createElement("span", { className: "text-xs tabular-nums whitespace-nowrap ".concat(homeIsWinner ? 'text-white font-black' : 'text-white font-semibold') }, hasHomeScore ? homeScore : '—'))); };
    // Render time display for upcoming games
    var renderUpcomingTime = function () { return (React.createElement("span", { className: "text-xs font-medium text-blue-400 whitespace-nowrap px-1" }, statusDisplay)); };
    return (React.createElement(React.Fragment, null,
        React.createElement("div", { className: "relative group" },
            React.createElement("button", { ref: buttonRef, onClick: onClick, onMouseEnter: handleMouseEnter, onMouseLeave: handleMouseLeave, "data-selected": isSelected, disabled: isUpcoming, className: getButtonClassName() },
                React.createElement("div", { className: "w-5 h-5 flex-shrink-0" },
                    React.createElement("img", { src: getTeamLogoSrc(String((_j = game.away_team) === null || _j === void 0 ? void 0 : _j.team_id)), alt: ((_k = game.away_team) === null || _k === void 0 ? void 0 : _k.team_name) || 'Away team', className: "w-full h-full object-contain", draggable: "false" })),
                isUpcoming ? renderUpcomingTime() : renderScores(),
                React.createElement("div", { className: "w-5 h-5 flex-shrink-0" },
                    React.createElement("img", { src: getTeamLogoSrc(String((_l = game.home_team) === null || _l === void 0 ? void 0 : _l.team_id)), alt: ((_m = game.home_team) === null || _m === void 0 ? void 0 : _m.team_name) || 'Home team', className: "w-full h-full object-contain", draggable: "false" })))),
        showTooltip && tooltipPosition && (React.createElement("div", { className: "fixed px-2 py-1 bg-black/80 backdrop-blur-sm rounded text-white text-xs\n                    transition-opacity duration-200 border border-white/10 pointer-events-none z-[60] whitespace-nowrap", style: {
                left: "".concat(tooltipPosition.x, "px"),
                top: "".concat(tooltipPosition.y, "px"),
                transform: 'translateX(-50%)',
            } }, tooltipText))));
};
_b = SidePanelHorizontalGameItem;
$RefreshReg$(_b, "SidePanelHorizontalGameItem");
_c(SidePanelHorizontalGameItem, "OIroBNz8K0fUEE2nuZHZ9zBq72w=");
