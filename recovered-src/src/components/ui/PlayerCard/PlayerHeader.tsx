var _a, _b;
var _c;
_c = $RefreshSig$();
import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, ExternalLink, } from 'lucide-react';
import { getTeamId, getTeamName } from '@/types/team';
import { getTeamLogoSrc, getPlayerHeadshotSrc } from 'lib/api';
import { PlayerRating } from 'ui/Rating/PlayerRating';
import { getBestPlayerName } from '@/lib/utils';
// Helper function to check if injury has valid fields to display
var hasInjuryInfo = function (injury) {
    if (!injury)
        return false;
    // Must have either designation or description
    var hasMainInfo = !!(injury.designation || injury.description);
    // If we only have dates but no designation or description, skip it
    if (!hasMainInfo && injury.injReturnDate) {
        return false;
    }
    return hasMainInfo;
};
var InjuryAlert = function (_d) {
    var injury = _d.injury;
    _c();
    var _e = useState(false), expanded = _e[0], setExpanded = _e[1];
    // Get basic designation/status
    var status = injury.designation || 'Injured';
    // Only show in expanded view
    var description = injury.description || '';
    // Get injury date details
    var hasDateInfo = !!injury.injReturnDate;
    var returnDate = injury.injReturnDate
        ? "Return: ".concat(injury.injReturnDate)
        : '';
    return (React.createElement("div", { className: "w-full mb-3" },
        React.createElement("div", { className: "\n          flex items-center justify-between \n          bg-gradient-to-r from-gray-900 via-black to-gray-900\n          text-white rounded-lg shadow-lg\n          px-4 py-2.5 cursor-pointer\n          transition-all duration-300 ease-in-out\n          hover:shadow-md hover:brightness-105\n          border border-red-600/50\n          ".concat(expanded ? 'rounded-b-none border-b-0' : '', "\n        "), onClick: function () { return setExpanded(!expanded); }, role: "button", "aria-expanded": expanded },
            React.createElement("div", { className: "flex items-center gap-2.5" },
                React.createElement("div", { className: "p-1 text-red-400/70" },
                    React.createElement(AlertTriangle, { size: 12 })),
                React.createElement("span", { className: "font-medium tracking-wide text-red-100/90" }, status)),
            React.createElement("div", { className: "transition-transform duration-300 ease-in-out text-red-400/70" }, expanded ? React.createElement(ChevronUp, { size: 16 }) : React.createElement(ChevronDown, { size: 16 }))),
        expanded && (React.createElement("div", { className: "\n          bg-gradient-to-b from-gray-900 to-black text-white \n          px-4 py-3 \n          rounded-b-lg shadow-inner\n          text-sm\n          transform transition-all duration-300 ease-in-out\n          animate-in fade-in slide-in-from-top-1\n          border border-t-0 border-red-600/50\n        " },
            description && (React.createElement("p", { className: "mb-2 font-medium leading-snug text-red-100/90" }, description)),
            hasDateInfo && (React.createElement("div", { className: "text-white/90 space-y-1.5 mt-1 border-t border-red-600/20 pt-2" }, returnDate && (React.createElement("div", { className: "flex items-center gap-2" },
                React.createElement("span", { className: "text-red-400/70 text-xs uppercase tracking-wider" }, "Return"),
                React.createElement("span", { className: "font-medium" }, injury.injReturnDate)))))))));
};
_a = InjuryAlert;
$RefreshReg$(_a, "InjuryAlert");
_c(InjuryAlert, "DuL5jiiQQFgbn7gBKAyxwS/H4Ek=");
export var PlayerHeader = function (_d) {
    var _e, _f;
    var player = _d.player;
    var teamAbbr = player.team;
    var teamId = getTeamId(teamAbbr);
    var teamName = getTeamName(teamAbbr);
    var headShotUrl = player.nbaComHeadshot || getPlayerHeadshotSrc((_e = player.nbaComID) !== null && _e !== void 0 ? _e : '');
    var logoUrl = getTeamLogoSrc(String(teamId));
    return (React.createElement("div", { className: "relative w-full" },
        React.createElement("div", { className: "absolute inset-0 bg-black rounded-lg -z-10", style: {
                backgroundImage: "url(".concat(logoUrl, ")"),
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                opacity: 0.25,
            } }),
        React.createElement("div", { className: "absolute inset-0 bg-gradient-to-b from-black via-transparent to-black/90 rounded-lg -z-5" }),
        React.createElement("div", { className: "absolute inset-0 flex items-center justify-center opacity-6 -z-5" },
            React.createElement("img", { src: logoUrl, alt: teamName, className: "w-44 h-44 object-contain opacity-14", onError: function (e) { return console.error('Team logo failed to load:', e); } })),
        React.createElement("div", { className: "relative z-10 p-4" },
            React.createElement("div", { className: "flex justify-between items-start" },
                React.createElement("div", { className: "flex-1" },
                    React.createElement("img", { src: headShotUrl, alt: getBestPlayerName(player), className: "w-48 h-48 object-contain mx-auto", onError: function (e) {
                            return console.error('Player headshot failed to load:', e);
                        } }),
                    React.createElement("div", { className: "text-center mt-2" },
                        React.createElement("p", { className: "text-white/90 text-sm font-semibold" },
                            "#",
                            player.jerseyNum,
                            " | ",
                            player.pos))),
                ((_f = player.advancedStats) === null || _f === void 0 ? void 0 : _f.predicted_rating) && (React.createElement("div", { className: "absolute top-12 right-4" },
                    React.createElement(PlayerRating, { rating: player.advancedStats.predicted_rating })))),
            React.createElement("div", { className: "mt-4" },
                React.createElement("h2", { className: "text-2xl font-bold text-white text-center mb-2" }, getBestPlayerName(player)),
                React.createElement("div", { className: "flex justify-center gap-4" },
                    player.nbaComLink && React.createElement("a", { href: "".concat(player.nbaComLink), target: "_blank", rel: "noopener noreferrer", className: "flex items-center gap-1 text-white/80 hover:text-white text-sm" }, "NBA.com ", React.createElement(ExternalLink, { size: 14 })),
                    player.espnLink && React.createElement("a", { href: "".concat(player.espnLink), target: "_blank", rel: "noopener noreferrer", className: "flex items-center gap-1 text-white/80 hover:text-white text-sm" }, "ESPN ", React.createElement(ExternalLink, { size: 14 })))))));
};
_b = PlayerHeader;
$RefreshReg$(_b, "PlayerHeader");
