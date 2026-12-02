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
import React from 'react';
import { PlayCard } from './PlayCard';
import { ClockAlert } from 'lucide-react';
// Define the rainbow animation
var rainbowStyle = "\n  @keyframes rainbow {\n    0% { background-position: 0% 50%; }\n    50% { background-position: 100% 50%; }\n    100% { background-position: 0% 50%; }\n  }\n";
export var KeyPlays = function (_b) {
    var plays = _b.plays, period = _b.period;
    // Ensure plays is valid and properly formatted
    var safePlays = Array.isArray(plays) ? plays.map(function (play) { return ({
        description: (play === null || play === void 0 ? void 0 : play.description) || '',
        timestamp: (play === null || play === void 0 ? void 0 : play.timestamp) || '',
        winProbabilityAdded: (play === null || play === void 0 ? void 0 : play.winProbabilityAdded) || 0,
        players: Array.isArray(play === null || play === void 0 ? void 0 : play.players) ? play.players.map(function (player) { return ({
            name: (player === null || player === void 0 ? void 0 : player.name) || '',
            playerId: (player === null || player === void 0 ? void 0 : player.playerId) || ''
        }); }) : [],
        playType: (play === null || play === void 0 ? void 0 : play.playType) || '',
        teamId: (play === null || play === void 0 ? void 0 : play.teamId) || ''
    }); }) : [];
    var sortedPlays = __spreadArray([], safePlays, true).sort(function (a, b) { return Math.abs(b.winProbabilityAdded) - Math.abs(a.winProbabilityAdded); });
    var isEmpty = !safePlays || safePlays.length === 0;
    var safePeriod = period || 0;
    return (React.createElement("div", null,
        React.createElement("style", { dangerouslySetInnerHTML: { __html: rainbowStyle } }),
        React.createElement("h2", { className: "text-lg xs:text-2xl sm:text-2xl font-bold mb-4 flex items-center gap-2" },
            React.createElement("div", { className: "relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10" },
                React.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full blur opacity-80 animate-pulse" }),
                React.createElement(ClockAlert, { className: "w-5 h-5 sm:w-6 sm:h-6 text-white relative z-10" })),
            React.createElement("span", { className: "bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-transparent" }, "Key Plays"),
            isEmpty && (React.createElement("span", { className: "ml-4 text-lg font-semibold", style: {
                    background: 'linear-gradient(to right, #ff0000, #ff8000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundSize: '200% auto',
                    animation: 'rainbow 4s linear infinite',
                } }, "COMING SOON"))),
        !isEmpty && (React.createElement("div", { className: "space-y-4" }, sortedPlays.map(function (play, index) { return (React.createElement(PlayCard, { key: index, play: play, period: safePeriod })); })))));
};
_a = KeyPlays;
$RefreshReg$(_a, "KeyPlays");
