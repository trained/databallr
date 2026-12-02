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
var _c;
_c = $RefreshSig$();
import React, { useState, useMemo, useEffect } from 'react';
import { PlayerCard } from '@/components/ui/PlayerCard/PlayerCard';
import { getBestPlayerName } from '@/lib/utils';
import { ListPlus, Activity, Snowflake, Circle, } from 'lucide-react';
import userEventTracker from '@/lib/userEventTracker';
/**
 * Sort roster by order, played status, and other attributes
 */
var backupSort = function (a, b, aInfo, bInfo) {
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
export var TeamStats = function (_d) {
    var _e, _f;
    var roster = _d.roster, showExtendedStats = _d.showExtendedStats, setShowExtendedStats = _d.setShowExtendedStats, homePlayerSeasonData = _d.homePlayerSeasonData, awayPlayerSeasonData = _d.awayPlayerSeasonData, _g = _d.activeTeam, activeTeam = _g === void 0 ? 'home' : _g, onShowTooltip = _d.onShowTooltip, onHideTooltip = _d.onHideTooltip;
    _c();
    var _h = useState(null), selectedPlayer = _h[0], setSelectedPlayer = _h[1];
    // Combine both rosters
    var combinedRoster = useMemo(function () {
        var roster = __spreadArray(__spreadArray([], homePlayerSeasonData.roster, true), awayPlayerSeasonData.roster, true);
        console.log('Combined Roster:', roster);
        return roster;
    }, [homePlayerSeasonData.roster, awayPlayerSeasonData.roster]);
    // Create a memoized map of player_id -> PlayerInfo
    var playerInfoMap = useMemo(function () {
        var map = new Map();
        combinedRoster.forEach(function (playerInfo) {
            if (playerInfo.nbaComID) {
                map.set(String(playerInfo.nbaComID), playerInfo);
            }
        });
        // Log map size for debugging
        console.log("PlayerInfoMap created with ".concat(map.size, " entries"));
        return map;
    }, [combinedRoster]);
    console.log("Player info map has ".concat(playerInfoMap.size, " entries"));
    var handlePlayerClick = function (player) {
        var playerInfo = playerInfoMap.get(String(player.player_id));
        var playerName = playerInfo
            ? getBestPlayerName(playerInfo)
            : "Player #".concat(player.player_id);
        // Track player click in boxscore
        userEventTracker.track('boxscore_player_click', {
            player_id: player.player_id,
            player_name: playerName,
            team: activeTeam,
            jersey_num: playerInfo === null || playerInfo === void 0 ? void 0 : playerInfo.jerseyNum,
        });
        setSelectedPlayer(player);
    };
    useEffect(function () {
        console.log('Home Roster:', homePlayerSeasonData.roster);
        console.log('Away Roster:', awayPlayerSeasonData.roster);
    }, [homePlayerSeasonData, awayPlayerSeasonData]);
    var baseStats = (React.createElement(React.Fragment, null,
        React.createElement("th", { className: "px-1 py-1.5 w-10 flex items-center justify-center" }, setShowExtendedStats && (React.createElement("button", { onClick: function () {
                // Track button click
                userEventTracker.trackButtonClick('boxscore_extended_stats_toggle', {
                    action: showExtendedStats ? 'hide' : 'show',
                    team_view: activeTeam,
                });
                setShowExtendedStats(!showExtendedStats);
            }, className: "p-1 rounded-full transition-all duration-200 hover:scale-125 hover:bg-gray-700/50", onMouseEnter: function (e) {
                return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip(showExtendedStats
                    ? 'Hide extended stats'
                    : 'Show extended stats', e);
            }, onMouseLeave: onHideTooltip },
            React.createElement(ListPlus, { size: 18 })))),
        React.createElement("th", { className: "px-2 py-1.5 pts text-center" },
            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Points scored', e); }, onMouseLeave: onHideTooltip }, "PTS")),
        React.createElement("th", { className: "px-2 py-1.5 reb text-center" },
            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Total rebounds', e); }, onMouseLeave: onHideTooltip }, "REB")),
        React.createElement("th", { className: "px-2 py-1.5 ast text-center" },
            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Assists', e); }, onMouseLeave: onHideTooltip }, "AST")),
        React.createElement("th", { className: "px-2 py-1.5 min-w-[50px] text-center" },
            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) {
                    return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Field goals (made/attempted)', e);
                }, onMouseLeave: onHideTooltip }, "FG")),
        React.createElement("th", { className: "px-2 py-1.5 min-w-[40px] text-center" },
            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Minutes played', e); }, onMouseLeave: onHideTooltip }, "MIN")),
        React.createElement("th", { className: "px-2 py-1.5 min-w-[40px] text-center" },
            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Plus-Minus Points', e); }, onMouseLeave: onHideTooltip }, "+/-"))));
    var extendedStats = (React.createElement(React.Fragment, null,
        React.createElement("th", { className: "px-1 py-1.5 w-10 flex items-center justify-center" }, setShowExtendedStats && (React.createElement("button", { onClick: function () {
                // Track button click
                userEventTracker.trackButtonClick('boxscore_extended_stats_toggle', {
                    action: showExtendedStats ? 'hide' : 'show',
                    team_view: activeTeam,
                });
                setShowExtendedStats(!showExtendedStats);
            }, className: "p-1 rounded-full transition-all duration-200 hover:scale-125 hover:bg-gray-700/50", onMouseEnter: function (e) {
                return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip(showExtendedStats
                    ? 'Hide extended stats'
                    : 'Show extended stats', e);
            }, onMouseLeave: onHideTooltip },
            React.createElement(ListPlus, { size: 18 })))),
        React.createElement("th", { className: "px-2 py-1.5 blk text-center" },
            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Blocks', e); }, onMouseLeave: onHideTooltip }, "BLK")),
        React.createElement("th", { className: "px-2 py-1.5 stl text-center" },
            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Steals', e); }, onMouseLeave: onHideTooltip }, "STL")),
        React.createElement("th", { className: "px-2 py-1.5 tpt text-center" },
            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) {
                    return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Three pointers (made/attempted)', e);
                }, onMouseLeave: onHideTooltip }, "3PT")),
        React.createElement("th", { className: "px-2 py-1.5 ft text-center" },
            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) {
                    return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Free throws (made/attempted)', e);
                }, onMouseLeave: onHideTooltip }, "FT")),
        React.createElement("th", { className: "px-2 py-1.5 to text-center" },
            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Turnovers', e); }, onMouseLeave: onHideTooltip }, "TO")),
        React.createElement("th", { className: "px-2 py-1.5 pf text-center" },
            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Personal fouls', e); }, onMouseLeave: onHideTooltip }, "PF"))));
    return (React.createElement("div", { className: "relative" },
        React.createElement("div", { className: "gamedash-team-stats-table max-h-[200px] overflow-y-auto overflow-visible scrollbar-thin scrollbar-thumb-rounded" },
            React.createElement("table", { className: "table-fixed w-full text-base text-left text-gray-200 relative" },
                React.createElement("thead", { className: "text-sm uppercase bg-black sticky top-0 z-20" },
                    React.createElement("tr", null,
                        React.createElement("th", { className: "px-2 py-1.5 w-40" },
                            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) {
                                    return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Player name and jersey number', e);
                                }, onMouseLeave: onHideTooltip }, "Player")),
                        React.createElement("th", { className: "px-1 py-1.5 w-8 text-center" },
                            React.createElement("div", { className: "cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip('Player status', e); }, onMouseLeave: onHideTooltip }, "ST")),
                        showExtendedStats ? extendedStats : baseStats)),
                React.createElement("tbody", null, roster && Array.isArray(roster) ? (roster
                    .sort(function (a, b) {
                    var aInfo = playerInfoMap.get(String(a.player_id));
                    var bInfo = playerInfoMap.get(String(b.player_id));
                    return backupSort(a, b, aInfo, bInfo);
                })
                    .map(function (player, index, sortedRoster) {
                    var _d;
                    // Add dotted line divider between starters and bench
                    var isLastStarter = index > 0 &&
                        player.starter === false &&
                        ((_d = sortedRoster[index - 1]) === null || _d === void 0 ? void 0 : _d.starter) === true;
                    return (React.createElement(React.Fragment, { key: player.player_id },
                        isLastStarter && (React.createElement("tr", { className: "h-3" },
                            React.createElement("td", { colSpan: showExtendedStats ? 9 : 8, className: "px-0 py-1 relative" },
                                React.createElement("div", { className: "border-t border-dotted border-gray-500/30 w-full absolute top-1/2 transform -translate-y-1/2" }),
                                React.createElement("div", { className: "relative z-10 flex items-center" },
                                    React.createElement("span", { className: "text-xs uppercase text-gray-400 bg-[#121212] px-1 ml-2" }, "Bench"),
                                    React.createElement("div", { className: "border-t border-dotted border-gray-500/30 flex-grow ml-1" }))))),
                        React.createElement(PlayerRow, { player: player, showExtendedStats: showExtendedStats, playerInfoMap: playerInfoMap, onClick: function () { return handlePlayerClick(player); }, isSelected: (selectedPlayer === null || selectedPlayer === void 0 ? void 0 : selectedPlayer.player_id) === player.player_id, onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip })));
                })) : (React.createElement("div", null, "No data available"))))),
        React.createElement(PlayerCard, { player: (_f = playerInfoMap.get(String((_e = selectedPlayer === null || selectedPlayer === void 0 ? void 0 : selectedPlayer.player_id) !== null && _e !== void 0 ? _e : ''))) !== null && _f !== void 0 ? _f : null, onClose: function () { return setSelectedPlayer(null); }, open: !!selectedPlayer })));
};
_a = TeamStats;
$RefreshReg$(_a, "TeamStats");
_c(TeamStats, "DYEvLCvr0E9HR8vDI4Njv8qaLm4=");
var PlayerRow = function (_d) {
    var player = _d.player, showExtendedStats = _d.showExtendedStats, playerInfoMap = _d.playerInfoMap, onClick = _d.onClick, isSelected = _d.isSelected, onShowTooltip = _d.onShowTooltip, onHideTooltip = _d.onHideTooltip;
    var playerInfo = playerInfoMap.get(String(player.player_id));
    // If no matching player info is found, log a warning
    if (!playerInfo) {
        console.warn("No player info found for player_id: ".concat(player.player_id, ", not adding player to table"));
        return null;
    }
    var playerName = getBestPlayerName(playerInfo);
    // Determine if player has played or is inactive
    var isInactive = player.status === 'INACTIVE' || !player.played;
    var baseStats = (React.createElement(React.Fragment, null,
        React.createElement("td", { className: "px-1 py-1.5 w-10" }),
        ' ',
        React.createElement("td", { className: "px-2 py-1.5 text-base min-w-[40px] text-center" }, isInactive ? '-' : player.points),
        React.createElement("td", { className: "px-2 py-1.5 text-base min-w-[40px] text-center" }, isInactive ? '-' : player.rebounds_total),
        React.createElement("td", { className: "px-2 py-1.5 text-base min-w-[40px] text-center" }, isInactive ? '-' : player.assists),
        React.createElement("td", { className: "px-2 py-1.5 text-base min-w-[50px] text-center" }, isInactive
            ? '-'
            : "".concat(player.field_goals_made, "/").concat(player.field_goals_attempted)),
        React.createElement("td", { className: "px-2 py-1.5 text-base min-w-[40px] text-center" }, isInactive ? '-' : player.minutes),
        React.createElement("td", { className: "px-2 py-1.5 text-base min-w-[40px] text-center" }, isInactive
            ? '-'
            : "".concat(player.plus_minus_points > 0 ? '+' : '').concat(player.plus_minus_points))));
    var extendedStats = (React.createElement(React.Fragment, null,
        React.createElement("td", { className: "px-1 py-1.5 w-10" }),
        ' ',
        React.createElement("td", { className: "px-2 py-1.5 text-base min-w-[40px] text-center" }, isInactive ? '-' : player.blocks),
        React.createElement("td", { className: "px-2 py-1.5 text-base min-w-[40px] text-center" }, isInactive ? '-' : player.steals),
        React.createElement("td", { className: "px-2 py-1.5 text-base min-w-[50px] text-center" }, isInactive
            ? '-'
            : "".concat(player.three_pointers_made, "/").concat(player.three_pointers_attempted)),
        React.createElement("td", { className: "px-2 py-1.5 text-base min-w-[50px] text-center" }, isInactive
            ? '-'
            : "".concat(player.free_throws_made, "/").concat(player.free_throws_attempted)),
        React.createElement("td", { className: "px-2 py-1.5 text-base min-w-[40px] text-center" }, isInactive ? '-' : player.turnovers),
        React.createElement("td", { className: "px-2 py-1.5 text-base min-w-[40px] text-center" }, isInactive ? '-' : player.personal_fouls)));
    // Create a status tooltip description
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
    // Get the status icon based on player status
    var getPlayerStatusIcon = function () {
        if (player.oncourt) {
            return React.createElement(Circle, { size: 12, className: "text-orange-400 fill-orange-400" });
        }
        else if ((player.not_playing_reason === 'INACTIVE_INJURY' ||
            player.not_playing_reason === 'DND_INJURY' ||
            player.not_playing_reason === 'DNP_INJURY') &&
            player.status !== 'ACTIVE' &&
            !player.played) {
            // Show injury icon only if the player is not ACTIVE and has not played
            return React.createElement(Activity, { size: 16, className: "text-red-400" });
        }
        else if (player.not_playing_reason &&
            player.not_playing_reason.includes('GLEAGUE')) {
            // Use a distinctive icon or style for G League assignments
            return React.createElement(Snowflake, { size: 16, className: "text-green-400" });
        }
        else if (player.status === 'INACTIVE' || !player.played) {
            return React.createElement(Snowflake, { size: 16, className: "text-blue-300" });
        }
        return null;
    };
    // Get tooltip text based on player status
    var getStatusTooltip = function () {
        if (player.oncourt) {
            return 'On Court';
        }
        else {
            // Always use the status description for tooltip text - this will properly handle DND_INJURY
            return (statusDescription ||
                (player.status === 'INACTIVE' ? 'Inactive' : 'Did Not Play'));
        }
    };
    var statusIcon = getPlayerStatusIcon();
    var statusTooltip = getStatusTooltip();
    return (React.createElement("tr", { className: "border-b border-gray-700/30 transition-colors ".concat(isInactive ? 'opacity-60' : '') },
        React.createElement("td", { onClick: onClick, className: "group px-2 py-1.5 text-base font-medium cursor-pointer transition-all duration-200 ".concat(isSelected ? 'text-blue-400' : 'text-gray-200 hover:text-blue-400'), style: {
                textShadow: isSelected ? '0 0 10px rgba(96, 165, 250, 0.5)' : 'none',
            } },
            React.createElement("div", { className: "flex items-center" },
                React.createElement("span", { className: "flex-grow min-w-0 truncate whitespace-nowrap hover:scale-105", title: playerName }, playerName),
                (playerInfo === null || playerInfo === void 0 ? void 0 : playerInfo.jerseyNum) && (React.createElement("span", { className: "text-base text-gray-400 ml-2 flex-shrink-0" },
                    "#",
                    playerInfo.jerseyNum)))),
        React.createElement("td", { className: "px-1 py-1.5 text-center w-8" },
            React.createElement("div", { className: "flex items-center justify-center cursor-help", onMouseEnter: function (e) { return onShowTooltip === null || onShowTooltip === void 0 ? void 0 : onShowTooltip(statusTooltip, e); }, onMouseLeave: onHideTooltip }, statusIcon)),
        showExtendedStats ? extendedStats : baseStats));
};
_b = PlayerRow;
$RefreshReg$(_b, "PlayerRow");
