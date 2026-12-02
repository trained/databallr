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
import React from 'react';
import { getRatingStyles } from './ratingStyles';
import { getRatingTier } from './ratingTiers';
export var RatingBadge = function (_b) {
    var rating = _b.rating, _c = _b.colorblindMode, colorblindMode = _c === void 0 ? false : _c, _d = _b.useTeamColors, useTeamColors = _d === void 0 ? false : _d, teamColors = _b.teamColors;
    var styles = getRatingStyles(rating, colorblindMode, useTeamColors, teamColors);
    var tier = getRatingTier(rating, colorblindMode);
    // Apply animation class from styles if it exists
    var animationClass = styles.animation || tier.animation || '';
    return (React.createElement("div", { className: "\n        w-16 h-16 rounded-xl \n        flex items-center justify-center \n        text-white font-bold\n        relative overflow-hidden\n        ".concat(animationClass, "\n      "), style: __assign(__assign({}, styles), { backgroundSize: '200% 200%', transition: 'all 0.3s ease' }) },
        React.createElement("div", { className: "absolute inset-0 opacity-50", style: {
                background: tier.glow,
                filter: 'blur(8px)',
            } }),
        React.createElement("span", { className: "relative z-10 text-[2rem] font-black tracking-tighter", style: {
                textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                lineHeight: 1,
            } }, rating)));
};
_a = RatingBadge;
$RefreshReg$(_a, "RatingBadge");
