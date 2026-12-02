var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var _a;
var _b;
_b = $RefreshSig$();
import React, { useEffect, useState } from 'react';
import { getSolidTeamColor, getTeamRgbColorWithFallback, } from '@/lib/teamColors';
import { getCurrentUser } from '@/lib/auth';
import userEventTracker from '@/lib/userEventTracker';
export var TeamToggle = function (_c) {
    var activeTeam = _c.activeTeam, homeTeam = _c.homeTeam, awayTeam = _c.awayTeam, onToggle = _c.onToggle;
    _b();
    var _d = useState([]), favorites = _d[0], setFavorites = _d[1];
    var awayTeamColor = getSolidTeamColor(awayTeam.team_abbreviation);
    var homeTeamColor = getSolidTeamColor(homeTeam.team_abbreviation);
    useEffect(function () {
        // Load user favorites when component mounts
        var loadFavorites = function () { return __awaiter(void 0, void 0, void 0, function () {
            var user;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, getCurrentUser()];
                    case 1:
                        user = _c.sent();
                        if (user && user.favorites) {
                            setFavorites(user.favorites);
                        }
                        return [2 /*return*/];
                }
            });
        }); };
        loadFavorites();
    }, []);
    // Update CSS variables when activeTeam changes to apply team colors to scrollbars
    useEffect(function () {
        var currentTeamAbbr = activeTeam === 'home'
            ? homeTeam.team_abbreviation
            : awayTeam.team_abbreviation;
        var opposingTeamAbbr = activeTeam === 'home'
            ? awayTeam.team_abbreviation
            : homeTeam.team_abbreviation;
        // Use the color differentiation function to ensure good contrast
        var rgbColor = getTeamRgbColorWithFallback(currentTeamAbbr, opposingTeamAbbr);
        // Set CSS variables for scrollbar colors
        document.documentElement.style.setProperty('--team-color', "rgba(".concat(rgbColor, ", 0.4)"));
        document.documentElement.style.setProperty('--team-color-hover', "rgba(".concat(rgbColor, ", 0.6)"));
        // Clean up when component unmounts
        return function () {
            document.documentElement.style.removeProperty('--team-color');
            document.documentElement.style.removeProperty('--team-color-hover');
        };
    }, [activeTeam, homeTeam.team_abbreviation, awayTeam.team_abbreviation]);
    // Function to render a star icon for favorited teams
    var renderFavoriteStar = function (teamAbbreviation) {
        if (favorites.includes(teamAbbreviation)) {
            return (React.createElement("span", { className: "text-white inline-block ml-1 text-sm align-middle brightness-110", title: "Favorite Team", style: { textShadow: '0 0 5px rgba(255,255,255,0.6)' } }, "\u2605"));
        }
        return null;
    };
    var handleTeamToggle = function (team) {
        // Track the team toggle action
        userEventTracker.trackButtonClick("team_toggle_".concat(team), {
            team: team === 'home'
                ? homeTeam.team_abbreviation
                : awayTeam.team_abbreviation,
            team_id: team === 'home' ? homeTeam.team_id : awayTeam.team_id,
            is_favorite: favorites.includes(team === 'home'
                ? homeTeam.team_abbreviation
                : awayTeam.team_abbreviation),
            previous_team: activeTeam,
        });
        // Call the original toggle handler
        onToggle(team);
    };
    return (React.createElement("div", { className: "flex space-x-2 mb-4" },
        React.createElement("button", { className: "flex-1 py-2 px-4 rounded-lg transition-all duration-200 text-base font-medium ".concat(activeTeam === 'away'
                ? "".concat(awayTeamColor, " text-white opacity-90 brightness-90")
                : 'bg-black/30 text-gray-300 hover:bg-white/10'), onClick: function () { return handleTeamToggle('away'); } },
            React.createElement("div", { className: "flex items-center justify-center" },
                awayTeam.team_abbreviation,
                renderFavoriteStar(awayTeam.team_abbreviation))),
        React.createElement("button", { className: "flex-1 py-2 px-4 rounded-lg transition-all duration-200 text-base font-medium ".concat(activeTeam === 'home'
                ? "".concat(homeTeamColor, " text-white opacity-90 brightness-90")
                : 'bg-black/30 text-gray-300 hover:bg-white/10'), onClick: function () { return handleTeamToggle('home'); } },
            React.createElement("div", { className: "flex items-center justify-center" },
                homeTeam.team_abbreviation,
                renderFavoriteStar(homeTeam.team_abbreviation)))));
};
_a = TeamToggle;
$RefreshReg$(_a, "TeamToggle");
_b(TeamToggle, "Ta5Hg12StVSJiEMWMKYcop5OdxE=");
