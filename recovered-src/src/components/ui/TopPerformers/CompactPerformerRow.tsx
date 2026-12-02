var _a;
import React from 'react';
import { IconPlayerPlayFilled } from '@tabler/icons-react';
import { getPlayerHeadshotSrc, getTeamLogoSrc } from '@/lib/api';
export var CompactPerformerRow = function (_b) {
    var performer = _b.performer, isSelected = _b.isSelected, onSelect = _b.onSelect, onPlay = _b.onPlay, _c = _b.showScore, showScore = _c === void 0 ? true : _c;
    var playerId = performer.playerId, playerName = performer.playerName, teamId = performer.teamId, teamTricode = performer.teamTricode, pts = performer.pts, reb = performer.reb, ast = performer.ast, teamScore = performer.teamScore, opponentScore = performer.opponentScore;
    var isWin = teamScore > opponentScore;
    // Format player name (abbreviated: "A. Edwards")
    var formatName = function (name) {
        var parts = name.split(' ');
        if (parts.length >= 2) {
            return "".concat(parts[0][0], ". ").concat(parts.slice(1).join(' '));
        }
        return name;
    };
    var handlePlayClick = function (e) {
        e.stopPropagation();
        onPlay();
    };
    return (React.createElement("div", { onClick: onSelect, className: "\n        max-w-md mx-auto w-full h-11 px-3 rounded-lg border\n        flex items-center gap-2\n        transition-all duration-200 cursor-pointer\n        ".concat(isSelected
            ? 'bg-gray-900/60 border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]'
            : 'bg-gray-900/40 border-gray-700/30 hover:border-blue-500 hover:shadow-[0_0_10px_rgba(59,130,246,0.5)]', "\n      ") },
        React.createElement("div", { className: "relative flex-shrink-0" },
            React.createElement("img", { src: getPlayerHeadshotSrc(String(playerId)), alt: playerName, className: "w-8 h-8 rounded object-cover", onError: function (e) {
                    e.target.style.display = 'none';
                } }),
            React.createElement("img", { src: getTeamLogoSrc(teamId), alt: teamTricode, className: "absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5" })),
        React.createElement("div", { className: "flex-1 min-w-0" },
            React.createElement("span", { className: "text-sm font-medium text-white truncate block" }, formatName(playerName))),
        React.createElement("div", { className: "flex items-center gap-0.5 text-xs tabular-nums flex-shrink-0" },
            React.createElement("span", { className: "text-white font-semibold" }, pts),
            React.createElement("span", { className: "text-gray-600" }, "|"),
            React.createElement("span", { className: "text-gray-300" }, reb),
            React.createElement("span", { className: "text-gray-600" }, "|"),
            React.createElement("span", { className: "text-gray-300" }, ast)),
        showScore && (React.createElement("div", { className: "flex items-center gap-1 text-xs flex-shrink-0" },
            React.createElement("span", { className: "font-medium ".concat(isWin ? 'text-green-500' : 'text-red-400') }, isWin ? 'W' : 'L'),
            React.createElement("span", { className: "text-gray-400 tabular-nums" },
                teamScore,
                "-",
                opponentScore))),
        React.createElement("button", { onClick: handlePlayClick, className: "w-7 h-7 rounded-md bg-gradient-to-r from-[#4F5BFF] to-[#161EC6] hover:shadow-[0_0_10px_rgba(79,91,255,0.6)] transition-all flex-shrink-0 flex items-center justify-center" },
            React.createElement(IconPlayerPlayFilled, { className: "w-3 h-3 text-white" }))));
};
_a = CompactPerformerRow;
$RefreshReg$(_a, "CompactPerformerRow");
