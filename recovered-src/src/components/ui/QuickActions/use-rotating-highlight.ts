var _a;
_a = $RefreshSig$();
import { useState, useEffect } from 'react';
export var useRotatingHighlight = function (duration, clockwise) {
    if (duration === void 0) { duration = 1; }
    if (clockwise === void 0) { clockwise = true; }
    _a();
    var _b = useState(false), hovered = _b[0], setHovered = _b[1];
    var _c = useState('TOP'), direction = _c[0], setDirection = _c[1];
    var rotateDirection = function (currentDirection) {
        var directions = ['TOP', 'RIGHT', 'BOTTOM', 'LEFT'];
        var currentIndex = directions.indexOf(currentDirection);
        var nextIndex = clockwise
            ? (currentIndex + 1) % directions.length
            : (currentIndex - 1 + directions.length) % directions.length;
        return directions[nextIndex];
    };
    useEffect(function () {
        if (!hovered) {
            var interval_1 = setInterval(function () {
                setDirection(function (prev) { return rotateDirection(prev); });
            }, duration * 1000);
            return function () { return clearInterval(interval_1); };
        }
    }, [hovered, duration, clockwise]);
    return {
        hovered: hovered,
        setHovered: setHovered,
        direction: direction,
    };
};
_a(useRotatingHighlight, "G3nsP04fsf8gmnsMy7Wu5joO4KQ=");
