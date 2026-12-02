var _a;
var _b;
_b = $RefreshSig$();
import React, { useMemo } from 'react';
import { TeamScore } from './TeamScore';
import { GameClock } from './GameClock';
import { getTeamGradient } from '../../../lib/teamColors';
// Animation styles removed
export var ScoreHeader = function (_c) {
    var homeTeam = _c.homeTeam, awayTeam = _c.awayTeam, period = _c.period, gameClock = _c.gameClock;
    _b();
    // Ensure teams have all required properties
    var safeHomeTeam = {
        name: (homeTeam === null || homeTeam === void 0 ? void 0 : homeTeam.name) || '',
        teamId: (homeTeam === null || homeTeam === void 0 ? void 0 : homeTeam.teamId) || '',
        abv: (homeTeam === null || homeTeam === void 0 ? void 0 : homeTeam.abv) || '',
        score: (homeTeam === null || homeTeam === void 0 ? void 0 : homeTeam.score) || 0
    };
    var safeAwayTeam = {
        name: (awayTeam === null || awayTeam === void 0 ? void 0 : awayTeam.name) || '',
        teamId: (awayTeam === null || awayTeam === void 0 ? void 0 : awayTeam.teamId) || '',
        abv: (awayTeam === null || awayTeam === void 0 ? void 0 : awayTeam.abv) || '',
        score: (awayTeam === null || awayTeam === void 0 ? void 0 : awayTeam.score) || 0
    };
    // Get team gradients based on abbreviations
    var homeTeamGradient = useMemo(function () { return getTeamGradient(safeHomeTeam.abv); }, [safeHomeTeam.abv]);
    var awayTeamGradient = useMemo(function () { return getTeamGradient(safeAwayTeam.abv); }, [safeAwayTeam.abv]);
    // Create dynamic gradient with both team colors
    var gradientClasses = "bg-gradient-to-r ".concat(homeTeamGradient, " via-gray-900/50 ").concat(awayTeamGradient.replace('from-', 'to-'));
    return (React.createElement(React.Fragment, null,
        React.createElement("div", { className: "h-24 min-h-[6rem] xs:h-32 sm:h-40 md:h-56 lg:h-64 relative flex items-stretch ".concat(gradientClasses) },
            React.createElement("div", { className: "absolute inset-0 w-full h-full z-[1]", style: {
                    backgroundImage: "radial-gradient(circle, rgba(255, 255, 255, 0.05) 0.8px, transparent 0.8px)",
                    backgroundSize: '8px 8px',
                } }),
            React.createElement("div", { className: "absolute inset-0 w-full h-full z-[2] pointer-events-none", style: {
                    background: 'linear-gradient(to bottom, transparent 60%, rgba(0,0,0,0.4) 100%)',
                } }),
            React.createElement("div", { className: "w-full max-w-4xl mx-auto relative flex justify-center items-center px-1 xs:px-2 sm:px-4 md:px-6 lg:px-12 z-[3]" },
                React.createElement(TeamScore, { team: safeHomeTeam, alignment: "right" }),
                React.createElement(GameClock, { period: period || 0, gameClock: gameClock || '' }),
                React.createElement(TeamScore, { team: safeAwayTeam, alignment: "left" })))));
};
_a = ScoreHeader;
$RefreshReg$(_a, "ScoreHeader");
_b(ScoreHeader, "qBUV9pzWLVaG8qysUbduKzWVZZ0=");
