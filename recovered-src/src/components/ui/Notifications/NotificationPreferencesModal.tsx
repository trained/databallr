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
import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Bell, X } from 'lucide-react';
import { NotificationToggles } from './NotificationToggles';
import { storageUtils } from '../../../lib/utils';
import userEventTracker from '../../../lib/userEventTracker';
var STORAGE_KEY = 'notificationPreferences';
var DEFAULT_PREFERENCES = {
    showCloseGameAlerts: true,
    showGameStartingAlerts: true,
    showPerformanceAlerts: true,
    closeGameAlertsFavoritesOnly: false,
    gameStartingAlertsFavoritesOnly: false,
    performanceAlertsFavoritesOnly: false,
};
export function NotificationPreferencesModal(_c) {
    var _this = this;
    var isOpen = _c.isOpen, onClose = _c.onClose, title = _c.title, subtitle = _c.subtitle, primaryActionLabel = _c.primaryActionLabel, onPrimaryAction = _c.onPrimaryAction, onEscape = _c.onEscape, _f = _c.showCloseButton, showCloseButton = _f === void 0 ? true : _f, _g = _c.closeOnBackdropClick, closeOnBackdropClick = _g === void 0 ? true : _g, footerNote = _c.footerNote, toggleEventName = _c.toggleEventName, buildToggleEventPayload = _c.buildToggleEventPayload;
    _b();
    var _k = useState(DEFAULT_PREFERENCES), preferences = _k[0], setPreferences = _k[1];
    useEffect(function () {
        if (!isOpen)
            return;
        var loadPrefs = function () { return __awaiter(_this, void 0, void 0, function () {
            var stored;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, storageUtils.get(STORAGE_KEY)];
                    case 1:
                        stored = _c.sent();
                        if (stored) {
                            setPreferences(stored);
                        }
                        return [2 /*return*/];
                }
            });
        }); };
        loadPrefs();
    }, [isOpen]);
    var handleToggle = useCallback(function (key, value) { return __awaiter(_this, void 0, void 0, function () {
        var updated;
        var _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    updated = __assign(__assign({}, preferences), (_c = {}, _c[key] = value, _c));
                    setPreferences(updated);
                    return [4 /*yield*/, storageUtils.set(STORAGE_KEY, updated)];
                case 1:
                    _d.sent();
                    userEventTracker.track(toggleEventName, buildToggleEventPayload
                        ? buildToggleEventPayload(key, value, updated)
                        : { setting: key, enabled: value });
                    return [2 /*return*/];
            }
        });
    }); }, [preferences, toggleEventName, buildToggleEventPayload]);
    useEffect(function () {
        if (!isOpen)
            return;
        var handleEscape = function (e) {
            if (e.key !== 'Escape')
                return;
            if (onEscape) {
                void onEscape(preferences);
                return;
            }
            onClose();
        };
        document.addEventListener('keydown', handleEscape);
        return function () { return document.removeEventListener('keydown', handleEscape); };
    }, [isOpen, onClose, onEscape, preferences]);
    if (!isOpen)
        return null;
    var modalContent = (React.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm", onClick: function (e) {
            if (closeOnBackdropClick && e.target === e.currentTarget) {
                onClose();
            }
        } },
        React.createElement("div", { className: "w-[95%] max-w-md mx-4 overflow-hidden rounded-2xl border border-gray-700/80 bg-black/95 shadow-[0_18px_45px_rgba(0,0,0,0.55)]" },
            React.createElement("div", { className: "border-b border-gray-700/70 px-5 pt-5 pb-4" },
                React.createElement("div", { className: "mb-3 flex items-start justify-between gap-3" },
                    React.createElement("div", { className: "inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1" },
                        React.createElement(Bell, { className: "h-3.5 w-3.5 text-blue-400" }),
                        React.createElement("span", { className: "text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-300" }, "Notifications")),
                    showCloseButton && (React.createElement("button", { onClick: onClose, className: "text-gray-400 hover:text-gray-200 transition-colors", "aria-label": "Close" },
                        React.createElement(X, { className: "w-5 h-5" })))),
                React.createElement("div", { className: "space-y-1" },
                    React.createElement("h2", { className: "text-lg font-semibold text-gray-100" }, title),
                    React.createElement("p", { className: "text-sm text-gray-300" }, subtitle))),
            React.createElement("div", { className: "px-4 py-3" },
                React.createElement("div", { className: "rounded-xl border border-gray-800 bg-gray-950/70 p-2" },
                    React.createElement(NotificationToggles, { preferences: preferences, onToggle: handleToggle, showFavoritesOnly: false }))),
            React.createElement("div", { className: "px-5 pb-5 pt-2" },
                React.createElement("button", { onClick: function () { return void onPrimaryAction(preferences); }, className: "w-full rounded-lg bg-gradient-to-r from-[#4F5BFF] to-[#161EC6] py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:shadow-[0_0_14px_rgba(79,91,255,0.45)]" }, primaryActionLabel),
                footerNote && (React.createElement("p", { className: "mt-2 text-center text-[11px] text-gray-400" }, footerNote))))));
    return createPortal(modalContent, document.body);
}
_a = NotificationPreferencesModal;
$RefreshReg$(_a, "NotificationPreferencesModal");
_b(NotificationPreferencesModal, "ILcrCLzhE/wppyVYug3LaCGusng=", false, function () { return [useAuth]; });
