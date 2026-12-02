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
_a = $RefreshSig$();
import { useState, useMemo, useCallback } from 'react';
// ============================================================================
// Play Classification Helpers (exported for testing and reuse)
// ============================================================================
/**
 * Checks if a play is a scoring play (made 2pt or 3pt shot).
 * Does NOT include free throws or missed shots.
 */
export function isScoringPlay(play) {
    var _b, _c;
    var actionType = ((_b = play.actionType) === null || _b === void 0 ? void 0 : _b.toLowerCase()) || '';
    var description = ((_c = play.description) === null || _c === void 0 ? void 0 : _c.toLowerCase()) || '';
    var is2ptOr3pt = actionType.includes('2pt') || actionType.includes('3pt');
    var isMade = !description.includes('miss');
    return is2ptOr3pt && isMade;
}
/**
 * Checks if a play is a "top play".
 * Currently equivalent to scoring plays (per user feedback).
 */
export function isTopPlay(play) {
    return isScoringPlay(play);
}
// ============================================================================
// Filter Options Extraction Helpers
// ============================================================================
/**
 * Extracts unique players from plays array, sorted by play count (descending).
 */
function extractPlayers(plays, playerNameMap) {
    var players = new Map();
    plays.forEach(function (play) {
        if (play.personId && play.playerName) {
            var existing = players.get(play.personId);
            if (existing) {
                // Increment play count
                existing.playCount++;
            }
            else {
                // Add new player with initial play count of 1
                var fullName = (playerNameMap === null || playerNameMap === void 0 ? void 0 : playerNameMap.get(play.personId.toString())) || play.playerName;
                players.set(play.personId, {
                    id: play.personId,
                    name: fullName,
                    teamTricode: play.teamTricode,
                    teamId: play.teamId,
                    playCount: 1
                });
            }
        }
    });
    // Sort by play count descending (most relevant players first)
    return Array.from(players.values()).sort(function (a, b) { return b.playCount - a.playCount; });
}
/**
 * Extracts unique teams from plays array, sorted alphabetically.
 */
function extractTeams(plays) {
    var teams = new Map();
    plays.forEach(function (play) {
        if (play.teamTricode && !teams.has(play.teamTricode)) {
            teams.set(play.teamTricode, {
                tricode: play.teamTricode,
                teamId: play.teamId
            });
        }
    });
    return Array.from(teams.values()).sort(function (a, b) { return a.tricode.localeCompare(b.tricode); });
}
/**
 * Extracts unique periods from plays array, sorted numerically.
 */
function extractPeriods(plays) {
    var periods = new Set();
    plays.forEach(function (play) {
        if (play.period) {
            periods.add(play.period);
        }
    });
    return Array.from(periods).sort(function (a, b) { return a - b; });
}
/**
 * Checks if a play matches all active filter criteria.
 */
function matchesFilters(play, criteria) {
    var _b, _c;
    var playerFilter = criteria.playerFilter, effectiveTeamFilter = criteria.effectiveTeamFilter, periodFilter = criteria.periodFilter, playTypeFilter = criteria.playTypeFilter;
    // Player filter - match if play's player is in the selected players array
    if (playerFilter && playerFilter.length > 0) {
        var playerId = (_b = play.personId) === null || _b === void 0 ? void 0 : _b.toString();
        if (!playerId || !playerFilter.includes(playerId)) {
            return false;
        }
    }
    // Team filter (only applies when no player filter, since players can be from different teams)
    if (effectiveTeamFilter && play.teamTricode !== effectiveTeamFilter) {
        return false;
    }
    // Period filter
    if (periodFilter && ((_c = play.period) === null || _c === void 0 ? void 0 : _c.toString()) !== periodFilter) {
        return false;
    }
    // Play type filter
    if (playTypeFilter !== 'all') {
        var isValidPlayType = playTypeFilter === 'top' ? isTopPlay(play) : isScoringPlay(play);
        if (!isValidPlayType) {
            return false;
        }
    }
    return true;
}
/**
 * Counts active filters (excludes 'all' play type as it means "no filter").
 */
function countActiveFilters(playerFilter, teamFilter, periodFilter, playTypeFilter) {
    var count = 0;
    if (playerFilter && playerFilter.length > 0)
        count += playerFilter.length; // Count each selected player
    if (teamFilter)
        count++;
    if (periodFilter)
        count++;
    if (playTypeFilter !== 'all')
        count++;
    return count;
}
// ============================================================================
// Main Hook
// ============================================================================
export function usePlayFilters(plays, playerNameMap) {
    _a();
    // Filter state
    var _b = useState(null), playerFilter = _b[0], setPlayerFilter = _b[1]; // Array of player IDs
    var _c = useState(null), teamFilter = _c[0], setTeamFilter = _c[1];
    var _d = useState(null), periodFilter = _d[0], setPeriodFilter = _d[1];
    var _e = useState('top'), playTypeFilter = _e[0], setPlayTypeFilter = _e[1];
    // Extract unique filter options from plays
    var filterOptions = useMemo(function () { return ({
        players: extractPlayers(plays, playerNameMap),
        teams: extractTeams(plays),
        periods: extractPeriods(plays)
    }); }, [plays, playerNameMap]);
    // Toggle a single player in the filter array
    var togglePlayerFilter = useCallback(function (playerId) {
        setPlayerFilter(function (current) {
            if (!current) {
                // No players selected, start with this one
                return [playerId];
            }
            if (current.includes(playerId)) {
                // Player already selected, remove them
                var newFilter = current.filter(function (id) { return id !== playerId; });
                return newFilter.length > 0 ? newFilter : null;
            }
            else {
                // Player not selected, add them
                return __spreadArray(__spreadArray([], current, true), [playerId], false);
            }
        });
    }, []);
    // Lock team filter when players are selected (since players can be from different teams)
    var isTeamFilterLocked = !!(playerFilter && playerFilter.length > 0);
    var effectiveTeamFilter = isTeamFilterLocked ? null : teamFilter;
    // Filter player options by team selection (when team is selected and no players are selected)
    var availablePlayerOptions = useMemo(function () {
        if (!teamFilter || (playerFilter && playerFilter.length > 0)) {
            return filterOptions.players;
        }
        return filterOptions.players.filter(function (p) { return p.teamTricode === teamFilter; });
    }, [teamFilter, playerFilter, filterOptions.players]);
    // Filter plays based on active filters
    // When players are selected, ignore team filter (players can be from different teams)
    var filteredPlays = useMemo(function () {
        var hasPlayerFilter = playerFilter && playerFilter.length > 0;
        var criteria = {
            playerFilter: playerFilter,
            effectiveTeamFilter: hasPlayerFilter ? null : effectiveTeamFilter,
            periodFilter: periodFilter,
            playTypeFilter: playTypeFilter
        };
        return plays.filter(function (play) { return matchesFilters(play, criteria); });
    }, [plays, playerFilter, effectiveTeamFilter, periodFilter, playTypeFilter]);
    // Reset all filters to defaults
    var clearAllFilters = useCallback(function () {
        setPlayerFilter(null);
        setTeamFilter(null);
        setPeriodFilter(null);
        setPlayTypeFilter('top');
    }, []);
    // Computed filter status
    var hasActiveFilters = !!((playerFilter && playerFilter.length > 0) || teamFilter || periodFilter || playTypeFilter !== 'all');
    var activeFilterCount = countActiveFilters(playerFilter, teamFilter, periodFilter, playTypeFilter);
    return {
        playerFilter: playerFilter,
        teamFilter: teamFilter,
        periodFilter: periodFilter,
        playTypeFilter: playTypeFilter,
        setPlayerFilter: setPlayerFilter,
        togglePlayerFilter: togglePlayerFilter,
        setTeamFilter: setTeamFilter,
        setPeriodFilter: setPeriodFilter,
        setPlayTypeFilter: setPlayTypeFilter,
        clearAllFilters: clearAllFilters,
        effectiveTeamFilter: effectiveTeamFilter,
        isTeamFilterLocked: isTeamFilterLocked,
        availablePlayerOptions: availablePlayerOptions,
        filterOptions: filterOptions,
        filteredPlays: filteredPlays,
        hasActiveFilters: hasActiveFilters,
        activeFilterCount: activeFilterCount
    };
}
_a(usePlayFilters, "0c3dLz42yr/KRkLuAGQm0g2NeiA=");
