var _a;
import React from 'react';
import { Loader2 } from 'lucide-react';
import { StatBar } from '@/components/ui/Scoreboard';
import { getTeamRgbColorWithFallback } from '@/lib/teamColors';
import { getTeamLogoSrc } from '@/lib/api';
export var SidePanelTeamStats = function (_b) {
    var teamStats = _b.teamStats, homeAdvancedStats = _b.homeAdvancedStats, awayAdvancedStats = _b.awayAdvancedStats, homeTeam = _b.homeTeam, awayTeam = _b.awayTeam, loading = _b.loading, scoreboard = _b.scoreboard;
    if (loading) {
        return (React.createElement("div", { className: "flex items-center justify-center p-8" },
            React.createElement(Loader2, { className: "h-8 w-8 animate-spin text-blue-500" })));
    }
    if (!teamStats) {
        return React.createElement("div", { className: "p-4 text-center text-gray-500" }, "Team stats unavailable.");
    }
    // Get team tricodes from the team objects, logging to debug
    var homeTricode = (homeTeam === null || homeTeam === void 0 ? void 0 : homeTeam.team_abbreviation) || 'DEFAULT';
    var awayTricode = (awayTeam === null || awayTeam === void 0 ? void 0 : awayTeam.team_abbreviation) || 'DEFAULT';
    console.log('Team codes:', {
        homeTricode: homeTricode,
        awayTricode: awayTricode,
        homeTeam: homeTeam,
        awayTeam: awayTeam
    });
    // Get team colors based on tricodes
    var homeRgbColor = getTeamRgbColorWithFallback(homeTricode, awayTricode);
    var awayRgbColor = getTeamRgbColorWithFallback(awayTricode, homeTricode);
    console.log('RGB Colors:', { homeRgbColor: homeRgbColor, awayRgbColor: awayRgbColor });
    // Get current scores from scoreboard
    var awayScore = (scoreboard === null || scoreboard === void 0 ? void 0 : scoreboard.away_team.score) || 0;
    var homeScore = (scoreboard === null || scoreboard === void 0 ? void 0 : scoreboard.home_team.score) || 0;
    return (React.createElement("div", { className: "pt-1 px-3 pb-3" },
        (scoreboard === null || scoreboard === void 0 ? void 0 : scoreboard.away_team.periods) && (scoreboard === null || scoreboard === void 0 ? void 0 : scoreboard.home_team.periods) && scoreboard.away_team.periods.length > 0 && (React.createElement("div", { className: "mb-4" },
            React.createElement("h3", { className: "text-sm font-normal mb-2 uppercase border-b border-gray-800 pb-1 text-center bg-gradient-to-b from-white to-gray-400 text-transparent bg-clip-text" }, "Score by Period"),
            React.createElement("div", { className: "w-full bg-black/70 backdrop-blur-sm border border-white/10 rounded-lg" },
                React.createElement("div", { className: "w-full p-2" },
                    React.createElement("div", { className: "w-full" },
                        React.createElement("table", { className: "w-full text-xs min-w-[200px]" },
                            React.createElement("thead", null,
                                React.createElement("tr", { className: "border-b border-white/10" },
                                    React.createElement("th", { className: "text-left p-1 text-white/70 sticky left-0 bg-black/70 z-10" }, "Team"),
                                    scoreboard.away_team.periods.map(function (period, index) { return (React.createElement("th", { key: index, className: "text-center p-0.5 text-white/70 min-w-[24px]" }, period.period_type === 'REGULAR' ? "Q".concat(period.period) : "OT".concat(period.period - 4))); }),
                                    React.createElement("th", { className: "text-center p-1 text-white/70 min-w-[30px]" }, "Tot"))),
                            React.createElement("tbody", null,
                                React.createElement("tr", { className: "border-b border-white/10 hover:bg-white/5 group" },
                                    React.createElement("td", { className: "p-1 flex items-center sticky left-0 bg-black/70 z-10" },
                                        React.createElement("div", { className: "w-4 h-4 mr-1 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" },
                                            React.createElement("img", { src: getTeamLogoSrc(awayTeam.team_id), alt: awayTeam.team_name, className: "w-full h-full object-contain" })),
                                        React.createElement("span", { className: "font-semibold text-xs max-w-[30px] truncate" }, awayTeam.team_abbreviation)),
                                    scoreboard.away_team.periods.map(function (period, index) {
                                        var awayPeriodScore = period.score;
                                        var homePeriodScore = scoreboard.home_team.periods[index].score;
                                        var diff = awayPeriodScore - homePeriodScore;
                                        var diffText = diff > 0 ? "+".concat(diff) : diff < 0 ? "".concat(diff) : '';
                                        var diffClass = diff > 0 ? 'text-green-400' : diff < 0 ? 'text-red-400' : '';
                                        return (React.createElement("td", { key: index, className: "font-semibold text-center p-0.5 transition-all duration-300 group-hover:bg-white/10 relative" },
                                            React.createElement("span", null, period.score),
                                            React.createElement("span", { className: "absolute top-[-12px] left-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-xs font-bold px-1 py-0.5 rounded bg-black/70 ".concat(diffClass) }, diffText)));
                                    }),
                                    React.createElement("td", { className: "text-center p-1 font-bold transition-all duration-300 group-hover:scale-110" }, awayScore)),
                                React.createElement("tr", { className: "hover:bg-white/5 group" },
                                    React.createElement("td", { className: "p-1 flex items-center sticky left-0 bg-black/70 z-10" },
                                        React.createElement("div", { className: "w-4 h-4 mr-1 flex-shrink-0 transition-transform duration-300 group-hover:scale-110" },
                                            React.createElement("img", { src: getTeamLogoSrc(homeTeam.team_id), alt: homeTeam.team_name, className: "w-full h-full object-contain" })),
                                        React.createElement("span", { className: "font-semibold text-xs max-w-[30px] truncate" }, homeTeam.team_abbreviation)),
                                    scoreboard.home_team.periods.map(function (period, index) {
                                        var homePeriodScore = period.score;
                                        var awayPeriodScore = scoreboard.away_team.periods[index].score;
                                        var diff = homePeriodScore - awayPeriodScore;
                                        var diffText = diff > 0 ? "+".concat(diff) : diff < 0 ? "".concat(diff) : '';
                                        var diffClass = diff > 0 ? 'text-green-400' : diff < 0 ? 'text-red-400' : '';
                                        return (React.createElement("td", { key: index, className: "font-semibold text-center p-0.5 transition-all duration-300 group-hover:bg-white/10 relative" },
                                            React.createElement("span", null, period.score),
                                            React.createElement("span", { className: "absolute top-[-12px] left-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-xs font-bold px-1 py-0.5 rounded bg-black/70 ".concat(diffClass) }, diffText)));
                                    }),
                                    React.createElement("td", { className: "text-center p-1 font-bold transition-all duration-300 group-hover:scale-110" }, homeScore))))))))),
        React.createElement("h2", { className: "text-sm font-normal mb-2 uppercase border-b border-gray-800 pb-1 text-center bg-gradient-to-b from-white to-gray-400 text-transparent bg-clip-text" }, "Team Stats"),
        teamStats ? (React.createElement("div", null,
            React.createElement("div", { className: "flex justify-between mb-2" },
                React.createElement("div", { className: "text-blue-400 font-medium" }, homeTeam.team_name),
                React.createElement("div", { className: "text-red-400 font-medium" }, awayTeam.team_name)),
            React.createElement(StatBar, { label: "Largest Lead", value1: teamStats.away_team_stats.biggest_lead || 0, value2: teamStats.home_team_stats.biggest_lead || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Field Goal %", value1: Math.round((teamStats.away_team_stats.field_goals_percentage || 0) * 100), value2: Math.round((teamStats.home_team_stats.field_goals_percentage || 0) * 100), team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Three Point %", value1: Math.round((teamStats.away_team_stats.three_pointers_percentage || 0) * 100), value2: Math.round((teamStats.home_team_stats.three_pointers_percentage || 0) * 100), team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Free Throw %", value1: Math.round((teamStats.away_team_stats.free_throws_percentage || 0) * 100), value2: Math.round((teamStats.home_team_stats.free_throws_percentage || 0) * 100), team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Rebounds", value1: teamStats.away_team_stats.rebounds_total || 0, value2: teamStats.home_team_stats.rebounds_total || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Offensive Rebounds", value1: teamStats.away_team_stats.rebounds_offensive || 0, value2: teamStats.home_team_stats.rebounds_offensive || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Defensive Rebounds", value1: teamStats.away_team_stats.rebounds_defensive || 0, value2: teamStats.home_team_stats.rebounds_defensive || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Assists", value1: teamStats.away_team_stats.assists || 0, value2: teamStats.home_team_stats.assists || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Blocks", value1: teamStats.away_team_stats.blocks || 0, value2: teamStats.home_team_stats.blocks || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Steals", value1: teamStats.away_team_stats.steals || 0, value2: teamStats.home_team_stats.steals || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Turnovers", value1: teamStats.away_team_stats.turnovers || 0, value2: teamStats.home_team_stats.turnovers || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Points Off Turnovers", value1: teamStats.away_team_stats.points_from_turnovers || 0, value2: teamStats.home_team_stats.points_from_turnovers || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Bench Points", value1: teamStats.away_team_stats.bench_points || 0, value2: teamStats.home_team_stats.bench_points || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Points in the Paint", value1: teamStats.away_team_stats.points_in_the_paint || 0, value2: teamStats.home_team_stats.points_in_the_paint || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Fast Break Points", value1: teamStats.away_team_stats.points_fast_break || 0, value2: teamStats.home_team_stats.points_fast_break || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Second Chance Points", value1: teamStats.away_team_stats.points_second_chance || 0, value2: teamStats.home_team_stats.points_second_chance || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }),
            React.createElement(StatBar, { label: "Fouls", value1: teamStats.away_team_stats.fouls_personal || 0, value2: teamStats.home_team_stats.fouls_personal || 0, team1Color: awayRgbColor, team2Color: homeRgbColor }))) : (React.createElement("div", { className: "text-center py-10 text-gray-400" }, "No team stats data available"))));
};
_a = SidePanelTeamStats;
$RefreshReg$(_a, "SidePanelTeamStats");
export default SidePanelTeamStats;
