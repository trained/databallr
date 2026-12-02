var _a;
import React from 'react';
import { X, Sparkle, Sparkles } from 'lucide-react';
import { ScoreHeader } from './ScoreHeader';
import { TeamLeaders } from './TeamLeaders';
import { KeyPlays } from './KeyPlays';
import ReactMarkdown from 'react-markdown';
// Define the rainbow and wave animations
var animationStyles = "\n  @keyframes rainbow {\n    0% { background-position: 0% 50%; }\n    50% { background-position: 100% 50%; }\n    100% { background-position: 0% 50%; }\n  }\n";
export function GameReportModal(_b) {
    var isOpen = _b.isOpen, onClose = _b.onClose, homeTeam = _b.homeTeam, awayTeam = _b.awayTeam, period = _b.period, periodName = _b.periodName, gameClock = _b.gameClock, summary = _b.summary, keyPlays = _b.keyPlays;
    if (!isOpen)
        return null;
    // Defensive checks for required props
    var safeHomeTeam = homeTeam || { name: '', teamId: '', abv: '', score: 0 };
    var safeAwayTeam = awayTeam || { name: '', teamId: '', abv: '', score: 0 };
    var safePeriod = period || 0;
    var safePeriodName = periodName || '';
    var safeGameClock = gameClock || '';
    var safeSummary = summary || '';
    var safeKeyPlays = Array.isArray(keyPlays) ? keyPlays : [];
    return (React.createElement(React.Fragment, null,
        React.createElement("style", { dangerouslySetInnerHTML: { __html: animationStyles } }),
        React.createElement("div", { className: "fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[2147483648]", onClick: function (e) { return e.target === e.currentTarget && onClose(); } },
            React.createElement("div", { className: "bg-gray-900 text-white rounded-lg w-[98%] sm:w-[90%] max-w-6xl max-h-[92vh] xs:max-h-[92vh] sm:max-h-[91vh] md:max-h-[90vh] lg:max-h-[90vh] overflow-hidden shadow-xl relative animate-modal-enter" },
                React.createElement("button", { onClick: onClose, className: "absolute top-2 right-2 sm:top-4 sm:right-4 p-1.5 sm:p-2 rounded-full hover:bg-white/10 transition-colors z-10", "aria-label": "Close modal" },
                    React.createElement(X, { className: "w-4 h-4 sm:w-6 sm:h-6" })),
                React.createElement(ScoreHeader, { homeTeam: safeHomeTeam, awayTeam: safeAwayTeam, period: safePeriod, gameClock: safeGameClock }),
                React.createElement("div", { className: "p-3 sm:p-5 md:p-8 overflow-y-auto max-h-[calc(92vh-128px)] xs:max-h-[calc(92vh-136px)] sm:max-h-[calc(91vh-144px)] md:max-h-[calc(90vh-168px)] lg:max-h-[calc(90vh-256px)]" },
                    React.createElement("div", { className: "mb-8 sm:mb-12" },
                        React.createElement("h2", { className: "text-lg xs:text-2xl sm:text-2xl font-bold mb-3 sm:mb-4 flex items-center gap-1.5 sm:gap-2" },
                            React.createElement("div", { className: "relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10" },
                                React.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-blue-400 to-cyan-300 rounded-full blur opacity-80 animate-pulse" }),
                                React.createElement(Sparkle, { className: "w-5 h-5 sm:w-6 sm:h-6 text-white relative z-10" })),
                            React.createElement("span", { className: "bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-transparent" }, safePeriodName ? "".concat(safePeriodName, " Report") : 'Game Report')),
                        React.createElement("div", { className: "text-gray-300 leading-relaxed text-xs sm:text-sm md:text-base markdown-content prose prose-invert prose-xs sm:prose-sm md:prose-base max-w-none text-center sm:text-left [&>p]:text-xs [&>p]:sm:text-sm [&>p]:md:text-base [&>h1]:text-sm [&>h1]:sm:text-lg [&>h1]:md:text-xl [&>h1]:mb-3 [&>h1]:sm:mb-4" },
                            React.createElement(ReactMarkdown, null, safeSummary))),
                    React.createElement("div", { className: "mb-8 sm:mb-12" },
                        React.createElement("h2", { className: "text-xl sm:text-2xl font-bold mb-3 sm:mb-4 flex items-center gap-1.5 sm:gap-2 bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-transparent flex-wrap" },
                            React.createElement("div", { className: "relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10" },
                                React.createElement("div", { className: "absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-500 rounded-full blur opacity-80 animate-pulse" }),
                                React.createElement(Sparkles, { className: "w-5 h-5 sm:w-6 sm:h-6 text-white relative z-10" })),
                            "AI Insights",
                            React.createElement("span", { className: "ml-2 sm:ml-4 text-sm sm:text-lg font-semibold font-bold", style: {
                                    background: 'linear-gradient(to right, #ff0000, #ff8000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    backgroundSize: '200% auto',
                                    animation: 'rainbow 4s linear infinite',
                                } }, "COMING SOON"))),
                    React.createElement(TeamLeaders, { homeTeam: safeHomeTeam, awayTeam: safeAwayTeam }),
                    React.createElement(KeyPlays, { plays: safeKeyPlays, period: safePeriod }))))));
}
_a = GameReportModal;
$RefreshReg$(_a, "GameReportModal");
