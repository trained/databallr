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
// src/components/ui/Auth/UserMenu.tsx
import React, { useState, useRef, useEffect } from 'react';
import { signOut } from '../../../lib/auth';
import { cn, storageUtils } from '../../../lib/utils';
import { User as UserIcon } from 'lucide-react';
import userEventTracker from '../../../lib/userEventTracker';
import { FeedbackContext } from '../../../pages/SidePanel/SidePanel';
import { GuestMenuContent } from './GuestMenuContent';
import { AuthenticatedMenuContent } from './AuthenticatedMenuContent';
import { ZoomModal } from '../ZoomModal';
import { NotificationSettingsModal } from '../Notifications/NotificationSettingsModal';
export function UserMenu(props) {
    var _this = this;
    _b();
    var _c = useState(false), isOpen = _c[0], setIsOpen = _c[1];
    var _d = useState(false), isZoomModalOpen = _d[0], setIsZoomModalOpen = _d[1];
    var _e = useState(false), isNotificationSettingsOpen = _e[0], setIsNotificationSettingsOpen = _e[1];
    // Zoom level for the SidePanel UI. Defaults to 1 (100%).
    // We persist this to chrome.storage.local so it survives panel reloads.
    var _f = useState(1), zoom = _f[0], setZoom = _f[1];
    var menuRef = useRef(null);
    var openFeedbackSheet = React.useContext(FeedbackContext).openFeedbackSheet;
    var isGuest = props.variant === 'guest';
    var user = props.variant === 'user' ? props.user : undefined;
    // Load saved zoom on mount
    useEffect(function () {
        var mounted = true;
        (function () { return __awaiter(_this, void 0, void 0, function () {
            var saved, level;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, storageUtils.get('sidepanel_zoom')];
                    case 1:
                        saved = _c.sent();
                        level = typeof saved === 'number' ? saved : 1;
                        if (mounted) {
                            setZoom(level);
                            applyZoom(level);
                        }
                        return [2 /*return*/];
                }
            });
        }); })();
        return function () {
            mounted = false;
        };
    }, []);
    var zoomIn = function () { return __awaiter(_this, void 0, void 0, function () {
        var newZoom;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    newZoom = Math.min(zoom + 0.1, 2);
                    setZoom(newZoom);
                    applyZoom(newZoom);
                    // Persist zoom so it survives SidePanel close/re-open
                    return [4 /*yield*/, storageUtils.set('sidepanel_zoom', newZoom)];
                case 1:
                    // Persist zoom so it survives SidePanel close/re-open
                    _c.sent();
                    userEventTracker.track('zoom_action', { action: 'in', zoom_level: newZoom });
                    return [2 /*return*/];
            }
        });
    }); };
    var zoomOut = function () { return __awaiter(_this, void 0, void 0, function () {
        var newZoom;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    newZoom = Math.max(zoom - 0.1, 0.5);
                    setZoom(newZoom);
                    applyZoom(newZoom);
                    // Persist zoom so it survives SidePanel close/re-open
                    return [4 /*yield*/, storageUtils.set('sidepanel_zoom', newZoom)];
                case 1:
                    // Persist zoom so it survives SidePanel close/re-open
                    _c.sent();
                    userEventTracker.track('zoom_action', { action: 'out', zoom_level: newZoom });
                    return [2 /*return*/];
            }
        });
    }); };
    var resetZoom = function () { return __awaiter(_this, void 0, void 0, function () {
        var newZoom;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    newZoom = 1;
                    setZoom(newZoom);
                    applyZoom(newZoom);
                    // Persist zoom so it survives SidePanel close/re-open
                    return [4 /*yield*/, storageUtils.set('sidepanel_zoom', newZoom)];
                case 1:
                    // Persist zoom so it survives SidePanel close/re-open
                    _c.sent();
                    userEventTracker.track('zoom_action', { action: 'reset', zoom_level: newZoom });
                    return [2 /*return*/];
            }
        });
    }); };
    var applyZoom = function (zoomLevel) {
        // Apply zoom to the SidePanel content container, not the entire document.
        // This allows the ZoomModal (which is fixed positioned) to remain unaffected.
        var container = document.getElementById('sidepanel-content-container');
        if (container) {
            container.style.zoom = zoomLevel.toString();
        }
        else {
            // Fallback to document.documentElement if container not found (shouldn't happen)
            if (window.document) {
                document.documentElement.style.zoom = zoomLevel.toString();
            }
        }
    };
    var toggleMenu = function () {
        var newIsOpen = !isOpen;
        setIsOpen(newIsOpen);
        // Track menu toggle
        userEventTracker.track('user_menu_toggle', {
            action: newIsOpen ? 'open' : 'close',
        });
    };
    var handleSignOut = function () { return __awaiter(_this, void 0, void 0, function () {
        var error_1;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    _c.trys.push([0, 2, , 3]);
                    // First close the menu for better UX
                    setIsOpen(false);
                    // Track logout attempt
                    userEventTracker.trackAuth('logout', 'website', {
                        source: 'user_menu',
                        status: 'attempt',
                    });
                    // Clear all auth-related storage
                    return [4 /*yield*/, signOut()];
                case 1:
                    // Clear all auth-related storage
                    _c.sent();
                    // Call the parent component's onSignOut callback to update UI state
                    props.onSignOut();
                    // Track successful logout
                    userEventTracker.trackAuth('logout', 'website', {
                        source: 'user_menu',
                        status: 'success',
                    });
                    console.log('All auth storage cleared successfully');
                    // Local cleanup is all that remains for the panel's legacy auth state.
                    return [3 /*break*/, 3];
                case 2:
                    error_1 = _c.sent();
                    console.error('Error signing out:', error_1);
                    // Track logout error
                    userEventTracker.trackAuth('logout', 'website', {
                        source: 'user_menu',
                        status: 'error',
                        error_message: error_1 instanceof Error ? error_1.message : 'Unknown error',
                    });
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    }); };
    var handleOpenFeedback = function () {
        setIsOpen(false);
        openFeedbackSheet();
        // Track feedback open action
        userEventTracker.track('feedback_form_open', {
            source: 'user_menu',
            is_guest: isGuest,
        });
    };
    var openInNewTab = function (url, linkType) {
        // Track link click
        userEventTracker.track('user_menu_link_click', {
            link_type: linkType,
            url: url,
        });
        window.open(url, '_blank', 'noopener,noreferrer');
        setIsOpen(false);
    };
    var handleOpenZoomModal = function () {
        setIsOpen(false);
        setIsZoomModalOpen(true);
        // Track zoom modal open action
        userEventTracker.track('zoom_modal_open', {
            source: 'user_menu',
            is_guest: isGuest,
        });
    };
    var handleOpenNotificationSettings = function () {
        setIsOpen(false);
        setIsNotificationSettingsOpen(true);
        userEventTracker.track('notification_settings_open', {
            source: 'user_menu',
            is_guest: isGuest,
        });
    };
    // Close the menu when clicking outside
    useEffect(function () {
        var handleClickOutside = function (event) {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                if (isOpen) {
                    setIsOpen(false);
                    // Track menu closed by clicking outside
                    userEventTracker.track('user_menu_toggle', {
                        action: 'close',
                        method: 'click_outside',
                    });
                }
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return function () {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);
    return (React.createElement("div", { className: cn('relative', props.className), ref: menuRef },
        React.createElement("button", { onClick: toggleMenu, className: "p-2 max-[340px]:p-1 rounded-lg hover:bg-gray-900 transition-colors" },
            React.createElement("div", { className: "w-6 h-6 max-[340px]:w-5 max-[340px]:h-5 rounded-full overflow-hidden bg-gray-700 flex items-center justify-center" }, isGuest ? (React.createElement(UserIcon, { className: "w-4 h-4 text-gray-400" })) : (user === null || user === void 0 ? void 0 : user.picture) || (user === null || user === void 0 ? void 0 : user.avatar) ? (React.createElement("img", { src: user.picture || user.avatar, alt: user.name, className: "w-full h-full object-cover" })) : user ? (React.createElement("span", { className: "text-white text-sm font-medium" }, user.name.charAt(0).toUpperCase())) : (React.createElement(UserIcon, { className: "w-4 h-4 text-gray-400" })))),
        isOpen && (React.createElement("div", { className: "absolute right-0 mt-2 w-56 bg-gray-800 rounded-md shadow-lg z-50 py-1 border border-gray-700" }, isGuest ? (React.createElement(GuestMenuContent, { onOpenFeedback: handleOpenFeedback, onOpenLink: openInNewTab, onOpenZoomModal: handleOpenZoomModal, onOpenNotificationSettings: handleOpenNotificationSettings })) : (React.createElement(AuthenticatedMenuContent, { user: user, onOpenLink: openInNewTab, onOpenFeedback: handleOpenFeedback, onSignOut: handleSignOut, onOpenZoomModal: handleOpenZoomModal, onOpenNotificationSettings: handleOpenNotificationSettings })))),
        React.createElement(ZoomModal, { isOpen: isZoomModalOpen, onClose: function () { return setIsZoomModalOpen(false); }, zoom: zoom, onZoomIn: zoomIn, onZoomOut: zoomOut, onReset: resetZoom }),
        React.createElement(NotificationSettingsModal, { isOpen: isNotificationSettingsOpen, onClose: function () { return setIsNotificationSettingsOpen(false); } })));
}
_a = UserMenu;
$RefreshReg$(_a, "UserMenu");
_b(UserMenu, "BPlEyzmBqaMCdcHiesS7QxCgBP8=");
