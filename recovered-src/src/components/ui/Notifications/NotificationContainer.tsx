var _a;
var _b;
_b = $RefreshSig$();
import React from 'react';
import { useNotifications } from './NotificationContext';
import { NotificationCard } from './NotificationCard';
export var NotificationContainer = function (_c) {
    var _d = _c.mode, mode = _d === void 0 ? 'fixed' : _d;
    _b();
    var _e = useNotifications(), notifications = _e.notifications, removeNotification = _e.removeNotification, position = _e.position;
    if (mode === 'inline') {
        // For sidepanel mode - position notifications higher above the dock
        // Only show up to 2 notifications in side panel mode
        var limitedNotifications = notifications.slice(0, 2);
        return (React.createElement("div", { className: "w-full overflow-hidden relative z-51" },
            React.createElement("div", { className: "p-2 space-y-2 max-w-full" }, limitedNotifications.map(function (notification) { return (React.createElement(NotificationCard, { key: notification.id, notification: notification, onDismiss: function () { return removeNotification(notification.id); }, position: "bottom-right", compact: true })); }))));
    }
    // Default fixed positioning for other modes
    return (React.createElement("div", { className: "\n        fixed pointer-events-none\n        ".concat(position.includes('top') ? 'top-0' : 'bottom-0', "\n        ").concat(position.includes('right') ? 'right-0' : 'left-0', "\n        flex flex-col\n        ").concat(position.includes('top') ? 'items-end' : 'items-end flex-col-reverse', "\n      ") },
        React.createElement("div", { className: "p-4 space-y-4 pointer-events-auto" }, notifications.map(function (notification) { return (React.createElement(NotificationCard, { key: notification.id, notification: notification, onDismiss: function () { return removeNotification(notification.id); }, position: position })); }))));
};
_a = NotificationContainer;
$RefreshReg$(_a, "NotificationContainer");
_b(NotificationContainer, "TpMte7l60Ay25vJ/oiHq7S5RUE8=", false, function () { return [useNotifications]; });
