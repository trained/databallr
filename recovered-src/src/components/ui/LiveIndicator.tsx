var _a;
import React from 'react';
export var LiveIndicator = function () {
    return (React.createElement("div", { className: "flex items-center gap-1.5" },
        React.createElement("div", { className: "relative" },
            React.createElement("div", { className: "w-2 h-2 bg-red-500 rounded-full animate-pulse" }),
            React.createElement("div", { className: "absolute inset-0 w-2 h-2 bg-red-500 rounded-full animate-ping" })),
        React.createElement("span", { className: "text-red-500 text-sm font-medium" }, "LIVE")));
};
_a = LiveIndicator;
$RefreshReg$(_a, "LiveIndicator");
