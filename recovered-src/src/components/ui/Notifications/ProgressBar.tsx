var _a;
var _b;
_b = $RefreshSig$();
import React, { useEffect, useState } from 'react';
export var ProgressBar = function (_c) {
    var duration = _c.duration, _d = _c.compact, compact = _d === void 0 ? false : _d;
    _b();
    var _e = useState(100), progress = _e[0], setProgress = _e[1];
    useEffect(function () {
        var startTime = Date.now();
        var updateProgress = function () {
            var elapsed = Date.now() - startTime;
            var remaining = Math.max(0, 100 - (elapsed / duration) * 100);
            setProgress(remaining);
            if (remaining > 0) {
                requestAnimationFrame(updateProgress);
            }
        };
        var animationFrame = requestAnimationFrame(updateProgress);
        return function () { return cancelAnimationFrame(animationFrame); };
    }, [duration]);
    return (React.createElement("div", { className: "absolute bottom-0 left-0 right-0 ".concat(compact ? 'h-[1px]' : 'h-0.5', " overflow-hidden rounded-b-lg") },
        React.createElement("div", { className: "h-full transition-transform duration-100 ease-linear origin-left", style: {
                transform: "scaleX(".concat(progress / 100, ")"),
                background: compact
                    ? "linear-gradient(90deg,\n                rgba(22, 30, 198, 0) 0%,\n                rgba(22, 30, 198, 0.7) 1%,\n                rgba(79, 91, 255, 0.7) 50%,\n                rgba(22, 30, 198, 0.7) 90%,\n                rgba(22, 30, 198, 0) 100%\n              )"
                    : "linear-gradient(90deg,\n                rgba(22, 30, 198, 0) 0%,\n                rgb(22, 30, 198) 1%,\n                rgb(79, 91, 255) 50%,\n                rgb(22, 30, 198) 90%,\n                rgba(22, 30, 198, 0) 100%\n              )",
            } })));
};
_a = ProgressBar;
$RefreshReg$(_a, "ProgressBar");
_b(ProgressBar, "/7XgPcdmDrfoeiaNFvL1LEUveYc=");
