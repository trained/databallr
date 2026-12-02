var _a, _b, _c, _d;
var _e;
_e = $RefreshSig$();
import React, { useState, useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import { getTeamLogoSrc, getPlayerHeadshotSrc } from '../../../lib/api';
// ==================== Helper Functions ====================
var getMilestoneBadgeText = function (milestoneType) {
    var milestoneLabels = {
        fifty_point_game: '50-piece',
        forty_point_game: '40-piece',
        thirty_point_game: '30-piece',
        triple_double: 'Triple-Double',
        twenty_twenty_game: '20/20',
    };
    return milestoneType ? milestoneLabels[milestoneType] : 'Milestone';
};
var getBadgeText = function (notification) {
    var badgeLabels = {
        close_game: 'CLOSE GAME',
        game_starting: 'STARTING SOON',
        halftime: 'HALFTIME',
    };
    if (notification.type === 'performance_alert') {
        return getMilestoneBadgeText(notification.milestoneType);
    }
    return badgeLabels[notification.type] || 'ALERT';
};
var getBadgeColor = function (type) {
    var badgeColors = {
        close_game: 'bg-red-500',
        game_starting: 'bg-yellow-500',
        performance_alert: 'bg-amber-500',
    };
    return badgeColors[type] || 'bg-purple-500';
};
var NotificationBadge = function (_f) {
    var type = _f.type, text = _f.text;
    return (React.createElement("span", { className: "".concat(getBadgeColor(type), " px-2 py-0.5 rounded text-white font-semibold text-[10px]") }, text));
};
_a = NotificationBadge;
$RefreshReg$(_a, "NotificationBadge");
var PerformanceAlertContent = function (_f) {
    var notification = _f.notification, badgeText = _f.badgeText;
    return (React.createElement(React.Fragment, null,
        React.createElement("div", { className: "flex items-center gap-3 mb-3" },
            notification.playerId && (React.createElement("img", { src: getPlayerHeadshotSrc(notification.playerId), alt: notification.playerName || 'Player', className: "w-14 h-14 object-contain rounded-full border-2 border-amber-500", onError: function (e) {
                    e.target.src =
                        'https://cdn.nba.com/headshots/nba/latest/260x190/fallback.png';
                } })),
            React.createElement("div", { className: "flex-1" },
                React.createElement("div", { className: "flex items-center gap-2" },
                    React.createElement("span", { className: "text-lg font-bold" }, notification.playerName),
                    React.createElement(NotificationBadge, { type: notification.type, text: badgeText })),
                React.createElement("p", { className: "text-sm text-gray-400" }, notification.teamAbbr))),
        notification.playerStats && (React.createElement("div", { className: "bg-gray-800/50 p-2 rounded text-center mb-2" },
            React.createElement("span", { className: "text-lg font-bold text-amber-400" }, notification.playerStats))),
        React.createElement("p", { className: "text-sm text-gray-300 text-center" }, notification.message)));
};
_b = PerformanceAlertContent;
$RefreshReg$(_b, "PerformanceAlertContent");
var GameNotificationContent = function (_f) {
    var notification = _f.notification, badgeText = _f.badgeText;
    var hasScores = notification.type === 'close_game' &&
        notification.homeScore !== undefined &&
        notification.awayScore !== undefined;
    var getMessage = function () {
        switch (notification.type) {
            case 'game_starting':
                return notification.message;
            case 'close_game':
                return "".concat(notification.gameTime, " - Don't miss this close game!");
            default:
                return '';
        }
    };
    return (React.createElement(React.Fragment, null,
        React.createElement("div", { className: "flex items-center gap-3 mb-3" },
            React.createElement("img", { src: getTeamLogoSrc(notification.awayTeamId), alt: notification.awayTeamAbbr, className: "w-10 h-10 object-contain" }),
            React.createElement("span", { className: "text-gray-400 text-sm font-medium" }, "@"),
            React.createElement("img", { src: getTeamLogoSrc(notification.homeTeamId), alt: notification.homeTeamAbbr, className: "w-10 h-10 object-contain" }),
            React.createElement("div", { className: "ml-auto flex items-center gap-2 text-xs" },
                React.createElement(NotificationBadge, { type: notification.type, text: badgeText }),
                notification.type === 'close_game' && (React.createElement("span", { className: "text-gray-400" }, notification.gameTime)))),
        hasScores && (React.createElement("div", { className: "flex items-center justify-center gap-4 mb-2" },
            React.createElement("div", { className: "flex items-center gap-2" },
                React.createElement("span", { className: "text-lg font-bold" }, notification.awayTeamAbbr),
                React.createElement("span", { className: "text-2xl font-bold text-white" }, notification.awayScore)),
            React.createElement("span", { className: "text-gray-500 text-lg" }, "-"),
            React.createElement("div", { className: "flex items-center gap-2" },
                React.createElement("span", { className: "text-2xl font-bold text-white" }, notification.homeScore),
                React.createElement("span", { className: "text-lg font-bold" }, notification.homeTeamAbbr)))),
        React.createElement("p", { className: "text-sm text-gray-300 text-center" }, getMessage())));
};
_c = GameNotificationContent;
$RefreshReg$(_c, "GameNotificationContent");
// ==================== Main Component ====================
export var ContentNotification = function (_f) {
    var notification = _f.notification, onDismiss = _f.onDismiss, onOpenSidepanel = _f.onOpenSidepanel, _g = _f.autoDismissMs, autoDismissMs = _g === void 0 ? 30000 : _g;
    _e();
    var _h = useState(false), isExiting = _h[0], setIsExiting = _h[1];
    var dismissNotification = useCallback(function () {
        setIsExiting(true);
        setTimeout(onDismiss, 300);
    }, [onDismiss]);
    useEffect(function () {
        if (autoDismissMs > 0) {
            var timer_1 = setTimeout(dismissNotification, autoDismissMs);
            return function () { return clearTimeout(timer_1); };
        }
    }, [autoDismissMs, dismissNotification]);
    var handleNotificationClick = function () {
        onOpenSidepanel();
        dismissNotification();
    };
    var handleCloseClick = function (e) {
        e.stopPropagation();
        dismissNotification();
    };
    var isPerformanceAlert = notification.type === 'performance_alert';
    var badgeText = getBadgeText(notification);
    return (React.createElement("div", { onClick: handleNotificationClick, className: "\n        fixed top-4 right-4 z-[999999] cursor-pointer\n        transform transition-all duration-300 ease-out\n        ".concat(isExiting ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100', "\n      ") },
        React.createElement("div", { className: "relative rounded-lg backdrop-blur-lg bg-black/90 text-white shadow-[0_0_15px_rgba(176,38,255,0.3)] border border-purple-500/30 p-4 min-w-[320px] max-w-md" },
            React.createElement("button", { onClick: handleCloseClick, className: "absolute top-2 right-2 text-white/60 hover:text-white transition-colors" },
                React.createElement(X, { className: "w-4 h-4" })),
            isPerformanceAlert ? (React.createElement(PerformanceAlertContent, { notification: notification, badgeText: badgeText })) : (React.createElement(GameNotificationContent, { notification: notification, badgeText: badgeText })),
            React.createElement("p", { className: "text-xs text-gray-500 mt-3 text-center" }, "Tap to open ESPN Sideline"))));
};
_d = ContentNotification;
$RefreshReg$(_d, "ContentNotification");
_e(ContentNotification, "SiiVE6maX9GxvLmRKLU4+wab7ZA=");
export default ContentNotification;
