var _a;
_a = $RefreshSig$();
import { useState, useEffect } from 'react';
export var useStatAnimation = function (metadata) {
    _a();
    var _b = useState((metadata === null || metadata === void 0 ? void 0 : metadata.previousValue) || 0), statValue = _b[0], setStatValue = _b[1];
    useEffect(function () {
        if (metadata === null || metadata === void 0 ? void 0 : metadata.statValue) {
            var startValue_1 = metadata.previousValue || 0;
            var endValue_1 = metadata.statValue;
            var duration_1 = 1000;
            var startTime_1 = Date.now();
            var animate_1 = function () {
                var now = Date.now();
                var progress = Math.min((now - startTime_1) / duration_1, 1);
                var currentValue = startValue_1 + (endValue_1 - startValue_1) * progress;
                setStatValue(Math.round(currentValue));
                if (progress < 1) {
                    requestAnimationFrame(animate_1);
                }
            };
            requestAnimationFrame(animate_1);
        }
    }, [metadata]);
    return { statValue: statValue };
};
_a(useStatAnimation, "paaukHaHJjfaz41alx2FH9yYiqM=");
