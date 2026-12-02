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
import React, { useRef, useEffect, useState } from 'react';
import { PlayCard } from '../PlayCard';
export function PlayByPlayList(_c) {
    var plays = _c.plays, gameId = _c.gameId, onPlayClick = _c.onPlayClick, _d = _c.loading, loading = _d === void 0 ? false : _d, homeTeamId = _c.homeTeamId, awayTeamId = _c.awayTeamId;
    _b();
    var listRef = useRef(null);
    var _e = useState(null), activePlayIndex = _e[0], setActivePlayIndex = _e[1];
    // Scroll to the latest play when component loads or plays change
    useEffect(function () {
        if (listRef.current && plays.length > 0) {
            // Scroll to the last item (most recent play)
            listRef.current.scrollLeft = listRef.current.scrollWidth;
            // Set the last play as active initially
            setActivePlayIndex(plays.length - 1);
        }
    }, [plays]);
    // Handle scroll events to update active play
    useEffect(function () {
        var handleScroll = function () {
            if (!listRef.current)
                return;
            var scrollLeft = listRef.current.scrollLeft;
            var scrollWidth = listRef.current.scrollWidth;
            var clientWidth = listRef.current.clientWidth;
            var cardWidth = 420 + 16; // card width + gap
            // Check if scrolled to the end (with a small buffer for rounding)
            var isAtEnd = scrollWidth - (scrollLeft + clientWidth) < 10;
            if (isAtEnd) {
                // If at the end, the last play is active
                setActivePlayIndex(plays.length - 1);
            }
            else {
                // Otherwise calculate which play is most visible
                var visibleIndex = Math.round(scrollLeft / cardWidth);
                setActivePlayIndex(Math.min(visibleIndex, plays.length - 1));
            }
        };
        var listElement = listRef.current;
        if (listElement) {
            listElement.addEventListener('scroll', handleScroll);
            return function () { return listElement.removeEventListener('scroll', handleScroll); };
        }
    }, [plays.length]);
    if (loading) {
        return (React.createElement("div", { className: "flex flex-col items-center justify-center p-8 min-h-[200px]" },
            React.createElement("div", { className: "w-10 h-10 border-3 border-gray-300 border-t-blue-500 rounded-full animate-spin mb-4" }),
            React.createElement("span", { className: "text-gray-400 text-sm" }, "Loading plays...")));
    }
    if (!plays || plays.length === 0) {
        return (React.createElement("div", { className: "p-4 text-center" }, "No play-by-play data available"));
    }
    return (React.createElement("div", { className: "flex flex-col" },
        React.createElement("div", { className: "overflow-hidden" },
            React.createElement("div", { ref: listRef, className: "flex overflow-x-auto overflow-y-hidden py-4 gap-4 px-4 snap-x snap-mandatory no-scrollbar" }, plays.length > 0 ? (plays.map(function (play, index) { return (React.createElement("div", { className: "snap-start flex-shrink-0 w-full transition-all duration-300 ease-in-out\n                  ".concat(activePlayIndex === index
                    ? 'scale-[1.02] z-10'
                    : 'scale-100 z-0'), style: {
                    width: 'var(--playcard-width, 420px)',
                    maxWidth: 'var(--playcard-width, 420px)',
                    minWidth: 'var(--playcard-width, 420px)',
                    boxShadow: activePlayIndex === index
                        ? '0 0 20px rgba(59, 130, 246, 0.5)'
                        : 'none',
                    border: activePlayIndex === index
                        ? '1px solid rgba(59, 130, 246, 0.5)'
                        : 'none',
                    borderRadius: '12px',
                }, key: "".concat(play.actionNumber, "-").concat(index), onClick: function () { return onPlayClick === null || onPlayClick === void 0 ? void 0 : onPlayClick(play); } },
                React.createElement(PlayCard, { play: __assign(__assign({}, play), { description: play.description || '', teamId: play.teamId || 0 }), period: play.period, homeTeamId: homeTeamId || '', awayTeamId: awayTeamId || '' }))); })) : (React.createElement("div", { className: "p-4 text-center text-gray-400 w-full" }, "No plays match the current filters"))))));
}
_a = PlayByPlayList;
$RefreshReg$(_a, "PlayByPlayList");
_b(PlayByPlayList, "HlvsGeZ6wN6wbnXTVvi0FAtGG2Q=");
