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
var _a, _b;
var _c, _d, _e, _f;
var _g, _h;
_g = $RefreshSig$();
_h = $RefreshSig$();
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Loader2, Activity, Snowflake, Circle, ListPlus } from 'lucide-react';
import { getPlayerHeadshotSrc, numberValue } from '@/lib/api';
import { getBestPlayerName } from '@/lib/utils';
import { getSolidTeamColor, getTeamRgbColorWithFallback } from '@/lib/teamColors';
import userEventTracker from '@/lib/userEventTracker';
import { PlayerCard } from '@/components/ui/PlayerCard/PlayerCard';
/**
 * Helper function to adapt boxscore data from different formats
 * This ensures we handle both direct API data and WebSocket message formats
 */
var adaptBoxscoreData = function (originalData) {
    if (!originalData)
        return null;
    // Check if we already have the expected format
    var hasHomeRoster = originalData.homeRoster && Array.isArray(originalData.homeRoster);
    var hasAwayRoster = originalData.awayRoster && Array.isArray(originalData.awayRoster);
    // If we have a standard structure already, return it
    if (hasHomeRoster || hasAwayRoster) {
        return originalData;
    }
    // Check if we have data field (WebSocket message format)
    if (originalData.data) {
        try {
            // Safely get rosters from the data field
            var homeRoster = originalData.data.homeRoster || [];
            var awayRoster = originalData.data.awayRoster || [];
            // Create an adapted structure
            var adaptedData = __assign(__assign({}, originalData), { homeRoster: homeRoster, awayRoster: awayRoster });
            console.log("[BOXSCORE] Adapted data from WebSocket format - Home: ".concat(homeRoster.length, " players, Away: ").concat(awayRoster.length, " players"));
            return adaptedData;
        }
        catch (error) {
            console.error('[BOXSCORE] Error adapting WebSocket format:', error);
        }
    }
    // Return original if we couldn't adapt
    return originalData;
};
// Define viewport size breakpoints
var ViewportSize;
(function (ViewportSize) {
    ViewportSize["ExtraSmall"] = "xs";
    ViewportSize["Small"] = "sm";
    ViewportSize["Medium"] = "md";
    ViewportSize["Large"] = "lg";
})(ViewportSize || (ViewportSize = {}));
// Define column configs for each viewport size
var COLUMN_CONFIGS = (_a = {},
    _a[ViewportSize.ExtraSmall] = [
        { header: 'Player', key: 'name', width: 'w-20', align: 'left' },
        { header: 'ST', key: 'status', width: 'w-6', align: 'center' },
        { header: 'PTS', key: 'points', width: 'w-6', align: 'center' },
        { header: 'REB', key: 'rebounds_total', width: 'w-6', align: 'center' },
        { header: 'AST', key: 'assists', width: 'w-6', align: 'center' },
    ],
    _a[ViewportSize.Small] = [
        { header: 'Player', key: 'name', width: 'w-20', align: 'left' },
        { header: 'ST', key: 'status', width: 'w-6', align: 'center' },
        { header: 'PTS', key: 'points', width: 'w-6', align: 'center' },
        { header: 'REB', key: 'rebounds_total', width: 'w-6', align: 'center' },
        { header: 'AST', key: 'assists', width: 'w-6', align: 'center' },
        { header: 'MIN', key: 'minutes', width: 'w-6', align: 'center' },
    ],
    _a[ViewportSize.Medium] = [
        { header: 'Player', key: 'name', width: 'w-28', align: 'left' },
        { header: '#', key: 'jersey_number', width: 'w-6', align: 'center' },
        { header: 'ST', key: 'status', width: 'w-6', align: 'center' },
        { header: 'PTS', key: 'points', width: 'w-6', align: 'center' },
        { header: 'REB', key: 'rebounds_total', width: 'w-6', align: 'center' },
        { header: 'AST', key: 'assists', width: 'w-6', align: 'center' },
        { header: 'FG', key: 'field_goals', width: 'w-8', align: 'center' },
        { header: 'MIN', key: 'minutes', width: 'w-6', align: 'center' },
    ],
    _a[ViewportSize.Large] = [
        { header: 'Player', key: 'name', width: 'w-32', align: 'left' },
        { header: '#', key: 'jersey_number', width: 'w-6', align: 'center' },
        { header: 'ST', key: 'status', width: 'w-6', align: 'center' },
        { header: 'PTS', key: 'points', width: 'w-6', align: 'center' },
        { header: 'REB', key: 'rebounds_total', width: 'w-6', align: 'center' },
        { header: 'AST', key: 'assists', width: 'w-6', align: 'center' },
        { header: 'FG', key: 'field_goals', width: 'w-8', align: 'center' },
        { header: 'MIN', key: 'minutes', width: 'w-6', align: 'center' },
        { header: '+/-', key: 'plus_minus_points', width: 'w-6', align: 'center' },
    ],
    _a);
// Define extended column configs for each viewport size
var EXTENDED_COLUMN_CONFIGS = (_b = {},
    _b[ViewportSize.ExtraSmall] = [
        { header: 'Player', key: 'name', width: 'w-20', align: 'left' },
        { header: 'FG', key: 'field_goals', width: 'w-8', align: 'center' },
        { header: 'BLK', key: 'blocks', width: 'w-8', align: 'center' },
        { header: 'STL', key: 'steals', width: 'w-8', align: 'center' },
    ],
    _b[ViewportSize.Small] = [
        { header: 'Player', key: 'name', width: 'w-20', align: 'left' },
        { header: 'FG', key: 'field_goals', width: 'w-8', align: 'center' },
        { header: 'BLK', key: 'blocks', width: 'w-6', align: 'center' },
        { header: 'STL', key: 'steals', width: 'w-6', align: 'center' },
        { header: 'TO', key: 'turnovers', width: 'w-6', align: 'center' },
        { header: '+/-', key: 'plus_minus_points', width: 'w-6', align: 'center' },
    ],
    _b[ViewportSize.Medium] = [
        { header: 'Player', key: 'name', width: 'w-28', align: 'left' },
        { header: '#', key: 'jersey_number', width: 'w-6', align: 'center' },
        { header: 'FG', key: 'field_goals', width: 'w-8', align: 'center' },
        { header: 'BLK', key: 'blocks', width: 'w-6', align: 'center' },
        { header: 'STL', key: 'steals', width: 'w-6', align: 'center' },
        { header: '3PT', key: 'three_pointers', width: 'w-8', align: 'center' },
        { header: 'FT', key: 'free_throws', width: 'w-8', align: 'center' },
        { header: 'TO', key: 'turnovers', width: 'w-6', align: 'center' },
    ],
    _b[ViewportSize.Large] = [
        { header: 'Player', key: 'name', width: 'w-32', align: 'left' },
        { header: '#', key: 'jersey_number', width: 'w-6', align: 'center' },
        { header: 'ST', key: 'status', width: 'w-6', align: 'center' },
        { header: 'BLK', key: 'blocks', width: 'w-6', align: 'center' },
        { header: 'STL', key: 'steals', width: 'w-6', align: 'center' },
        { header: '3PT', key: 'three_pointers', width: 'w-8', align: 'center' },
        { header: 'FT', key: 'free_throws', width: 'w-8', align: 'center' },
        { header: 'TO', key: 'turnovers', width: 'w-6', align: 'center' },
        { header: 'PF', key: 'personal_fouls', width: 'w-6', align: 'center' },
    ],
    _b);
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
// Reusing the same sorting function from TeamStats
var sortRoster = function (a, b, aInfo, bInfo) {
    // First check if either player has a generic name (Player #id)
    var aHasGenericName = !aInfo; // Player #id case
    var bHasGenericName = !bInfo; // Player #id case
    // If one has generic name and the other doesn't, put generic name at bottom
    if (aHasGenericName && !bHasGenericName)
        return 1;
    if (!aHasGenericName && bHasGenericName)
        return -1;
    // Sort players who haven't played to the bottom
    if (a.played && !b.played)
        return -1;
    if (!a.played && b.played)
        return 1;
    // Use order field for players with the same played status
    if (a.order !== b.order) {
        return a.order - b.order;
    }
    // If order is the same, fall back to other sorting methods
    // Sort active vs inactive players
    var aInactive = a.status === 'INACTIVE';
    var bInactive = b.status === 'INACTIVE';
    if (!aInactive && bInactive)
        return -1;
    if (aInactive && !bInactive)
        return 1;
    // Sort starters vs bench
    if (a.starter && !b.starter)
        return -1;
    if (!a.starter && b.starter)
        return 1;
    // If both are starters or both are bench or both are inactive, sort by minutes
    return b.minutes - a.minutes;
};
var SidePanelTeamToggle = function (_a) {
    var activeTeam = _a.activeTeam, homeTeam = _a.homeTeam, awayTeam = _a.awayTeam, onToggle = _a.onToggle;
    var homeTeamAbbr = (homeTeam === null || homeTeam === void 0 ? void 0 : homeTeam.team_abbreviation) || 'HOME';
    var awayTeamAbbr = (awayTeam === null || awayTeam === void 0 ? void 0 : awayTeam.team_abbreviation) || 'AWAY';
    var homeTeamColor = getSolidTeamColor(homeTeamAbbr);
    var awayTeamColor = getSolidTeamColor(awayTeamAbbr);
    var handleTeamToggle = function (team) {
        // Track the team toggle action
        userEventTracker.trackButtonClick("sidepanel_team_toggle_".concat(team), {
            team: team === 'home' ? homeTeamAbbr : awayTeamAbbr,
            team_id: team === 'home' ? homeTeam === null || homeTeam === void 0 ? void 0 : homeTeam.team_id : awayTeam === null || awayTeam === void 0 ? void 0 : awayTeam.team_id,
            previous_team: activeTeam,
        });
        // Call the original toggle handler
        onToggle(team);
    };
    return (React.createElement("div", { className: "flex space-x-2 mb-4" },
        React.createElement("button", { className: "flex-1 py-2 px-4 rounded-lg transition-all duration-200 ".concat(activeTeam === 'away'
                ? "".concat(awayTeamColor, " text-white opacity-90 brightness-90")
                : 'bg-black/30 text-gray-300 hover:bg-white/10'), onClick: function () { return handleTeamToggle('away'); } },
            React.createElement("div", { className: "font-semibold flex items-center justify-center" }, awayTeamAbbr)),
        React.createElement("button", { className: "flex-1 py-2 px-4 rounded-lg transition-all duration-200 ".concat(activeTeam === 'home'
                ? "".concat(homeTeamColor, " text-white opacity-90 brightness-90")
                : 'bg-black/30 text-gray-300 hover:bg-white/10'), onClick: function () { return handleTeamToggle('home'); } },
            React.createElement("div", { className: "font-semibold flex items-center justify-center" }, homeTeamAbbr))));
};
_c = SidePanelTeamToggle;
$RefreshReg$(_c, "SidePanelTeamToggle");
// PlayerRow component for rendering a single player - Refactored to use <tr>
var PlayerRow = function (_a) {
    var player = _a.player, playerInfo = _a.playerInfo, onClick = _a.onClick, onShowTooltip = _a.onShowTooltip, onHideTooltip = _a.onHideTooltip, viewportSize = _a.viewportSize, showExtendedStats = _a.showExtendedStats, columns = _a.columns;
    // Determine if player has played or is inactive
    var isInactive = player.status === 'INACTIVE' || !player.played;
    var playerName = playerInfo ? getBestPlayerName(playerInfo) : player.name || "Player #".concat(player.player_id);
    // Format player name based on viewport size
    var formattedPlayerName = (function () {
        var nameParts = playerName.split(' ');
        switch (viewportSize) {
            case ViewportSize.ExtraSmall:
            case ViewportSize.Small:
                // For XS and small screens, show first initial + rest of name
                if (nameParts.length > 1) {
                    var firstName = nameParts[0];
                    var restOfName = nameParts.slice(1).join(' ');
                    return "".concat(firstName.charAt(0), ". ").concat(restOfName);
                }
                return playerName;
            case ViewportSize.Medium:
                // For medium screens, show first initial + last name if name is too long
                if (playerName.length > 15 && nameParts.length > 1) {
                    var firstName = nameParts[0];
                    var restOfName = nameParts.slice(1).join(' ');
                    return "".concat(firstName.charAt(0), ". ").concat(restOfName);
                }
                return playerName;
            default:
                // For large screens, show full name if it fits
                if (playerName.length > 18 && nameParts.length > 1) {
                    var firstName = nameParts[0];
                    var restOfName = nameParts.slice(1).join(' ');
                    return "".concat(firstName.charAt(0), ". ").concat(restOfName);
                }
                return playerName;
        }
    })();
    // Logic from TeamStats to get status icon
    var getPlayerStatusIcon = function () {
        if (player.oncourt) {
            return React.createElement(Circle, { size: 10, className: "text-orange-400 fill-orange-400" });
        }
        else if ((player.not_playing_reason === 'INACTIVE_INJURY' ||
            player.not_playing_reason === 'DND_INJURY' ||
            player.not_playing_reason === 'DNP_INJURY') &&
            player.status !== 'ACTIVE' &&
            !player.played) {
            // Show injury icon only if the player is not ACTIVE and has not played
            return React.createElement(Activity, { size: 12, className: "text-red-400" });
        }
        else if (player.not_playing_reason &&
            player.not_playing_reason.includes('GLEAGUE')) {
            // Use a distinctive icon or style for G League assignments
            return React.createElement(Snowflake, { size: 12, className: "text-green-400" });
        }
        else if (player.status === 'INACTIVE' || !player.played) {
            return React.createElement(Snowflake, { size: 12, className: "text-blue-300" });
        }
        return null;
    };
    // Create a status tooltip description - logic from TeamStats
    var getStatusDescription = function () {
        if (player.status === 'INACTIVE' || !player.played) {
            if ((player.not_playing_reason === 'INACTIVE_INJURY' ||
                player.not_playing_reason === 'DND_INJURY' ||
                player.not_playing_reason === 'DNP_INJURY') &&
                player.status !== 'ACTIVE' &&
                !player.played) {
                return "Injury: ".concat(player.not_playing_description);
            }
            else if (player.not_playing_reason === 'INACTIVE_SUSPENSION') {
                return "Suspended: ".concat(player.not_playing_description);
            }
            else if (player.not_playing_reason === 'INACTIVE_PERSONAL') {
                return "Personal: ".concat(player.not_playing_description);
            }
            else if (player.not_playing_reason &&
                player.not_playing_reason.includes('GLEAGUE')) {
                return "G League: ".concat(player.not_playing_description || 'Assignment');
            }
            else if (player.not_playing_description &&
                player.status !== 'ACTIVE' &&
                !player.played) {
                return player.not_playing_description;
            }
            return player.status === 'INACTIVE' ? 'Inactive' : 'Did Not Play';
        }
        return '';
    };
    var statusDescription = getStatusDescription();
    // Get tooltip text based on player status - logic from TeamStats
    var getStatusTooltip = function () {
        if (player.oncourt) {
            return 'On Court';
        }
        else {
            // Always use the status description for tooltip text
            return (statusDescription ||
                (player.status === 'INACTIVE' ? 'Inactive' : 'Did Not Play'));
        }
    };
    var statusIcon = getPlayerStatusIcon();
    var statusTooltip = getStatusTooltip(); // Calculate tooltip text
    // Helper to render the cell value based on column key
    var renderCellValue = function (column) {
        var _a;
        if (column.key === 'status') {
            return (React.createElement("div", { className: "flex items-center justify-center cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip(statusTooltip, e); }, onMouseLeave: onHideTooltip }, statusIcon));
        }
        // Handle jersey number column
        if (column.key === 'jersey_number') {
            return (playerInfo === null || playerInfo === void 0 ? void 0 : playerInfo.jerseyNum) ? "#".concat(playerInfo.jerseyNum) : '-';
        }
        // For all numeric stats, show '-' for inactive players
        if (column.key !== 'name' && isInactive) {
            return '-';
        }
        if (column.key === 'name') {
            // For small, medium, and large viewports, show player headshot
            if (viewportSize !== ViewportSize.ExtraSmall) {
                var headShotUrl = (playerInfo === null || playerInfo === void 0 ? void 0 : playerInfo.nbaComHeadshot) ||
                    ((playerInfo === null || playerInfo === void 0 ? void 0 : playerInfo.nbaComID) ? getPlayerHeadshotSrc(String(playerInfo.nbaComID)) : null);
                // Set headshot size based on viewport
                var headShotSize = (function () {
                    switch (viewportSize) {
                        case ViewportSize.Small:
                            return "w-10 h-10";
                        case ViewportSize.Medium:
                            return "w-12 h-12";
                        case ViewportSize.Large:
                            return "w-14 h-14";
                        default:
                            return "w-10 h-10";
                    }
                })();
                return (React.createElement("div", { className: "flex items-center" },
                    headShotUrl && (React.createElement("div", { className: "mr-2 flex-shrink-0" },
                        React.createElement("img", { src: headShotUrl, alt: playerName, className: "".concat(headShotSize, " object-contain filter brightness-110 drop-shadow-lg drop-shadow-cyan-500/50"), onError: function (e) {
                                // Handle image load errors by hiding the image
                                var target = e.target;
                                target.style.display = 'none';
                            } }))),
                    React.createElement("span", { className: "truncate" }, formattedPlayerName)));
            }
            // For smaller viewports, just return the formatted name
            return formattedPlayerName;
        }
        // Special formatting for field goals (made/attempted)
        if (column.key === 'field_goals') {
            return "".concat(player.field_goals_made, "/").concat(player.field_goals_attempted);
        }
        // Special formatting for three pointers (made/attempted)
        if (column.key === 'three_pointers') {
            return "".concat(player.three_pointers_made, "/").concat(player.three_pointers_attempted);
        }
        // Special formatting for free throws (made/attempted)
        if (column.key === 'free_throws') {
            return "".concat(player.free_throws_made, "/").concat(player.free_throws_attempted);
        }
        // Special formatting for plus/minus
        if (column.key === 'plus_minus_points') {
            var value = player.plus_minus_points;
            return value > 0 ? "+".concat(value) : value;
        }
        // For numeric stats, use nullish coalescing to default to '0'
        return (_a = player[column.key]) !== null && _a !== void 0 ? _a : '0';
    };
    return (React.createElement("tr", { className: "border-b border-gray-700/30 transition-colors ".concat(isInactive ? 'opacity-60' : '') }, columns.map(function (column, index) { return (React.createElement("td", { key: column.key.toString(), className: "px-1 py-1.5 text-sm font-semibold ".concat(column.align === 'center' ? 'text-center' : '', " ").concat(column.key === 'name'
            ? 'truncate cursor-pointer hover:text-blue-400 transition-colors'
            : '', " ").concat(column.width), onClick: column.key === 'name' ? onClick : undefined, title: column.key === 'name' ? playerName : undefined }, renderCellValue(column))); })));
};
_d = PlayerRow;
$RefreshReg$(_d, "PlayerRow");
// TeamBoxScore component for rendering a team's boxscore - Refactored to use <table>
var TeamBoxScore = function (_a) {
    var teamName = _a.teamName, roster = _a.roster, rosterInfo = _a.rosterInfo, onPlayerClick = _a.onPlayerClick, onShowTooltip = _a.onShowTooltip, onHideTooltip = _a.onHideTooltip, viewportSize = _a.viewportSize, showExtendedStats = _a.showExtendedStats, setShowExtendedStats = _a.setShowExtendedStats;
    _g();
    // Create a memoized map of player_id -> PlayerInfo for fast lookup
    var playerInfoMap = useMemo(function () {
        var map = new Map();
        rosterInfo.roster.forEach(function (playerInfo) {
            if (playerInfo.nbaComID) {
                map.set(String(playerInfo.nbaComID), playerInfo);
            }
        });
        return map;
    }, [rosterInfo.roster]);
    if (!roster || roster.length === 0) {
        return (React.createElement("div", { className: "mb-4" },
            React.createElement("div", { className: "text-center py-2 text-gray-400" }, "No player data available")));
    }
    // Get columns based on current viewport size and whether extended stats are shown
    var columns = showExtendedStats
        ? EXTENDED_COLUMN_CONFIGS[viewportSize]
        : COLUMN_CONFIGS[viewportSize];
    // Handle toggle click
    var handleExtendedStatsToggle = function (e) {
        e.stopPropagation(); // Prevent the event from bubbling up
        // Track the toggle
        userEventTracker.trackButtonClick('sidepanel_extended_stats_toggle', {
            action: showExtendedStats ? 'hide' : 'show',
            team_view: teamName,
        });
        setShowExtendedStats(!showExtendedStats);
    };
    var getColumnTooltip = function (columnKey) {
        switch (columnKey) {
            case 'name':
                return 'Player name';
            case 'status':
                return 'Player status';
            case 'jersey_number':
                return 'Jersey number';
            case 'points':
                return 'Points scored';
            case 'rebounds_total':
                return 'Total rebounds';
            case 'assists':
                return 'Assists';
            case 'field_goals':
                return 'Field goals (made/attempted)';
            case 'three_pointers':
                return '3-point shots (made/attempted)';
            case 'free_throws':
                return 'Free throws (made/attempted)';
            case 'minutes':
                return 'Minutes played';
            case 'plus_minus_points':
                return 'Plus-Minus points';
            case 'blocks':
                return 'Blocked shots';
            case 'steals':
                return 'Steals';
            case 'turnovers':
                return 'Turnovers';
            case 'personal_fouls':
                return 'Personal fouls';
            default:
                return columnKey.toString().replace('_', ' ');
        }
    };
    return (React.createElement("div", { className: "mb-4" },
        teamName && (React.createElement("div", { className: "flex items-center gap-2 mb-1.5 px-2 py-1 rounded-lg bg-gray-900/40 border border-gray-800/50" },
            React.createElement("div", { className: "text-xs font-bold text-gray-300 uppercase tracking-wider" }, teamName))),
        React.createElement("div", null,
            React.createElement("table", { className: "table-fixed w-full text-sm text-left text-gray-200 relative" },
                React.createElement("thead", { className: "text-xs uppercase bg-gray-900 sticky top-0 z-10" },
                    React.createElement("tr", null,
                        React.createElement("th", { key: "player-header", className: "px-1 py-1.5 text-xs ".concat(columns[0].align === 'center' ? 'text-center' : '', " ").concat(columns[0].width) },
                            React.createElement("div", { className: "flex items-center" },
                                React.createElement("span", { className: "cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Player name', e); }, onMouseLeave: onHideTooltip }, columns[0].header),
                                React.createElement("button", { onClick: handleExtendedStatsToggle, className: "ml-1 text-gray-400 hover:text-blue-400 transition-colors", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip(showExtendedStats ? 'Hide extended stats' : 'Show extended stats', e); }, onMouseLeave: onHideTooltip },
                                    React.createElement(ListPlus, { size: 12 })))),
                        columns.slice(1).map(function (column) { return (React.createElement("th", { key: column.key.toString(), className: "px-1 py-1.5 text-xs ".concat(column.align === 'center' ? 'text-center' : '', " ").concat(column.width) },
                            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip(getColumnTooltip(column.key), e); }, onMouseLeave: onHideTooltip }, column.header))); }))),
                React.createElement("tbody", null, roster
                    .sort(function (a, b) {
                    var aInfo = playerInfoMap.get(String(a.player_id));
                    var bInfo = playerInfoMap.get(String(b.player_id));
                    return sortRoster(a, b, aInfo, bInfo);
                })
                    .map(function (player, index, sortedRoster) {
                    var _a;
                    // Add dotted line divider between starters and bench
                    var isLastStarter = index > 0 &&
                        player.starter === false &&
                        ((_a = sortedRoster[index - 1]) === null || _a === void 0 ? void 0 : _a.starter) === true;
                    return (React.createElement(React.Fragment, { key: "".concat(player.player_id, "-").concat(index) },
                        isLastStarter && (React.createElement("tr", { className: "h-3" },
                            React.createElement("td", { colSpan: columns.length, className: "px-0 py-1 relative" },
                                React.createElement("div", { className: "border-t border-dotted border-gray-500/30 w-full absolute top-1/2 transform -translate-y-1/2" }),
                                React.createElement("div", { className: "relative z-5 flex items-center" },
                                    React.createElement("span", { className: "text-xs uppercase text-gray-400 bg-gray-900 px-1 ml-2" }, "Bench"),
                                    React.createElement("div", { className: "border-t border-dotted border-gray-500/30 flex-grow ml-1" }))))),
                        React.createElement(PlayerRow, { key: "".concat(player.player_id, "-").concat(index), player: player, playerInfo: playerInfoMap.get(String(player.player_id)), onClick: function (event) { return onPlayerClick(player, event); }, onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip, viewportSize: viewportSize, showExtendedStats: showExtendedStats, columns: columns })));
                }))))));
};
_e = TeamBoxScore;
$RefreshReg$(_e, "TeamBoxScore");
_g(TeamBoxScore, "hdK/gQPpNTvY12tywNJi5lje/8k=");
export var SidePanelBoxScore = function (_a) {
    var boxscore = _a.boxscore, rosters = _a.rosters, loading = _a.loading, homeTeam = _a.homeTeam, awayTeam = _a.awayTeam, onShowTooltip = _a.onShowTooltip, onHideTooltip = _a.onHideTooltip;
    _h();
    var containerRef = useRef(null);
    var _b = useState('away'), activeTeam = _b[0], setActiveTeam = _b[1];
    var _j = useState(null), selectedPlayer = _j[0], setSelectedPlayer = _j[1];
    var _k = useState(null), selectedPlayerInfo = _k[0], setSelectedPlayerInfo = _k[1];
    // Track the current viewport size
    var _l = useState(ViewportSize.Medium), viewportSize = _l[0], setViewportSize = _l[1];
    // Add state for extended stats toggle
    var _m = useState(false), showExtendedStats = _m[0], setShowExtendedStats = _m[1];
    // Simplified tooltip state
    var _o = useState({
        text: '',
        visible: false,
        targetElement: null
    }), tooltip = _o[0], setTooltip = _o[1];
    // Combine both full rosters to create a complete PlayerInfo map
    var combinedRosterInfo = useMemo(function () {
        var _a, _b;
        var home = ((_a = rosters === null || rosters === void 0 ? void 0 : rosters.homeRoster) === null || _a === void 0 ? void 0 : _a.roster) || [];
        var away = ((_b = rosters === null || rosters === void 0 ? void 0 : rosters.awayRoster) === null || _b === void 0 ? void 0 : _b.roster) || [];
        return __spreadArray(__spreadArray([], home, true), away, true);
    }, [rosters]);
    var playerInfoMap = useMemo(function () {
        var map = new Map();
        combinedRosterInfo.forEach(function (playerInfo) {
            if (playerInfo.nbaComID) {
                map.set(String(playerInfo.nbaComID), playerInfo);
            }
        });
        return map;
    }, [combinedRosterInfo]);
    // Handler for clicking a player row - builds the player card from roster info
    // merged with the current-game boxscore row. Only values present in the data
    // are shown; missing stats render as "—" (nothing is fabricated).
    var handlePlayerClick = function (player, event) {
        var pInfo = playerInfoMap.get(String(player.player_id));
        if (!pInfo) {
            setSelectedPlayer(null);
            setSelectedPlayerInfo(null);
            return;
        }
        var played = player.played !== false;
        var fgMade = numberValue(player.field_goals_made);
        var fgAttempted = numberValue(player.field_goals_attempted);
        var tpMade = numberValue(player.three_pointers_made);
        var tpAttempted = numberValue(player.three_pointers_attempted);
        var ftMade = numberValue(player.free_throws_made);
        var ftAttempted = numberValue(player.free_throws_attempted);
        var pts = numberValue(player.points);
        var fgp = fgAttempted > 0 ? ((fgMade / fgAttempted) * 100).toFixed(1) : undefined;
        var tptfgp = tpAttempted > 0 ? ((tpMade / tpAttempted) * 100).toFixed(1) : undefined;
        var ftp = ftAttempted > 0 ? ((ftMade / ftAttempted) * 100).toFixed(1) : undefined;
        var efgp = fgAttempted > 0 ? (((fgMade + 0.5 * tpMade) / fgAttempted) * 100).toFixed(1) : undefined;
        var tsDenom = 2 * (fgAttempted + 0.44 * ftAttempted);
        var tsp = tsDenom > 0 ? ((pts / tsDenom) * 100).toFixed(1) : undefined;
        var gameStats = played
            ? {
                pts: player.points,
                reb: player.rebounds_total,
                ast: player.assists,
                fgp: fgp,
                mins: player.minutes,
                gamesPlayed: 1,
                stl: player.steals,
                blk: player.blocks,
                TOV: player.turnovers,
                tptfgp: tptfgp,
                ftp: ftp,
                effectiveShootingPercentage: efgp,
                trueShootingPercentage: tsp,
            }
            : { pts: undefined, reb: undefined, ast: undefined, fgp: undefined, mins: undefined, gamesPlayed: undefined, stl: undefined, blk: undefined, tov: undefined, tptfgp: undefined, ftp: undefined, effectiveShootingPercentage: undefined, trueShootingPercentage: undefined };
        var cardPlayer = __assign(__assign({}, pInfo), { stats: gameStats });
        setSelectedPlayer(cardPlayer);
        setSelectedPlayerInfo(cardPlayer);
        userEventTracker.track('sidepanel_player_click', {
            player_id: player.player_id,
            player_name: getBestPlayerName(pInfo),
            team: activeTeam,
        });
    };
    // Handler to close the player card
    var handleClosePlayerCard = function () {
        setSelectedPlayer(null);
        setSelectedPlayerInfo(null);
    };
    // Simplified tooltip handlers
    var handleShowTooltip = function (text, event) {
        // Store the target element instead of coordinates
        setTooltip({
            text: text,
            visible: true,
            targetElement: event.currentTarget
        });
    };
    var handleHideTooltip = function () {
        setTooltip(function (prev) { return (__assign(__assign({}, prev), { visible: false })); });
    };
    // Effect to calculate viewport size based on container width
    useEffect(function () {
        var calculateViewportSize = function () {
            if (containerRef.current) {
                var width = containerRef.current.offsetWidth;
                var newViewportSize = getViewportSize(width);
                setViewportSize(newViewportSize);
            }
        };
        calculateViewportSize();
        window.addEventListener('resize', calculateViewportSize);
        return function () {
            window.removeEventListener('resize', calculateViewportSize);
        };
    }, []);
    // Set CSS variables for team colors when active team changes
    useEffect(function () {
        if (!homeTeam || !awayTeam)
            return;
        var currentTeamAbbr = activeTeam === 'home'
            ? homeTeam.team_abbreviation
            : awayTeam.team_abbreviation;
        var opposingTeamAbbr = activeTeam === 'home'
            ? awayTeam.team_abbreviation
            : homeTeam.team_abbreviation;
        // Use the color differentiation function to ensure good contrast
        var rgbColor = getTeamRgbColorWithFallback(currentTeamAbbr, opposingTeamAbbr);
        // Set CSS variables for team colors
        document.documentElement.style.setProperty('--sidepanel-team-color', "rgba(".concat(rgbColor, ", 0.4)"));
        return function () {
            document.documentElement.style.removeProperty('--sidepanel-team-color');
        };
    }, [activeTeam, homeTeam, awayTeam]);
    var adaptedBoxscore = useMemo(function () { return adaptBoxscoreData(boxscore); }, [boxscore]);
    if (loading) {
        return (React.createElement("div", { className: "flex items-center justify-center p-8" },
            React.createElement(Loader2, { className: "h-8 w-8 animate-spin text-blue-500" })));
    }
    // Apply our adapter to ensure we have the right format
    if (!adaptedBoxscore ||
        (!adaptedBoxscore.homeRoster || adaptedBoxscore.homeRoster.length === 0) &&
            (!adaptedBoxscore.awayRoster || adaptedBoxscore.awayRoster.length === 0)) {
        return (React.createElement("div", { className: "p-4" },
            React.createElement("h2", { className: "text-sm font-normal mb-2 uppercase border-b border-gray-800 pb-1 text-center bg-gradient-to-b from-white to-gray-400 text-transparent bg-clip-text" }, "Box Score"),
            React.createElement("div", { className: "text-center py-10 text-gray-400" }, "No box score data available")));
    }
    // Use the adapted boxscore from now on
    boxscore = adaptedBoxscore;
    return (React.createElement("div", { ref: containerRef, className: "relative pt-1 px-3 pb-3 w-full" },
        homeTeam && awayTeam && (React.createElement("div", { className: "flex items-center justify-between mb-3 px-1" },
            React.createElement("div", { className: "flex items-center gap-2" },
                React.createElement("img", { src: getTeamLogoSrc(awayTeam.team_id), alt: awayTeam.team_abbreviation, className: "w-5 h-5 object-contain", onError: function (e) { return e.currentTarget.style.display = 'none'; } }),
                React.createElement("span", { className: "text-xs font-bold text-gray-400 uppercase tracking-wider" }, awayTeam.team_abbreviation))),
            React.createElement("span", { className: "text-[10px] text-gray-600 font-semibold" }, "Final"),
            React.createElement("div", { className: "flex items-center gap-2" },
                React.createElement("span", { className: "text-xs font-bold text-gray-400 uppercase tracking-wider" }, homeTeam.team_abbreviation),
                React.createElement("img", { src: getTeamLogoSrc(homeTeam.team_id), alt: homeTeam.team_abbreviation, className: "w-5 h-5 object-contain", onError: function (e) { return e.currentTarget.style.display = 'none'; } })))),
        React.createElement("h2", { className: "text-sm font-normal mb-4 uppercase border-b border-gray-800 pb-1 text-center bg-gradient-to-b from-white to-gray-400 text-transparent bg-clip-text" }, "Box Score"),
        tooltip.visible && tooltip.targetElement && (React.createElement("div", { className: "fixed bg-gray-800 text-white text-xs py-1 px-2 rounded z-[1000] pointer-events-none", style: {
                // Position the tooltip above the center of the target element
                left: "".concat(tooltip.targetElement.getBoundingClientRect().left + (tooltip.targetElement.offsetWidth / 2), "px"),
                top: "".concat(tooltip.targetElement.getBoundingClientRect().top - 8, "px"),
                transform: 'translateX(-50%) translateY(-100%)',
                whiteSpace: 'nowrap',
                opacity: 0.95,
                boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
            } }, tooltip.text)),
        homeTeam && awayTeam && (React.createElement(SidePanelTeamToggle, { activeTeam: activeTeam, homeTeam: homeTeam, awayTeam: awayTeam, onToggle: setActiveTeam })),
        activeTeam === 'away' ? (React.createElement(TeamBoxScore, { teamName: rosters === null || rosters === void 0 ? void 0 : rosters.awayRoster.team, roster: boxscore.awayRoster || [], rosterInfo: (rosters === null || rosters === void 0 ? void 0 : rosters.awayRoster) || { team: '', teamID: '', roster: [] }, onPlayerClick: handlePlayerClick, onShowTooltip: handleShowTooltip, onHideTooltip: handleHideTooltip, viewportSize: viewportSize, showExtendedStats: showExtendedStats, setShowExtendedStats: setShowExtendedStats })) : (React.createElement(TeamBoxScore, { teamName: rosters === null || rosters === void 0 ? void 0 : rosters.homeRoster.team, roster: boxscore.homeRoster || [], rosterInfo: (rosters === null || rosters === void 0 ? void 0 : rosters.homeRoster) || { team: '', teamID: '', roster: [] }, onPlayerClick: handlePlayerClick, onShowTooltip: handleShowTooltip, onHideTooltip: handleHideTooltip, viewportSize: viewportSize, showExtendedStats: showExtendedStats, setShowExtendedStats: setShowExtendedStats })),
        React.createElement(PlayerCard, { player: selectedPlayerInfo, onClose: handleClosePlayerCard, open: !!selectedPlayerInfo, statContext: 'game' })));
};
_f = SidePanelBoxScore;
$RefreshReg$(_f, "SidePanelBoxScore");
_h(SidePanelBoxScore, "eWBO7Nv+hEjMV6ngiEIMWgOyO3E=");
export default SidePanelBoxScore;
