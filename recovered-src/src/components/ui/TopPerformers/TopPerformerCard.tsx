var _a;
import React from 'react';
import { getTeamLogoSrc, getPlayerHeadshotSrc } from '@/lib/api';
import { IconPlayerPlayFilled } from '@tabler/icons-react';
import { teamRgbColors } from '@/lib/teamColors';
import userEventTracker from '@/lib/userEventTracker';
export var TopPerformerCard = function (_b) {
    var performer = _b.performer, onPlay = _b.onPlay;
    var playerId = performer.playerId, playerName = performer.playerName, teamId = performer.teamId, teamTricode = performer.teamTricode, jerseyNumber = performer.jerseyNumber, position = performer.position, pts = performer.pts, reb = performer.reb, ast = performer.ast, gameId = performer.gameId, teamScore = performer.teamScore, opponentScore = performer.opponentScore, opponentTeamId = performer.opponentTeamId, opponentTricode = performer.opponentTricode, isHomeTeam = performer.isHomeTeam;
    // Away team is always listed first in score display
    var awayTeamId = isHomeTeam ? opponentTeamId : teamId;
    var awayTricode = isHomeTeam ? opponentTricode : teamTricode;
    var awayScore = isHomeTeam ? opponentScore : teamScore;
    var homeTeamId = isHomeTeam ? teamId : opponentTeamId;
    var homeTricode = isHomeTeam ? teamTricode : opponentTricode;
    var homeScore = isHomeTeam ? teamScore : opponentScore;
    // Determine if player's team is away or home for highlighting
    var playerIsAway = !isHomeTeam;
    // Format position display (e.g., "C • #32")
    var positionDisplay = position && jerseyNumber
        ? "".concat(position, " \u2022 #").concat(jerseyNumber)
        : position || (jerseyNumber ? "#".concat(jerseyNumber) : '');
    // Get team RGB color for gradient fade
    var teamRgb = teamRgbColors[teamTricode] || teamRgbColors.DEFAULT;
    return (React.createElement("div", { className: "relative bg-gray-900/40 rounded-lg p-3 border border-transparent transition-all duration-300 hover:border-blue-500 hover:shadow-[0_0_10px_rgba(59,130,246,0.5)] overflow-hidden max-w-md mx-auto" },
        React.createElement("div", { className: "absolute inset-0 pointer-events-none", style: {
                background: "linear-gradient(to right, rgba(".concat(teamRgb, ", 0.25) 0%, rgba(").concat(teamRgb, ", 0.1) 30%, transparent 60%)"),
            } }),
        React.createElement("div", { className: "relative flex gap-3" },
            React.createElement("div", { className: "relative flex-shrink-0 w-20" },
                React.createElement("div", { className: "relative" },
                    React.createElement("div", { className: "w-20 h-20 rounded overflow-hidden" },
                        React.createElement("img", { src: getPlayerHeadshotSrc(String(playerId)), alt: playerName, className: "w-full h-full object-cover", onError: function (e) {
                                var target = e.target;
                                target.style.display = 'none';
                            } })),
                    React.createElement("img", { src: getTeamLogoSrc(teamId), alt: teamTricode, className: "absolute -bottom-1 -left-1 w-8 h-8" }))),
            React.createElement("div", { className: "flex-1 min-w-0 flex flex-col justify-center" },
                React.createElement("div", { className: "font-semibold text-white text-base truncate" }, playerName),
                positionDisplay && (React.createElement("div", { className: "text-gray-400 text-xs mt-0.5" }, positionDisplay)),
                React.createElement("div", { className: "flex items-center gap-1.5 mt-1.5 text-sm" },
                    React.createElement("span", { className: "font-medium ".concat(teamScore > opponentScore ? 'text-green-600/70' : 'text-red-400/70') }, teamScore > opponentScore ? 'W' : 'L'),
                    React.createElement("img", { src: getTeamLogoSrc(awayTeamId), alt: awayTricode, className: "w-4 h-4" }),
                    React.createElement("span", { className: "tabular-nums ".concat(playerIsAway ? 'text-white font-semibold' : 'text-gray-400') }, awayScore),
                    React.createElement("span", { className: "text-gray-600" }, "-"),
                    React.createElement("span", { className: "tabular-nums ".concat(!playerIsAway ? 'text-white font-semibold' : 'text-gray-400') }, homeScore),
                    React.createElement("img", { src: getTeamLogoSrc(homeTeamId), alt: homeTricode, className: "w-4 h-4" })))),
        React.createElement("div", { className: "relative flex mt-3 pt-3 border-t border-gray-800/50" },
            React.createElement("div", { className: "flex-1 text-center" },
                React.createElement("div", { className: "text-gray-400 text-xs uppercase tracking-wide" }, "PTS"),
                React.createElement("div", { className: "text-white font-bold text-2xl" }, pts)),
            React.createElement("div", { className: "flex-1 text-center border-x border-gray-700/50" },
                React.createElement("div", { className: "text-gray-400 text-xs uppercase tracking-wide" }, "REB"),
                React.createElement("div", { className: "text-white font-bold text-2xl" }, reb)),
            React.createElement("div", { className: "flex-1 text-center" },
                React.createElement("div", { className: "text-gray-400 text-xs uppercase tracking-wide" }, "AST"),
                React.createElement("div", { className: "text-white font-bold text-2xl" }, ast))),
        React.createElement("button", { onClick: function () {
                userEventTracker.trackButtonClick('top_performer_play_highlights', {
                    source: 'top_performer_card',
                    game_id: gameId,
                    player_id: playerId,
                    team_id: teamId,
                    team_tricode: teamTricode,
                });
                onPlay(gameId, playerId);
            }, className: "relative w-full mt-3 flex items-center justify-center gap-1 py-2 rounded-lg text-white text-sm font-medium transition-all duration-300 bg-gradient-to-r from-[#4F5BFF] to-[#161EC6] hover:shadow-[0_0_15px_rgba(79,91,255,0.6)]" },
            React.createElement(IconPlayerPlayFilled, { className: "w-4 h-4" }),
            React.createElement("span", null, "Play Highlights"))));
};
_a = TopPerformerCard;
$RefreshReg$(_a, "TopPerformerCard");
