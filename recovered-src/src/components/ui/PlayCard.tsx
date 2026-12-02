var _a;
var _b;
_b = $RefreshSig$();
import React, { useEffect, useState, useRef } from 'react';
import { Clock } from 'lucide-react';
import { getTeamLogoSrc, getPlayerHeadshotSrc } from '@/lib/api';
import { getSolidTeamColor } from '@/lib/teamColors';
import { getPlayTypeConfig } from './HighlightVideo/utils/playTypeConfig';
// Define viewport size breakpoints for PlayCard
var ViewportSize;
(function (ViewportSize) {
    ViewportSize["ExtraSmall"] = "xs";
    ViewportSize["Small"] = "sm";
    ViewportSize["Medium"] = "md";
    ViewportSize["Large"] = "lg";
})(ViewportSize || (ViewportSize = {}));
// Helper function to determine viewport size based on width
var getViewportSize = function (width) {
    if (width < 280)
        return ViewportSize.ExtraSmall;
    if (width < 340)
        return ViewportSize.Small;
    if (width < 400)
        return ViewportSize.Medium;
    return ViewportSize.Large;
};
// Helper function to properly capitalize subType text
var formatSubType = function (subType) {
    if (!subType)
        return '';
    // Split the string by spaces and capitalize each word
    return subType
        .split(' ')
        .map(function (word) { return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(); })
        .join(' ');
};
function formatClock(clockStr) {
    var _c, _d;
    if (clockStr === null || clockStr === void 0 || clockStr === '') {
        return '0:00';
    }
    clockStr = String(clockStr).trim();
    var displayClockMatch = clockStr.match(/^(\d+):(\d{1,2})(\.\d+)?$/);
    if (displayClockMatch) {
        return "".concat(parseInt(displayClockMatch[1], 10), ":").concat(displayClockMatch[2].padStart(2, '0')).concat(displayClockMatch[3] || '');
    }
    // Handle PT04M22.00S format
    if (clockStr.startsWith('PT')) {
        var minutes = ((_c = clockStr.match(/(\d+)M/)) === null || _c === void 0 ? void 0 : _c[1]) || '0';
        var seconds = ((_d = clockStr.match(/(\d+(?:\.\d+)?)S/)) === null || _d === void 0 ? void 0 : _d[1]) || '0';
        var secondsValue = parseFloat(seconds);
        var secondsDisplay = secondsValue.toFixed(seconds.includes('.') ? 1 : 0);
        if (secondsValue < 10) {
            secondsDisplay = "0".concat(secondsDisplay);
        }
        return "".concat(parseInt(minutes), ":").concat(secondsDisplay);
    }
    // Handle direct timestamp
    var totalSeconds = parseFloat(clockStr);
    if (!isNaN(totalSeconds)) {
        var minutes = Math.floor(totalSeconds / 60);
        var seconds = totalSeconds % 60;
        var secondsFormatted = seconds < 10 ? "0".concat(seconds.toFixed(1)) : seconds.toFixed(1);
        return "".concat(minutes, ":").concat(secondsFormatted);
    }
    return '0:00';
}
function formatPeriod(period) {
    if (!period)
        return '';
    if (period > 4)
        return 'OT';
    return "Q".concat(period);
}
export var PlayCard = function (_c) {
    var _d, _e;
    var play = _c.play, _f = _c.period, period = _f === void 0 ? 1 : _f, _g = _c.variant, variant = _g === void 0 ? 'highlight' : _g, homeTeamId = _c.homeTeamId, awayTeamId = _c.awayTeamId;
    _b();
    var cardRef = useRef(null);
    var _h = useState(ViewportSize.Medium), viewportSize = _h[0], setViewportSize = _h[1];
    var displayPeriod = play.period || period;
    var playerImageUrl = play.personId
        ? getPlayerHeadshotSrc(play.personId.toString())
        : null;
    // Use getTeamLogoSrc for proper team logo URLs
    var homeTeamLogoUrl = homeTeamId
        ? getTeamLogoSrc(homeTeamId.toString())
        : null;
    var awayTeamLogoUrl = awayTeamId
        ? getTeamLogoSrc(awayTeamId.toString())
        : null;
    // Determine which team made the play
    var isHomeTeamPlay = play.teamId && homeTeamId ? play.teamId.toString() === homeTeamId.toString() : false;
    var isAwayTeamPlay = play.teamId && awayTeamId ? play.teamId.toString() === awayTeamId.toString() : false;
    var awayScore = play.scoreAway ? parseInt(play.scoreAway) : 0;
    var homeScore = play.scoreHome ? parseInt(play.scoreHome) : 0;
    var higherScore = Math.max(awayScore, homeScore);
    // Effect to calculate size based on container width
    useEffect(function () {
        var calculateSize = function () {
            if (cardRef.current) {
                var width = cardRef.current.offsetWidth;
                var newViewportSize = getViewportSize(width);
                setViewportSize(newViewportSize);
            }
        };
        // Calculate initial size
        calculateSize();
        // Set up resize observer to detect container size changes
        var resizeObserver = new ResizeObserver(calculateSize);
        if (cardRef.current) {
            resizeObserver.observe(cardRef.current);
        }
        // Cleanup function
        return function () {
            resizeObserver.disconnect();
        };
    }, []);
    // Configuration maps for different viewport sizes
    var headerConfig = (_d = {},
        _d[ViewportSize.ExtraSmall] = {
            scoreFontSize: "text-xs",
            logoSize: "h-3 w-3",
            clockIconSize: "w-3 h-3",
            clockFontSize: "text-[0.6rem]",
            padding: "px-1.5 py-1"
        },
        _d[ViewportSize.Small] = {
            scoreFontSize: "text-sm",
            logoSize: "h-4 w-4",
            clockIconSize: "w-3 h-3",
            clockFontSize: "text-xs",
            padding: "px-2 py-1.5"
        },
        _d[ViewportSize.Medium] = {
            scoreFontSize: "text-base",
            logoSize: "h-4 w-4",
            clockIconSize: "w-4 h-4",
            clockFontSize: "text-xs",
            padding: "px-3 py-2"
        },
        _d[ViewportSize.Large] = {
            scoreFontSize: "text-lg",
            logoSize: "h-5 w-5",
            clockIconSize: "w-4 h-4",
            clockFontSize: "text-sm",
            padding: "px-4 py-2"
        },
        _d);
    var contentConfig = (_e = {},
        _e[ViewportSize.ExtraSmall] = {
            playerImageHeight: "h-[60px]",
            logoSize: "w-12 h-12",
            playerImageMaxHeight: "max-h-[55px]",
            teamLogoSize: "h-[25px]",
            actionTypeTextSize: "text-[0.6rem]",
            descriptionTextSize: "text-[0.65rem]",
            resultBadgeTextSize: "text-[0.6rem]",
            padding: "p-1.5 gap-1.5",
            showSubType: false
        },
        _e[ViewportSize.Small] = {
            playerImageHeight: "h-[70px]",
            logoSize: "w-14 h-14",
            playerImageMaxHeight: "max-h-[65px]",
            teamLogoSize: "h-[30px]",
            actionTypeTextSize: "text-[0.65rem]",
            descriptionTextSize: "text-xs",
            resultBadgeTextSize: "text-[0.65rem]",
            padding: "p-2 gap-2",
            showSubType: false
        },
        _e[ViewportSize.Medium] = {
            playerImageHeight: "h-[85px]",
            logoSize: "w-18 h-18",
            playerImageMaxHeight: "max-h-[80px]",
            teamLogoSize: "h-[35px]",
            actionTypeTextSize: "text-xs",
            descriptionTextSize: "text-xs",
            resultBadgeTextSize: "text-xs",
            padding: "p-2.5 gap-2.5",
            showSubType: true
        },
        _e[ViewportSize.Large] = {
            playerImageHeight: "h-[100px]",
            logoSize: "w-24 h-24",
            playerImageMaxHeight: "max-h-[95px]",
            teamLogoSize: "h-[40px]",
            actionTypeTextSize: "text-xs",
            descriptionTextSize: "text-sm",
            resultBadgeTextSize: "text-xs",
            padding: "p-3 gap-3",
            showSubType: true
        },
        _e);
    // Get config based on current viewport size
    var header = headerConfig[viewportSize];
    var content = contentConfig[viewportSize];
    return (React.createElement("div", { ref: cardRef, className: "w-full flex", style: { maxWidth: 'var(--playcard-width, 420px)' } },
        React.createElement("div", { className: "w-2 rounded ".concat(play.teamTricode ? getSolidTeamColor(play.teamTricode) : 'bg-gray-700') }),
        React.createElement("div", { className: "flex-1 bg-gradient-to-b from-black to-gray-950 rounded-r-xl overflow-hidden shadow-[0_0_15px_rgba(35,97,146,0.3)]" },
            React.createElement("div", { className: "bg-gradient-to-r from-black to-gray-900/50 text-white ".concat(header.padding) },
                React.createElement("div", { className: "flex items-center justify-between" },
                    play.scoreAway && play.scoreHome && (React.createElement("div", { className: "flex items-center gap-1" },
                        awayTeamLogoUrl && (React.createElement("img", { src: awayTeamLogoUrl, alt: "Away Team", className: "".concat(header.logoSize, " object-contain ").concat(isAwayTeamPlay ? 'drop-shadow-[0_0_4px_rgba(96,165,250,0.8)]' : '') })),
                        React.createElement("span", { className: "".concat(header.scoreFontSize, " font-bold ").concat(awayScore === higherScore ? 'text-white' : 'text-gray-300') }, play.scoreAway),
                        React.createElement("span", { className: "text-gray-500 font-bold" }, "-"),
                        React.createElement("span", { className: "".concat(header.scoreFontSize, " font-bold ").concat(homeScore === higherScore ? 'text-white' : 'text-gray-300') }, play.scoreHome),
                        homeTeamLogoUrl && (React.createElement("img", { src: homeTeamLogoUrl, alt: "Home Team", className: "".concat(header.logoSize, " object-contain ").concat(isHomeTeamPlay ? 'drop-shadow-[0_0_4px_rgba(96,165,250,0.8)]' : '') })))),
                    React.createElement("div", { className: "flex items-center gap-1" },
                        React.createElement(Clock, { className: "".concat(header.clockIconSize, " text-blue-400") }),
                        React.createElement("span", { className: "text-blue-400 ".concat(header.clockFontSize, " font-medium") }, formatPeriod(displayPeriod)),
                        React.createElement("span", { className: "text-gray-200 ".concat(header.clockFontSize, " font-medium") }, formatClock(play.clock || ''))))),
            React.createElement("div", { className: "grid grid-cols-3 ".concat(content.padding) },
                React.createElement("div", { className: "relative ".concat(content.playerImageHeight, " bg-gradient-to-b from-black to-gray-900/30 rounded-lg overflow-hidden") },
                    React.createElement("div", { className: "absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500/5 via-transparent to-transparent" }),
                    (isHomeTeamPlay && homeTeamLogoUrl) ? (React.createElement("img", { src: homeTeamLogoUrl, alt: "Team Logo Background", className: "absolute left-[50%] top-1/2 -translate-x-1/2 -translate-y-1/2 ".concat(content.logoSize, " opacity-25 mix-blend-screen") })) : (isAwayTeamPlay && awayTeamLogoUrl) ? (React.createElement("img", { src: awayTeamLogoUrl, alt: "Team Logo Background", className: "absolute left-[50%] top-1/2 -translate-x-1/2 -translate-y-1/2 ".concat(content.logoSize, " opacity-25 mix-blend-screen") })) : null,
                    playerImageUrl ? (React.createElement("div", { className: "absolute inset-0 flex items-center justify-center" },
                        React.createElement("img", { src: playerImageUrl, alt: play.playerName || 'Player', className: "".concat(content.playerImageMaxHeight, " w-auto object-contain drop-shadow-[0_0_8px_rgba(35,97,146,0.5)]") }))) : ((isHomeTeamPlay && homeTeamLogoUrl) ? (React.createElement("img", { src: homeTeamLogoUrl, alt: "Team Logo", className: "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ".concat(content.teamLogoSize, " w-auto opacity-40") })) : (isAwayTeamPlay && awayTeamLogoUrl) ? (React.createElement("img", { src: awayTeamLogoUrl, alt: "Team Logo", className: "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ".concat(content.teamLogoSize, " w-auto opacity-40") })) : null)),
                React.createElement("div", { className: "col-span-2 flex flex-col justify-center space-y-1 relative" },
                    React.createElement("div", { className: "flex flex-wrap gap-1" }, play.actionType ? ((function () {
                        var actionConfig = getPlayTypeConfig(play.actionType, null);
                        var subTypeConfig = play.subType ? getPlayTypeConfig(play.subType, null) : null;
                        return (React.createElement(React.Fragment, null,
                            React.createElement("span", { className: "".concat(actionConfig.bg, " ").concat(actionConfig.text, " ").concat(content.actionTypeTextSize, " font-medium px-2 py-0.5 rounded-full border border-current/30 shadow-[0_0_10px_rgba(35,97,146,0.2)]") }, actionConfig.label),
                            play.subType && content.showSubType && subTypeConfig && (React.createElement("span", { className: "".concat(subTypeConfig.bg, " ").concat(subTypeConfig.text, " ").concat(content.actionTypeTextSize, " font-medium px-2 py-0.5 rounded-full border border-current/20") }, formatSubType(play.subType)))));
                    })()) : (React.createElement("span", { className: "invisible" }, "Placeholder"))),
                    React.createElement("div", { className: "".concat(content.descriptionTextSize, " font-semibold text-gray-200") },
                        React.createElement("p", { className: "line-clamp-3" }, play.description)),
                    play.shotResult && (React.createElement("div", null,
                        React.createElement("span", { className: "".concat(play.shotResult === 'Made'
                                ? 'bg-green-950 text-green-400 border-green-800/50'
                                : 'bg-red-950 text-red-400 border-red-800/50', " ").concat(content.resultBadgeTextSize, " font-medium px-2 py-0.5 rounded-full border shadow-lg inline-block") }, play.shotResult))),
                    play.winProb !== undefined && play.winProb !== null && (React.createElement("div", { className: "absolute bottom-0 right-0 group" },
                        React.createElement("span", { className: "".concat(play.winProb >= 0
                                ? 'text-green-400'
                                : 'text-red-400', " ").concat(content.resultBadgeTextSize, " font-medium cursor-help"), title: "Win Probability Diff" },
                            play.winProb >= 0 ? '+' : '',
                            play.winProb.toFixed(1),
                            "%"),
                        React.createElement("div", { className: "absolute bottom-full right-0 mb-1 hidden group-hover:block bg-gray-900 text-white text-xs p-1 rounded shadow-lg whitespace-nowrap" }, "Win Probability Diff"))))))));
};
_a = PlayCard;
$RefreshReg$(_a, "PlayCard");
_b(PlayCard, "O2TWhqncu2IM4KA0eQPjYdjPaDU=");
export default PlayCard;
