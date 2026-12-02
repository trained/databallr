var _a;
var _b;
_b = $RefreshSig$();
import React, { useState, useEffect, useRef } from 'react';
var StatBar = function (_c) {
    var label = _c.label, value1 = _c.value1, value2 = _c.value2, team1Color = _c.team1Color, team2Color = _c.team2Color;
    _b();
    var _d = useState(0), animatedValue1 = _d[0], setAnimatedValue1 = _d[1];
    var _e = useState(0), animatedValue2 = _e[0], setAnimatedValue2 = _e[1];
    var _f = useState(false), isHighlighted = _f[0], setIsHighlighted = _f[1];
    var animationRef = useRef(0);
    var formatValue = function (value) { return Math.round(value); };
    var total = value1 + value2;
    var value1Percentage = total > 0 ? (value1 / total) * 100 : 50;
    var value2Percentage = total > 0 ? (value2 / total) * 100 : 50;
    // Use RGB color values directly for gradients
    var team1ColorValue = team1Color || '75, 85, 99'; // gray-600 in RGB
    var team2ColorValue = team2Color || '55, 65, 81'; // gray-700 in RGB
    // Determine the winning team for highlighting
    var team1Winning = value1 > value2;
    var team2Winning = value2 > value1;
    var equalValues = value1 === value2;
    // Handle animation when component mounts or values change
    useEffect(function () {
        var startTimestamp;
        var duration = 1000; // Animation duration in ms
        var step = function (timestamp) {
            if (!startTimestamp)
                startTimestamp = timestamp;
            var elapsed = timestamp - startTimestamp;
            var progress = Math.min(elapsed / duration, 1);
            // Easing function for smooth animation
            var easeOutCubic = function (x) { return 1 - Math.pow(1 - x, 3); };
            var easedProgress = easeOutCubic(progress);
            setAnimatedValue1(easedProgress * value1);
            setAnimatedValue2(easedProgress * value2);
            if (progress < 1) {
                animationRef.current = requestAnimationFrame(step);
            }
        };
        animationRef.current = requestAnimationFrame(step);
        return function () {
            cancelAnimationFrame(animationRef.current);
        };
    }, [value1, value2]);
    // Flash highlight effect when hovered
    var handleMouseEnter = function () {
        setIsHighlighted(true);
    };
    var handleMouseLeave = function () {
        setIsHighlighted(false);
    };
    return (React.createElement("div", { className: "py-3 group transition-all duration-300 hover:bg-black/30 rounded-lg px-3 cursor-pointer", onMouseEnter: handleMouseEnter, onMouseLeave: handleMouseLeave },
        React.createElement("div", { className: "flex justify-between items-center mb-2" },
            React.createElement("span", { className: "text-base font-semibold transition-all duration-300 ".concat(team1Winning ? 'text-white font-bold text-base' : 'text-gray-300', " ").concat(isHighlighted && team1Winning ? 'scale-110' : '') }, formatValue(animatedValue1)),
            React.createElement("span", { className: "text-base font-medium text-gray-300 mx-2 transition-colors duration-300 group-hover:text-white" }, label),
            React.createElement("span", { className: "text-base font-semibold transition-all duration-300 ".concat(team2Winning ? 'text-white font-bold text-base' : 'text-gray-300', " ").concat(isHighlighted && team2Winning ? 'scale-110' : '') }, formatValue(animatedValue2))),
        React.createElement("div", { className: "h-2.5 bg-gray-800/50 rounded-full overflow-hidden border border-black/30 shadow-md backdrop-blur-sm transition-all duration-300 group-hover:h-3" },
            React.createElement("div", { className: "h-full flex relative" },
                React.createElement("div", { className: "transition-all duration-500 ease-out relative group-hover:opacity-90 backdrop-blur-sm", style: {
                        width: "".concat(value1Percentage, "%"),
                        boxShadow: team1Winning
                            ? '0 0 8px rgba(255, 255, 255, 0.3)'
                            : 'none',
                        backgroundColor: "rgb(".concat(team1ColorValue, ")"),
                        backgroundImage: "linear-gradient(to right, rgb(".concat(team1ColorValue, ") 0%, rgba(").concat(team1ColorValue, ", 0.85) 100%)"),
                        opacity: 0.8,
                    } }, team1Winning && isHighlighted && (React.createElement("div", { className: "absolute top-0 bottom-0 right-0 w-2 bg-white/30 animate-pulse" }))),
                React.createElement("div", { className: "transition-all duration-500 ease-out relative group-hover:opacity-90 backdrop-blur-sm", style: {
                        width: "".concat(value2Percentage, "%"),
                        boxShadow: team2Winning
                            ? '0 0 8px rgba(255, 255, 255, 0.3)'
                            : 'none',
                        backgroundColor: "rgb(".concat(team2ColorValue, ")"),
                        backgroundImage: "linear-gradient(to left, rgb(".concat(team2ColorValue, ") 0%, rgba(").concat(team2ColorValue, ", 0.85) 100%)"),
                        opacity: 0.8,
                    } }, team2Winning && isHighlighted && (React.createElement("div", { className: "absolute top-0 bottom-0 left-0 w-2 bg-white/30 animate-pulse" }))),
                equalValues && (React.createElement("div", { className: "absolute left-1/2 top-0 bottom-0 w-0.5 bg-white/50 transform -translate-x-1/2 z-10" }))))));
};
_a = StatBar;
$RefreshReg$(_a, "StatBar");
_b(StatBar, "DPhG1ntk3o/v13qSicxiOwAZ8po=");
export default StatBar;
