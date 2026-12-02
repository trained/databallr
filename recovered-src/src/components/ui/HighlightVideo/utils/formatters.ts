/**
 * Format a period number to display string
 * @param period - Period number (1-4 for regulation, >4 for overtime)
 * @returns Formatted period string (e.g., "Q1", "Q2", "OT")
 */
export function formatPeriod(period) {
    if (!period)
        return '';
    if (period > 4)
        return 'OT';
    return "Q".concat(period);
}
/**
 * Format a clock string to display format
 * @param clockStr - Clock string in various formats (PT5M30.5S, raw seconds, etc.)
 * @returns Formatted clock string (e.g., "5:30")
 */
export function formatClock(clockStr) {
    var _a, _b;
    if (clockStr === null || clockStr === void 0 ? void 0 : clockStr.startsWith('PT')) {
        var minutes = ((_a = clockStr.match(/(\d+)M/)) === null || _a === void 0 ? void 0 : _a[1]) || '0';
        var seconds = ((_b = clockStr.match(/(\d+\.\d+)S/)) === null || _b === void 0 ? void 0 : _b[1]) || '00';
        return "".concat(parseInt(minutes), ":").concat(seconds.split('.')[0].padStart(2, '0'));
    }
    if (clockStr) {
        var totalSeconds = parseFloat(clockStr);
        if (!isNaN(totalSeconds)) {
            var minutes = Math.floor(totalSeconds / 60);
            var seconds = totalSeconds % 60;
            var secondsFormatted = seconds < 10 ? "0".concat(seconds.toFixed(0)) : seconds.toFixed(0);
            return "".concat(minutes, ":").concat(secondsFormatted);
        }
    }
    return '0:00';
}
