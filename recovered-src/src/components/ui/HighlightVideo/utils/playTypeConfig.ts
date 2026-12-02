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
export var PLAY_TYPE_CONFIG = {
    // Three pointers - purple themed for excitement
    '3pt': { bg: 'bg-purple-950/50', text: 'text-purple-400', label: '3PT' },
    '3PT': { bg: 'bg-purple-950/50', text: 'text-purple-400', label: '3PT' },
    // Dunks - orange/fire themed
    'dunk': { bg: 'bg-orange-950/50', text: 'text-orange-400', label: 'DUNK' },
    'Dunk': { bg: 'bg-orange-950/50', text: 'text-orange-400', label: 'DUNK' },
    // Blocks - indigo themed (defensive highlight)
    'block': { bg: 'bg-indigo-950/50', text: 'text-indigo-400', label: 'BLOCK' },
    'Block': { bg: 'bg-indigo-950/50', text: 'text-indigo-400', label: 'BLOCK' },
    // Steals - teal themed
    'steal': { bg: 'bg-teal-950/50', text: 'text-teal-400', label: 'STEAL' },
    'Steal': { bg: 'bg-teal-950/50', text: 'text-teal-400', label: 'STEAL' },
    // Rebounds - amber/yellow themed (neutral possession play)
    'rebound': { bg: 'bg-amber-950/50', text: 'text-amber-400', label: 'REBOUND' },
    'Rebound': { bg: 'bg-amber-950/50', text: 'text-amber-400', label: 'REBOUND' },
    // Free throws - slate themed (neutral)
    'freethrow': { bg: 'bg-slate-800/50', text: 'text-slate-300', label: 'FT' },
    'FreeThrow': { bg: 'bg-slate-800/50', text: 'text-slate-300', label: 'FT' },
    'Free Throw': { bg: 'bg-slate-800/50', text: 'text-slate-300', label: 'FT' },
    // Assists - cyan themed
    'assist': { bg: 'bg-cyan-950/50', text: 'text-cyan-400', label: 'ASSIST' },
    'Assist': { bg: 'bg-cyan-950/50', text: 'text-cyan-400', label: 'ASSIST' },
    // Field goals (2pt) - blue themed
    '2pt': { bg: 'bg-blue-950/50', text: 'text-blue-400', label: '2PT' },
    '2PT': { bg: 'bg-blue-950/50', text: 'text-blue-400', label: '2PT' },
    // Negative plays - red themed
    'turnover': { bg: 'bg-red-950/50', text: 'text-red-400', label: 'TURNOVER' },
    'Turnover': { bg: 'bg-red-950/50', text: 'text-red-400', label: 'TURNOVER' },
    'foul': { bg: 'bg-red-950/50', text: 'text-red-400', label: 'FOUL' },
    'Foul': { bg: 'bg-red-950/50', text: 'text-red-400', label: 'FOUL' },
};
// Default config for unknown types
var DEFAULT_CONFIG = {
    bg: 'bg-gray-800/50',
    text: 'text-gray-400',
    label: '',
};
// Get play type config - checks subType first for specific plays (e.g., dunk is subType of 2pt)
export var getPlayTypeConfig = function (actionType, subType) {
    // Check subType first for more specific styling
    if (subType) {
        if (PLAY_TYPE_CONFIG[subType])
            return PLAY_TYPE_CONFIG[subType];
        if (PLAY_TYPE_CONFIG[subType.toLowerCase()])
            return PLAY_TYPE_CONFIG[subType.toLowerCase()];
    }
    // Fall back to actionType
    if (actionType) {
        if (PLAY_TYPE_CONFIG[actionType])
            return PLAY_TYPE_CONFIG[actionType];
        if (PLAY_TYPE_CONFIG[actionType.toLowerCase()])
            return PLAY_TYPE_CONFIG[actionType.toLowerCase()];
        // Return default with uppercased label
        return __assign(__assign({}, DEFAULT_CONFIG), { label: actionType.toUpperCase() });
    }
    return DEFAULT_CONFIG;
};
