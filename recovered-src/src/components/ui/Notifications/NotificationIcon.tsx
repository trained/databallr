var _a;
import React from 'react';
import { Frown, TrendingUp, CircleCheck, Flame, ChartNoAxesCombined, CircleHelp, MessageSquare, Sparkles, } from 'lucide-react';
export var NotificationIcon = function (_b) {
    var type = _b.type, _c = _b.size, size = _c === void 0 ? 24 : _c;
    switch (type) {
        case 'hot_streak':
            return (React.createElement(Flame, { width: size, height: size, className: "text-orange-500 animate-flicker hover:animate-none" }));
        case 'stats':
            return (React.createElement(ChartNoAxesCombined, { width: size, height: size, className: "text-pink-400 animate-pulse hover:animate-none" }));
        case 'trivia':
            return (React.createElement(CircleHelp, { width: size, height: size, className: "text-blue-400 animate-spin hover:animate-none" }));
        case 'momentum_swing':
            return (React.createElement(TrendingUp, { width: size, height: size, className: "text-green-600 animate-pulse hover:animate-none" }));
        case 'butterfingers':
            return (React.createElement(Frown, { width: size, height: size, className: "text-red-600 animate-spin hover:animate-none" }));
        case 'subscribed':
            return (React.createElement(CircleCheck, { width: size, height: size, className: "text-green-600 animate-pulse hover:animate-none" }));
        case 'gamedash-admin':
            return (React.createElement(Sparkles, { width: size, height: size, className: "text-blue-300 animate-pulse hover:animate-none" }));
        default:
            return React.createElement(MessageSquare, { width: size, height: size });
    }
};
_a = NotificationIcon;
$RefreshReg$(_a, "NotificationIcon");
