var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
var _p;
_p = $RefreshSig$();
import React, { useState } from 'react';
import { getTeamLogoSrc } from '@/lib/api';
import { TEAMS_BY_ID } from '@/types/team';
import userEventTracker from '@/lib/userEventTracker';
// ─── Pure helpers ────────────────────────────────────────────────────────────
/** Format win percentage with leading dot (e.g. ".625", "1.000", ".000") */
var formatWinPct = function (pct) {
    if (pct >= 1)
        return '1.000';
    if (pct <= 0)
        return '.000';
    return ".".concat(String(pct.toFixed(3)).split('.')[1]);
};
/** Format point differential with sign (e.g. "+3.2", "-1.5") */
var formatDiff = function (diff) {
    return diff > 0 ? "+".concat(diff.toFixed(1)) : diff.toFixed(1);
};
/** Return color class for a numeric value: positive → green, zero → gray, negative → red */
var diffColorClass = function (diff) {
    if (diff > 0)
        return 'text-emerald-400/90';
    if (diff === 0)
        return 'text-gray-400';
    return 'text-red-400/70';
};
/** Resolve team abbreviation and full name from the static team map */
var resolveTeamInfo = function (team) {
    var _q, _r;
    var info = TEAMS_BY_ID[Number(team.team_id)];
    return {
        abbr: (_q = info === null || info === void 0 ? void 0 : info.abbreviation) !== null && _q !== void 0 ? _q : team.team_name,
        fullName: (_r = info === null || info === void 0 ? void 0 : info.full_name) !== null && _r !== void 0 ? _r : "".concat(team.team_city, " ").concat(team.team_name),
    };
};
// ─── Shared layout constant ─────────────────────────────────────────────────
var GRID_COLS = 'grid-cols-[28px_1fr_32px_32px_40px_36px_44px] max-[340px]:grid-cols-[28px_1fr_32px_32px_36px_44px] min-[520px]:grid-cols-[28px_1fr_42px_32px_32px_36px_40px_36px_44px]';
// ─── Generic tooltip ─────────────────────────────────────────────────────────
var tipAlign = {
    left: 'left-0',
    center: 'left-1/2 -translate-x-1/2',
    right: 'right-0',
};
var Tip = function (_q) {
    var text = _q.text, children = _q.children, _r = _q.className, className = _r === void 0 ? '' : _r, _s = _q.align, align = _s === void 0 ? 'center' : _s;
    return (React.createElement("span", { className: "relative group/tip ".concat(className) },
        children,
        React.createElement("span", { className: "pointer-events-none absolute ".concat(tipAlign[align], " bottom-full mb-1.5 whitespace-nowrap rounded bg-gray-800 px-2 py-1 text-[11px] font-normal normal-case tracking-normal text-gray-200 opacity-0 transition-opacity duration-150 group-hover/tip:opacity-100 z-50 shadow-lg") }, text)));
};
_a = Tip;
$RefreshReg$(_a, "Tip");
// ─── Sub-components ──────────────────────────────────────────────────────────
/** East / West toggle buttons */
var ConferenceToggle = function (_q) {
    var active = _q.active, onConferenceClick = _q.onConferenceClick;
    var btnClass = function (conf) {
        return "py-1 px-1 text-sm font-semibold tracking-wide rounded-md transition-all duration-200 max-[280px]:text-xs ".concat(active === conf
            ? 'text-white [text-shadow:0_0_12px_rgba(96,165,250,0.6),0_0_4px_rgba(96,165,250,0.3)]'
            : 'text-gray-500 hover:text-gray-300 hover:bg-white/[0.04]');
    };
    return (React.createElement("div", { className: "flex items-center justify-center pt-5 pb-3 px-3" },
        React.createElement("div", { className: "inline-flex gap-4 max-[280px]:gap-3" },
            React.createElement("button", { onClick: function () { return onConferenceClick('East'); }, className: btnClass('East') }, "EAST"),
            React.createElement("button", { onClick: function () { return onConferenceClick('West'); }, className: btnClass('West') }, "WEST"))));
};
_b = ConferenceToggle;
$RefreshReg$(_b, "ConferenceToggle");
/** Column header row */
var StandingsHeader = function () { return (React.createElement("div", { className: "grid ".concat(GRID_COLS, " items-center gap-x-1 px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-white/[0.06]") },
    React.createElement(Tip, { text: "Playoff seed", className: "text-center cursor-help", align: "left" }, "#"),
    React.createElement(Tip, { text: "Team", className: "pl-1 cursor-help" }, "Team"),
    React.createElement(Tip, { text: "Win percentage", className: "text-center hidden min-[520px]:block cursor-help" }, "PCT"),
    React.createElement(Tip, { text: "Wins", className: "text-center cursor-help" }, "W"),
    React.createElement(Tip, { text: "Losses", className: "text-center cursor-help" }, "L"),
    React.createElement(Tip, { text: "Games behind 1st", className: "text-center hidden min-[520px]:block cursor-help" }, "GB"),
    React.createElement(Tip, { text: "Last 10 games (W-L)", className: "text-center max-[340px]:hidden cursor-help" }, "L10"),
    React.createElement(Tip, { text: "Current streak", className: "text-center cursor-help", align: "right" }, "STRK"),
    React.createElement(Tip, { text: "Avg point diff per game", className: "text-center cursor-help", align: "right" }, "DIFF"))); };
_c = StandingsHeader;
$RefreshReg$(_c, "StandingsHeader");
/** Single team row in the standings table */
var StandingsRow = function (_q) {
    var team = _q.team, index = _q.index;
    var rowBg = index % 2 === 0 ? 'bg-white/[0.02]' : 'bg-transparent';
    var _r = resolveTeamInfo(team), abbr = _r.abbr, fullName = _r.fullName;
    var streakIsWin = team.streak.startsWith('W');
    var diffDisplay = formatDiff(team.diff_points_pg);
    return (React.createElement("div", { className: "grid ".concat(GRID_COLS, " items-center gap-x-1 px-3 py-3.5 transition-colors duration-150 hover:bg-white/[0.06] ").concat(rowBg) },
        React.createElement(RankCell, { rank: team.playoff_rank }),
        React.createElement(TeamCell, { teamId: team.team_id, abbr: abbr, fullName: fullName, clinch: team.clinch_indicator }),
        React.createElement(WinPctCell, { winPct: team.win_pct }),
        React.createElement(StatCell, { tip: "".concat(team.wins, " wins"), value: team.wins, variant: "primary" }),
        React.createElement(StatCell, { tip: "".concat(team.losses, " losses"), value: team.losses, variant: "primary" }),
        React.createElement(GamesBehindCell, { gamesBehind: team.games_behind }),
        React.createElement(Last10Cell, { last10: team.last_10 }),
        React.createElement(StreakCell, { streak: team.streak, isWin: streakIsWin }),
        React.createElement(DiffCell, { diff: team.diff_points_pg, display: diffDisplay })));
};
_d = StandingsRow;
$RefreshReg$(_d, "StandingsRow");
// ─── Cell components ─────────────────────────────────────────────────────────
var RankCell = function (_q) {
    var rank = _q.rank;
    return (React.createElement(Tip, { text: "#".concat(rank, " seed"), className: "text-center", align: "left" },
        React.createElement("span", { className: "text-base font-semibold tabular-nums text-gray-400" }, rank)));
};
_e = RankCell;
$RefreshReg$(_e, "RankCell");
var TeamCell = function (_q) {
    var teamId = _q.teamId, abbr = _q.abbr, fullName = _q.fullName, clinch = _q.clinch;
    return (React.createElement(Tip, { text: fullName, className: "flex items-center gap-2.5 min-w-0 pl-1" },
        React.createElement("img", { src: getTeamLogoSrc(teamId), alt: abbr, className: "w-8 h-8 flex-shrink-0" }),
        React.createElement("span", { className: "text-base text-white font-semibold" }, abbr),
        clinch && (React.createElement("span", { className: "text-[11px] font-bold leading-none ".concat(clinch === 'e' ? 'text-red-400/70' : 'text-blue-400/80') }, clinch))));
};
_f = TeamCell;
$RefreshReg$(_f, "TeamCell");
var WinPctCell = function (_q) {
    var winPct = _q.winPct;
    return (React.createElement(Tip, { text: "Win pct: ".concat(winPct.toFixed(3)), className: "text-center hidden min-[520px]:block" },
        React.createElement("span", { className: "text-sm tabular-nums font-medium text-gray-400" }, formatWinPct(winPct))));
};
_g = WinPctCell;
$RefreshReg$(_g, "WinPctCell");
var StatCell = function (_q) {
    var tip = _q.tip, value = _q.value, _r = _q.variant, variant = _r === void 0 ? 'primary' : _r;
    return (React.createElement(Tip, { text: tip, className: "text-center" },
        React.createElement("span", { className: "text-[15px] tabular-nums font-medium ".concat(variant === 'primary' ? 'text-white' : 'text-gray-400') }, value)));
};
_h = StatCell;
$RefreshReg$(_h, "StatCell");
var GamesBehindCell = function (_q) {
    var gamesBehind = _q.gamesBehind;
    return (React.createElement(Tip, { text: gamesBehind === 0 ? 'Conference leader' : "".concat(gamesBehind, " GB"), className: "text-center hidden min-[520px]:block" },
        React.createElement("span", { className: "text-sm tabular-nums text-gray-500" }, gamesBehind === 0 ? '-' : gamesBehind)));
};
_j = GamesBehindCell;
$RefreshReg$(_j, "GamesBehindCell");
var Last10Cell = function (_q) {
    var last10 = _q.last10;
    return (React.createElement(Tip, { text: "Last 10: ".concat(last10), className: "text-center max-[340px]:hidden" },
        React.createElement("span", { className: "text-sm tabular-nums text-gray-400" }, last10)));
};
_k = Last10Cell;
$RefreshReg$(_k, "Last10Cell");
var StreakCell = function (_q) {
    var streak = _q.streak, isWin = _q.isWin;
    return (React.createElement(Tip, { text: isWin
            ? "".concat(streak.slice(1), " game win streak")
            : "".concat(streak.slice(1), " game losing streak"), className: "text-center", align: "right" },
        React.createElement("span", { className: "text-sm tabular-nums font-medium ".concat(isWin ? 'text-emerald-400/90' : 'text-red-400/70') }, streak)));
};
_l = StreakCell;
$RefreshReg$(_l, "StreakCell");
var DiffCell = function (_q) {
    var diff = _q.diff, display = _q.display;
    return (React.createElement(Tip, { text: "".concat(display, " pts/game"), className: "text-center", align: "right" },
        React.createElement("span", { className: "text-sm tabular-nums font-medium ".concat(diffColorClass(diff)) }, display)));
};
_m = DiffCell;
$RefreshReg$(_m, "DiffCell");
// ─── Root component ──────────────────────────────────────────────────────────
export var Standings = function (_q) {
    var standings = _q.standings;
    _p();
    var _r = useState('East'), conference = _r[0], setConference = _r[1];
    var handleConferenceClick = function (nextConference) {
        userEventTracker.trackButtonClick('standings_conference_tab', {
            source: 'standings',
            conference: nextConference.toLowerCase(),
            previous_conference: conference.toLowerCase(),
            is_change: conference !== nextConference,
        });
        setConference(nextConference);
    };
    var teams = conference === 'East' ? standings.east : standings.west;
    return (React.createElement("div", { className: "flex flex-col pb-4 w-full" },
        React.createElement(ConferenceToggle, { active: conference, onConferenceClick: handleConferenceClick }),
        React.createElement("div", { className: "max-w-[540px] mx-auto w-full" },
            React.createElement(StandingsHeader, null),
            React.createElement("div", { className: "flex flex-col" }, teams.map(function (team, index) { return (React.createElement(StandingsRow, { key: team.team_id, team: team, index: index })); })))));
};
_o = Standings;
$RefreshReg$(_o, "Standings");
_p(Standings, "8rznJDNXkOFQXTfxTvzSakhAuMI=");
