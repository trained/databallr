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
import React, { useEffect, useMemo, useState } from 'react';
import { getTeamLogoSrc } from 'lib/api';
import { getTeamGradient } from '../../../lib/teamColors';
import { getCurrentUser } from '@/lib/auth';
export var TeamScore = function (_c) {
    var team = _c.team, alignment = _c.alignment;
    _b();
    var _d = useState([]), favorites = _d[0], setFavorites = _d[1];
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
    // Helper classes to position and align the team's score + logo
    var containerClasses = alignment === 'right'
        ? 'flex items-center gap-2 xs:gap-4 sm:gap-6 md:gap-8 lg:gap-12 flex-1 justify-end'
        : 'flex items-center gap-2 xs:gap-4 sm:gap-6 md:gap-8 lg:gap-12 flex-1';
    // Get team gradient based on abbreviation
    var teamGradient = useMemo(function () {
        var gradient = getTeamGradient(team.abv);
        // Convert from-color to-color format to a custom format for scoreBoxClasses
        return gradient.replace('from-', 'ring-').split(' ')[0];
    }, [team.abv]);
    // A reusable score box style with team-specific gradient
    var scoreBoxClasses = "\n        relative \n        px-1.5 py-0.5 xs:px-3 xs:py-1.5 sm:px-3.5 sm:py-1.5 md:px-4 md:py-2 lg:px-6 lg:py-3 \n        rounded-md xs:rounded-lg sm:rounded-lg md:rounded-xl \n        text-white\n        shadow-lg\n        ring-1 xs:ring-2 sm:ring-2 ring-offset-1 xs:ring-offset-2 sm:ring-offset-2 ring-offset-black ".concat(teamGradient, "\n        bg-gradient-to-br from-[#1f1f1f]/80 to-[#2b2b2b]/80 \n        backdrop-blur\n        transition-all duration-300\n        hover:scale-105\n    ");
    // Function to render a star icon for favorited teams
    var renderFavoriteStar = function () {
        if (favorites.includes(team.abv)) {
            return (React.createElement("span", { className: "text-white text-xl align-middle brightness-110 z-10 absolute sm:hidden", title: "Favorite Team", style: {
                    textShadow: '0 0 5px rgba(255,255,255,0.6)',
                    bottom: '-20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                } }, "\u2605"));
        }
        return null;
    };
    // Function to render a star icon for favorited teams at larger screens
    var renderFavoriteStarLargeScreen = function () {
        if (favorites.includes(team.abv)) {
            return (React.createElement("span", { className: "text-white text-xl align-middle brightness-110 z-10 absolute hidden sm:block", title: "Favorite Team", style: {
                    textShadow: '0 0 5px rgba(255,255,255,0.6)',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    right: alignment === 'right' ? '-30px' : 'auto',
                    left: alignment === 'left' ? '-30px' : 'auto',
                } }, "\u2605"));
        }
        return null;
    };
    return (React.createElement("div", { className: containerClasses },
        alignment === 'right' && (React.createElement(React.Fragment, null,
            React.createElement("div", { className: "relative" },
                renderFavoriteStar(),
                renderFavoriteStarLargeScreen(),
                React.createElement("img", { src: getTeamLogoSrc(team.teamId), alt: team.name, className: "w-8 h-8 min-w-[2.5rem] xs:w-16 xs:h-16 sm:w-[6.5rem] sm:h-[6.5rem] md:w-32 md:h-32 lg:w-48 lg:h-48 object-contain drop-shadow-lg animate-team-logo" })),
            React.createElement("div", { className: scoreBoxClasses },
                React.createElement("span", { className: "text-md xs:text-2xl sm:text-2xl md:text-3xl lg:text-4xl font-bold tabular-nums tracking-tighter" }, team.score)))),
        alignment === 'left' && (React.createElement(React.Fragment, null,
            React.createElement("div", { className: scoreBoxClasses },
                React.createElement("span", { className: "text-md xs:text-2xl sm:text-2xl md:text-3xl lg:text-4xl font-bold tabular-nums tracking-tighter" }, team.score)),
            React.createElement("div", { className: "relative" },
                renderFavoriteStar(),
                renderFavoriteStarLargeScreen(),
                React.createElement("img", { src: getTeamLogoSrc(team.teamId), alt: team.name, className: "w-8 h-8 min-w-[2.5rem] xs:w-16 xs:h-16 sm:w-[6.5rem] sm:h-[6.5rem] md:w-32 md:h-32 lg:w-48 lg:h-48 object-contain drop-shadow-lg animate-team-logo" }))))));
};
_a = TeamScore;
$RefreshReg$(_a, "TeamScore");
_b(TeamScore, "uFJGh7g1LhBW82If7zW6uO4xXpM=");
