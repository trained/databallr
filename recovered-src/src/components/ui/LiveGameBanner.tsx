var _a;
import React from 'react';
import { getTeamLogoSrc } from '../../lib/api';
import { formatGameStatus } from '../../lib/utils';
import { ArrowRight, X } from 'lucide-react';
export var LiveGameBanner = function (_b) {
    var _c, _d;
    var event = _b.event, onConnect = _b.onConnect, onDismiss = _b.onDismiss;
    var game_data = event.game_data, _e = event.home_score, home_score = _e === void 0 ? 0 : _e, _f = event.away_score, away_score = _f === void 0 ? 0 : _f, period = event.period, game_clock = event.game_clock;
    var home = (_c = game_data === null || game_data === void 0 ? void 0 : game_data.team) === null || _c === void 0 ? void 0 : _c.home;
    var away = (_d = game_data === null || game_data === void 0 ? void 0 : game_data.team) === null || _d === void 0 ? void 0 : _d.away;
    // Defensive null check for team data
    if (!home || !away) {
        console.error('[LiveGameBanner] Missing team data in event');
        return null;
    }
    // Format the game status (e.g., "Q2 5:43")
    var statusText = period && game_clock ? formatGameStatus(period, game_clock) : 'LIVE';
    return (React.createElement("div", { className: "w-full bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 border-b border-zinc-700 overflow-hidden" },
        React.createElement("div", { className: "flex items-center justify-between gap-2 px-3 py-2 max-[320px]:px-2 max-[320px]:py-1.5" },
            React.createElement("div", { className: "flex items-center gap-2 min-w-0 flex-1 overflow-hidden" },
                React.createElement("div", { className: "flex items-center shrink-0", title: "Live", role: "img", "aria-label": "Live" },
                    React.createElement("div", { className: "relative" },
                        React.createElement("div", { className: "w-2 h-2 bg-red-500 rounded-full" }),
                        React.createElement("div", { className: "absolute inset-0 w-2 h-2 bg-red-500 rounded-full animate-ping opacity-75" }))),
                React.createElement("div", { className: "flex items-center gap-1.5 min-w-0 overflow-hidden" },
                    React.createElement("div", { className: "flex items-center gap-1 shrink-0" },
                        React.createElement("img", { src: getTeamLogoSrc(away.team_id), alt: away.team_abbreviation, className: "hidden min-[360px]:block w-5 h-5", onError: function (e) {
                                e.currentTarget.style.display = 'none';
                            } }),
                        React.createElement("span", { className: "text-white text-xs min-[340px]:text-sm font-medium" }, away.team_abbreviation)),
                    React.createElement("div", { className: "flex items-center gap-1 px-1 min-[340px]:px-2 shrink-0" },
                        React.createElement("span", { className: "text-white text-xs min-[340px]:text-sm font-bold tabular-nums" }, away_score),
                        React.createElement("span", { className: "text-zinc-500 text-xs min-[340px]:text-sm" }, "-"),
                        React.createElement("span", { className: "text-white text-xs min-[340px]:text-sm font-bold tabular-nums" }, home_score)),
                    React.createElement("div", { className: "flex items-center gap-1 shrink-0" },
                        React.createElement("img", { src: getTeamLogoSrc(home.team_id), alt: home.team_abbreviation, className: "hidden min-[360px]:block w-5 h-5", onError: function (e) {
                                e.currentTarget.style.display = 'none';
                            } }),
                        React.createElement("span", { className: "text-white text-xs min-[340px]:text-sm font-medium" }, home.team_abbreviation)),
                    React.createElement("span", { className: "text-zinc-400 text-xs ml-0.5 hidden min-[420px]:inline truncate" }, statusText))),
            React.createElement("div", { className: "flex items-center gap-1 min-[360px]:gap-2 shrink-0 ml-1 min-[360px]:ml-2" },
                React.createElement("button", { onClick: onConnect, className: "px-2 min-[360px]:px-3 py-1.5 text-[11px] min-[340px]:text-xs rounded-lg text-white font-medium transition-all duration-300 transform hover:scale-105 bg-gradient-to-r from-purple-600 to-sky-600 hover:from-purple-500 hover:to-sky-500 hover:shadow-[0_0_15px_rgba(147,51,234,0.5)]", "aria-label": "Connect to ".concat(away.team_abbreviation, " vs ").concat(home.team_abbreviation, " game") },
                    React.createElement("span", { className: "hidden min-[420px]:inline" }, "Connect"),
                    React.createElement("span", { className: "hidden min-[340px]:inline min-[420px]:hidden" }, "Open"),
                    React.createElement("span", { className: "inline min-[340px]:hidden", "aria-hidden": "true" },
                        React.createElement(ArrowRight, { size: 12 }))),
                React.createElement("button", { onClick: function (e) {
                        e.stopPropagation();
                        onDismiss();
                    }, className: "p-1 text-zinc-500 hover:text-zinc-300 transition-colors", "aria-label": "Dismiss banner" },
                    React.createElement(X, { size: 14 }))))));
};
_a = LiveGameBanner;
$RefreshReg$(_a, "LiveGameBanner");
