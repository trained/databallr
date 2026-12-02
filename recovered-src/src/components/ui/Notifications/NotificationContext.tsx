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
import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
export var NOTIFICATION_TYPES = [
    'hot_streak',
    'momentum_swing',
    'clutch',
    'butterfingers',
    'subscribed',
    'gamedash-admin',
];
export var NOTIFICATION_TYPES_TITLES = {
    hot_streak: 'Hot Streak',
    momentum_swing: 'Momentum Update',
    clutch: 'Clutch',
    butterfingers: 'Butterfingers',
    subscribed: 'Connected ✓',
    'gamedash-admin': 'ESPN Sideline',
};
export var NOTIFICATION_TYPES_PRIORITIES = {
    hot_streak: 2,
    momentum_swing: 3,
    clutch: 1,
    butterfingers: 4,
    subscribed: 1,
    'gamedash-admin': 1,
};
var NotificationContext = createContext(undefined);
// Time window for deduplication (5 minutes in milliseconds)
var DEDUPLICATION_WINDOW = 5 * 60 * 1000;
export var NotificationProvider = function (_d) {
    var children = _d.children;
    _b();
    var _e = useState([]), notifications = _e[0], setNotifications = _e[1];
    var _f = useState('top-right'), position = _f[0], setPosition = _f[1];
    // Persistent cache of recently shown notifications
    // Maps notification key (type + message) to timestamp when it was shown
    var recentNotificationsCache = useRef(new Map());
    var addNotification = useCallback(function (notification) {
        console.log("Adding notification in context:", notification);
        // Create a unique key for this notification
        var notificationKey = "".concat(notification.type, ":").concat(notification.message);
        var now = Date.now();
        // Clean up old entries from the cache (older than DEDUPLICATION_WINDOW)
        var entriesToDelete = [];
        recentNotificationsCache.current.forEach(function (timestamp, key) {
            if (now - timestamp > DEDUPLICATION_WINDOW) {
                entriesToDelete.push(key);
            }
        });
        entriesToDelete.forEach(function (key) { return recentNotificationsCache.current.delete(key); });
        // Check if this notification was recently shown
        var lastShownTime = recentNotificationsCache.current.get(notificationKey);
        if (lastShownTime && (now - lastShownTime < DEDUPLICATION_WINDOW)) {
            console.log("Skipping duplicate notification (shown ".concat(Math.round((now - lastShownTime) / 1000), "s ago):"), notificationKey);
            return;
        }
        // Mark this notification as shown
        recentNotificationsCache.current.set(notificationKey, now);
        var id = Math.random().toString(36).substr(2, 9);
        var timestamp = now;
        setNotifications(function (prev) {
            // Remove duplicates from current display
            var filtered = prev.filter(function (n) {
                return n.type !== notification.type || n.message !== notification.message;
            });
            // Sort by priority and limit to 3
            var sorted = __spreadArray(__spreadArray([], filtered, true), [__assign(__assign({}, notification), { id: id, timestamp: timestamp })], false).sort(function (a, b) { return b.priority - a.priority; })
                .slice(0, 3);
            return sorted;
        });
    }, []);
    var removeNotification = useCallback(function (id) {
        setNotifications(function (prev) { return prev.filter(function (n) { return n.id !== id; }); });
    }, []);
    return (React.createElement(NotificationContext.Provider, { value: {
            notifications: notifications,
            addNotification: addNotification,
            removeNotification: removeNotification,
            position: position,
            setPosition: setPosition,
        } }, children));
};
_a = NotificationProvider;
$RefreshReg$(_a, "NotificationProvider");
_b(NotificationProvider, "QSXmQV2H8Nmiu6PTcJ9ptnefSpY=");
export var useNotifications = function () {
    _c();
    var context = useContext(NotificationContext);
    if (context === undefined) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};
_c(useNotifications, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
