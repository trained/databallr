var _a;
var _b;
_b = $RefreshSig$();
import React, { useMemo } from 'react';
import { getTeamLogoSrc } from '@/lib/api';
import { formatGameStartTime } from '@/utils/DateUtils';
import { getEventStatus } from '@/lib/eventStatus';
import { sortEvents } from '@/lib/eventSort';
/**
 * Renders scheduled (upcoming) games.
 *
 * Odds are shown only when ESPN's scoreboard payload actually includes them
 * (`event.odds`). They are attributed to ESPN with a freshness timestamp and
 * are never invented when absent.
 */
export var UpcomingGamesList = function (_c) {
    var _d = _c.events, events = _d === void 0 ? [] : _d, _e = _c.fetchedAt, fetchedAt = _e === void 0 ? null : _e;
    _b();
    var upcoming = useMemo(function () {
        return events.filter(function (event) { return getEventStatus(event.start_time, event.game_status) === 'upcoming'; });
    }, [events]);
    var sorted = useMemo(function () { return sortEvents(upcoming); }, [upcoming]);
    var freshnessText = function () {
        if (!fetchedAt)
            return '';
        try {
            return new Date(fetchedAt).toLocaleTimeString([], {
                hour: 'numeric',
                minute: '2-digit',
            });
        }
        catch (_a) {
            return '';
        }
    };
    var renderOddsLine = function (game) {
        var _a, _b;
        var odds = (_b = (_a = game) === null || _a === void 0 ? void 0 : _a.odds) === null || _b === void 0 ? void 0 : _b.details;
        if (!odds || odds.length === 0)
            return null;
        var provider = ((_a = game) === null || _a === void 0 ? void 0 : _a.odds) ? ((_a = game.odds) === null || _a === void 0 ? void 0 : _a.provider) || 'ESPN' : 'ESPN';
        return (React.createElement("div", { className: "mt-2 flex items-center gap-1 text-[10px] text-gray-400 leading-snug" },
            React.createElement("span", { className: "font-medium text-gray-300" }, "Odds:"),
            React.createElement("span", null, odds.join(', ')),
            React.createElement("span", { className: "ml-1" }, "\u2022 " + provider + (freshnessText() ? " \u2022 updated " + freshnessText() : ''))));
    };
    if (sorted.length === 0) {
        return (React.createElement("div", { className: "w-full max-w-md mx-auto text-center py-12" },
            React.createElement("div", { className: "text-gray-400 text-sm font-medium mb-1" }, "No upcoming games scheduled"),
            React.createElement("div", { className: "text-xs text-gray-500" }, "Check back later for scheduled games.")));
    }
    var renderTeamCell = function (teamObj) { return (React.createElement("div", { className: "flex items-center gap-2 min-w-0 flex-1" },
        React.createElement("img", { src: getTeamLogoSrc(teamObj.team_id), alt: teamObj.team_abbreviation, className: "w-6 h-6 flex-shrink-0", onError: function (e) {
                e.currentTarget.style.display = 'none';
            } }),
        React.createElement("span", { className: "text-sm font-semibold text-gray-200 truncate" }, teamObj.team_abbreviation))); };
    return (React.createElement("div", { className: "h-full overflow-y-auto relative" },
        React.createElement("div", { className: "p-4 pt-16" },
            React.createElement("div", { className: "w-full max-w-md mx-auto" },
                React.createElement("div", { className: "text-white text-xs font-semibold uppercase tracking-wider mb-3" }, "Upcoming Games"),
                sorted.map(function (event) {
                    var _a, _b, _c;
                    var game_data = event.game_data, start_time = event.start_time;
                    var _d = game_data.team, home = _d.home, away = _d.away;
                    var _e = formatGameStartTime(start_time), label = _e.label, time = _e.time;
                    var venue = (_c = (_b = (_a = event) === null || _a === void 0 ? void 0 : _a.game_data) === null || _b === void 0 ? void 0 : _b.venue) !== null && _c !== void 0 ? _c : '';
                    return (React.createElement("div", { key: event._id, className: "mb-3 w-full max-w-md mx-auto" },
                        React.createElement("div", { className: "p-2.5 rounded-lg bg-gray-900/40 border border-transparent transition-all duration-300 group hover:shadow-[0_0_10px_rgba(59,130,246,0.5)] hover:border-blue-500" },
                            React.createElement("div", { className: "flex justify-between items-start mb-2.5" },
                                React.createElement("span", { className: "text-blue-400 text-xs font-semibold uppercase tracking-wider" }, "Upcoming"),
                                React.createElement("div", { className: "flex flex-col items-end" },
                                    React.createElement("span", { className: "text-gray-200 font-medium text-sm whitespace-nowrap" }, label),
                                    React.createElement("span", { className: "text-blue-400 text-sm font-medium whitespace-nowrap" }, time))),
                            React.createElement("div", { className: "mt-2 flex items-center gap-3" },
                                renderTeamCell(away),
                                React.createElement("span", { className: "text-gray-600 text-xs font-semibold whitespace-nowrap shrink-0" }, "vs"),
                                renderTeamCell(home)),
                            venue && (React.createElement("div", { className: "mt-2 text-xs text-gray-400" }, venue)),
                            renderOddsLine(event))));
                })))));
};
_a = UpcomingGamesList;
$RefreshReg$(_a, "UpcomingGamesList");
_b(UpcomingGamesList, "placeholder-upcoming-games-list");
export default UpcomingGamesList;