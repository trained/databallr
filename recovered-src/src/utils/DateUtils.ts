/**
 * Date utility functions for handling date formats and comparisons
 */
/**
 * Checks if a given date (Date object or ISO string) is today
 * @param {Date | string | undefined | null} date - The date to check (Date object, ISO string, or YYYYMMDD format)
 * @returns {boolean} - True if the date is today
 */
export function isDateToday(date) {
    if (!date)
        return false;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var dateToCheck;
    if (date instanceof Date) {
        dateToCheck = new Date(date);
    }
    else if (typeof date === 'string') {
        // Check if it's YYYYMMDD format (existing isToday format)
        if (date.length === 8 && /^\d+$/.test(date)) {
            var year = parseInt(date.substring(0, 4));
            var month = parseInt(date.substring(4, 6)) - 1;
            var day = parseInt(date.substring(6, 8));
            dateToCheck = new Date(year, month, day);
        }
        else {
            // Assume ISO string
            dateToCheck = new Date(date);
        }
    }
    else {
        return false;
    }
    dateToCheck.setHours(0, 0, 0, 0);
    return (dateToCheck.getDate() === today.getDate() &&
        dateToCheck.getMonth() === today.getMonth() &&
        dateToCheck.getFullYear() === today.getFullYear());
}
/**
 * Checks if a given date string is today
 * @param {string} dateString - The date string in YYYYMMDD format
 * @returns {boolean} - True if the date is today
 * @deprecated Use isDateToday instead
 */
export function isToday(dateString) {
    if (!dateString)
        return false;
    var today = new Date();
    var year = today.getFullYear();
    var month = String(today.getMonth() + 1).padStart(2, '0');
    var day = String(today.getDate()).padStart(2, '0');
    var todayFormatted = "".concat(year).concat(month).concat(day);
    return dateString === todayFormatted;
}
/**
 * Checks if a given date string is in the future
 * @param {string} dateString - The date string in YYYYMMDD format
 * @returns {boolean} - True if the date is in the future
 */
export function isInFuture(dateString) {
    if (!dateString)
        return false;
    // Parse the date string (format YYYYMMDD)
    var year = parseInt(dateString.substring(0, 4));
    var month = parseInt(dateString.substring(4, 6)) - 1; // JS months are 0-indexed
    var day = parseInt(dateString.substring(6, 8));
    var inputDate = new Date(year, month, day);
    inputDate.setHours(0, 0, 0, 0); // Set to beginning of day
    var today = new Date();
    today.setHours(0, 0, 0, 0); // Set to beginning of day for proper comparison
    return inputDate > today;
}
/**
 * Formats game start time with smart contextual display
 * @param {string} dateTimeString - ISO 8601 date time string
 * @returns {object} - Object containing label (e.g., "Today") and time (e.g., "7:30 PM")
 */
export function formatGameStartTime(dateTimeString) {
    var gameDate = new Date(dateTimeString);
    var now = new Date();
    // Format time
    var time = gameDate.toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
    // Reset hours for date comparison
    var gameDateOnly = new Date(gameDate);
    gameDateOnly.setHours(0, 0, 0, 0);
    var todayOnly = new Date(now);
    todayOnly.setHours(0, 0, 0, 0);
    var tomorrowOnly = new Date(now);
    tomorrowOnly.setDate(tomorrowOnly.getDate() + 1);
    tomorrowOnly.setHours(0, 0, 0, 0);
    // Calculate difference in days
    var diffTime = gameDateOnly.getTime() - todayOnly.getTime();
    var diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    // Determine label
    var label;
    if (diffDays === 0) {
        label = 'Today';
    }
    else if (diffDays === 1) {
        label = 'Tomorrow';
    }
    else if (diffDays > 1 && diffDays <= 6) {
        // Show day name for games within a week
        label = gameDate.toLocaleDateString([], { weekday: 'long' });
    }
    else {
        // Show date for games beyond a week
        label = gameDate.toLocaleDateString([], {
            month: 'short',
            day: 'numeric',
        });
    }
    return { label: label, time: time };
}
/**
 * Generate a contextual date label with a given suffix.
 * - Same day as relativeTo → "Today's {suffix}"
 * - 1 day ago → "Yesterday's {suffix}"
 * - 2-6 days ago → "{Weekday}'s {suffix}"
 * - 7+ days ago → "{Month Day} {suffix}"
 *
 * @param date - The target date
 * @param suffix - The label suffix (e.g., "Games", "Performances")
 * @param relativeTo - The reference date (defaults to now)
 */
export function getDateLabel(date, suffix, relativeTo) {
    if (relativeTo === void 0) { relativeTo = new Date(); }
    var today = new Date(relativeTo.getFullYear(), relativeTo.getMonth(), relativeTo.getDate());
    var target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    var diffDays = Math.round((today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0)
        return "Today's ".concat(suffix);
    if (diffDays === 1)
        return "Yesterday's ".concat(suffix);
    var dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    if (diffDays <= 6)
        return "".concat(dayName, "'s ").concat(suffix);
    var formatted = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return "".concat(formatted, " ").concat(suffix);
}
/**
 * NBA All-Star break date range for the 2026 season (inclusive).
 */
export var ALL_STAR_BREAK_2026_START = new Date(2026, 1, 13);
export var ALL_STAR_BREAK_2026_END = new Date(2026, 1, 18);
/**
 * Checks if a date is inside the 2026 NBA All-Star break date range.
 */
export function isAllStarBreakDate(date) {
    if (!date)
        return false;
    var parsedDate = date instanceof Date ? new Date(date) : new Date(date);
    if (Number.isNaN(parsedDate.getTime()))
        return false;
    var normalizedDate = new Date(parsedDate.getFullYear(), parsedDate.getMonth(), parsedDate.getDate());
    var normalizedStart = new Date(ALL_STAR_BREAK_2026_START.getFullYear(), ALL_STAR_BREAK_2026_START.getMonth(), ALL_STAR_BREAK_2026_START.getDate());
    var normalizedEnd = new Date(ALL_STAR_BREAK_2026_END.getFullYear(), ALL_STAR_BREAK_2026_END.getMonth(), ALL_STAR_BREAK_2026_END.getDate());
    return normalizedDate >= normalizedStart && normalizedDate <= normalizedEnd;
}
