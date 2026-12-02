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
var _a, _b, _c, _d;
var _e, _f, _g;
_e = $RefreshSig$();
_f = $RefreshSig$();
_g = $RefreshSig$();
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { TopPerformerCard } from './TopPerformerCard';
import { CompactPerformerRow } from './CompactPerformerRow';
import { GameStatus } from '@/types/event';
import { storageUtils } from '@/lib/utils';
import userEventTracker from '@/lib/userEventTracker';
var STORAGE_KEY = 'topPerformersExpanded';
var MAX_PERFORMERS = 5;
var SCORE_BREAKPOINT = 340;
/**
 * Skeleton for the hero card
 */
export var HeroCardSkeleton = function () { return (React.createElement("div", { className: "relative bg-gray-900/40 rounded-lg p-3 border border-transparent overflow-hidden max-w-md mx-auto animate-pulse" },
    React.createElement("div", { className: "flex gap-3" },
        React.createElement("div", { className: "relative flex-shrink-0 w-20" },
            React.createElement("div", { className: "w-20 h-20 rounded bg-gray-700/50" }),
            React.createElement("div", { className: "absolute -bottom-1 -left-1 w-8 h-8 rounded-full bg-gray-700/50" })),
        React.createElement("div", { className: "flex-1 min-w-0 flex flex-col justify-center gap-2" },
            React.createElement("div", { className: "h-5 w-32 bg-gray-700/50 rounded" }),
            React.createElement("div", { className: "h-3 w-20 bg-gray-700/50 rounded" }),
            React.createElement("div", { className: "h-4 w-28 bg-gray-700/50 rounded" }))),
    React.createElement("div", { className: "flex mt-3 pt-3 border-t border-gray-800/50" },
        React.createElement("div", { className: "flex-1 text-center space-y-1" },
            React.createElement("div", { className: "h-3 w-8 mx-auto bg-gray-700/50 rounded" }),
            React.createElement("div", { className: "h-7 w-10 mx-auto bg-gray-700/50 rounded" })),
        React.createElement("div", { className: "flex-1 text-center border-x border-gray-700/50 space-y-1" },
            React.createElement("div", { className: "h-3 w-8 mx-auto bg-gray-700/50 rounded" }),
            React.createElement("div", { className: "h-7 w-10 mx-auto bg-gray-700/50 rounded" })),
        React.createElement("div", { className: "flex-1 text-center space-y-1" },
            React.createElement("div", { className: "h-3 w-8 mx-auto bg-gray-700/50 rounded" }),
            React.createElement("div", { className: "h-7 w-10 mx-auto bg-gray-700/50 rounded" }))),
    React.createElement("div", { className: "mt-3 h-9 w-full bg-gray-700/50 rounded-lg" }))); };
_a = HeroCardSkeleton;
$RefreshReg$(_a, "HeroCardSkeleton");
/**
 * Skeleton for compact performer row
 */
export var CompactRowSkeleton = function () { return (React.createElement("div", { className: "max-w-md mx-auto w-full h-11 px-3 rounded-lg border border-gray-700/30 bg-gray-900/40 flex items-center gap-2 animate-pulse" },
    React.createElement("div", { className: "w-8 h-8 rounded bg-gray-700/50 flex-shrink-0" }),
    React.createElement("div", { className: "flex-1 h-4 bg-gray-700/50 rounded" }),
    React.createElement("div", { className: "w-16 h-4 bg-gray-700/50 rounded flex-shrink-0" }),
    React.createElement("div", { className: "w-14 h-4 bg-gray-700/50 rounded flex-shrink-0" }),
    React.createElement("div", { className: "w-7 h-7 rounded-md bg-gray-700/50 flex-shrink-0" }))); };
_b = CompactRowSkeleton;
$RefreshReg$(_b, "CompactRowSkeleton");
/**
 * Full skeleton for the section
 */
var TopPerformersSkeleton = function (_h) {
    var _j = _h.title, title = _j === void 0 ? "Top Performances" : _j;
    return (React.createElement("div", { className: "mb-4" },
        React.createElement("div", { className: "w-full flex items-center justify-between py-2 px-1" },
            React.createElement("span", { className: "text-white text-xs font-semibold uppercase tracking-wider" }, title),
            React.createElement(ChevronDown, { size: 16, className: "text-gray-400 rotate-180" })),
        React.createElement("div", { className: "mt-2 space-y-3" },
            React.createElement(HeroCardSkeleton, null),
            React.createElement("div", { className: "space-y-1.5" },
                React.createElement(CompactRowSkeleton, null),
                React.createElement(CompactRowSkeleton, null),
                React.createElement(CompactRowSkeleton, null)))));
};
_c = TopPerformersSkeleton;
$RefreshReg$(_c, "TopPerformersSkeleton");
/**
 * Calculate game score for ranking performers
 * Formula: (1.4 × PTS) + (1.0 × REB) + (1.2 × AST)
 */
function calculateGameScore(pts, reb, ast) {
    return (1.4 * pts) + (1.0 * reb) + (1.2 * ast);
}
/**
 * Extract and rank top performers from events
 */
function extractTopPerformers(events, limit) {
    var _h, _j;
    if (limit === void 0) { limit = MAX_PERFORMERS; }
    var performers = [];
    var _loop_1 = function (event) {
        var gameId = event.game_data.game_id;
        var _k = event.game_data.team, homeTeam = _k.home, awayTeam = _k.away;
        var homeScore = (_h = event.home_score) !== null && _h !== void 0 ? _h : 0;
        var awayScore = (_j = event.away_score) !== null && _j !== void 0 ? _j : 0;
        // Helper to create performer data
        var createPerformerData = function (performer, isHome) { return ({
            playerId: performer.player_id,
            playerName: performer.name,
            teamId: isHome ? homeTeam.team_id : awayTeam.team_id,
            teamTricode: isHome ? homeTeam.team_abbreviation : awayTeam.team_abbreviation,
            jerseyNumber: performer.jersey_num,
            position: performer.position,
            pts: performer.points,
            reb: performer.rebounds,
            ast: performer.assists,
            gameId: gameId,
            teamScore: isHome ? homeScore : awayScore,
            opponentScore: isHome ? awayScore : homeScore,
            opponentTeamId: isHome ? awayTeam.team_id : homeTeam.team_id,
            opponentTricode: isHome ? awayTeam.team_abbreviation : homeTeam.team_abbreviation,
            isHomeTeam: isHome,
        }); };
        if (event.home_top_performer) {
            performers.push(createPerformerData(event.home_top_performer, true));
        }
        if (event.away_top_performer) {
            performers.push(createPerformerData(event.away_top_performer, false));
        }
    };
    for (var _i = 0, events_1 = events; _i < events_1.length; _i++) {
        var event = events_1[_i];
        _loop_1(event);
    }
    return performers
        .sort(function (a, b) { return calculateGameScore(b.pts, b.reb, b.ast) - calculateGameScore(a.pts, a.reb, a.ast); })
        .slice(0, limit);
}
/**
 * Custom hook for persisted expand/collapse state
 */
function usePersistedExpanded(storageKey, defaultValue) {
    var _this = this;
    if (defaultValue === void 0) { defaultValue = true; }
    _e();
    var _h = useState(defaultValue), isExpanded = _h[0], setIsExpanded = _h[1];
    var _j = useState(false), isInitialized = _j[0], setIsInitialized = _j[1];
    useEffect(function () {
        var load = function () { return __awaiter(_this, void 0, void 0, function () {
            var stored;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0: return [4 /*yield*/, storageUtils.get(storageKey)];
                    case 1:
                        stored = _h.sent();
                        if (stored !== null) {
                            setIsExpanded(stored);
                        }
                        setIsInitialized(true);
                        return [2 /*return*/];
                }
            });
        }); };
        load();
    }, [storageKey]);
    useEffect(function () {
        if (isInitialized) {
            storageUtils.set(storageKey, isExpanded);
        }
    }, [storageKey, isExpanded, isInitialized]);
    return [isExpanded, setIsExpanded, isInitialized];
}
_e(usePersistedExpanded, "GtTy4/1TWOLVZE/dWMsZNqZfYSo=");
/**
 * Custom hook for container width using ResizeObserver
 */
function useContainerWidth(ref) {
    _f();
    var _h = useState(0), width = _h[0], setWidth = _h[1];
    useEffect(function () {
        var el = ref.current;
        if (!el)
            return;
        var observer = new ResizeObserver(function (entries) {
            setWidth(entries[0].contentRect.width);
        });
        observer.observe(el);
        return function () { return observer.disconnect(); };
    }, []);
    return width;
}
_f(useContainerWidth, "4/nr7/glcmtQpNPa3y1HsyGlpKw=");
export var TopPerformersSection = function (_h) {
    var todayEvents = _h.todayEvents, performerEvents = _h.performerEvents, sectionTitle = _h.sectionTitle, onPlay = _h.onPlay, _j = _h.isLoading, isLoading = _j === void 0 ? false : _j, _k = _h.isViewingToday, isViewingToday = _k === void 0 ? true : _k;
    _g();
    var _l = usePersistedExpanded(STORAGE_KEY), isExpanded = _l[0], setIsExpanded = _l[1], isInitialized = _l[2];
    var _m = useState(0), selectedIndex = _m[0], setSelectedIndex = _m[1];
    var containerRef = useRef(null);
    var containerWidth = useContainerWidth(containerRef);
    // Extract top performers
    var topPerformers = useMemo(function () { return extractTopPerformers(performerEvents); }, [performerEvents]);
    // Reset selection when performers change
    useEffect(function () {
        setSelectedIndex(0);
    }, [topPerformers]);
    // Find event for a gameId
    var findEventForGame = function (gameId) {
        return performerEvents.find(function (e) { return e.game_data.game_id === gameId; });
    };
    // Handlers
    var handleSectionToggle = function () {
        var newState = !isExpanded;
        setIsExpanded(newState);
        userEventTracker.track(newState ? 'top_performers_expand' : 'top_performers_collapse', {
            source: 'top_performers_section',
        });
    };
    var handlePlay = function (gameId, playerId) {
        console.log('[TopPerformersSection] handlePlay - gameId:', gameId, 'playerId:', playerId);
        var event = findEventForGame(gameId);
        if (event) {
            console.log('[TopPerformersSection] Found event, calling onPlay with playerId:', playerId);
            onPlay(gameId, event, playerId);
        }
    };
    var handleSelect = function (index) {
        setSelectedIndex(index);
    };
    // When viewing today, hide section if there are live/finished games
    if (isViewingToday) {
        var hasActiveTodayGames = todayEvents.some(function (event) { return event.game_status === GameStatus.LIVE || event.game_status === GameStatus.FINISHED; });
        if (hasActiveTodayGames) {
            return null;
        }
    }
    // Show skeleton while loading or initializing (but only if section should be visible)
    if (isLoading || !isInitialized) {
        return React.createElement(TopPerformersSkeleton, { title: sectionTitle });
    }
    // Don't render if no performers after loading
    if (topPerformers.length === 0) {
        return null;
    }
    var selectedPerformer = topPerformers[selectedIndex] || topPerformers[0];
    var showScore = containerWidth >= SCORE_BREAKPOINT || containerWidth === 0;
    return (React.createElement("div", { className: "mb-4", ref: containerRef },
        React.createElement("button", { onClick: handleSectionToggle, className: "w-full flex items-center justify-between py-2 px-1 group" },
            React.createElement("span", { className: "text-white text-xs font-semibold uppercase tracking-wider" }, sectionTitle),
            React.createElement(ChevronDown, { size: 16, className: "text-gray-400 group-hover:text-white transition-all duration-200 ".concat(isExpanded ? 'rotate-180' : '') })),
        isExpanded && (React.createElement("div", { className: "mt-2 space-y-3" },
            React.createElement(TopPerformerCard, { performer: selectedPerformer, onPlay: handlePlay }),
            topPerformers.length > 0 && (React.createElement("div", { className: "space-y-1.5" }, topPerformers.map(function (performer, index) { return (React.createElement(CompactPerformerRow, { key: "".concat(performer.gameId, "-").concat(performer.playerId), performer: performer, isSelected: index === selectedIndex, onSelect: function () { return handleSelect(index); }, onPlay: function () { return handlePlay(performer.gameId, performer.playerId); }, showScore: showScore })); })))))));
};
_d = TopPerformersSection;
$RefreshReg$(_d, "TopPerformersSection");
_g(TopPerformersSection, "AUcQwY4EnIWoLx4piVIbp9PiEqc=", false, function () { return [usePersistedExpanded, useContainerWidth]; });
