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
_a = $RefreshSig$();
import { useState, useEffect, useMemo } from 'react';
import { getEventStatus } from '../lib/eventStatus';
import { getGameScoreData } from '../lib/eventDataUtils';
import { selectPriorityLiveGame, isBannerDismissed, dismissBanner } from '../lib/liveGamePriority';
import { isFeatureEnabled } from '../lib/featureFlags';
import userEventTracker from '../lib/userEventTracker';
export function useLiveGameBanner(events, favorites, scoreboardData) {
    var _this = this;
    var _b;
    if (scoreboardData === void 0) { scoreboardData = []; }
    _a();
    var _c = useState({
        featureEnabled: false,
        dismissedGameId: null,
        hasChecked: false,
        checkedGameId: null,
    }), bannerState = _c[0], setBannerState = _c[1];
    // Get live events with status and merged scoreboard data
    var liveEvents = useMemo(function () {
        if (!events || events.length === 0) {
            return [];
        }
        var live = events.filter(function (event) { return getEventStatus(event.start_time, event.game_status) === 'live'; });
        return live
            .map(function (event) {
            var _b, _c, _d, _e;
            var eventWithStatus = __assign(__assign({}, event), { status: 'live' });
            // Merge with scoreboard data for accurate live scores
            var scoreboard = scoreboardData.find(function (g) { return g.game_id === event.game_data.game_id; });
            var scoreData = getGameScoreData(eventWithStatus, scoreboard);
            return __assign(__assign({}, eventWithStatus), { home_score: (_b = scoreData.homeScore) !== null && _b !== void 0 ? _b : eventWithStatus.home_score, away_score: (_c = scoreData.awayScore) !== null && _c !== void 0 ? _c : eventWithStatus.away_score, period: (_d = scoreData.period) !== null && _d !== void 0 ? _d : eventWithStatus.period, game_clock: (_e = scoreData.gameClock) !== null && _e !== void 0 ? _e : eventWithStatus.game_clock });
        });
    }, [events, scoreboardData]);
    // Select priority live game
    var priorityGame = useMemo(function () {
        return selectPriorityLiveGame(liveEvents, favorites);
    }, [liveEvents, favorites]);
    // Check feature flag and dismiss status together to avoid multiple re-renders
    useEffect(function () {
        var _b;
        var cancelled = false;
        // Capture gameId at effect start to prevent race conditions
        var currentGameId = (_b = priorityGame === null || priorityGame === void 0 ? void 0 : priorityGame.game_data.game_id) !== null && _b !== void 0 ? _b : null;
        var checkBannerState = function () { return __awaiter(_this, void 0, void 0, function () {
            var _b, enabled, isDismissed;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            isFeatureEnabled('live_game_banner'),
                            currentGameId ? isBannerDismissed(currentGameId) : Promise.resolve(false),
                        ])];
                    case 1:
                        _b = _c.sent(), enabled = _b[0], isDismissed = _b[1];
                        if (!cancelled) {
                            setBannerState({
                                featureEnabled: enabled,
                                dismissedGameId: isDismissed && currentGameId ? currentGameId : null,
                                hasChecked: true,
                                checkedGameId: currentGameId,
                            });
                        }
                        return [2 /*return*/];
                }
            });
        }); };
        checkBannerState();
        return function () {
            cancelled = true;
        };
    }, [priorityGame]);
    // Don't show banner until we've checked dismiss status for the CURRENT priorityGame
    var currentGameId = (_b = priorityGame === null || priorityGame === void 0 ? void 0 : priorityGame.game_data.game_id) !== null && _b !== void 0 ? _b : null;
    var showBanner = bannerState.featureEnabled &&
        bannerState.hasChecked &&
        bannerState.checkedGameId === currentGameId && // Ensure check was for current game
        !!(priorityGame && bannerState.dismissedGameId !== currentGameId);
    var handleConnect = function () {
        if (!priorityGame)
            return;
        var gameId = priorityGame.game_data.game_id;
        try {
            chrome.runtime.sendMessage({ action: 'side_panel_mode', event: priorityGame, gameId: gameId }, function (response) {
                if (chrome.runtime.lastError) {
                    console.error('[LiveGameBanner] Message error:', chrome.runtime.lastError.message);
                }
            });
        }
        catch (error) {
            console.error('[LiveGameBanner] Failed to send connect message:', error);
        }
        userEventTracker.trackButtonClick('live_banner_connect', {
            game_id: gameId,
            home_team: priorityGame.game_data.team.home.team_abbreviation,
            away_team: priorityGame.game_data.team.away.team_abbreviation,
        });
    };
    var handleDismiss = function () { return __awaiter(_this, void 0, void 0, function () {
        var gameId;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    if (!priorityGame)
                        return [2 /*return*/];
                    gameId = priorityGame.game_data.game_id;
                    return [4 /*yield*/, dismissBanner(gameId)];
                case 1:
                    _b.sent();
                    setBannerState(function (prev) { return (__assign(__assign({}, prev), { dismissedGameId: gameId, checkedGameId: gameId })); });
                    userEventTracker.track('live_banner_dismissed', {
                        game_id: gameId,
                        home_team: priorityGame.game_data.team.home.team_abbreviation,
                        away_team: priorityGame.game_data.team.away.team_abbreviation,
                    });
                    return [2 /*return*/];
            }
        });
    }); };
    return {
        showBanner: showBanner,
        priorityGame: priorityGame,
        handleConnect: handleConnect,
        handleDismiss: handleDismiss,
    };
}
_a(useLiveGameBanner, "z+3ctAlZ04PT7UHoQQASwYRCSBg=");
