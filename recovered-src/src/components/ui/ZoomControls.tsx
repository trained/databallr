var _a;
import React from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
export function ZoomControls(_b) {
    var zoom = _b.zoom, onZoomIn = _b.onZoomIn, onZoomOut = _b.onZoomOut, onReset = _b.onReset;
    return (React.createElement("div", { className: "space-y-2" },
        React.createElement("div", { className: "flex items-center gap-1 px-4 py-2" },
            React.createElement("button", { onClick: onZoomOut, className: "flex-1 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors rounded border border-gray-600 hover:border-gray-500 flex items-center justify-center gap-1" },
                React.createElement(ZoomOut, { className: "w-4 h-4" })),
            React.createElement("div", { className: "text-xs text-gray-400 w-[48px] text-center" },
                Math.round(zoom * 100),
                "%"),
            React.createElement("button", { onClick: onZoomIn, className: "flex-1 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors rounded border border-gray-600 hover:border-gray-500 flex items-center justify-center gap-1" },
                React.createElement(ZoomIn, { className: "w-4 h-4" }))),
        React.createElement("div", { className: "px-4" },
            React.createElement("button", { onClick: onReset, className: "w-full px-3 py-2 text-xs text-gray-300 hover:bg-gray-700 transition-colors rounded border border-gray-600 hover:border-gray-500 flex items-center justify-center gap-1.5" },
                React.createElement(RotateCcw, { className: "w-3.5 h-3.5" }),
                "Reset to 100%"))));
}
_a = ZoomControls;
$RefreshReg$(_a, "ZoomControls");
