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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var _a;
var _b, _c;
_b = $RefreshSig$();
_c = $RefreshSig$();
import React, { useEffect, useState, useMemo, useRef, createContext, useContext } from 'react';
import './index.css';
import { Header } from 'ui/Header';
import { EventsList } from 'ui/EventsList';
import { Progress } from 'ui/Progress';
import { Standings } from 'ui/Standings';
import { UpcomingGamesList } from 'ui/UpcomingGamesList';
// Layout dimension constants (in pixels)
// These values correspond to Tailwind classes used for positioning
var LAYOUT = {
    BANNER_HEIGHT: 40,
    HEADER_HEIGHT: 80,
    HEADER_HEIGHT_SMALL: 64, // Header height on small screens (mt-16 = 4rem = 64px)
};
import { MOCK_EVENTS, MOCK_SCOREBOARD, MOCK_TEAM_STATS } from '@/lib/mockData';
import { fetchScoreboardToday, fetchTeamStatsForGame, fetchEventsForDateCached, fetchEventsByDate, fetchBoxscore, fetchPlayByPlay, fetchStandings, fetchTeamRoster, fetchGameInit } from '@/lib/api';
import { getMostUpToDateScore, getDateRange } from '@/lib/utils';
import { isDateToday, isAllStarBreakDate } from '@/utils/DateUtils';
import { hasEventLiveData } from '@/lib/eventDataUtils';
import { getEventStatus } from '@/lib/eventStatus';
import { sortEvents } from '@/lib/eventSort';
import analytics, { AnalyticsEvent } from '@/lib/analytics';
import SidePanelGame from '@/components/ui/SidePanelGame';
import { FeedbackSheet } from '../../components/ui/FeedbackSheet';
import userEventTracker from '../../lib/userEventTracker';
import { usePendingGameAutoConnect } from '../../hooks/usePendingGameAutoConnect';
import { LiveGameBanner } from '../../components/ui/LiveGameBanner';
import { useLiveGameBanner } from '../../hooks/useLiveGameBanner';
export var FeedbackContext = createContext({
    isOpen: false,
    openFeedbackSheet: function () { },
    closeFeedbackSheet: function () { },
});
export var useFeedback = function () { return (_b(), useContext(FeedbackContext)); };
_b(useFeedback, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
export default function SidePanel() {
    var _this = this;
    _c();
    // Toggle this to use mock data instead of API
    // #DevMode
    var useMockData = false;
    var _d = useState([]), events = _d[0], setEvents = _d[1];
    var _e = useState(true), loading = _e[0], setLoading = _e[1];
    var _f = useState(0), progress = _f[0], setProgress = _f[1];
    var _g = useState(null), contentScriptReady = _g[0], setContentScriptReady = _g[1];
    var _h = useState(null), contentScriptError = _h[0], setContentScriptError = _h[1];
    var _j = useState(false), sidePanelLoading = _j[0], setSidePanelLoading = _j[1];
    var _k = useState([]), scoreboardData = _k[0], setScoreboardData = _k[1];
    var _l = useState({}), teamStatsData = _l[0], setTeamStatsData = _l[1];
    var _m = useState(false), loadingScores = _m[0], setLoadingScores = _m[1];
    var _o = useState(new Date()), selectedDate = _o[0], setSelectedDate = _o[1];
    var selectedDateRef = useRef(selectedDate);
    selectedDateRef.current = selectedDate;
    var _p = useState([]), availableDates = _p[0], setAvailableDates = _p[1];
    var _q = useState([]), favorites = _q[0], setFavorites = _q[1];
    var _r = useState('games'), activeTab = _r[0], setActiveTab = _r[1];
    var _s = useState(null), standingsData = _s[0], setStandingsData = _s[1];
    var _t = useState(false), loadingStandings = _t[0], setLoadingStandings = _t[1];
    var _17 = useState([]), upcomingEvents = _17[0], setUpcomingEvents = _17[1];
    var _18 = useState(null), upcomingFetchedAt = _18[0], setUpcomingFetchedAt = _18[1];
    var _19 = useState(false), loadingUpcoming = _19[0], setLoadingUpcoming = _19[1];
    // Side panel game mode state
    var _u = useState(false), sidePanelGameMode = _u[0], setSidePanelGameMode = _u[1];
    var sidePanelGameModeRef = useRef(false);
    sidePanelGameModeRef.current = sidePanelGameMode;
    var _v = useState(null), connectedGameId = _v[0], setConnectedGameId = _v[1];
    var connectedGameIdRef = useRef(null);
    connectedGameIdRef.current = connectedGameId;
    var _w = useState(null), connectedEvent = _w[0], setConnectedEvent = _w[1];
    var _x = useState(null), connectedBoxscore = _x[0], setConnectedBoxscore = _x[1];
    var _y = useState(null), connectedPlayByPlay = _y[0], setConnectedPlayByPlay = _y[1];
    var _z = useState(null), connectedScoreboard = _z[0], setConnectedScoreboard = _z[1];
    var _0 = useState(null), connectedTeamStats = _0[0], setConnectedTeamStats = _0[1];
    var _1 = useState(null), connectedAwayAdvancedStats = _1[0], setConnectedAwayAdvancedStats = _1[1];
    var _2 = useState(null), connectedHomeAdvancedStats = _2[0], setConnectedHomeAdvancedStats = _2[1];
    var _3 = useState(null), connectedAwayRoster = _3[0], setConnectedAwayRoster = _3[1];
    var _4 = useState(null), connectedHomeRoster = _4[0], setConnectedHomeRoster = _4[1];
    var _5 = useState(null), preSelectedPlayerId = _5[0], setPreSelectedPlayerId = _5[1];
    var isAllStarBreak = isAllStarBreakDate(selectedDate);
    // Add state for the feedback sheet
    var _6 = useState(false), showFeedbackSheet = _6[0], setShowFeedbackSheet = _6[1];
    // Check if content script is ready using ping/pong mechanism
    useEffect(function () {
        var pingTimeout;
        var isMounted = true;
        var checkContentScriptReadiness = function () { return __awaiter(_this, void 0, void 0, function () {
            var tab_1, pingPromise, result, error_1, subscribed, storageError_1;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _d.trys.push([0, 3, 8, 9]);
                        return [4 /*yield*/, chrome.tabs.query({
                                active: true,
                                currentWindow: true,
                            })];
                    case 1:
                        tab_1 = (_d.sent())[0];
                        if (!tab_1 || !tab_1.id) {
                            if (isMounted) {
                                setContentScriptReady(false);
                                setContentScriptError('No active tab found');
                            }
                            return [2 /*return*/];
                        }
                        pingPromise = new Promise(function (resolve, reject) {
                            // Send a ping message to content script
                            chrome.tabs.sendMessage(tab_1.id, { action: 'ping' }, function (response) {
                                if (chrome.runtime.lastError) {
                                    reject(new Error(chrome.runtime.lastError.message));
                                    return;
                                }
                                if (response && response.action === 'pong') {
                                    resolve(true);
                                }
                                else {
                                    reject(new Error('Invalid response from content script'));
                                }
                            });
                            // Set timeout to handle no response
                            pingTimeout = setTimeout(function () {
                                reject(new Error('Content script did not respond in time'));
                            }, 3000);
                        });
                        return [4 /*yield*/, pingPromise];
                    case 2:
                        result = _d.sent();
                        if (isMounted) {
                            setContentScriptReady(result);
                            setContentScriptError(null);
                        }
                        return [3 /*break*/, 9];
                    case 3:
                        error_1 = _d.sent();
                        if (!isMounted) return [3 /*break*/, 7];
                        setContentScriptReady(false);
                        setContentScriptError(error_1 instanceof Error ? error_1.message : 'Unknown error');
                        _d.label = 4;
                    case 4:
                        _d.trys.push([4, 6, , 7]);
                        return [4 /*yield*/, chrome.storage.local.get(['subscribed'])];
                    case 5:
                        subscribed = _d.sent();
                        if (subscribed && subscribed.subscribed === true) {
                            chrome.runtime.sendMessage({
                                action: 'unsubscribe',
                                reason: 'content_script_not_ready',
                            });
                        }
                        return [3 /*break*/, 7];
                    case 6:
                        storageError_1 = _d.sent();
                        console.error('Error checking subscription status:', storageError_1);
                        return [3 /*break*/, 7];
                    case 7: return [3 /*break*/, 9];
                    case 8:
                        clearTimeout(pingTimeout);
                        return [7 /*endfinally*/];
                    case 9: return [2 /*return*/];
                }
            });
        }); };
        checkContentScriptReadiness();
        return function () {
            isMounted = false;
            clearTimeout(pingTimeout);
        };
    }, []);
    // Identify live games based on event status
    var liveGameIds = useMemo(function () {
        if (!events || events.length === 0)
            return [];
        return events
            .filter(function (event) { return getEventStatus(event.start_time, event.game_status) === 'live'; })
            .map(function (event) { return event.game_data.game_id; });
    }, [events]);
    // Live game banner hook
    var _7 = useLiveGameBanner(events, favorites, scoreboardData), showLiveBanner = _7.showBanner, priorityLiveGame = _7.priorityGame, handleBannerConnect = _7.handleConnect, handleBannerDismiss = _7.handleDismiss;
    // Fetch team stats for live games
    var fetchTeamStatsForLiveGames = function (liveGameIds) { return __awaiter(_this, void 0, void 0, function () {
        var statsPromises, results, newTeamStatsData;
        var _this = this;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    if (!liveGameIds || liveGameIds.length === 0)
                        return [2 /*return*/];
                    statsPromises = liveGameIds.map(function (gameId) { return __awaiter(_this, void 0, void 0, function () {
                        var stats, error_2;
                        return __generator(this, function (_d) {
                            switch (_d.label) {
                                case 0:
                                    _d.trys.push([0, 2, , 3]);
                                    return [4 /*yield*/, fetchTeamStatsForGame(gameId)];
                                case 1:
                                    stats = _d.sent();
                                    return [2 /*return*/, { gameId: gameId, stats: stats }];
                                case 2:
                                    error_2 = _d.sent();
                                    console.error("Error fetching team stats for game ".concat(gameId, ":"), error_2);
                                    return [2 /*return*/, { gameId: gameId, stats: null }];
                                case 3: return [2 /*return*/];
                            }
                        });
                    }); });
                    return [4 /*yield*/, Promise.all(statsPromises)];
                case 1:
                    results = _d.sent();
                    newTeamStatsData = {};
                    results.forEach(function (result) {
                        newTeamStatsData[result.gameId] = result.stats;
                    });
                    setTeamStatsData(function (prev) { return (__assign(__assign({}, prev), newTeamStatsData)); });
                    return [2 /*return*/];
            }
        });
    }); };
    // Fetch scoreboard data
    var getScoreboardData = function () { return __awaiter(_this, void 0, void 0, function () {
        var data, error_3;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    if (loadingScores) {
                        return [2 /*return*/];
                    }
                    _d.label = 1;
                case 1:
                    _d.trys.push([1, 5, 6, 7]);
                    setLoadingScores(true);
                    return [4 /*yield*/, fetchScoreboardToday()];
                case 2:
                    data = _d.sent();
                    if (!(data && data.games)) return [3 /*break*/, 4];
                    setScoreboardData(data.games);
                    if (!(liveGameIds.length > 0)) return [3 /*break*/, 4];
                    return [4 /*yield*/, fetchTeamStatsForLiveGames(liveGameIds)];
                case 3:
                    _d.sent();
                    _d.label = 4;
                case 4: return [3 /*break*/, 7];
                case 5:
                    error_3 = _d.sent();
                    console.error('Error fetching scoreboard data:', error_3);
                    return [3 /*break*/, 7];
                case 6:
                    setLoadingScores(false);
                    return [7 /*endfinally*/];
                case 7: return [2 /*return*/];
            }
        });
    }); };
    // Handle scores for past dates: use event data if available, fallback to team stats
    var handlePastDateScores = function (events) { return __awaiter(_this, void 0, void 0, function () {
        var eventsNeedingScores, statsResults, newTeamStatsData, scoreboardData;
        var _this = this;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    if (!(events === null || events === void 0 ? void 0 : events.length)) {
                        setScoreboardData([]);
                        setTeamStatsData({});
                        return [2 /*return*/];
                    }
                    eventsNeedingScores = events.filter(function (e) { return !hasEventLiveData(e); });
                    // All events have scores - no fallback needed
                    if (eventsNeedingScores.length === 0) {
                        setScoreboardData([]);
                        setTeamStatsData({});
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, Promise.all(eventsNeedingScores.map(function (event) { return __awaiter(_this, void 0, void 0, function () {
                            var gameId, stats, error_4;
                            return __generator(this, function (_d) {
                                switch (_d.label) {
                                    case 0:
                                        gameId = event.game_data.game_id;
                                        _d.label = 1;
                                    case 1:
                                        _d.trys.push([1, 3, , 4]);
                                        return [4 /*yield*/, fetchTeamStatsForGame(gameId)];
                                    case 2:
                                        stats = _d.sent();
                                        return [2 /*return*/, { gameId: gameId, stats: stats }];
                                    case 3:
                                        error_4 = _d.sent();
                                        console.error("Error fetching team stats for ".concat(gameId, ":"), error_4);
                                        return [2 /*return*/, { gameId: gameId, stats: null }];
                                    case 4: return [2 /*return*/];
                                }
                            });
                        }); }))];
                case 1:
                    statsResults = _d.sent();
                    newTeamStatsData = {};
                    statsResults.forEach(function (_d) {
                        var gameId = _d.gameId, stats = _d.stats;
                        newTeamStatsData[gameId] = stats;
                    });
                    setTeamStatsData(newTeamStatsData);
                    scoreboardData = statsResults
                        .filter(function (_d) {
                        var stats = _d.stats;
                        return stats !== null;
                    })
                        .map(function (_d) {
                        var gameId = _d.gameId, stats = _d.stats;
                        return ({
                            game_id: gameId,
                            home_team: {
                                team_id: stats.home_team_stats.team_id,
                                team_name: stats.home_team_stats.team_name,
                                team_city: stats.home_team_stats.team_city,
                                team_abv: stats.home_team_stats.team_tricode,
                                score: stats.home_team_stats.score,
                            },
                            away_team: {
                                team_id: stats.away_team_stats.team_id,
                                team_name: stats.away_team_stats.team_name,
                                team_city: stats.away_team_stats.team_city,
                                team_abv: stats.away_team_stats.team_tricode,
                                score: stats.away_team_stats.score,
                            },
                            period: stats.period,
                            game_clock: stats.game_clock,
                            game_status: 3,
                        });
                    });
                    setScoreboardData(scoreboardData);
                    return [2 /*return*/];
            }
        });
    }); };
    // Fetch standings when standings tab is selected
    // Cache logic is handled in the API layer (1-hour TTL in Chrome storage),
    // so we always call fetchStandings() which returns cached data if fresh
    useEffect(function () {
        if (activeTab !== 'standings')
            return;
        var isMounted = true;
        var getStandings = function () { return __awaiter(_this, void 0, void 0, function () {
            var data, error_5;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!standingsData)
                            setLoadingStandings(true);
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, fetchStandings()];
                    case 2:
                        data = _d.sent();
                        if (isMounted && data) {
                            setStandingsData(data);
                        }
                        return [3 /*break*/, 5];
                    case 3:
                        error_5 = _d.sent();
                        console.error('Error fetching standings:', error_5);
                        return [3 /*break*/, 5];
                    case 4:
                        if (isMounted)
                            setLoadingStandings(false);
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        }); };
        getStandings();
        return function () { isMounted = false; };
    }, [activeTab]);
    // Fetch upcoming games when upcoming tab is selected
    useEffect(function () {
        if (activeTab !== 'upcoming')
            return;
        var isMounted = true;
        var getUpcoming = function () { return __awaiter(_this, void 0, void 0, function () {
            var today, events, error_6;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!upcomingEvents.length)
                            setLoadingUpcoming(true);
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 4, 5, 6]);
                        today = new Date().toISOString().slice(0, 10);
                        return [4 /*yield*/, fetchEventsByDate(today)];
                    case 2:
                        events = _d.sent();
                        if (isMounted) {
                            setUpcomingEvents(events);
                            setUpcomingFetchedAt(new Date().toISOString());
                        }
                        return [3 /*break*/, 6];
                    case 3:
                        error_6 = _d.sent();
                        console.error('Error fetching upcoming games:', error_6);
                        if (isMounted)
                            setLoadingUpcoming(false);
                        return [3 /*break*/, 6];
                    case 5:
                        if (isMounted)
                            setLoadingUpcoming(false);
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        }); };
        getUpcoming();
        return function () { isMounted = false; };
    }, [activeTab]);
    // Trigger game data pre-load once on mount
    useEffect(function () {
        chrome.runtime.sendMessage({ action: 'preload_games' });
    }, []);
    // Initialize available dates and track popup view
    useEffect(function () {
        // Set dates range: 14 days in the past, today, and 14 days in the future
        var dates = getDateRange(14, 14);
        setAvailableDates(dates);
        // Track side panel view event
        analytics.track(AnalyticsEvent.POPUP_VIEW, {
            source: 'side_panel'
        });
        var isRosterInfo = function (rosterInfo) {
            return !!rosterInfo && Array.isArray(rosterInfo.roster) && rosterInfo.roster.length > 0;
        };
        var fetchConnectedRosters = function (event, initialData) {
            if (!event || !event.game_data || !event.game_data.team) {
                console.error('Cannot fetch team rosters: connected game is missing team data');
                return Promise.resolve();
            }
            var homeTeam = event.game_data.team.home;
            var awayTeam = event.game_data.team.away;
            var homeRoster = initialData && initialData.homeRoster;
            var awayRoster = initialData && initialData.awayRoster;
            var homeRosterRequest = isRosterInfo(homeRoster)
                ? Promise.resolve(homeRoster)
                : fetchTeamRoster(homeTeam.team_abbreviation, 'sidepanel_home_roster_fetch', { game_id: event.game_data.game_id });
            var awayRosterRequest = isRosterInfo(awayRoster)
                ? Promise.resolve(awayRoster)
                : fetchTeamRoster(awayTeam.team_abbreviation, 'sidepanel_away_roster_fetch', { game_id: event.game_data.game_id });
            return Promise.all([homeRosterRequest, awayRosterRequest]).then(function (rosters) {
                setConnectedHomeRoster(rosters[0]);
                setConnectedAwayRoster(rosters[1]);
            }).catch(function (error) {
                console.error('Error fetching team rosters for connected game:', error);
            });
        };
        // Listen for side_panel_mode, sidepanel_connect, and realtime data messages from background
        var handleMessage = function (message) { return __awaiter(_this, void 0, void 0, function () {
            var payload_1, payload, newScoreboard_1, newTeamStats_1, payload, payload, payload_2, summaryData, gameScoreboard_1, homeAbbr, awayAbbr, boxscoreData, playByPlayData, scoreboard, gameScoreboard, teamStats, error_7, incomingGames, gameScoreboard, incomingMap_1;
            var _d, _e, _f, _g, _h;
            return __generator(this, function (_j) {
                switch (_j.label) {
                    case 0:
                        if (message.action === 'side_panel_mode') {
                            console.log('[SidePanel] Received side_panel_mode - gameId:', message.gameId, 'preSelectedPlayerId:', message.preSelectedPlayerId);
                            // Set side panel game mode and start loading state
                            setSidePanelGameMode(true);
                            setConnectedGameId(message.gameId);
                            setConnectedEvent(message.event);
                            setPreSelectedPlayerId(message.preSelectedPlayerId || null);
                            setSidePanelLoading(true);
                        }
                        // Handle websocket data updates
                        if (message.action === 'boxscore' && sidePanelGameModeRef.current && connectedGameIdRef.current) {
                            payload_1 = message.payload;
                            // Only process updates for the connected game
                            if (payload_1.gameId === connectedGameIdRef.current) {
                                setConnectedBoxscore(function (prevState) {
                                    return payload_1;
                                });
                                // Update advanced stats if included
                                if (payload_1.homeAdvancedStats) {
                                    setConnectedHomeAdvancedStats(payload_1.homeAdvancedStats);
                                }
                                if (payload_1.awayAdvancedStats) {
                                    setConnectedAwayAdvancedStats(payload_1.awayAdvancedStats);
                                }
                            }
                        }
                        if (message.action === 'scoreboard_update' && sidePanelGameModeRef.current && connectedGameIdRef.current) {
                            payload = message.payload;
                            newScoreboard_1 = payload === null || payload === void 0 ? void 0 : payload.scoreboard;
                            newTeamStats_1 = (_d = payload === null || payload === void 0 ? void 0 : payload.team_stats) === null || _d === void 0 ? void 0 : _d.data;
                            // Update connected scoreboard and team stats if they match the connected game
                            if (newScoreboard_1 && String(newScoreboard_1.game_id) === String(connectedGameIdRef.current)) {
                                setConnectedScoreboard(newScoreboard_1);
                                // Also update scoreboardData so horizontal game pills reflect live scores
                                setScoreboardData(function (prev) {
                                    return prev.map(function (g) { return String(g.game_id) === String(newScoreboard_1.game_id) ? newScoreboard_1 : g; });
                                });
                            }
                            if (newTeamStats_1) {
                                setConnectedTeamStats(newTeamStats_1);
                                // Also update teamStatsData so enhancedScoreboardData recalculates
                                setTeamStatsData(function (prev) {
                                    var _d;
                                    return (__assign(__assign({}, prev), (_d = {}, _d[connectedGameIdRef.current || ''] = newTeamStats_1, _d)));
                                });
                            }
                        }
                        if (message.action === 'notification' && sidePanelGameModeRef.current) {
                            payload = message.payload;
                        }
                        if (message.action === 'pbp_update' && sidePanelGameModeRef.current && connectedGameIdRef.current) {
                            payload = message.payload;
                            // Update play-by-play data if it's for our connected game
                            if (payload.gameId === connectedGameIdRef.current) {
                                setConnectedPlayByPlay(payload);
                            }
                        }
                        if (message.action === 'plays' && sidePanelGameModeRef.current && connectedGameIdRef.current) {
                            payload_2 = message.payload;
                            // Only process plays for the connected game - validate gameId to prevent cross-game data leakage
                            if (payload_2.data && payload_2.gameId === connectedGameIdRef.current) {
                                setConnectedPlayByPlay(function (prevPBP) {
                                    // If no previous play-by-play data, create a new object
                                    if (!prevPBP) {
                                        return {
                                            gameId: connectedGameIdRef.current || '',
                                            actions: payload_2.data || []
                                        };
                                    }
                                    // Utility function to combine existing plays with new plays
                                    var combinePlayData = function (existingPlays, newPlays) {
                                        // Create Sets of unique identifiers from existing plays
                                        var existingOrderNumbers = new Set();
                                        var existingActionNumbers = new Set();
                                        existingPlays.forEach(function (play) {
                                            if (play.orderNumber)
                                                existingOrderNumbers.add(play.orderNumber);
                                            if (play.actionNumber)
                                                existingActionNumbers.add(play.actionNumber);
                                        });
                                        // Filter out plays that already exist in the collection
                                        var newUniquePlays = newPlays.filter(function (play) {
                                            // First check orderNumber (primary identifier)
                                            if (play.orderNumber && existingOrderNumbers.has(play.orderNumber)) {
                                                return false;
                                            }
                                            // Then fall back to actionNumber
                                            if (play.actionNumber && existingActionNumbers.has(play.actionNumber)) {
                                                return false;
                                            }
                                            // If neither exists or no match found, include the play
                                            return true;
                                        });
                                        return __spreadArray(__spreadArray([], existingPlays, true), newUniquePlays, true);
                                    };
                                    // Combine the plays and return updated state
                                    return __assign(__assign({}, prevPBP), { actions: combinePlayData(prevPBP.actions, payload_2.data) });
                                });
                            }
                            else if (payload_2.data) {
                                // Log rejected plays for debugging - helps identify cross-game data issues
                                console.debug("[SidePanel] Ignoring plays for game ".concat(payload_2.gameId, ", connected to ").concat(connectedGameId));
                            }
                        }
                        if (message.action === 'game_summary_response' && sidePanelGameModeRef.current) {
                            try {
                                summaryData = (_e = message.payload) === null || _e === void 0 ? void 0 : _e.body;
                                if (summaryData && ((_f = chrome === null || chrome === void 0 ? void 0 : chrome.storage) === null || _f === void 0 ? void 0 : _f.local)) {
                                    chrome.storage.local.set({ 'lastGameSummary': summaryData });
                                }
                                // Pass the game summary response to any components listening for it
                                window.postMessage({
                                    type: 'GAME_SUMMARY_RESPONSE',
                                    payload: message.payload,
                                }, '*');
                            }
                            catch (error) {
                                console.error('Error processing game summary in side panel:', error);
                            }
                        }
                        if (!(message.action === 'sidepanel_connect')) return [3 /*break*/, 8];
                        console.log('[SidePanel] Received sidepanel_connect:', {
                            gameId: message.gameId,
                            hasInitialData: !!message.initial_data,
                            hasBoxscore: !!((_g = message.initial_data) === null || _g === void 0 ? void 0 : (_g.boxscoreData || _g.boxscore)),
                            hasScoreboard: !!((_h = message.initial_data) === null || _h === void 0 ? void 0 : _h.scoreboard),
                        });
                        if (!message.initial_data) return [3 /*break*/, 1];
                        // Set data from initial_data payload
                        setConnectedBoxscore(message.initial_data.boxscoreData || message.initial_data.boxscore);
                        setConnectedPlayByPlay(message.initial_data.playByPlayData);
                        // Find and set connected scoreboard data
                        if (message.initial_data.scoreboard && message.initial_data.scoreboard.games) {
                            gameScoreboard_1 = message.initial_data.scoreboard.games.find(function (game) { return String(game.game_id) === String(message.gameId); }) ||
                                (message.initial_data.scoreboard.games.length === 1 ? message.initial_data.scoreboard.games[0] : null);
                            if (gameScoreboard_1) {
                                setConnectedScoreboard(gameScoreboard_1);
                                // Update the main scoreboardData list in-place to preserve ordering
                                setScoreboardData(function (prev) {
                                    return prev.map(function (g) { return String(g.game_id) === String(message.gameId) ? gameScoreboard_1 : g; });
                                });
                            }
                        }
                        // Find and set connected team stats data
                        if (message.initial_data.teamStats) {
                            setConnectedTeamStats(message.initial_data.teamStats);
                            // Update the main teamStatsData record as well
                            setTeamStatsData(function (prev) {
                                var _d;
                                return (__assign(__assign({}, prev), (_d = {}, _d[message.gameId] = message.initial_data.teamStats, _d)));
                            });
                        }
                        // Set advanced stats and roster data
                        setConnectedAwayAdvancedStats(message.initial_data.awayAdvancedStats);
                        setConnectedHomeAdvancedStats(message.initial_data.homeAdvancedStats);
                        setConnectedAwayRoster(message.initial_data.awayRoster);
                        setConnectedHomeRoster(message.initial_data.homeRoster);
                        if (!isRosterInfo(message.initial_data.homeRoster) || !isRosterInfo(message.initial_data.awayRoster)) {
                            fetchConnectedRosters(message.event, message.initial_data);
                        }
                        return [3 /*break*/, 7];
                    case 1:
                        _j.trys.push([1, 6, , 7]);
                        homeAbbr = message.event.game_data.team.home.team_abbreviation;
                        awayAbbr = message.event.game_data.team.away.team_abbreviation;
                        fetchConnectedRosters(message.event, null);
                        return [4 /*yield*/, fetchBoxscore(message.gameId, message.event.date, homeAbbr, awayAbbr)];
                    case 2:
                        boxscoreData = _j.sent();
                        setConnectedBoxscore(boxscoreData);
                        return [4 /*yield*/, fetchPlayByPlay(message.gameId)];
                    case 3:
                        playByPlayData = _j.sent();
                        setConnectedPlayByPlay(playByPlayData);
                        return [4 /*yield*/, fetchScoreboardToday()];
                    case 4:
                        scoreboard = _j.sent();
                        if (scoreboard && scoreboard.games) {
                            gameScoreboard = scoreboard.games.find(function (game) { return String(game.game_id) === String(message.gameId); });
                            if (gameScoreboard)
                                setConnectedScoreboard(gameScoreboard);
                        }
                        return [4 /*yield*/, fetchTeamStatsForGame(message.gameId)];
                    case 5:
                        teamStats = _j.sent();
                        if (teamStats)
                            setConnectedTeamStats(teamStats);
                        return [3 /*break*/, 7];
                    case 6:
                        error_7 = _j.sent();
                        console.error('Error fetching data for connected game:', error_7);
                        return [3 /*break*/, 7];
                    case 7:
                        // Data loading complete
                        console.log('[SidePanel] Setting loading to false');
                        setSidePanelLoading(false);
                        // Notify that the side panel is ready
                        chrome.runtime.sendMessage({
                            action: 'side_panel_ready',
                            gameId: message.gameId
                        });
                        _j.label = 8;
                    case 8:
                        if (message.action === 'boxscore' && message.payload) {
                            // Update boxscore data if game is connected
                            if (connectedGameId === message.payload.gameId) {
                                setConnectedBoxscore(message.payload);
                            }
                        }
                        // Handle scoreboard updates with full games array
                        if (message.action === 'scoreboard_update' && message.payload && message.payload.games) {
                            incomingGames = message.payload.games;
                            gameScoreboard = incomingGames.find(function (game) { return String(game.game_id) === String(connectedGameIdRef.current); });
                            if (gameScoreboard) {
                                setConnectedScoreboard(gameScoreboard);
                            }
                            incomingMap_1 = new Map(incomingGames.map(function (g) { return [String(g.game_id), g]; }));
                            setScoreboardData(function (prev) {
                                return prev.map(function (g) { var _d; return (_d = incomingMap_1.get(String(g.game_id))) !== null && _d !== void 0 ? _d : g; });
                            });
                        }
                        // Handle team stats updates
                        if (message.action === 'team_stats_update' && message.payload && message.payload.gameId === connectedGameIdRef.current) {
                            setConnectedTeamStats(message.payload);
                            // Optionally update the main teamStatsData record too
                            setTeamStatsData(function (prev) {
                                var _d;
                                return (__assign(__assign({}, prev), (_d = {}, _d[connectedGameIdRef.current || ''] = message.payload, _d)));
                            });
                        }
                        // Handle play-by-play updates
                        if (message.action === 'play_by_play_update' && message.payload && message.payload.gameId === connectedGameIdRef.current) {
                            setConnectedPlayByPlay(message.payload);
                        }
                        // Handle events updates from EventsPollingService
                        if (message.action === 'events_updated' && message.events) {
                            if (isDateToday(selectedDateRef.current)) {
                                setEvents(message.events);
                            }
                        }
                        return [2 /*return*/];
                }
            });
        }); };
        // Add message listener
        chrome.runtime.onMessage.addListener(handleMessage);
        // Clean up listener
        return function () {
            chrome.runtime.onMessage.removeListener(handleMessage);
        };
    }, []); // Empty deps - use refs for values that change
    // Refresh the connected game's score, clock, box score, and plays while it is live.
    useEffect(function () {
        if (!sidePanelGameMode || !connectedGameId) {
            return;
        }
        var isActive = true;
        var requestInFlight = false;
        var intervalId;
        var refreshGame = function () {
            if (!isActive || requestInFlight) {
                return;
            }
            requestInFlight = true;
            fetchGameInit(String(connectedGameId)).then(function (initData) {
                if (!isActive) {
                    return;
                }
                if (initData.boxscore) {
                    setConnectedBoxscore(initData.boxscore);
                }
                if (initData.plays) {
                    setConnectedPlayByPlay(initData.plays);
                }
                if (initData.teamStats) {
                    setConnectedTeamStats(initData.teamStats);
                }
                var games = initData.scoreboard && initData.scoreboard.games || [];
                var game = games.find(function (entry) { return String(entry.game_id) === String(connectedGameId); }) ||
                    (games.length === 1 ? games[0] : null);
                if (game) {
                    setConnectedScoreboard(game);
                    setScoreboardData(function (prev) {
                        return prev.map(function (entry) { return String(entry.game_id) === String(connectedGameId) ? game : entry; });
                    });
                    if (Number(game.game_status) === 3 && intervalId) {
                        window.clearInterval(intervalId);
                    }
                }
            }).catch(function (error) {
                console.error('Error refreshing connected game data:', error);
            }).finally(function () {
                requestInFlight = false;
            });
        };
        refreshGame();
        intervalId = window.setInterval(refreshGame, 15000);
        return function () {
            isActive = false;
            window.clearInterval(intervalId);
        };
    }, [sidePanelGameMode, connectedGameId]);
    // Fetch events when selected date changes
    useEffect(function () {
        var isMounted = true;
        // Simulate progress increments
        var simulateProgress = function () {
            setProgress(function (prevProgress) {
                if (prevProgress >= 90) {
                    return prevProgress;
                }
                return prevProgress + 10;
            });
        };
        var progressInterval = setInterval(simulateProgress, 300);
        setLoading(true);
        function fetchEventsForDate() {
            return __awaiter(this, void 0, void 0, function () {
                var mockTeamStatsRecord_1, eventsData, error_8;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            _d.trys.push([0, 8, 9, 10]);
                            if (!useMockData) return [3 /*break*/, 2];
                            // Use mock events
                            console.log('Using mock events');
                            if (isMounted) {
                                setEvents(MOCK_EVENTS);
                                setScoreboardData(MOCK_SCOREBOARD.games);
                                mockTeamStatsRecord_1 = {};
                                MOCK_TEAM_STATS.forEach(function (stats) {
                                    mockTeamStatsRecord_1[stats.game.id] = stats;
                                });
                                setTeamStatsData(mockTeamStatsRecord_1);
                                setProgress(100);
                            }
                            // Simulate network delay
                            return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, 1000); })];
                        case 1:
                            // Simulate network delay
                            _d.sent();
                            return [3 /*break*/, 7];
                        case 2: return [4 /*yield*/, fetchEventsForDateCached(selectedDate)];
                        case 3:
                            eventsData = _d.sent();
                            if (!isMounted) return [3 /*break*/, 7];
                            setEvents(eventsData);
                            if (!isToday(selectedDate)) return [3 /*break*/, 4];
                            getScoreboardData();
                            return [3 /*break*/, 7];
                        case 4:
                            if (!!isInFuture(selectedDate)) return [3 /*break*/, 6];
                            // Past dates: use event scores if available, fallback to team stats
                            return [4 /*yield*/, handlePastDateScores(eventsData)];
                        case 5:
                            // Past dates: use event scores if available, fallback to team stats
                            _d.sent();
                            return [3 /*break*/, 7];
                        case 6:
                            // For future dates, clear scoreboard data
                            setScoreboardData([]);
                            setTeamStatsData({});
                            _d.label = 7;
                        case 7: return [3 /*break*/, 10];
                        case 8:
                            error_8 = _d.sent();
                            console.error("Error fetching events for ".concat(selectedDate, ":"), error_8);
                            console.error("Error details:", error_8 instanceof Error ? error_8.stack : error_8);
                            // Fallback to mock data on error if not already using it
                            if (!useMockData && isMounted) {
                                console.log('Falling back to mock events due to error');
                            }
                            return [3 /*break*/, 10];
                        case 9:
                            if (isMounted) {
                                clearInterval(progressInterval);
                                setLoading(false);
                                // Preload standings in the background after events load
                                fetchStandings().then(function (data) {
                                    if (isMounted && data)
                                        setStandingsData(data);
                                }).catch(function () { });
                            }
                            return [7 /*endfinally*/];
                        case 10: return [2 /*return*/];
                    }
                });
            });
        }
        fetchEventsForDate();
        return function () {
            isMounted = false;
            clearInterval(progressInterval);
        };
    }, [selectedDate, useMockData]);
    // Helper function to check if a date is today (using shared utility)
    var isToday = function (date) {
        return isDateToday(date);
    };
    // Helper function to check if a date is yesterday
    var isYesterday = function (date) {
        var yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        return date.getDate() === yesterday.getDate() &&
            date.getMonth() === yesterday.getMonth() &&
            date.getFullYear() === yesterday.getFullYear();
    };
    // Helper function to check if a date is in the future
    var isInFuture = function (date) {
        var today = new Date();
        today.setHours(0, 0, 0, 0); // Set to beginning of day for proper comparison
        var compareDate = new Date(date);
        compareDate.setHours(0, 0, 0, 0);
        return compareDate > today;
    };
    // When live game IDs change, fetch team stats for any new live games
    useEffect(function () {
        if (liveGameIds.length > 0 && !loadingScores) {
            // Calculate which live games we haven't fetched team stats for yet
            var unfetchedLiveGameIds = liveGameIds.filter(function (gameId) { return !teamStatsData[gameId]; });
            if (unfetchedLiveGameIds.length > 0) {
                fetchTeamStatsForLiveGames(unfetchedLiveGameIds);
            }
        }
    }, [liveGameIds, loadingScores]);
    // Create enhanced scoreboard data with the most up-to-date scores
    var enhancedScoreboardData = useMemo(function () {
        if (!scoreboardData || scoreboardData.length === 0) {
            return [];
        }
        return scoreboardData.map(function (game) {
            // Only enhance scores for live games that have team stats
            if (liveGameIds.includes(game.game_id) && teamStatsData[game.game_id]) {
                var upToDateScore = getMostUpToDateScore(game, teamStatsData[game.game_id]);
                if (upToDateScore) {
                    // Return a new game object with updated scores
                    return __assign(__assign({}, game), { home_team: __assign(__assign({}, game.home_team), { score: upToDateScore.homeScore }), away_team: __assign(__assign({}, game.away_team), { score: upToDateScore.awayScore }), period: upToDateScore.period, game_clock: upToDateScore.gameClock });
                }
            }
            // If game is not live or no team stats, return the original
            return game;
        });
    }, [scoreboardData, teamStatsData, liveGameIds]);
    // Get games for the connected game's date, ordered by events (same order as EventsList)
    var gamesForConnectedDate = useMemo(function () {
        if (!connectedEvent || !events || events.length === 0) {
            return enhancedScoreboardData;
        }
        // Get the date of the connected event
        var connectedEventDate = new Date(connectedEvent.start_time);
        connectedEventDate.setHours(0, 0, 0, 0);
        // Filter events for the same date as connected event
        var eventsForDate = events.filter(function (event) {
            var eventDate = new Date(event.start_time);
            eventDate.setHours(0, 0, 0, 0);
            return eventDate.getTime() === connectedEventDate.getTime();
        });
        // Add status to events
        var eventsWithStatus = eventsForDate.map(function (event) { return (__assign(__assign({}, event), { status: getEventStatus(event.start_time, event.game_status) })); });
        // Sort events using the same logic as EventsList
        var sortedEventsForDate = sortEvents(eventsWithStatus, favorites);
        // Create a map of game IDs to scoreboard games
        var scoreboardMap = new Map();
        enhancedScoreboardData.forEach(function (game) {
            scoreboardMap.set(game.game_id, game);
        });
        // Order games by sorted events order, and include all games from scoreboardData
        var orderedGames = [];
        var addedGameIds = new Set();
        // First, add games in the order they appear in sorted events (same as EventsList)
        sortedEventsForDate.forEach(function (event) {
            var gameId = event.game_data.game_id;
            var game = scoreboardMap.get(gameId);
            if (game) {
                orderedGames.push(game);
                addedGameIds.add(gameId);
            }
        });
        // Then add any remaining games from scoreboardData that weren't in events
        enhancedScoreboardData.forEach(function (game) {
            if (!addedGameIds.has(game.game_id)) {
                orderedGames.push(game);
            }
        });
        return orderedGames;
    }, [connectedEvent, events, enhancedScoreboardData, favorites]);
    // Get events for the connected game's date (sorted same as EventsList)
    var eventsForConnectedDate = useMemo(function () {
        if (!connectedEvent || !events || events.length === 0) {
            return events;
        }
        // Get the date of the connected event
        var connectedEventDate = new Date(connectedEvent.start_time);
        connectedEventDate.setHours(0, 0, 0, 0);
        // Filter events for the same date as connected event
        var eventsForDate = events.filter(function (event) {
            var eventDate = new Date(event.start_time);
            eventDate.setHours(0, 0, 0, 0);
            return eventDate.getTime() === connectedEventDate.getTime();
        });
        // Add status to events
        var eventsWithStatus = eventsForDate.map(function (event) { return (__assign(__assign({}, event), { status: getEventStatus(event.start_time, event.game_status) })); });
        // Sort events using the same logic as EventsList
        return sortEvents(eventsWithStatus, favorites);
    }, [connectedEvent, events, favorites]);
    // Get selected date for connected game
    var connectedGameDate = useMemo(function () {
        if (!connectedEvent) {
            return selectedDate;
        }
        return new Date(connectedEvent.start_time);
    }, [connectedEvent, selectedDate]);
    var handleDateChange = function (date) {
        setSelectedDate(date);
    };
    // Handle disconnecting from side panel game mode
    var handleDisconnect = function () { return __awaiter(_this, void 0, void 0, function () {
        return __generator(this, function (_d) {
            if (connectedGameId && connectedEvent) {
                // Track disconnect event
                analytics.track('side_panel_disconnect', {
                    game_id: connectedGameId,
                    home_team: connectedEvent.game_data.team.home.team_abbreviation,
                    away_team: connectedEvent.game_data.team.away.team_abbreviation,
                });
                // Send unsubscribe message to background
                chrome.runtime.sendMessage({
                    action: 'unsubscribe',
                    gameId: connectedGameId,
                    reason: 'user_disconnect_from_side_panel'
                });
                // Reset side panel game mode state
                setSidePanelGameMode(false);
                setConnectedGameId(null);
                setConnectedEvent(null);
                setConnectedBoxscore(null);
                setConnectedPlayByPlay(null);
                setConnectedScoreboard(null);
                setConnectedTeamStats(null);
                setConnectedAwayAdvancedStats(null);
                setConnectedHomeAdvancedStats(null);
                setConnectedAwayRoster(null);
                setConnectedHomeRoster(null);
                setPreSelectedPlayerId(null);
            }
            return [2 /*return*/];
        });
    }); };
    // Update renderContent to pass selectedDate to EventsList
    var renderContentWithDate = function () {
        // If still checking content script status
        if (contentScriptReady === null) {
            return (React.createElement("div", { className: "flex flex-col items-center justify-center h-full space-y-4" },
                React.createElement("p", { className: "text-sm text-gray-400" }, "Connecting to page..."),
                React.createElement(Progress, { value: 25, className: "w-3/4" })));
        }
        // Always show events, but pass the content script ready state
        // so EventsList can handle displaying messages appropriately
        return (React.createElement(React.Fragment, null, loading ? (React.createElement("div", { className: "flex items-center justify-center h-full" },
            React.createElement(Progress, { value: progress, className: "w-3/4" }))) : (React.createElement(EventsList, { events: events, contentScriptReady: contentScriptReady, scoreboardData: enhancedScoreboardData, selectedDate: selectedDate, loadingScores: loadingScores, isAllStarBreak: isAllStarBreak }))));
    };
    usePendingGameAutoConnect({ loading: loading, events: events, sidePanelGameMode: sidePanelGameMode });
    // No navigation state needed for main screen as it uses the dedicated SidePanelGame navigation
    // Create functions to manage the feedback sheet
    var openFeedbackSheet = function () {
        setShowFeedbackSheet(true);
        userEventTracker.track('feedback_form_open', {
            source: 'side_panel',
            is_guest: true,
        });
    };
    var closeFeedbackSheet = function () {
        setShowFeedbackSheet(false);
    };
    // Create the feedback context value
    var feedbackContextValue = {
        isOpen: showFeedbackSheet,
        openFeedbackSheet: openFeedbackSheet,
        closeFeedbackSheet: closeFeedbackSheet,
    };
    return (React.createElement(FeedbackContext.Provider, { value: feedbackContextValue },
        React.createElement("div", { id: "sidepanel-content-container", className: "w-full h-full bg-black text-gray-300 flex flex-col" },
            sidePanelGameMode && connectedEvent && connectedGameId ? (
            // Render side panel game view
            sidePanelLoading ? (React.createElement("div", { className: "flex flex-col items-center justify-center h-full space-y-4" },
                React.createElement("p", { className: "text-sm text-gray-400" }, "Loading game data..."),
                React.createElement(Progress, { value: 65, className: "w-3/4" }))) : (React.createElement(SidePanelGame, { event: connectedEvent, scoreboard: connectedScoreboard || enhancedScoreboardData.find(function (game) { return String(game.game_id) === String(connectedGameId); }), teamStats: connectedTeamStats || teamStatsData[connectedGameId] || undefined, boxscore: connectedBoxscore !== null && connectedBoxscore !== void 0 ? connectedBoxscore : undefined, playByPlay: connectedPlayByPlay !== null && connectedPlayByPlay !== void 0 ? connectedPlayByPlay : undefined, awayAdvancedStats: connectedAwayAdvancedStats, homeAdvancedStats: connectedHomeAdvancedStats, awayRoster: connectedAwayRoster, homeRoster: connectedHomeRoster, gameId: connectedGameId, onDisconnect: handleDisconnect, onPlayByPlayUpdate: function (updatedPlayByPlay) {
                    console.log("SidePanel received play-by-play update with ".concat(updatedPlayByPlay.actions.length, " plays"));
                    setConnectedPlayByPlay(updatedPlayByPlay);
                }, gamesForDate: gamesForConnectedDate, events: eventsForConnectedDate, selectedDate: connectedGameDate, preSelectedPlayerId: preSelectedPlayerId }))) : (
            // Render standard event list view
            React.createElement(React.Fragment, null,
                showLiveBanner && priorityLiveGame && (React.createElement("div", { className: "fixed top-0 left-0 right-0 z-50" },
                    React.createElement(LiveGameBanner, { event: priorityLiveGame, onConnect: handleBannerConnect, onDismiss: handleBannerDismiss }))),
                React.createElement(Header, { selectedDate: selectedDate, onDateChange: handleDateChange, availableDates: availableDates, topOffset: showLiveBanner, activeTab: activeTab, onTabChange: setActiveTab }),
                React.createElement("div", { className: "flex-1 overflow-y-auto ".concat(activeTab === 'games'
                        ? (showLiveBanner ? 'mt-[120px] max-[280px]:mt-[100px]' : 'mt-20 max-[280px]:mt-16')
                        : (showLiveBanner ? 'mt-[88px] max-[280px]:mt-[76px]' : 'mt-12 max-[280px]:mt-10')) }, activeTab === 'games' ? renderContentWithDate() : activeTab === 'upcoming' ? (loadingUpcoming ? (React.createElement("div", { className: "flex items-center justify-center h-40" },
                    React.createElement(Progress, { value: 50, className: "w-3/4" }))) : (React.createElement(UpcomingGamesList, { events: upcomingEvents, fetchedAt: upcomingFetchedAt }))) : (loadingStandings || !standingsData ? (React.createElement("div", { className: "flex items-center justify-center h-40" },
                React.createElement(Progress, { value: 50, className: "w-3/4" }))) : (React.createElement(Standings, { standings: standingsData })))))),
            React.createElement(FeedbackSheet, { isOpen: showFeedbackSheet, onClose: closeFeedbackSheet }))));
}
_a = SidePanel;
$RefreshReg$(_a, "SidePanel");
_c(SidePanel, "kuK+uS+kZ6FmpBofmIawmppBYuo=", false, function () { return [useLiveGameBanner, usePendingGameAutoConnect]; });
