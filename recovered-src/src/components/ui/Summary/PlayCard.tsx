var _a;
import React from 'react';
import { getTeamLogoSrc } from 'lib/api';
import { TEAMS_BY_ID } from 'types/team';
import { getTeamGradient } from '@/lib/teamColors';
export function formatGameClock(timestamp) {
    if (timestamp === null || timestamp === undefined)
        return '0:00';
    var displayClockMatch = timestamp.toString().match(/^(\d+):(\d{1,2})(?:\.\d+)?$/);
    if (displayClockMatch) {
        return "".concat(parseInt(displayClockMatch[1], 10), ":").concat(displayClockMatch[2].padStart(2, '0'));
    }
    // Convert to float in case the timestamp is provided as a string
    var totalSeconds = parseFloat(timestamp.toString());
    // Ensure we handle NaN gracefully
    if (isNaN(totalSeconds))
        return '0:00';
    var minutes = Math.floor(totalSeconds / 60);
    var seconds = totalSeconds % 60;
    // If you want tenths of a second, use toFixed(1); otherwise, remove toFixed for whole seconds
    var secondsFormatted = seconds < 10
        ? "0".concat(seconds.toFixed(1)) // e.g. "07.5"
        : seconds.toFixed(1); // e.g. "15.2"
    // Example result: "7:08.5"
    return "".concat(minutes, ":").concat(secondsFormatted);
}
export var PlayCard = function (_b) {
    var play = _b.play, period = _b.period;
    return (React.createElement("div", { className: "\n        rounded-lg p-4\n        transition-all duration-200\n        hover:scale-[1.02]\n        bg-gradient-to-r ".concat(getTeamGradient(TEAMS_BY_ID[Number(play.teamId)].abbreviation), "\n      ") },
        React.createElement("div", { className: "flex items-start gap-4" },
            React.createElement("img", { src: getTeamLogoSrc(play.teamId), alt: "Team Logo", className: "w-12 h-12 object-contain" }),
            React.createElement("div", { className: "flex-1" },
                React.createElement("p", { className: "text-white/90 text-lg" }, play.description),
                React.createElement("div", { className: "flex items-center gap-3 mt-2 text-sm text-white/60" },
                    React.createElement("span", null,
                        "Q",
                        period,
                        " \u2022 ",
                        formatGameClock(play.timestamp)),
                    React.createElement("span", null,
                        Math.abs(play.winProbabilityAdded).toFixed(1),
                        "% Win Probability Impact"))))));
};
_a = PlayCard;
$RefreshReg$(_a, "PlayCard");
