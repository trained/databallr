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
var _a;
var _b;
_b = $RefreshSig$();
import { useEffect } from 'react';
import { NOTIFICATION_TYPES_TITLES, NOTIFICATION_TYPES, useNotifications, NOTIFICATION_TYPES_PRIORITIES, } from './NotificationContext';
export var NotificationListener = function () {
    _b();
    var addNotification = useNotifications().addNotification;
    useEffect(function () {
        var handler = function (event) {
            var _c, _d, _e;
            console.log('NotificationListener received window message:', {
                type: (_c = event.data) === null || _c === void 0 ? void 0 : _c.type,
                data: event.data
                    ? JSON.stringify(event.data).substring(0, 300) + '...'
                    : 'none',
            });
            // Handle normal notifications
            if (((_d = event.data) === null || _d === void 0 ? void 0 : _d.type) == 'NOTIFICATION') {
                var payload = event.data.payload;
                console.log('Processing notification payload:', payload);
                console.log('Payload structure:', JSON.stringify(payload, null, 2));
                if (payload && payload.data && NOTIFICATION_TYPES.includes(payload.data.type)) {
                    console.log('Valid notification type found:', payload.data.type);
                    // Use a default priority if type doesn't exist in NOTIFICATION_TYPES_PRIORITIES
                    var notificationPriority = NOTIFICATION_TYPES_PRIORITIES[payload.data.type] || 2;
                    var notificationData = __assign(__assign({}, payload.data), { title: NOTIFICATION_TYPES_TITLES[payload.data.type], priority: notificationPriority });
                    addNotification(notificationData);
                    console.log('Notification added to queue for display.');
                }
                else {
                    console.warn('Invalid notification format or type:', payload);
                }
            }
            // Handle gamedash-specific notifications
            if (((_e = event.data) === null || _e === void 0 ? void 0 : _e.type) === 'gamedash-notification') {
                var notificationData = event.data.notificationData;
                console.log('gamedash notification:', notificationData);
                if (notificationData) {
                    addNotification(__assign(__assign({}, notificationData), { 
                        // Add default values for required fields if not provided
                        priority: notificationData.priority || 1 }));
                    console.log('gamedash notification shown to user.');
                }
            }
        };
        window.addEventListener('message', handler);
        return function () { return window.removeEventListener('message', handler); };
    }, [addNotification]);
    return null; // no rendered output
};
_a = NotificationListener;
$RefreshReg$(_a, "NotificationListener");
_b(NotificationListener, "O+m+0lDbrg+mW6vhzkx/CwVKQzU=", false, function () { return [useNotifications]; });
