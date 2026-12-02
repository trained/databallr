var _a;
import React from 'react';
import { TeamLeaderSection } from './TeamLeaderSection';
import { Award, RefreshCw, Users } from 'lucide-react';
export var TeamLeaders = function (_b) {
    var homeTeam = _b.homeTeam, awayTeam = _b.awayTeam;
    return (React.createElement("div", { className: "mb-12 sm:mb-16 relative" },
        React.createElement("div", { className: "absolute -inset-2 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-pink-500/10 rounded-xl blur-xl opacity-30 -z-10" }),
        React.createElement("div", { className: "absolute top-4 left-1/4 w-1 h-1 rounded-full bg-yellow-300 opacity-80 animate-ping", style: { animationDuration: '3s', animationDelay: '1s' } }),
        React.createElement("div", { className: "absolute top-16 right-1/3 w-1 h-1 rounded-full bg-blue-400 opacity-70 animate-ping", style: { animationDuration: '4s', animationDelay: '0.5s' } }),
        React.createElement("div", { className: "absolute bottom-12 right-1/4 w-1 h-1 rounded-full bg-green-400 opacity-60 animate-ping", style: { animationDuration: '5s' } }),
        React.createElement("div", { className: "relative" },
            React.createElement("h2", { className: "text-lg xs:text-2xl sm:text-2xl font-bold mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3" },
                React.createElement("div", { className: "relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10" },
                    React.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full blur opacity-80 animate-pulse" }),
                    React.createElement(Award, { className: "w-5 h-5 sm:w-6 sm:h-6 text-white relative z-10" })),
                React.createElement("span", { className: "bg-gradient-to-r from-white via-white to-white/80 bg-clip-text text-transparent relative" }, "Team Leaders")),
            React.createElement("div", { className: "absolute top-1 right-2 sm:right-4 hidden sm:flex items-center gap-2 sm:gap-4 text-[10px] sm:text-xs text-gray-400" },
                React.createElement("div", { className: "flex items-center gap-1" },
                    React.createElement(RefreshCw, { className: "w-2.5 h-2.5 sm:w-3 sm:h-3" }),
                    React.createElement("span", null, "Live Stats")),
                React.createElement("div", { className: "flex items-center gap-1" },
                    React.createElement(Users, { className: "w-2.5 h-2.5 sm:w-3 sm:h-3" }),
                    React.createElement("span", null, "Top Performers")))),
        React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 mt-4 sm:mt-8 relative" }, [homeTeam, awayTeam].map(function (team) { return (React.createElement(TeamLeaderSection, { key: team.name, team: team })); }))));
};
_a = TeamLeaders;
$RefreshReg$(_a, "TeamLeaders");
