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
import { useEffect, useRef } from 'react';
import { storageUtils } from '../lib/utils';
/**
 * Type guard to validate if data is an array of Event objects
 */
function isEventArray(data) {
    if (!Array.isArray(data))
        return false;
    // Check first item has expected Event properties (lightweight validation)
    if (data.length === 0)
        return true;
    var first = data[0];
    return typeof first === 'object' && first !== null && '_id' in first;
}
/**
 * Hook to auto-connect to a game when sidepanel opens from a notification click.
 *
 * When a user clicks a content notification, the gameId is stored in storage.
 * This hook checks for that pending gameId and connects without an account requirement.
 */
export function usePendingGameAutoConnect(_b) {
    var _this = this;
    var loading = _b.loading, events = _b.events, sidePanelGameMode = _b.sidePanelGameMode;
    _a();
    // Track if auto-connect was already attempted to prevent race conditions
    var autoConnectAttemptedRef = useRef(false);
    useEffect(function () {
        var checkPendingGame = function () { return __awaiter(_this, void 0, void 0, function () {
            var pendingGameId, event, cachedEventsData;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        // Skip if already in side panel game mode
                        if (sidePanelGameMode)
                            return [2 /*return*/];
                        // Skip if auto-connect was already attempted this session
                        if (autoConnectAttemptedRef.current)
                            return [2 /*return*/];
                        return [4 /*yield*/, storageUtils.get('pendingGameId')];
                    case 1:
                        pendingGameId = _c.sent();
                        if (!pendingGameId)
                            return [2 /*return*/];
                        // Mark auto-connect as attempted to prevent race conditions on rapid state changes
                        autoConnectAttemptedRef.current = true;
                        // Clear the pending game ID immediately to prevent re-triggering
                        return [4 /*yield*/, storageUtils.remove('pendingGameId')];
                    case 2:
                        // Clear the pending game ID immediately to prevent re-triggering
                        _c.sent();
                        console.log('[usePendingGameAutoConnect] Found pendingGameId:', pendingGameId);
                        event = events.find(function (e) { var _b; return ((_b = e.game_data) === null || _b === void 0 ? void 0 : _b.game_id) === pendingGameId || e._id === pendingGameId; });
                        if (!!event) return [3 /*break*/, 4];
                        return [4 /*yield*/, storageUtils.get('cachedEvents')];
                    case 3:
                        cachedEventsData = _c.sent();
                        if (isEventArray(cachedEventsData)) {
                            event = cachedEventsData.find(function (e) { var _b; return ((_b = e.game_data) === null || _b === void 0 ? void 0 : _b.game_id) === pendingGameId || e._id === pendingGameId; });
                        }
                        _c.label = 4;
                    case 4:
                        if (!event) {
                            console.log('[usePendingGameAutoConnect] Could not find event for pendingGameId:', pendingGameId);
                            return [2 /*return*/];
                        }
                        console.log('[usePendingGameAutoConnect] Auto-connecting to game from notification:', pendingGameId);
                        // Send side_panel_mode message to background to trigger connection
                        chrome.runtime.sendMessage({
                            action: 'side_panel_mode',
                            event: event,
                            gameId: ((_b = event.game_data) === null || _b === void 0 ? void 0 : _b.game_id) || pendingGameId,
                        });
                        return [2 /*return*/];
                }
            });
        }); };
        // Only check when events are loaded (not loading) and we know auth state
        if (!loading) {
            checkPendingGame();
        }
    }, [loading, events, sidePanelGameMode]);
}
_a(usePendingGameAutoConnect, "LX5FIWELLuoKnyWWkl8MHJ5nGkU=");
