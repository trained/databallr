var _a;
var _b;
_b = $RefreshSig$();
import React, { useRef, useEffect } from 'react';
import { SidePanelHorizontalGameItem } from './SidePanelHorizontalGameItem';
export var SidePanelHorizontalGamesList = function (_c) {
    var games = _c.games, selectedGameId = _c.selectedGameId, onGameSelect = _c.onGameSelect, selectedDate = _c.selectedDate, _d = _c.events, events = _d === void 0 ? [] : _d;
    _b();
    var scrollContainerRef = useRef(null);
    // Create a map of game IDs to team abbreviations from events
    var gameTeamMap = React.useMemo(function () {
        var map = new Map();
        events.forEach(function (event) {
            var _c;
            var gameId = (_c = event.game_data) === null || _c === void 0 ? void 0 : _c.game_id;
            if (gameId) {
                map.set(gameId, {
                    home: event.game_data.team.home.team_abbreviation,
                    away: event.game_data.team.away.team_abbreviation,
                });
            }
        });
        return map;
    }, [events]);
    // Scroll selected game into view if it's out of view
    useEffect(function () {
        var scroller = scrollContainerRef.current;
        if (!scroller || !selectedGameId || games.length === 0)
            return;
        // Wait for DOM to update
        var timeoutId = setTimeout(function () {
            var selectedButton = scroller.querySelector('[data-selected="true"]');
            if (selectedButton) {
                // Check if element is visible in viewport
                var containerRect = scroller.getBoundingClientRect();
                var buttonRect = selectedButton.getBoundingClientRect();
                var isVisible = buttonRect.left >= containerRect.left &&
                    buttonRect.right <= containerRect.right;
                // If not visible, scroll it into view
                if (!isVisible) {
                    selectedButton.scrollIntoView({
                        behavior: 'smooth',
                        block: 'nearest',
                        inline: 'center'
                    });
                }
            }
        }, 100); // Small delay to ensure DOM is ready
        return function () { return clearTimeout(timeoutId); };
    }, [selectedGameId, games.length]);
    // Hide tooltips when scrolling starts
    useEffect(function () {
        var scroller = scrollContainerRef.current;
        if (!scroller)
            return;
        var handleScroll = function () {
            // Dispatch custom event to hide all tooltips
            window.dispatchEvent(new CustomEvent('horizontal-games-scroll'));
        };
        scroller.addEventListener('scroll', handleScroll, { passive: true });
        return function () {
            scroller.removeEventListener('scroll', handleScroll);
        };
    }, []);
    if (!games || games.length === 0) {
        return null;
    }
    return (React.createElement("div", { className: "w-full overflow-x-auto", ref: scrollContainerRef, style: { scrollbarWidth: 'none', msOverflowStyle: 'none' } },
        React.createElement("div", { className: "flex items-center gap-2 px-2 py-1" }, games.map(function (game) {
            var teamInfo = gameTeamMap.get(game.game_id);
            return (React.createElement(SidePanelHorizontalGameItem, { key: game.game_id, game: game, isSelected: game.game_id === selectedGameId, onClick: function () { return onGameSelect(game.game_id); }, homeTeamAbbreviation: teamInfo === null || teamInfo === void 0 ? void 0 : teamInfo.home, awayTeamAbbreviation: teamInfo === null || teamInfo === void 0 ? void 0 : teamInfo.away }));
        }))));
};
_a = SidePanelHorizontalGamesList;
$RefreshReg$(_a, "SidePanelHorizontalGamesList");
_b(SidePanelHorizontalGamesList, "B6OPBnoWgXDixLdaP3wCF2jwqFM=");
