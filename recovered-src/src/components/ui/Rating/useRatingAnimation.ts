var _a;
_a = $RefreshSig$();
import { useEffect, useRef, useState } from 'react';
export var useRatingAnimation = function (rating) {
    _a();
    var containerRef = useRef(null);
    var _b = useState(false), isAnimating = _b[0], setIsAnimating = _b[1];
    useEffect(function () {
        // Higher rated players have more frequent and longer animations
        if (rating >= 97) {
            var interval_1 = setInterval(function () {
                setIsAnimating(true);
                setTimeout(function () { return setIsAnimating(false); }, 200);
            }, 2500);
            return function () { return clearInterval(interval_1); };
        }
        else if (rating >= 94) {
            var interval_2 = setInterval(function () {
                setIsAnimating(true);
                setTimeout(function () { return setIsAnimating(false); }, 180);
            }, 2800);
            return function () { return clearInterval(interval_2); };
        }
        else if (rating >= 90) {
            var interval_3 = setInterval(function () {
                setIsAnimating(true);
                setTimeout(function () { return setIsAnimating(false); }, 150);
            }, 3000);
            return function () { return clearInterval(interval_3); };
        }
        else if (rating >= 88) {
            var interval_4 = setInterval(function () {
                setIsAnimating(true);
                setTimeout(function () { return setIsAnimating(false); }, 120);
            }, 4000);
            return function () { return clearInterval(interval_4); };
        }
    }, [rating]);
    return { containerRef: containerRef, isAnimating: isAnimating };
};
_a(useRatingAnimation, "IUf0m19TafAvOIZcMy+HZIkC2U8=");
