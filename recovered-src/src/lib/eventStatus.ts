import { GameStatus } from '../types/event';
/**
 * Determines the display status of an event.
 * Uses game_status from the backend when available, falls back to time-based logic.
 */
export function getEventStatus(startTimeString, gameStatus) {
    // Use game_status from backend when available (more reliable)
    if (gameStatus !== undefined) {
        switch (gameStatus) {
            case GameStatus.LIVE:
                return 'live';
            case GameStatus.FINISHED:
                return 'finished';
            case GameStatus.UPCOMING:
                return 'upcoming';
        }
    }
    // Fallback to time-based logic when game_status is not available
    var startTimeUTC = Date.parse(startTimeString);
    var currentTimeUTC = Date.now();
    var endTimeUTC = startTimeUTC + 3 * 60 * 60 * 1000;
    if (currentTimeUTC >= startTimeUTC && currentTimeUTC <= endTimeUTC) {
        return 'live';
    }
    else if (currentTimeUTC < startTimeUTC) {
        return 'upcoming';
    }
    else {
        return 'finished';
    }
}
