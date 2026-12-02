var _a;
_a = $RefreshSig$();
import { useState, useCallback, useEffect, useRef } from 'react';
export var useNotificationAnimation = function (onDismiss, notification) {
    _a();
    var _b = useState(false), isVisible = _b[0], setIsVisible = _b[1];
    var _c = useState(false), isExiting = _c[0], setIsExiting = _c[1];
    var timerRef = useRef(null);
    var isImportantNotification = (notification === null || notification === void 0 ? void 0 : notification.type) === 'gamedash-admin' &&
        ((notification === null || notification === void 0 ? void 0 : notification.message) === 'AI Game Summary Generated!' ||
            (notification === null || notification === void 0 ? void 0 : notification.message.includes('Report Available!')) ||
            (notification === null || notification === void 0 ? void 0 : notification.message.includes('Summary Available!')));
    var startAnimation = useCallback(function () {
        requestAnimationFrame(function () { return setIsVisible(true); });
        // Don't set auto-dismiss timer for Game Summary or Quarter Report notifications
        if (!isImportantNotification) {
            timerRef.current = window.setTimeout(function () {
                setIsExiting(true);
                setTimeout(onDismiss, 500); // Wait for exit animation to complete
            }, 30000);
        }
        return function () {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [onDismiss, isImportantNotification]);
    var dismiss = useCallback(function () {
        setIsExiting(true);
        setTimeout(onDismiss, 500);
    }, [onDismiss]);
    useEffect(function () {
        return function () {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, []);
    return { isVisible: isVisible, isExiting: isExiting, startAnimation: startAnimation, dismiss: dismiss };
};
_a(useNotificationAnimation, "CvjJD19F0+TFsFLyPg0lQF3hawI=");
