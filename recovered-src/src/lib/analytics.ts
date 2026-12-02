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
import mixpanel from 'mixpanel-browser';
// Supply a project token at build time if analytics is enabled for a fork.
const MIXPANEL_TOKEN = '';
// Initialize Mixpanel
try {
    if (MIXPANEL_TOKEN) {
        mixpanel.init(MIXPANEL_TOKEN, {
            debug: true,
            track_pageview: true,
            persistence: 'localStorage',
            // Add a fallback option for ad blockers
            api_host: 'https://api-js.mixpanel.com',
            // Add backup via XMLHttpRequest transport
            api_transport: 'XHR',
        });
    }
}
catch (error) {
    console.warn('Mixpanel initialization failed:', error);
}
// Analytics event types
export var AnalyticsEvent;
(function (AnalyticsEvent) {
    AnalyticsEvent["INSTALL"] = "Install";
    AnalyticsEvent["CONNECT"] = "Connect";
    AnalyticsEvent["POPUP_VIEW"] = "Popup View";
    AnalyticsEvent["GAME_SUMMARY"] = "Game Summary";
    AnalyticsEvent["ACTION_BUTTON"] = "Action Button";
    AnalyticsEvent["POPUP_SCORE"] = "Popup Score";
})(AnalyticsEvent || (AnalyticsEvent = {}));
/**
 * Helper function to safely execute analytics operations with a fallback
 * for when ad blockers prevent direct tracking
 *
 * @param operation The function to try first
 * @param method The analytics method being called
 * @param primary The primary parameter (event name, user ID, etc.)
 * @param secondary Any secondary parameters (properties, user data, etc.)
 */
function safeAnalyticsCall(operation, method, primary, secondary) {
    try {
        // Try the direct operation first
        return operation();
    }
    catch (error) {
        // If direct operation fails, use the background script proxy
        analyticsProxy(method, primary, secondary);
        console.debug("Used analytics proxy fallback for ".concat(method, ":"), primary);
    }
}
// Analytics service with ad blocker workaround
var analytics = {
    /**
     * Track an event in Mixpanel
     * @param event The event name to track
     * @param properties Optional properties to include with the event
     */
    track: function (event, properties) {
        safeAnalyticsCall(function () { return mixpanel.track(event, properties); }, 'track', String(event), properties);
    },
    /**
     * Track a page view in Mixpanel
     * @param pageName The name of the page
     * @param properties Optional properties to include with the event
     */
    trackPageView: function (pageName, properties) {
        var pageViewProps = __assign({ page: pageName }, properties);
        safeAnalyticsCall(function () { return mixpanel.track('Page View', pageViewProps); }, 'trackPageView', pageName, properties);
    },
    /**
     * Identify a user in Mixpanel
     * @param userId The user's ID
     * @param userProperties Optional properties about the user
     */
    identify: function (userId, userProperties) {
        safeAnalyticsCall(function () {
            mixpanel.identify(userId);
            if (userProperties) {
                mixpanel.people.set(userProperties);
            }
            return true;
        }, 'identify', userId, userProperties);
    },
};
/**
 * Proxy analytics requests through the background script to avoid ad blockers
 * The background script can make network requests without being affected by content blockers
 */
function analyticsProxy(method, primary, secondary) {
    try {
        // Use existing track_analytics handler for track and page view operations
        if (method === 'track') {
            chrome.runtime.sendMessage({
                action: 'track_analytics',
                event: primary,
                properties: secondary,
            });
        }
        else {
            // For other methods, use the proxy_analytics action
            // Note: proxy_analytics handler needs to be added to background script
            chrome.runtime.sendMessage({
                action: 'proxy_analytics',
                method: method,
                primary: primary,
                secondary: secondary,
            });
        }
    }
    catch (err) {
        console.warn('Analytics proxy failed:', err);
    }
}
export default analytics;
