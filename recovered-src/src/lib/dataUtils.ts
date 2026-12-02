// src/lib/dataUtils.ts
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
/**
 * Enriches a team's roster list with corresponding advanced player stats.
 * Matches players based on player_id (from advanced stats) and nbaComID (from roster).
 *
 * @param rosterInfo - The RosterInfo object containing the team's roster list.
 * @param advancedStats - An array of advanced player stats objects.
 * @returns A new RosterInfo object with players enriched with an 'advancedStats' property,
 *          or the original rosterInfo if data is missing/invalid.
 */
export var enrichRosterWithAdvancedStats = function (rosterInfo, advancedStats) {
    if (!rosterInfo) {
        return rosterInfo;
    }
    if (!Array.isArray(rosterInfo.roster)) {
        console.warn('Invalid roster data for enriching with advanced stats:', rosterInfo);
        return rosterInfo; // Return original roster info
    }
    if (!Array.isArray(advancedStats) || advancedStats.length === 0) {
        return rosterInfo;
    }
    console.log("Attempting to enrich roster for team ".concat(rosterInfo.teamID, " (").concat(rosterInfo.roster.length, " players) with ").concat(advancedStats.length, " advanced stats entries."));
    // Create lookup map by player_id (ensure keys are strings for consistent lookup)
    var advancedStatsMap = new Map();
    advancedStats.forEach(function (stats) {
        if (stats && stats.player_id != null) { // Check for null/undefined explicitly
            advancedStatsMap.set(String(stats.player_id), stats);
        }
        else {
            console.warn('Skipping advanced stats entry without valid player_id:', stats);
        }
    });
    if (advancedStatsMap.size === 0) {
        console.warn("Advanced stats map is empty after processing. No enrichment possible.");
        return rosterInfo;
    }
    console.log("Built advanced stats map with ".concat(advancedStatsMap.size, " entries."));
    // Enrich roster data
    var enrichedCount = 0;
    var enrichedPlayers = rosterInfo.roster.map(function (player) {
        // Ensure player object and nbaComID exist and are valid
        if (player && player.nbaComID != null) {
            var statsKey = String(player.nbaComID);
            var advancedStatsForPlayer = advancedStatsMap.get(statsKey);
            if (advancedStatsForPlayer) {
                enrichedCount++;
                // Return a new object combining player and their advanced stats
                return __assign(__assign({}, player), { advancedStats: advancedStatsForPlayer });
            }
            else {
                // console.log(
                //   `No advanced stats found for player ${
                //     player.longName || player.shortName || 'unknown'
                //   } (ID: ${player.nbaComID}) in map.`
                // );
                // Return player as is, explicitly setting advancedStats to null
                return __assign(__assign({}, player), { advancedStats: null });
            }
        }
        else {
            console.warn("Player missing nbaComID or player object invalid:", (player === null || player === void 0 ? void 0 : player.longName) || (player === null || player === void 0 ? void 0 : player.shortName) || 'unknown player data');
            // Return player as is if ID is missing
            return player;
        }
    });
    console.log("Enrichment complete for team ".concat(rosterInfo.teamID, ". Enriched ").concat(enrichedCount, "/").concat(rosterInfo.roster.length, " players."));
    // Return a new RosterInfo object with the enriched roster array
    return __assign(__assign({}, rosterInfo), { roster: enrichedPlayers });
};
