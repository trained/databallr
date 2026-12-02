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
import React, { useEffect, useCallback } from 'react';
import { NotificationPreferencesModal } from './NotificationPreferencesModal';
import { storageUtils } from '../../../lib/utils';
import userEventTracker from '../../../lib/userEventTracker';
var STORAGE_KEY = 'notificationPreferences';
var PROMPT_SEEN_KEY = 'hasSeenNotificationPrompt';
export function NotificationPromptModal(_c) {
    var _this = this;
    var isOpen = _c.isOpen, onClose = _c.onClose;
    _b();
    useEffect(function () {
        if (!isOpen)
            return;
        userEventTracker.track('notification_prompt_view', { source: 'auto_prompt' });
    }, [isOpen]);
    var handleComplete = useCallback(function (preferences, source) { return __awaiter(_this, void 0, void 0, function () {
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0: return [4 /*yield*/, storageUtils.set(STORAGE_KEY, preferences)];
                case 1:
                    _c.sent();
                    return [4 /*yield*/, storageUtils.set(PROMPT_SEEN_KEY, true)];
                case 2:
                    _c.sent();
                    userEventTracker.track('notification_prompt_completed', {
                        preferences: preferences,
                        source: source,
                    });
                    onClose();
                    return [2 /*return*/];
            }
        });
    }); }, [onClose]);
    return (React.createElement(NotificationPreferencesModal, { isOpen: isOpen, onClose: onClose, title: "Stay in the Game", subtitle: "Choose which game moments should notify you.", primaryActionLabel: "Continue", onPrimaryAction: function (preferences) { return handleComplete(preferences, 'continue_button'); }, onEscape: function (preferences) { return handleComplete(preferences, 'escape_key'); }, showCloseButton: false, closeOnBackdropClick: false, showHeaderFavoritesHint: true, footerNote: "You can update these anytime from settings.", toggleEventName: "notification_prompt_toggle_changed", buildToggleEventPayload: function (key, value) { return ({
            setting: key,
            enabled: value,
        }); } }));
}
_a = NotificationPromptModal;
$RefreshReg$(_a, "NotificationPromptModal");
_b(NotificationPromptModal, "wg9SeYPqXSRNVzDBLvH0hK9Moc8=");
