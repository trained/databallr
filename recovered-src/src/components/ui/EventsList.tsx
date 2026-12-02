var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
import React, { useState, useEffect } from 'react';
import { EventCard } from './EventCard';
import { TopPerformersSection } from './TopPerformers';
import { sortEvents } from 'lib/eventSort';
import { getEventStatus } from 'lib/eventStatus';
import { getCurrentUser } from 'lib/auth';
import { fetchEventsForDateCached } from '@/lib/api';
import { isDateToday, getDateLabel } from '@/utils/DateUtils';
/** Max days to look back when searching for the most recent day with games */
var MAX_LOOKBACK_DAYS = 7;
/** Label for the top performers section */
function getPerformancesLabel(date) {
    return getDateLabel(date, 'Performances');
}
/** Label for the games section */
function getGamesLabel(date) {
    return getDateLabel(date, 'Games');
}
export var EventsList = function (_c) {
    var _d = _c.events, events = _d === void 0 ? [] : _d, // Provide empty array as default
    _e = _c.scoreboardData, // Provide empty array as default
    scoreboardData = _e === void 0 ? [] : _e, _f = _c.showScores, showScores = _f === void 0 ? true : _f, _g = _c.selectedDate, selectedDate = _g === void 0 ? new Date() : _g, _h = _c.loadingScores, loadingScores = _h === void 0 ? false : _h, _j = _c.contentScriptReady, contentScriptReady = _j === void 0 ? null : _j, _k = _c.isAllStarBreak, isAllStarBreak = _k === void 0 ? false : _k;
    _b();
    var sectionContainerClassName = 'w-full max-w-md mx-auto';
    var _l = useState([]), favorites = _l[0], setFavorites = _l[1];
    var _m = useState([]), performerEvents = _m[0], setPerformerEvents = _m[1];
    var _o = useState('Top Performances'), performerDateLabel = _o[0], setPerformerDateLabel = _o[1];
    // Fetch user favorites when component mounts
    useEffect(function () {
        var fetchFavorites = function () { return __awaiter(void 0, void 0, void 0, function () {
            var user, error_1;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, getCurrentUser()];
                    case 1:
                        user = _c.sent();
                        if (user && user.favorites && user.favorites.length > 0) {
                            setFavorites(user.favorites);
                        }
                        return [3 /*break*/, 3];
                    case 2:
                        error_1 = _c.sent();
                        console.error('Error fetching user favorites:', error_1);
                        // In case of error, we'll continue with empty favorites
                        setFavorites([]);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        }); };
        // Wrap the async call in try/catch to handle any uncaught errors
        try {
            fetchFavorites();
        }
        catch (error) {
            console.error('Uncaught error in fetchFavorites:', error);
            // Ensure we have a valid default state even if the function throws
            setFavorites([]);
        }
    }, []);
    // Fetch performer events for top performers section
    // - For today: look back up to MAX_LOOKBACK_DAYS to find the most recent day with games
    // - For past dates: use the current day's events directly
    useEffect(function () {
        var fetchPerformerEvents = function () { return __awaiter(void 0, void 0, void 0, function () {
            var daysBack, pastDate, pastEvents, error_2, daysBack, pastDate, pastEvents, error_3;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!isAllStarBreak) return [3 /*break*/, 7];
                        daysBack = 1;
                        _c.label = 1;
                    case 1:
                        if (!(daysBack <= MAX_LOOKBACK_DAYS)) return [3 /*break*/, 6];
                        pastDate = new Date(selectedDate);
                        pastDate.setDate(pastDate.getDate() - daysBack);
                        _c.label = 2;
                    case 2:
                        _c.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, fetchEventsForDateCached(pastDate)];
                    case 3:
                        pastEvents = _c.sent();
                        if (pastEvents && pastEvents.length > 0) {
                            setPerformerEvents(pastEvents);
                            setPerformerDateLabel(getPerformancesLabel(pastDate));
                            return [2 /*return*/];
                        }
                        return [3 /*break*/, 5];
                    case 4:
                        error_2 = _c.sent();
                        console.error("Error fetching break performers for ".concat(daysBack, " day(s) ago:"), error_2);
                        return [3 /*break*/, 5];
                    case 5:
                        daysBack++;
                        return [3 /*break*/, 1];
                    case 6:
                        // No fallback events found
                        setPerformerEvents([]);
                        setPerformerDateLabel('Top Performances');
                        return [2 /*return*/];
                    case 7:
                        if (!isDateToday(selectedDate)) return [3 /*break*/, 14];
                        daysBack = 1;
                        _c.label = 8;
                    case 8:
                        if (!(daysBack <= MAX_LOOKBACK_DAYS)) return [3 /*break*/, 13];
                        pastDate = new Date();
                        pastDate.setDate(pastDate.getDate() - daysBack);
                        _c.label = 9;
                    case 9:
                        _c.trys.push([9, 11, , 12]);
                        return [4 /*yield*/, fetchEventsForDateCached(pastDate)];
                    case 10:
                        pastEvents = _c.sent();
                        if (pastEvents && pastEvents.length > 0) {
                            setPerformerEvents(pastEvents);
                            setPerformerDateLabel(getPerformancesLabel(pastDate));
                            return [2 /*return*/];
                        }
                        return [3 /*break*/, 12];
                    case 11:
                        error_3 = _c.sent();
                        console.error("Error fetching events for ".concat(daysBack, " day(s) ago:"), error_3);
                        return [3 /*break*/, 12];
                    case 12:
                        daysBack++;
                        return [3 /*break*/, 8];
                    case 13:
                        // No games found in the lookback window
                        setPerformerEvents([]);
                        return [3 /*break*/, 15];
                    case 14:
                        // For past dates, show top performers from that day's own events
                        setPerformerEvents(events);
                        setPerformerDateLabel('Top Performances');
                        _c.label = 15;
                    case 15: return [2 /*return*/];
                }
            });
        }); };
        fetchPerformerEvents();
    }, [selectedDate, events, isAllStarBreak]);
    // Add defensive check before mapping
    var eventsWithStatus = Array.isArray(events)
        ? events.map(function (event) { return (__assign(__assign({}, event), { status: getEventStatus(event.start_time, event.game_status) })); })
        : [];
    var sortedEvents = React.useMemo(function () { return Array.isArray(eventsWithStatus) ? sortEvents(eventsWithStatus, favorites) : []; }, [eventsWithStatus, favorites]);
    var visibleEvents = isAllStarBreak ? [] : sortedEvents;
    // Function to find matching scoreboard data for a game
    var findScoreboardDataForGame = function (gameId) {
        if (!scoreboardData || !Array.isArray(scoreboardData) || scoreboardData.length === 0)
            return null;
        return scoreboardData.find(function (game) { return game.game_id === gameId; }) || null;
    };
    // Handle play button click from top performers section
    var handleTopPerformerPlay = function (gameId, event, playerId) {
        console.log('[EventsList] handleTopPerformerPlay - gameId:', gameId, 'playerId:', playerId);
        // Add status to the event
        var eventWithStatus = __assign(__assign({}, event), { status: getEventStatus(event.start_time, event.game_status) });
        // Send message to background script to open side panel game mode
        try {
            console.log('[EventsList] Sending side_panel_mode message with preSelectedPlayerId:', playerId);
            chrome.runtime.sendMessage({
                action: 'side_panel_mode',
                event: eventWithStatus,
                gameId: gameId,
                preSelectedPlayerId: playerId,
            });
        }
        catch (error) {
            console.error('Error sending side_panel_mode message:', error);
        }
    };
    return (React.createElement("div", { className: "h-full overflow-y-auto relative" },
        React.createElement("div", { className: "p-4 pt-16" },
            isAllStarBreak ? (React.createElement("div", { className: "".concat(sectionContainerClassName, " mb-4 rounded-xl border border-blue-500/30 bg-gradient-to-br from-[#4F5BFF]/25 via-blue-600/20 to-[#161EC6]/30 p-4 shadow-[0_0_24px_rgba(79,91,255,0.2)]"), "data-testid": "all-star-break-theme" },
                React.createElement("p", { className: "text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-200" }, "Special Event"),
                React.createElement("h3", { className: "mt-1 text-lg font-bold text-white" }, "NBA All-Star Break"),
                React.createElement("p", { className: "mt-2 text-sm leading-relaxed text-gray-200" }, "No regular-season games are scheduled from Feb 13-18, 2026. All-Star Weekend coverage is live, and games return on Feb 19."))) : null,
            React.createElement("div", { className: sectionContainerClassName },
                React.createElement(TopPerformersSection, { todayEvents: events, performerEvents: performerEvents, sectionTitle: performerDateLabel, onPlay: handleTopPerformerPlay, isViewingToday: isDateToday(selectedDate) && !isAllStarBreak })),
            Array.isArray(visibleEvents) && visibleEvents.length > 0 ? (React.createElement(React.Fragment, null,
                React.createElement("div", { className: "".concat(sectionContainerClassName, " py-2 px-1 mb-2") },
                    React.createElement("span", { className: "text-white text-xs font-semibold uppercase tracking-wider" }, getGamesLabel(selectedDate))),
                visibleEvents.map(function (event) {
                    var _c;
                    return (React.createElement(EventCard, { key: event._id, event: event, scoreboardData: findScoreboardDataForGame(((_c = event.game_data) === null || _c === void 0 ? void 0 : _c.game_id) || ''), showScores: showScores, favorites: favorites, selectedDate: selectedDate, loadingScores: loadingScores }));
                }))) : (React.createElement("p", { className: "".concat(sectionContainerClassName, " text-center text-gray-500 py-10") }, isAllStarBreak
                ? 'No regular-season games during All-Star break'
                : 'No games available for this date')))));
};
_a = EventsList;
$RefreshReg$(_a, "EventsList");
_b(EventsList, "a4uf/gJriY0xUAYLAtLtvqDdrtg=");
