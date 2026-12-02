var _a;
import React from 'react';
import { getPlayerHeadshotSrc } from '@/lib/api';
import { formatGameClock } from '@/components/ui/Summary/PlayCard';
import { getSolidTeamColor } from '@/lib/teamColors';
export function PlayItem(_b) {
    var play = _b.play, onClick = _b.onClick;
    // The action type icons based on the play type
    var getActionIcon = function (actionType) {
        if (actionType === void 0) { actionType = ''; }
        var type = (actionType === null || actionType === void 0 ? void 0 : actionType.toLowerCase()) || '';
        if (type.includes('2pt') ||
            type.includes('3pt') ||
            type.includes('freethrow')) {
            return play.shotResult === 'Made'
                ? '🏀' // Made shot
                : '❌'; // Missed shot
        }
        else if (type.includes('rebound')) {
            return '🔄';
        }
        else if (type.includes('foul')) {
            return '🚫';
        }
        else if (type.includes('turnover')) {
            return '❗';
        }
        else if (type.includes('substitution')) {
            return '🔄';
        }
        else if (type.includes('timeout')) {
            return '⏱️';
        }
        else {
            return '•';
        }
    };
    // Format the clock for display
    var clockDisplay = play.clock ? formatGameClock(play.clock) : '';
    // Get team color using the teamColors utility
    var teamColor = play.teamTricode
        ? getSolidTeamColor(play.teamTricode)
        : 'bg-gray-700';
    return (React.createElement("div", { className: "\n        flex flex-col h-full rounded-lg cursor-pointer\n        transition-all duration-200 hover:translate-y-[-4px] group\n        bg-black shadow-lg relative overflow-hidden\n      ", onClick: onClick, style: { height: '100%' } },
        React.createElement("div", { className: "absolute bottom-0 left-0 right-0 h-1.5 ".concat(teamColor) }),
        React.createElement("div", { className: "flex justify-between items-center p-3 border-b border-gray-700" },
            React.createElement("div", { className: "text-sm font-semibold text-gray-300" },
                clockDisplay,
                " \u2022 Q",
                play.period),
            React.createElement("div", { className: "\n          w-7 h-7 rounded-full flex items-center justify-center\n          ".concat(teamColor, " shadow\n        ") },
                React.createElement("span", { className: "text-sm text-white font-bold" }, getActionIcon(play.actionType)))),
        React.createElement("div", { className: "flex-1 p-3 flex flex-col" },
            play.personId && play.playerName ? (React.createElement("div", { className: "flex items-center mb-4" },
                React.createElement("div", { className: "relative w-14 h-14 mr-3 overflow-hidden rounded-full bg-black border border-gray-800" },
                    React.createElement("img", { src: getPlayerHeadshotSrc(play.personId.toString()), alt: play.playerName, className: "w-full h-full object-cover", onError: function (e) {
                            // Fallback for missing player headshots
                            e.target.src =
                                'https://cdn.nba.com/headshots/nba/latest/260x190/logoman.png';
                        } })),
                React.createElement("div", null,
                    React.createElement("div", { className: "font-medium text-white text-base" }, play.playerName),
                    React.createElement("div", { className: "text-xs text-gray-400" },
                        play.teamTricode || '',
                        play.shotDistance ? " \u2022 ".concat(play.shotDistance, "ft") : '')))) : (React.createElement("div", { className: "h-14 mb-4" })),
            React.createElement("p", { className: "text-sm text-gray-200 mb-auto flex-grow" }, play.description),
            play.scoreHome && play.scoreAway && (React.createElement("div", { className: "text-xs mt-3 font-semibold border-t border-gray-800 pt-3" },
                "Score:",
                ' ',
                React.createElement("span", { className: play.shotResult === 'Made' ? 'text-green-400' : '' },
                    play.scoreAway,
                    " - ",
                    play.scoreHome)))),
        play.shotResult && (React.createElement("div", { className: "\n          absolute top-0 right-0 w-3 h-3 rounded-full m-2\n          ".concat(play.shotResult === 'Made' ? 'bg-green-500' : 'bg-red-500', "\n        ") }))));
}
_a = PlayItem;
$RefreshReg$(_a, "PlayItem");
