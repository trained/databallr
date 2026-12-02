import { getEventStatus } from '../lib/eventStatus';
/**
 * Formats milliseconds remaining into a badge-friendly text (≤4 chars)
 * @param ms - Milliseconds until game starts
 * @returns Badge text: "Now" (3 chars), "Xm" (2-3 chars), "Xh" (2-3 chars), or "" for >24h
 */
export function formatCountdownBadge(ms) {
    if (ms < 60000)
        return 'Now'; // < 1 min → 3 chars
    var minutes = Math.floor(ms / 60000);
    if (minutes < 60)
        return "".concat(minutes, "m"); // 1-59 min → "1m" to "59m" (2-3 chars)
    var hours = Math.floor(minutes / 60);
    if (hours < 24)
        return "".concat(hours, "h"); // 1-23 hours → "1h" to "23h" (2-3 chars)
    return ''; // 24+ hours → no badge (return empty string)
}
/**
 * Calculates milliseconds until a game starts from a UTC timestamp
 * @param startTime - ISO 8601 UTC timestamp (e.g., "2024-12-15T03:30:00.000000Z")
 * @returns Milliseconds until game starts, or 0 if game has already started
 */
export function calculateTimeUntilStart(startTime) {
    var startTimeUTC = Date.parse(startTime);
    var currentTimeUTC = Date.now();
    var timeUntil = startTimeUTC - currentTimeUTC;
    return Math.max(0, timeUntil);
}
/**
 * Finds the most relevant game to display in badge
 * Priority: 1. Any live game, 2. Soonest upcoming game within 24h, 3. None
 * @param games - Array of scoreboard games
 * @returns Game object with status, or null if no relevant game found
 */
export function findNextLiveOrUpcomingGame(games) {
    var now = Date.now();
    var liveGame = null;
    var nextUpcomingGame = null;
    var shortestTimeUntil = Infinity;
    for (var _i = 0, games_1 = games; _i < games_1.length; _i++) {
        var game = games_1[_i];
        var status = getEventStatus(game.game_time_utc);
        if (status === 'live') {
            // Prefer live games - return first one found
            liveGame = game;
            break;
        }
        if (status === 'upcoming') {
            var timeUntil = Date.parse(game.game_time_utc) - now;
            // Only consider games starting within 24 hours
            if (timeUntil < shortestTimeUntil && timeUntil < 24 * 60 * 60 * 1000) {
                shortestTimeUntil = timeUntil;
                nextUpcomingGame = game;
            }
        }
    }
    // Return live game if found, otherwise upcoming game, otherwise null
    if (liveGame)
        return { game: liveGame, status: 'live' };
    if (nextUpcomingGame)
        return { game: nextUpcomingGame, status: 'upcoming' };
    return null;
}
/**
 * Finds the most relevant event to display in badge (from events data)
 * Priority: 1. Any live event, 2. Soonest upcoming event within 24h, 3. None
 * @param events - Array of events from /events API
 * @returns Event object with status, or null if no relevant event found
 */
export function findNextLiveOrUpcomingEvent(events) {
    var now = Date.now();
    var liveEvent = null;
    var nextUpcomingEvent = null;
    var shortestTimeUntil = Infinity;
    for (var _i = 0, events_1 = events; _i < events_1.length; _i++) {
        var event = events_1[_i];
        // Use centralized getEventStatus which handles game_status with time-based fallback
        var isLive = getEventStatus(event.start_time, event.game_status) === 'live';
        var isUpcoming = getEventStatus(event.start_time, event.game_status) === 'upcoming';
        if (isLive) {
            // Prefer live events - return first one found
            liveEvent = event;
            break;
        }
        if (isUpcoming) {
            var timeUntil = Date.parse(event.start_time) - now;
            // Only consider events starting within 24 hours
            if (timeUntil < shortestTimeUntil && timeUntil < 24 * 60 * 60 * 1000) {
                shortestTimeUntil = timeUntil;
                nextUpcomingEvent = event;
            }
        }
    }
    // Return live event if found, otherwise upcoming event, otherwise null
    if (liveEvent)
        return { event: liveEvent, status: 'live' };
    if (nextUpcomingEvent)
        return { event: nextUpcomingEvent, status: 'upcoming' };
    return null;
}
