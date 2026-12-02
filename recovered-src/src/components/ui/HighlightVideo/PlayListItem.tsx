var _a;
import React from 'react';
import { getPlayerHeadshotSrc, getTeamLogoSrc } from '@/lib/api';
import { getSolidTeamColor } from '@/lib/teamColors';
import { formatPeriod, formatClock } from './utils/formatters';
import { getPlayTypeConfig } from './utils/playTypeConfig';
import userEventTracker from '@/lib/userEventTracker';
var cn = function () {
    var classes = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        classes[_i] = arguments[_i];
    }
    return classes.filter(Boolean).join(' ');
};
export function PlayListItem(_b) {
    var play = _b.play, index = _b.index, isSelected = _b.isSelected, onSelect = _b.onSelect, homeTeamId = _b.homeTeamId, awayTeamId = _b.awayTeamId, playerNameMap = _b.playerNameMap, rightContent = _b.rightContent;
    var playerImageUrl = play.personId ? getPlayerHeadshotSrc(play.personId.toString()) : null;
    var hasScore = play.scoreHome && play.scoreAway;
    var isShotPlay = play.shotResult !== undefined && play.shotResult !== null;
    // Track play selection
    var handleSelect = function () {
        userEventTracker.trackButtonClick('replay_play_select', {
            play_index: index,
            action_number: play.actionNumber,
            action_type: play.actionType,
            player_name: play.playerName,
            player_id: play.personId,
            team: play.teamTricode,
            period: play.period,
            has_video: Boolean(play.videoUrl || play.videoUuid),
        });
        onSelect();
    };
    // Look up full name from playerNameMap, fallback to play.playerName
    var fullPlayerName = play.personId
        ? (playerNameMap === null || playerNameMap === void 0 ? void 0 : playerNameMap.get(play.personId.toString())) || play.playerName
        : play.playerName;
    // Team logo URLs
    var homeTeamLogoUrl = homeTeamId ? getTeamLogoSrc(homeTeamId.toString()) : null;
    var awayTeamLogoUrl = awayTeamId ? getTeamLogoSrc(awayTeamId.toString()) : null;
    // Determine which team made the play
    var isHomeTeamPlay = play.teamId && homeTeamId ? play.teamId.toString() === homeTeamId.toString() : false;
    var isAwayTeamPlay = play.teamId && awayTeamId ? play.teamId.toString() === awayTeamId.toString() : false;
    // Get the team logo for the play (for background behind headshot)
    var playTeamLogoUrl = isHomeTeamPlay ? homeTeamLogoUrl : isAwayTeamPlay ? awayTeamLogoUrl : null;
    // Team color bar class
    var teamColorClass = play.teamTricode ? getSolidTeamColor(play.teamTricode) : "bg-gray-700";
    // Button styling
    var buttonClass = cn("flex-1 flex items-center gap-3 p-2 rounded-r-lg text-left transition-all duration-300 border-b border-gray-800", isSelected
        ? "bg-gradient-to-b from-black to-gray-950 border-blue-600/70 shadow-[0_0_15px_rgba(35,97,146,0.5)]"
        : "bg-black hover:bg-gray-900");
    // Handle headshot load error - fallback to team logo or index
    var handleHeadshotError = function (e) {
        var target = e.target;
        target.style.display = 'none';
        var parent = target.parentElement;
        if (playTeamLogoUrl) {
            parent.innerHTML = "<img src=\"".concat(playTeamLogoUrl, "\" alt=\"").concat(play.teamTricode || 'Team', "\" class=\"w-full h-full object-contain opacity-80 relative z-10\" />");
        }
        else if (homeTeamLogoUrl && awayTeamLogoUrl) {
            parent.innerHTML = "<div class=\"flex flex-col items-center justify-center w-full h-full relative z-10\"><img src=\"".concat(awayTeamLogoUrl, "\" alt=\"Away\" class=\"w-5 h-5 object-contain opacity-80\" /><img src=\"").concat(homeTeamLogoUrl, "\" alt=\"Home\" class=\"w-5 h-5 object-contain opacity-80\" /></div>");
        }
        else {
            parent.innerHTML = "<span class=\"text-sm font-medium relative z-10 ".concat(isSelected ? 'text-white' : 'text-gray-400', "\">").concat(index + 1, "</span>");
        }
    };
    // Avatar with 4-tier fallback: headshot → team logo → both logos → index
    var renderAvatar = function () {
        if (playerImageUrl) {
            return (React.createElement("img", { src: playerImageUrl, alt: play.playerName || 'Player', className: "w-full h-full object-cover relative z-10", onError: handleHeadshotError }));
        }
        if (playTeamLogoUrl) {
            return (React.createElement("img", { src: playTeamLogoUrl, alt: play.teamTricode || 'Team', className: "w-full h-full object-contain opacity-80 relative z-10" }));
        }
        // Both team logos stacked (period plays, jump balls, etc.)
        if (homeTeamLogoUrl && awayTeamLogoUrl) {
            return (React.createElement("div", { className: "flex flex-col items-center justify-center w-full h-full relative z-10" },
                React.createElement("img", { src: awayTeamLogoUrl, alt: "Away", className: "w-6 h-6 object-contain opacity-80" }),
                React.createElement("img", { src: homeTeamLogoUrl, alt: "Home", className: "w-6 h-6 object-contain opacity-80" })));
        }
        // Index fallback
        return (React.createElement("span", { className: cn("text-sm font-medium relative z-10", isSelected ? "text-white" : "text-gray-400") }, index + 1));
    };
    // Score display with team logos
    var renderScore = function () { return (React.createElement("span", { className: "flex items-center gap-1 text-white font-medium" },
        awayTeamLogoUrl && React.createElement("img", { src: awayTeamLogoUrl, alt: "Away", className: "w-4 h-4 object-contain" }),
        React.createElement("span", null, play.scoreAway),
        React.createElement("span", { className: "text-gray-400" }, "-"),
        React.createElement("span", null, play.scoreHome),
        homeTeamLogoUrl && React.createElement("img", { src: homeTeamLogoUrl, alt: "Home", className: "w-4 h-4 object-contain" }))); };
    // Row 1: period, clock, actionType, shotResult, score
    var renderPlayMeta = function () { return (React.createElement("div", { className: "flex items-center gap-1.5 text-xs mb-0.5 flex-wrap" },
        React.createElement("span", { className: "text-white font-semibold" },
            formatPeriod(play.period || 0),
            " ",
            formatClock(play.clock || '')),
        play.actionType && (function () {
            var config = getPlayTypeConfig(play.actionType, play.subType);
            return (React.createElement("span", { className: cn(config.bg, config.text, "px-1.5 py-0.5 rounded text-xs") }, config.label));
        })(),
        isShotPlay && (React.createElement("span", { className: cn("px-1.5 py-0.5 rounded text-xs font-medium", play.shotResult === 'Made' ? "bg-green-950/50 text-green-400" : "bg-red-950/50 text-red-400") }, play.shotResult === 'Made' ? 'MADE' : 'MISSED')),
        hasScore && renderScore())); };
    // Row 2: player name + team
    var renderPlayerInfo = function () {
        if (!fullPlayerName && !play.teamTricode)
            return null;
        return (React.createElement("div", { className: "text-sm text-white font-medium mb-0.5 truncate" },
            fullPlayerName,
            fullPlayerName && play.teamTricode && ' - ',
            play.teamTricode));
    };
    return (React.createElement("div", { className: "w-full flex" },
        React.createElement("div", { className: cn("w-1.5 rounded-l", teamColorClass) }),
        React.createElement("button", { onClick: handleSelect, className: buttonClass, role: "option", "aria-selected": isSelected },
            React.createElement("div", { className: "flex-shrink-0 w-12 h-12 rounded-md overflow-hidden bg-gray-900 flex items-center justify-center relative" },
                playTeamLogoUrl && (React.createElement("img", { src: playTeamLogoUrl, alt: "Team", className: "absolute inset-0 w-full h-full object-contain opacity-20" })),
                renderAvatar()),
            React.createElement("div", { className: "flex-1 min-w-0" },
                renderPlayMeta(),
                renderPlayerInfo(),
                React.createElement("p", { className: cn("text-sm truncate", isSelected ? "text-white" : "text-gray-300") }, play.description)),
            rightContent)));
}
_a = PlayListItem;
$RefreshReg$(_a, "PlayListItem");
