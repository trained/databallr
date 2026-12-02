var _a;
import React from 'react';
import { getTeamGradient } from '@/lib/teamColors';
import { getPlayerHeadshotSrc } from '@/lib/api';
import { Trophy, TrendingUp } from 'lucide-react';
export var TeamLeaderSection = function (_b) {
    var team = _b.team;
    // Determine top performer
    var topPerformer = team.leaders.reduce(function (prev, current) {
        return prev.stats.points + prev.stats.rebounds + prev.stats.assists >
            current.stats.points + current.stats.rebounds + current.stats.assists
            ? prev
            : current;
    }, team.leaders[0]);
    return (React.createElement("div", { className: "space-y-4" },
        React.createElement("h3", { className: "text-lg sm:text-xl font-bold mb-2 sm:mb-4 flex items-center" },
            React.createElement("span", { className: "h-6 sm:h-8 w-1.5 sm:w-2 rounded-full mr-1.5 sm:mr-2 bg-gradient-to-r ".concat(getTeamGradient(team.abv)) }),
            React.createElement("span", { className: "text-white" }, team.name)),
        React.createElement("div", { className: "space-y-6" }, team.leaders.map(function (player, index) {
            var isTopPerformer = player.name === topPerformer.name;
            var statSum = player.stats.points + player.stats.rebounds + player.stats.assists;
            var maxStatSum = Math.max.apply(Math, team.leaders.map(function (p) { return p.stats.points + p.stats.rebounds + p.stats.assists; }));
            var performancePercentage = (statSum / maxStatSum) * 100;
            return (React.createElement("div", { key: player.name, className: "\n                relative p-0.5 transition-all duration-300 \n                hover:scale-[1.03] hover:shadow-xl\n                rounded-xl overflow-hidden group\n              ", style: {
                    background: "linear-gradient(145deg, ".concat(getTeamGradient(team.abv).split('from-')[1].split(' ')[0], ", transparent)"),
                    boxShadow: "0 10px 40px -15px ".concat(getTeamGradient(team.abv).split('from-')[1].split(' ')[0], "80"),
                } },
                React.createElement("div", { className: "absolute inset-0 bg-black opacity-40 backdrop-blur-sm z-0" }),
                React.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-transparent via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" }),
                React.createElement("div", { className: "relative bg-gray-900/60 backdrop-blur-sm p-4 rounded-xl z-10" },
                    React.createElement("div", { className: "flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4" },
                        React.createElement("div", { className: "relative self-center sm:self-auto" },
                            React.createElement("div", { className: "absolute -inset-1 rounded-xl ".concat(isTopPerformer
                                    ? 'bg-gradient-to-r from-yellow-400 to-amber-600 animate-pulse'
                                    : 'bg-gradient-to-r from-gray-700 to-gray-600', " blur-sm opacity-70") }),
                            React.createElement("div", { className: "relative overflow-hidden rounded-lg" },
                                React.createElement("img", { src: getPlayerHeadshotSrc(player.playerId), alt: player.name, className: "w-16 h-16 sm:w-20 sm:h-20 object-cover z-10 group-hover:scale-110 transition-transform duration-500" }))),
                        React.createElement("div", { className: "flex-1 text-center sm:text-left" },
                            React.createElement("div", { className: "flex items-center justify-center sm:justify-start" },
                                React.createElement("div", { className: "font-bold text-lg sm:text-xl text-white" }, player.name),
                                isTopPerformer && (React.createElement(Trophy, { className: "w-3.5 h-3.5 sm:w-4 sm:h-4 ml-1.5 sm:ml-2 text-yellow-400" }))),
                            React.createElement("div", { className: "text-xs sm:text-sm opacity-80 font-medium tracking-wide" }, player.position),
                            React.createElement("div", { className: "mt-2 sm:mt-3 space-y-1 sm:space-y-1.5" },
                                React.createElement("div", { className: "flex items-center gap-1 sm:gap-2" },
                                    React.createElement("div", { className: "w-8 sm:w-10 text-[10px] sm:text-xs font-bold" }, "PTS"),
                                    React.createElement("div", { className: "flex-1 h-1.5 sm:h-2 bg-gray-700 rounded-full overflow-hidden" },
                                        React.createElement("div", { className: "h-full bg-gradient-to-r from-amber-500 to-yellow-300", style: {
                                                width: "".concat((player.stats.points / 40) * 100, "%"),
                                            } })),
                                    React.createElement("div", { className: "w-6 sm:w-7 text-right text-[10px] sm:text-xs font-medium" }, player.stats.points)),
                                React.createElement("div", { className: "flex items-center gap-1 sm:gap-2" },
                                    React.createElement("div", { className: "w-8 sm:w-10 text-[10px] sm:text-xs font-bold" }, "REB"),
                                    React.createElement("div", { className: "flex-1 h-1.5 sm:h-2 bg-gray-700 rounded-full overflow-hidden" },
                                        React.createElement("div", { className: "h-full bg-gradient-to-r from-blue-500 to-cyan-300", style: {
                                                width: "".concat((player.stats.rebounds / 15) * 100, "%"),
                                            } })),
                                    React.createElement("div", { className: "w-6 sm:w-7 text-right text-[10px] sm:text-xs font-medium" }, player.stats.rebounds)),
                                React.createElement("div", { className: "flex items-center gap-1 sm:gap-2" },
                                    React.createElement("div", { className: "w-8 sm:w-10 text-[10px] sm:text-xs font-bold" }, "AST"),
                                    React.createElement("div", { className: "flex-1 h-1.5 sm:h-2 bg-gray-700 rounded-full overflow-hidden" },
                                        React.createElement("div", { className: "h-full bg-gradient-to-r from-green-500 to-emerald-300", style: {
                                                width: "".concat((player.stats.assists / 15) * 100, "%"),
                                            } })),
                                    React.createElement("div", { className: "w-6 sm:w-7 text-right text-[10px] sm:text-xs font-medium" }, player.stats.assists))),
                            React.createElement("div", { className: "mt-1.5 sm:mt-2 flex items-center text-[10px] sm:text-xs" },
                                React.createElement(TrendingUp, { className: "w-2.5 h-2.5 sm:w-3 sm:h-3 mr-1 opacity-70" }),
                                React.createElement("span", { className: "opacity-70" }, "Perf:"),
                                React.createElement("div", { className: "ml-1 sm:ml-2 flex-1 h-1 bg-gray-700 rounded-full overflow-hidden" },
                                    React.createElement("div", { className: "h-full ".concat(isTopPerformer
                                            ? 'bg-gradient-to-r from-amber-500 via-orange-400 to-red-500'
                                            : 'bg-gradient-to-r from-blue-500 to-indigo-500'), style: { width: "".concat(performancePercentage, "%") } }))))))));
        }))));
};
_a = TeamLeaderSection;
$RefreshReg$(_a, "TeamLeaderSection");
