var _a;
var _b;
_b = $RefreshSig$();
import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useNotificationAnimation } from './hooks/useNotificationAnimation';
import { useStatAnimation } from './hooks/useStatAnimation';
import { NotificationIcon } from './NotificationIcon';
import { TriviaOptions } from './TriviaOptions';
import { ProgressBar } from './ProgressBar';
import { getTeamLogoSrc, getPlayerHeadshotSrc } from '../../../lib/api';
export var NotificationCard = function (_c) {
    var _d, _e, _f, _g, _h, _j, _k, _l, _m;
    var notification = _c.notification, onDismiss = _c.onDismiss, position = _c.position, _o = _c.compact, compact = _o === void 0 ? false : _o;
    _b();
    var _p = useNotificationAnimation(onDismiss, notification), isVisible = _p.isVisible, isExiting = _p.isExiting, startAnimation = _p.startAnimation, dismiss = _p.dismiss;
    var statValue = useStatAnimation(notification.metadata).statValue;
    useEffect(function () {
        startAnimation();
    }, [startAnimation]);
    var slideDirection = position.includes('right')
        ? 'translate-x-full'
        : '-translate-x-full';
    // Check if the notification contains team data
    var hasTeamData = ((_d = notification.metadata) === null || _d === void 0 ? void 0 : _d.teamAbbreviation) || ((_e = notification.metadata) === null || _e === void 0 ? void 0 : _e.teamId);
    // Check if the notification contains player data
    var hasPlayerData = (_f = notification.metadata) === null || _f === void 0 ? void 0 : _f.playerId;
    return (React.createElement("div", { className: "\n        transform transition-all rounded-lg duration-500 ease-in-out\n        ".concat(!isVisible
            ? slideDirection
            : isExiting
                ? slideDirection
                : 'translate-x-0', "\n        ").concat(!isVisible || isExiting ? 'opacity-0' : 'opacity-100', "\n      "), role: "alert", "aria-live": "polite" },
        React.createElement("div", { className: "\n          relative rounded-lg backdrop-blur-lg\n          bg-black/90 text-white\n          shadow-[0_0_5px_rgba(176,38,255,0.15)]\n          hover:shadow-[0_0_15px_rgba(176,38,255,0.3)]\n          border border-blue-500/20\n          hover:border-blue-500/30\n          ".concat(compact
                ? 'p-3 mx-0 my-0 max-w-full'
                : 'm-4 p-4 min-w-[320px] max-w-md', "\n          flex flex-col ").concat(compact ? 'gap-2' : 'gap-3', "\n          transition-all duration-300 ease-in-out\n        ") },
            React.createElement("div", { className: "flex items-center gap-2" },
                React.createElement("div", { className: "flex-shrink-0" },
                    React.createElement(NotificationIcon, { type: notification.type, size: compact ? 16 : 20 })),
                React.createElement("h3", { className: "".concat(compact ? 'text-base' : 'text-lg', " font-medium") }, notification.title)),
            React.createElement("div", { className: "flex items-center ".concat(compact ? 'gap-2' : 'gap-3') },
                (hasTeamData || hasPlayerData) && (React.createElement("div", { className: "flex-none ".concat(compact ? 'w-[25%]' : 'w-[30%]') },
                    hasTeamData && ((_g = notification.metadata) === null || _g === void 0 ? void 0 : _g.teamId) && (React.createElement("img", { src: getTeamLogoSrc(notification.metadata.teamId), alt: ((_h = notification.metadata) === null || _h === void 0 ? void 0 : _h.teamAbbreviation) || 'Team', className: "w-full h-auto object-contain" })),
                    hasPlayerData && (React.createElement("img", { src: getPlayerHeadshotSrc(((_j = notification.metadata) === null || _j === void 0 ? void 0 : _j.playerId) || ''), alt: "Player", className: "w-full h-auto object-contain" })))),
                React.createElement("div", { className: "flex-1 ".concat(hasTeamData || hasPlayerData ? (compact ? 'w-[75%]' : 'w-[70%]') : 'w-full') },
                    React.createElement("div", { className: "".concat(compact ? 'text-sm' : 'text-lg', " font-medium") },
                        React.createElement("span", null, notification.type === 'stats'
                            ? "".concat(notification.message, ": ").concat(statValue)
                            : notification.message)),
                    hasPlayerData && ((_k = notification.metadata) === null || _k === void 0 ? void 0 : _k.playerStats) && (React.createElement("div", { className: "".concat(compact ? 'mt-1 text-xs' : 'mt-2 text-md', " bg-gray-800/50 p-2 rounded font-medium") }, notification.metadata.playerStats)))),
            notification.type === 'trivia' &&
                ((_l = notification.metadata) === null || _l === void 0 ? void 0 : _l.triviaOptions) && (React.createElement(TriviaOptions, { options: notification.metadata.triviaOptions, correctAnswer: notification.metadata.correctAnswer, onCorrectAnswer: dismiss })),
            notification.type === 'hot_streak' &&
                ((_m = notification.metadata) === null || _m === void 0 ? void 0 : _m.streakCount) && (React.createElement("div", { className: "mt-2 flex items-center gap-1" },
                React.createElement("span", { className: "text-amber-400" }, Array(Math.min(notification.metadata.streakCount, 5))
                    .fill('🔥')
                    .join('')),
                React.createElement("span", { className: "text-xs text-amber-300" },
                    notification.metadata.streakCount,
                    " make streak"))),
            notification.actionButton && (React.createElement("button", { onClick: function () {
                    var _c, _d;
                    // If there's an onClick function, call it
                    if ((_c = notification.actionButton) === null || _c === void 0 ? void 0 : _c.onClick) {
                        notification.actionButton.onClick();
                    }
                    // If there's an action, trigger it
                    else if ((_d = notification.actionButton) === null || _d === void 0 ? void 0 : _d.action) {
                        window.postMessage({
                            type: 'ACTION_TRIGGERED',
                            action: notification.actionButton.action,
                            target: notification.actionButton.action.includes('GAME_SUMMARY')
                                ? 'GAME_SUMMARY_LISTENER'
                                : 'UNKNOWN',
                        }, '*');
                    }
                    dismiss();
                }, className: "\n              ".concat(compact ? 'mt-2 py-1 px-3 text-sm' : 'mt-4 py-2 px-4', " \n              w-full bg-gradient-to-r from-emerald-400 to-cyan-500 text-white font-medium rounded\n              hover:from-emerald-300 hover:to-cyan-400 hover:shadow-[0_0_15px_rgba(0,188,212,0.5)]\n              transition-all duration-300 ease-out shadow-md\n            ") }, notification.actionButton.label)),
            React.createElement("button", { onClick: dismiss, className: "absolute top-2 right-2 text-white/60 hover:text-white\n            transition-colors focus:outline-none focus:ring-2\n            focus:ring-cyan-500 rounded", "aria-label": "Dismiss notification" },
                React.createElement(X, { className: "w-4 h-4" })),
            !(notification.type === 'gamedash-admin' &&
                (notification.message === 'AI Game Summary Generated!' ||
                    notification.message.includes('Report Available!') ||
                    notification.message.includes('Summary Available!'))) && React.createElement(ProgressBar, { duration: 14500, compact: compact }))));
};
_a = NotificationCard;
$RefreshReg$(_a, "NotificationCard");
_b(NotificationCard, "2c+gw2cPHTUghBaqTuN5daATRW0=", false, function () { return [useNotificationAnimation, useStatAnimation]; });
