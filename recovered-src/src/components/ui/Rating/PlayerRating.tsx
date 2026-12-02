var _a;
var _b;
_b = $RefreshSig$();
import React, { useState } from 'react';
import { RatingBadge } from './RatingBadge';
import { useRatingAnimation } from './useRatingAnimation';
import { getRatingTier } from './ratingTiers';
export var PlayerRating = function (_c) {
    var rating = _c.rating, _d = _c.colorblindMode, colorblindMode = _d === void 0 ? false : _d, _e = _c.useTeamColors, useTeamColors = _e === void 0 ? false : _e, teamColors = _c.teamColors;
    _b();
    // Ensure rating is a valid number
    var numericRating = typeof rating === 'number' ? Math.round(rating) : null;
    // Skip rendering if rating is invalid
    if (!numericRating) {
        return null;
    }
    var _f = useRatingAnimation(numericRating), containerRef = _f.containerRef, isAnimating = _f.isAnimating;
    var tier = getRatingTier(numericRating, colorblindMode);
    // State for toggling colorblind mode (for demonstration)
    var _g = useState(colorblindMode), isColorblind = _g[0], setIsColorblind = _g[1];
    return (React.createElement("div", { className: "group relative", ref: containerRef },
        React.createElement("div", { className: "transform transition-transform ".concat(isAnimating ? 'scale-110' : 'scale-100') },
            React.createElement(RatingBadge, { rating: numericRating, colorblindMode: isColorblind, useTeamColors: useTeamColors, teamColors: teamColors })),
        React.createElement("div", { className: "fixed z-[100] -translate-x-1/2 left-1/2 mt-2\n                    opacity-0 group-hover:opacity-100 transition-opacity duration-200\n                    pointer-events-none" },
            React.createElement("div", { className: "bg-black/95 text-white text-xs px-3 py-1.5 rounded-md w-[225px]\n                      border border-white/10 backdrop-blur-sm font-semibold", style: {
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px -1px rgba(0, 0, 0, 0.1)',
                } },
                React.createElement("div", { style: {
                        color: tier.textColor,
                        textShadow: '0px 0px 1px rgba(0, 0, 0, 0.7)',
                    } },
                    "Player Rating: ",
                    tier.label),
                React.createElement("div", { className: "text-gray-300 text-[10px] mt-1 leading-tight" },
                    "All-in-one composite metric that evaluates an NBA player's performance on a scale from 60 to 99 generated using a machine learning model that combines offensive and defensive advanced metrics:",
                    React.createElement("br", null),
                    React.createElement("br", null),
                    "EPM by Dunksandthrees.com, DARKO DPM, Usage %, True Shooting %, Per-100-Possession Stats along with additional defensive box metrics.")))));
};
_a = PlayerRating;
$RefreshReg$(_a, "PlayerRating");
_b(PlayerRating, "QRm2IUtbmG8/Y2XYKfxHiv9Jifc=", false, function () { return [useRatingAnimation]; });
