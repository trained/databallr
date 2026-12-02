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
import { LiveIndicator } from './LiveIndicator';
import { getTeamLogoSrc, getPlayerHeadshotSrc } from '../../lib/api';
import { formatGameStatus } from 'utils';
import { isEventFavorite } from '../../lib/eventSort';
import userEventTracker from '@/lib/userEventTracker';
import { formatGameStartTime } from '../../utils/DateUtils';
import { getGameScoreData, getTopPerformers } from '../../lib/eventDataUtils';
export var EventCard = function (_c) {
    var event = _c.event, scoreboardData = _c.scoreboardData, _d = _c.showScores, showScores = _d === void 0 ? true : _d, _e = _c.favorites, favorites = _e === void 0 ? [] : _e, _f = _c.selectedDate, selectedDate = _f === void 0 ? new Date() : _f, _g = _c.loadingScores, loadingScores = _g === void 0 ? false : _g;
    _b();
    var title = event.title, start_time = event.start_time, game_data = event.game_data, type = event.type, status = event.status;
    var _h = game_data.team, home = _h.home, away = _h.away;
    var _j = useState(false), connectLoading = _j[0], setConnectLoading = _j[1];
    var gameId = game_data.game_id;
    // State to track window width for responsive UI
    var _k = useState(window.innerWidth), windowWidth = _k[0], setWindowWidth = _k[1];
    // Get normalized game data (event data first, scoreboard fallback)
    var scoreData = getGameScoreData(event, scoreboardData);
    var performers = getTopPerformers(event, scoreboardData);
    // Update window width state when resizing
    useEffect(function () {
        var handleResize = function () {
            setWindowWidth(window.innerWidth);
        };
        window.addEventListener('resize', handleResize);
        return function () {
            window.removeEventListener('resize', handleResize);
        };
    }, []);
    // Determine if we need to use the compact layout - Adjust threshold
    var isCompactLayout = windowWidth < 280;
    // Define a threshold for reduced text size
    var useReducedTextSize = windowWidth < 340;
    // Define a threshold for vertical stacking (very small phones)
    var needsVerticalStack = windowWidth < 380;
    // Handle connect button click - opens SidePanelGame view
    var handleConnect = function () { return __awaiter(void 0, void 0, void 0, function () {
        var error_1;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    _c.trys.push([0, 2, 3, 4]);
                    setConnectLoading(true);
                    // Side panel mode logic - send the message to background script
                    try {
                        chrome.runtime.sendMessage({ action: 'side_panel_mode', event: event, gameId: gameId });
                    }
                    catch (msgError) {
                        console.error('Error sending side_panel_mode message:', msgError);
                    }
                    // Track the connect action
                    try {
                        userEventTracker.trackButtonClick("game_connect_button", {
                            game_id: gameId,
                            event_type: type,
                            home_team: home.team_abbreviation,
                            away_team: away.team_abbreviation,
                            status: status,
                            contains_favorite: isFavoriteEvent,
                        });
                    }
                    catch (trackError) {
                        console.error('Error tracking connect action:', trackError);
                    }
                    // Add a small delay to prevent UI flickering too quickly
                    return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, 300); })];
                case 1:
                    // Add a small delay to prevent UI flickering too quickly
                    _c.sent();
                    return [3 /*break*/, 4];
                case 2:
                    error_1 = _c.sent();
                    console.error('Error connecting to game:', error_1);
                    return [3 /*break*/, 4];
                case 3:
                    setConnectLoading(false);
                    return [7 /*endfinally*/];
                case 4: return [2 /*return*/];
            }
        });
    }); };
    // Render status display (upcoming, live, finished)
    var renderStatusDisplay = function () {
        if (status === 'upcoming') {
            var eventTime = new Date(start_time).toLocaleTimeString([], {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
            });
            return React.createElement("span", { className: "text-blue-400 text-sm" }, eventTime);
        }
        if (status === 'live') {
            return React.createElement(LiveIndicator, null);
        }
        return React.createElement("span", { className: "text-gray-400 text-sm" }, "Finished");
    };
    // Render team logo with responsive sizing
    var renderTeamLogo = function (teamId) { return (React.createElement("img", { src: getTeamLogoSrc(teamId), alt: "Team Logo", className: "inline-block mx-1 align-middle w-5 h-5" })); };
    // Determine if this event contains favorite teams
    var isFavoriteEvent = isEventFavorite(event, favorites);
    // Render star icon for favorited teams
    var renderFavoriteStar = function (teamAbbreviation, isHome) {
        if (isHome === void 0) { isHome = false; }
        if (favorites.includes(teamAbbreviation)) {
            return (React.createElement("span", { className: "text-white inline-block ".concat(isHome ? 'ml-1' : 'mr-1', " text-xs align-middle brightness-110"), title: "Favorite Team", style: { textShadow: '0 0 5px rgba(255,255,255,0.6)' } }, "\u2605"));
        }
        return null;
    };
    // Render connect button (only for live/finished games)
    var renderActionButton = function () {
        // Only show button for live or finished games
        if (status !== 'live' && status !== 'finished') {
            return null;
        }
        var buttonText = connectLoading ? '...' : (status === 'finished' ? 'Catch Up' : 'Follow Live');
        var isLive = status === 'live';
        return (React.createElement("button", { onClick: handleConnect, className: "\n          ".concat(isCompactLayout ? 'px-2 py-1' : 'px-3 py-1.5', "\n          text-xs\n          rounded-lg text-white font-medium\n          transition-all duration-300\n          transform hover:scale-[1.03]\n          ").concat(connectLoading ? 'opacity-80' : '', "\n          w-full\n          ").concat(isLive
                ? 'bg-gradient-to-r from-[#FF3B2F] to-[#992E1B] hover:shadow-[0_0_15px_rgba(255,59,47,0.6)]'
                : 'bg-gradient-to-r from-[#4F5BFF] to-[#161EC6] hover:shadow-[0_0_15px_rgba(79,91,255,0.6)]', "\n        ") }, buttonText));
    };
    // Render the card header with game status
    var renderCardHeader = function (showStatusType) {
        if (showStatusType === void 0) { showStatusType = true; }
        if (status === 'finished') {
            return (React.createElement("div", { className: "flex justify-end items-center mb-1.5" },
                React.createElement("div", { className: "flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-700/60 text-[10px] font-bold text-white uppercase tracking-wider" }, "FINAL")));
        }
        return (React.createElement("div", { className: "flex justify-end items-center mb-1.5" },
            React.createElement("div", { className: "flex-shrink-0" }, showStatusType ? (status === 'live' ? (React.createElement("div", { className: "flex items-center" },
                React.createElement(LiveIndicator, null))) : status === 'finished' ? (React.createElement("span", { className: "text-gray-300 font-medium text-sm" }, "Final")) : (renderStatusDisplay())) : (renderStatusDisplay()))));
    };
    // Function to render regular event card
    var renderRegularCard = function () { return (React.createElement("div", { className: "mb-3 w-full max-w-md mx-auto" },
        React.createElement("div", { className: "\n        p-2.5 rounded-lg w-full\n        ".concat(status === 'finished'
                ? 'bg-gray-900/30 opacity-80'
                : isFavoriteEvent
                    ? 'bg-slate-900/70 shadow-[0_0_10px_rgba(250,204,21,0.2)]'
                    : 'bg-gray-900/40', "\n        transition-all duration-300\n        group hover:shadow-[0_0_10px_rgba(59,130,246,0.5)]\n        hover:border-blue-500 border border-transparent\n      ") },
            renderCardHeader(false),
            React.createElement("div", { className: "".concat(useReducedTextSize ? 'flex flex-col space-y-2' : 'flex justify-between items-center') },
                React.createElement("div", { className: "flex-1 overflow-hidden" }, type === 'NBA' ? (React.createElement("p", { className: "text-gray-200 font-medium text-sm flex items-center flex-wrap" },
                    renderFavoriteStar(away.team_abbreviation),
                    renderTeamLogo(away.team_id),
                    React.createElement("span", { className: "truncate max-w-[35px]" }, away.team_abbreviation),
                    React.createElement("span", { className: "mx-0.5" }, "vs"),
                    React.createElement("span", { className: "truncate max-w-[35px]" }, home.team_abbreviation),
                    renderTeamLogo(home.team_id),
                    renderFavoriteStar(home.team_abbreviation, true))) : (React.createElement("p", { className: "text-gray-200 font-medium text-sm" },
                    away.team_abbreviation,
                    " vs ",
                    home.team_abbreviation))),
                !useReducedTextSize && renderActionButton()),
            useReducedTextSize && (React.createElement("div", { className: "mt-2 flex justify-center" }, renderActionButton()))))); };
    // Render team row for upcoming games (no score)
    var renderUpcomingTeamRow = function (teamObj, isHome) { return (React.createElement("div", { className: "flex items-center gap-2" },
        React.createElement("img", { src: getTeamLogoSrc(teamObj.team_id), alt: "Team Logo", className: "w-8 h-8 flex-shrink-0" }),
        React.createElement("span", { className: "text-gray-200 font-medium text-base truncate" }, teamObj.team_abbreviation),
        renderFavoriteStar(teamObj.team_abbreviation, isHome))); };
    // Format player name to abbreviated form (e.g., "Luka Doncic" -> "L. Doncic")
    var formatPlayerName = function (fullName) {
        if (!fullName)
            return '';
        var parts = fullName.trim().split(' ');
        if (parts.length < 2)
            return fullName;
        var firstName = parts[0];
        var lastName = parts.slice(1).join(' ');
        return "".concat(firstName.charAt(0), ". ").concat(lastName);
    };
    // Render player card within team column
    var renderPlayerCardInColumn = function (player) { return (React.createElement("div", { className: "flex items-center gap-2 w-full px-1" },
        React.createElement("img", { src: getPlayerHeadshotSrc(player.playerId), alt: player.name, className: "w-8 h-8 rounded object-cover flex-shrink-0", onError: function (e) {
                var target = e.target;
                target.style.display = 'none';
            } }),
        React.createElement("div", { className: "min-w-0 flex-1" },
            React.createElement("div", { className: "font-semibold text-xs text-gray-200 truncate" }, formatPlayerName(player.name)),
            React.createElement("div", { className: "text-[10px] text-gray-400 whitespace-nowrap" },
                player.points,
                "pts, ",
                player.rebounds,
                "reb, ",
                player.assists,
                "ast")))); };
    // Render team as vertical column with score and player
    var renderTeamColumn = function (teamObj, score, performer, isWinner, isHome, inlineLayout) {
        if (inlineLayout === void 0) { inlineLayout = false; }
        var margin = (status === 'finished' && score !== null)
            ? ((isWinner ? score - (isHome ? scoreData.awayScore || 0 : scoreData.homeScore || 0) : (isHome ? scoreData.awayScore || 0 : scoreData.homeScore || 0) - score))
            : 0;
        return (React.createElement("div", { className: "flex ".concat(inlineLayout ? 'flex-row gap-2 items-center' : 'flex-col gap-6') },
            React.createElement("div", { className: "flex items-center gap-1" },
                React.createElement("img", { src: getTeamLogoSrc(teamObj.team_id), alt: "".concat(teamObj.team_abbreviation, " logo"), className: "w-7 h-7" }),
                React.createElement("div", { className: "flex items-center gap-0.5" },
                    React.createElement("span", { className: "text-sm font-semibold text-gray-200 truncate" }, teamObj.team_abbreviation),
                    renderFavoriteStar(teamObj.team_abbreviation, true),
                    status === 'finished' && (React.createElement("span", { className: "ml-1 px-1 py-0.5 rounded text-[9px] font-bold ".concat(isWinner ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30') }, isWinner ? 'W' : 'L'))),
                React.createElement("span", { className: "text-xl font-bold tabular-nums ".concat(status === 'finished' && isWinner ? 'text-green-400' : 'text-white') }, score !== null ? score : '-')),
            margin && status === 'finished' && isWinner && (React.createElement("span", { className: "text-[10px] text-green-400 ml-1 font-semibold" }, "+".concat(margin))),
            performer && windowWidth >= 340 && (React.createElement("div", { className: inlineLayout ? 'flex-shrink-0' : 'w-full' }, renderPlayerCardInColumn(performer)))));
    };
    // Render team column skeleton for loading state
    var renderTeamColumnSkeleton = function (teamObj, isHome) { return (React.createElement("div", { className: "flex flex-col gap-3" },
        React.createElement("div", { className: "flex items-center gap-1 w-full" },
            React.createElement("img", { src: getTeamLogoSrc(teamObj.team_id), alt: "".concat(teamObj.team_abbreviation, " logo"), className: "w-7 h-7 opacity-70" }),
            React.createElement("div", { className: "flex items-center gap-0.5" },
                React.createElement("span", { className: "text-sm font-semibold text-gray-200" }, teamObj.team_abbreviation),
                renderFavoriteStar(teamObj.team_abbreviation, true)),
            React.createElement("div", { className: "h-7 w-9 bg-gray-700/50 rounded animate-pulse" })),
        windowWidth >= 340 && (React.createElement("div", { className: "w-full px-1 flex items-center gap-2" },
            React.createElement("div", { className: "w-8 h-8 bg-gray-700/50 rounded animate-pulse flex-shrink-0" }),
            React.createElement("div", { className: "flex-1 space-y-1" },
                React.createElement("div", { className: "h-3 w-16 bg-gray-700/50 rounded animate-pulse" }),
                React.createElement("div", { className: "h-2 w-20 bg-gray-700/50 rounded animate-pulse" })))))); };
    // Render team column without scores
    var renderTeamColumnNoScore = function (teamObj, isHome) { return (React.createElement("div", { className: "flex flex-col gap-3" },
        React.createElement("div", { className: "flex items-center gap-1 w-full" },
            React.createElement("img", { src: getTeamLogoSrc(teamObj.team_id), alt: "".concat(teamObj.team_abbreviation, " logo"), className: "w-7 h-7" }),
            React.createElement("div", { className: "flex items-center gap-0.5" },
                React.createElement("span", { className: "text-sm font-semibold text-gray-200" }, teamObj.team_abbreviation),
                renderFavoriteStar(teamObj.team_abbreviation, true)),
            React.createElement("span", { className: "text-xl font-bold text-gray-500" }, "-")))); };
    // Get card className based on status and favorite status
    var getCardClassName = function () {
        var baseClasses = 'p-2.5 rounded-lg transition-all duration-300 group hover:shadow-[0_0_10px_rgba(59,130,246,0.5)] hover:border-blue-500 border border-transparent';
        if (status === 'finished') {
            return "".concat(baseClasses, " bg-gray-900/40");
        }
        if (isFavoriteEvent) {
            return "".concat(baseClasses, " bg-slate-900/70 shadow-[0_0_10px_rgba(250,204,21,0.2)]");
        }
        return "".concat(baseClasses, " bg-gray-900/40");
    };
    // Card wrapper component to reduce duplication
    var CardWrapper = function (_c) {
        var children = _c.children;
        return (React.createElement("div", { className: "mb-3 w-full max-w-md mx-auto" },
            React.createElement("div", { className: getCardClassName() }, children)));
    };
    // Function to render score card
    var renderScoreCard = function () {
        // For upcoming games, render a cleaner layout without scores
        if (status === 'upcoming') {
            var _c = formatGameStartTime(start_time), label = _c.label, time = _c.time;
            return (React.createElement(CardWrapper, null,
                React.createElement("div", { className: 'flex items-center gap-4' },
                    React.createElement("div", { className: "flex flex-col gap-2 min-w-0 flex-1" },
                        renderUpcomingTeamRow(away, false),
                        renderUpcomingTeamRow(home, true)),
                    React.createElement("div", { className: "flex flex-col items-end justify-center" },
                        React.createElement("span", { className: "text-base font-medium text-blue-400 text-right whitespace-nowrap" }, label),
                        React.createElement("span", { className: "text-sm font-medium text-gray-300 text-right whitespace-nowrap" }, time)))));
        }
        // Render skeleton loading state for today's games
        var renderSkeletonCard = function () {
            return (React.createElement(CardWrapper, null,
                needsVerticalStack ? (
                // Vertical stack layout for small screens
                React.createElement("div", { className: "flex flex-col gap-2 items-center" },
                    React.createElement("div", { className: "flex justify-center" },
                        React.createElement("div", { className: "flex flex-row items-center gap-2" }, status === 'live' ? (React.createElement(React.Fragment, null,
                            React.createElement(LiveIndicator, null),
                            React.createElement("div", { className: "bg-gray-700/50 rounded animate-pulse ".concat(useReducedTextSize ? 'h-2 w-10' : 'h-3 w-12') }))) : (React.createElement("span", { className: "font-medium ".concat(useReducedTextSize ? 'text-xs' : 'text-sm', " text-gray-300") }, "Final")))),
                    React.createElement("div", { className: "flex justify-center" }, renderTeamColumnSkeleton(away, false)),
                    React.createElement("div", { className: "flex justify-center" }, renderTeamColumnSkeleton(home, true)))) : (
                // Horizontal 2-column layout for larger screens
                React.createElement("div", { className: "relative" },
                    React.createElement("div", { className: "grid grid-cols-2 gap-4 pr-14" },
                        renderTeamColumnSkeleton(away, false),
                        renderTeamColumnSkeleton(home, true)),
                    React.createElement("div", { className: "absolute right-0 top-0 flex pt-6 pr-2 px-1" }, status === 'live' ? (React.createElement("div", { className: "flex flex-col items-center gap-0.5" },
                        React.createElement(LiveIndicator, null),
                        React.createElement("div", { className: "bg-gray-700/50 rounded animate-pulse ".concat(useReducedTextSize ? 'h-2 w-10' : 'h-3 w-12') }))) : (React.createElement("span", { className: "font-medium ".concat(useReducedTextSize ? 'text-xs' : 'text-sm', " text-gray-300") }, "Final"))))),
                React.createElement("div", { className: "mt-3 w-full" }, renderActionButton())));
        };
        // Render card without scores (for past/future dates)
        var renderNoScoreCard = function () {
            return (React.createElement(CardWrapper, null,
                needsVerticalStack ? (
                // Vertical stack layout for small screens
                React.createElement("div", { className: "flex flex-col gap-2 items-center" },
                    React.createElement("div", { className: "flex justify-center" },
                        React.createElement("div", { className: "flex flex-col items-center gap-1" }, status === 'live' ? (React.createElement(LiveIndicator, null)) : (React.createElement("span", { className: "font-medium ".concat(useReducedTextSize ? 'text-xs' : 'text-sm', " text-gray-300") }, "Final")))),
                    React.createElement("div", { className: "flex justify-center" }, renderTeamColumnNoScore(away, false)),
                    React.createElement("div", { className: "flex justify-center" }, renderTeamColumnNoScore(home, true)))) : (
                // Horizontal 2-column layout for larger screens
                React.createElement("div", { className: "relative" },
                    React.createElement("div", { className: "grid grid-cols-2 gap-4 pr-14" },
                        renderTeamColumnNoScore(away, false),
                        renderTeamColumnNoScore(home, true)),
                    React.createElement("div", { className: "absolute right-0 top-0 bottom-0 flex items-center px-1" }, status === 'live' ? (React.createElement(LiveIndicator, null)) : (React.createElement("span", { className: "font-medium ".concat(useReducedTextSize ? 'text-xs' : 'text-sm', " text-gray-300") }, "Final"))))),
                React.createElement("div", { className: "mt-2 w-full" }, renderActionButton())));
        };
        // Render card with scores (using normalized scoreData)
        var renderScoreCardWithData = function () {
            var homeScore = scoreData.homeScore, awayScore = scoreData.awayScore, period = scoreData.period, gameClock = scoreData.gameClock;
            var formattedStatus = formatGameStatus(period !== null && period !== void 0 ? period : 0, gameClock !== null && gameClock !== void 0 ? gameClock : '');
            var homeIsWinner = status === 'finished' && homeScore !== null && awayScore !== null && homeScore > awayScore;
            var awayIsWinner = status === 'finished' && homeScore !== null && awayScore !== null && awayScore > homeScore;
            return (React.createElement(CardWrapper, null,
                needsVerticalStack ? (
                // Vertical stack layout for small screens
                React.createElement("div", { className: "flex flex-col gap-2 items-center" },
                    React.createElement("div", { className: "flex justify-center" },
                        React.createElement("div", { className: "flex flex-row items-center gap-2" }, status === 'live' ? (React.createElement(React.Fragment, null,
                            React.createElement(LiveIndicator, null),
                            React.createElement("span", { className: "font-medium text-center whitespace-nowrap ".concat(useReducedTextSize ? 'text-[9px]' : 'text-xs', " text-gray-200") }, formattedStatus))) : (React.createElement("span", { className: "font-medium ".concat(useReducedTextSize ? 'text-xs' : 'text-sm', " text-gray-300") }, "Final")))),
                    React.createElement("div", { className: "flex justify-center" }, renderTeamColumn(away, awayScore, performers.away, awayIsWinner, false, true)),
                    React.createElement("div", { className: "flex justify-center" }, renderTeamColumn(home, homeScore, performers.home, homeIsWinner, true, true)))) : (
                // Horizontal 2-column layout for larger screens
                React.createElement("div", { className: "relative" },
                    React.createElement("div", { className: "grid grid-cols-2 gap-4 pr-14" },
                        renderTeamColumn(away, awayScore, performers.away, awayIsWinner, false),
                        renderTeamColumn(home, homeScore, performers.home, homeIsWinner, true)),
                    React.createElement("div", { className: "absolute right-0 top-0 flex pt-6 pr-2 px-1" }, status === 'live' ? (React.createElement("div", { className: "flex flex-col items-center gap-0.5" },
                        React.createElement(LiveIndicator, null),
                        React.createElement("span", { className: "font-medium text-center whitespace-nowrap ".concat(useReducedTextSize ? 'text-[9px]' : 'text-xs', " text-gray-200") }, formattedStatus))) : (React.createElement("span", { className: "font-medium ".concat(useReducedTextSize ? 'text-xs' : 'text-sm', " text-gray-300") }, "Final"))))),
                React.createElement("div", { className: "mt-3 w-full" }, renderActionButton())));
        };
        // Simplified skeleton logic: show skeleton only for live games without score data
        var shouldShowSkeleton = status === 'live' && !scoreData.hasScoreData;
        if (shouldShowSkeleton) {
            return renderSkeletonCard();
        }
        // If no score data for finished games, show teams without scores
        if (!scoreData.hasScoreData && status === 'finished') {
            return renderNoScoreCard();
        }
        // Render card with score data (from event or scoreboard fallback)
        return renderScoreCardWithData();
    };
    return (React.createElement(React.Fragment, null, renderScoreCard()));
};
_a = EventCard;
$RefreshReg$(_a, "EventCard");
_b(EventCard, "5XVsXrY9tbD9TSTLqm3hzNPSzWM=");
