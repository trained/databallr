var _a;
import React from 'react';
import { getTeamLogoSrc } from '@/lib/api';
export function PlayByPlayHeader(_b) {
    var homeTeam = _b.homeTeam, awayTeam = _b.awayTeam, isMinimized = _b.isMinimized;
    return (React.createElement("div", { className: "playbyplay-header-content flex items-center text-white" }, isMinimized ? (React.createElement("div", { className: "flex items-center space-x-2 py-1" },
        React.createElement("span", { className: "font-medium" }, "Play-By-Play"),
        React.createElement("div", { className: "flex items-center space-x-1" },
            React.createElement("img", { src: getTeamLogoSrc(String(awayTeam.team_id)), alt: awayTeam.team_name, className: "w-5 h-5", draggable: "false" }),
            React.createElement("span", { className: "text-gray-400" }, "vs"),
            React.createElement("img", { src: getTeamLogoSrc(String(homeTeam.team_id)), alt: homeTeam.team_name, className: "w-5 h-5", draggable: "false" })))) : (React.createElement("div", { className: "flex items-center space-x-2 py-1" },
        React.createElement("span", { className: "font-semibold" }, "Play-By-Play"),
        React.createElement("div", { className: "flex items-center space-x-1 ml-2" },
            React.createElement("div", { className: "flex items-center" },
                React.createElement("img", { src: getTeamLogoSrc(String(awayTeam.team_id)), alt: awayTeam.team_name, className: "w-6 h-6 mr-1", draggable: "false" }),
                React.createElement("span", { className: "font-bold" }, awayTeam.team_abbreviation || awayTeam.team_tricode)),
            React.createElement("span", { className: "text-gray-400 mx-2" }, "vs"),
            React.createElement("div", { className: "flex items-center" },
                React.createElement("img", { src: getTeamLogoSrc(String(homeTeam.team_id)), alt: homeTeam.team_name, className: "w-6 h-6 mr-1", draggable: "false" }),
                React.createElement("span", { className: "font-bold" }, homeTeam.team_abbreviation || homeTeam.team_tricode)))))));
}
_a = PlayByPlayHeader;
$RefreshReg$(_a, "PlayByPlayHeader");
