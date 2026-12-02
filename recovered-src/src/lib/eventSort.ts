var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var STATUS_PRIORITY = {
    live: 0,
    finished: 1,
    upcoming: 2,
};
export var sortEvents = function (events, favorites) {
    if (favorites === void 0) { favorites = []; }
    return __spreadArray([], events, true).sort(function (a, b) {
        // Sort by status priority first (live=0, upcoming=1, finished=2)
        var statusDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
        if (statusDiff !== 0)
            return statusDiff;
        // Within the same status, prioritize favorite teams
        var aIsFavorite = isEventFavorite(a, favorites);
        var bIsFavorite = isEventFavorite(b, favorites);
        if (aIsFavorite && !bIsFavorite)
            return -1;
        if (!aIsFavorite && bIsFavorite)
            return 1;
        // If status is the same, sort by start time
        return Date.parse(a.start_time) - Date.parse(b.start_time);
    });
};
// Helper function to check if an event contains a favorite team
export var isEventFavorite = function (event, favorites) {
    if (favorites === void 0) { favorites = []; }
    if (!favorites || favorites.length === 0)
        return false;
    var _a = event.game_data.team, home = _a.home, away = _a.away;
    return (favorites.includes(home.team_abbreviation) ||
        favorites.includes(away.team_abbreviation));
};
