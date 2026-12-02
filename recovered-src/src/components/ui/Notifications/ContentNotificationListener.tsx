var _a;
var _b;
_b = $RefreshSig$();
import React, { useState, useEffect, useCallback } from 'react';
import { ContentNotification } from './ContentNotification';
import { openGameDashSidepanel } from '../../../lib/sidepanelUtils';
/**
 * ContentNotificationListener - Listens for content_notification messages
 * from the background script and displays ContentNotification UI.
 *
 * This component should be rendered in the content script's shadow DOM
 * to receive and display game alert notifications.
 */
export var ContentNotificationListener = function () {
    _b();
    var _c = useState(null), notification = _c[0], setNotification = _c[1];
    // Handle incoming messages from background script
    var handleMessage = useCallback(function (event) {
        // Only handle messages from the same window
        if (event.source !== window)
            return;
        // Validate message structure before destructuring
        if (!event.data || typeof event.data !== 'object')
            return;
        var _c = event.data, type = _c.type, payload = _c.payload;
        if (type === 'CONTENT_NOTIFICATION' && payload) {
            console.log('ContentNotificationListener: Received notification', payload);
            setNotification(payload);
        }
    }, []);
    // Set up message listener
    useEffect(function () {
        window.addEventListener('message', handleMessage);
        return function () {
            window.removeEventListener('message', handleMessage);
        };
    }, [handleMessage]);
    // Handle dismiss
    var handleDismiss = useCallback(function () {
        setNotification(null);
    }, []);
    // Handle open sidepanel - pass gameId to auto-connect if user is auth'd
    var handleOpenSidepanel = useCallback(function () {
        if (notification) {
            console.log('ContentNotificationListener: Opening sidepanel for game:', notification.gameId);
            openGameDashSidepanel(notification.gameId);
        }
        else {
            console.log('ContentNotificationListener: Opening sidepanel');
            openGameDashSidepanel();
        }
    }, [notification]);
    if (!notification) {
        return null;
    }
    return (React.createElement(ContentNotification, { notification: notification, onDismiss: handleDismiss, onOpenSidepanel: handleOpenSidepanel, autoDismissMs: 30000 }));
};
_a = ContentNotificationListener;
$RefreshReg$(_a, "ContentNotificationListener");
_b(ContentNotificationListener, "b/kNCQcCdsgF3lv6VBkB3GqU/+g=");
export default ContentNotificationListener;
