var _a;
var _b;
_b = $RefreshSig$();
import React from 'react';
import HomeIcon from '@mui/icons-material/Home';
import { Dock, DockIcon } from '../FloatingDock';
export var FloatingNavDock = function (_c) {
    var items = _c.items, activeSection = _c.activeSection, onSectionChange = _c.onSectionChange, onDisconnect = _c.onDisconnect;
    _b();
    // Check if width is below 300px using a media query hook
    var _d = React.useState(false), isSmallWidth = _d[0], setIsSmallWidth = _d[1];
    React.useEffect(function () {
        var mediaQuery = window.matchMedia('(max-width: 300px)');
        // Set initial value
        setIsSmallWidth(mediaQuery.matches);
        // Add listener for width changes
        var handleResize = function (e) {
            setIsSmallWidth(e.matches);
        };
        mediaQuery.addEventListener('change', handleResize);
        return function () { return mediaQuery.removeEventListener('change', handleResize); };
    }, []);
    return (React.createElement(Dock, { className: "fixed bottom-3 left-1/2 transform -translate-x-1/2 border-neutral-700 bg-black/50 backdrop-blur-lg z-50 transition-all duration-300 hover:shadow-[0_0_10px_rgba(59,130,246,0.5)] hover:border-blue-500 border border-transparent rounded-lg", iconSize: isSmallWidth ? 30 : 36, iconMagnification: isSmallWidth ? 40 : 48, iconDistance: isSmallWidth ? 100 : 120, direction: "middle", size: isSmallWidth ? "small" : "default" },
        items.map(function (item) { return (React.createElement(DockIcon, { key: item.id, className: "".concat(activeSection === item.id
                ? 'bg-blue-900/70'
                : 'bg-neutral-900/70', " text-white group relative"), onClick: function () { return onSectionChange(item.id); } },
            React.cloneElement(item.icon, {
                className: isSmallWidth ? 'h-4 w-4' : 'h-5 w-5'
            }),
            React.createElement("div", { className: "absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/80 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap" }, item.title))); }),
        React.createElement(DockIcon, { className: "bg-neutral-900/70 text-white group relative border border-red-900/40", onClick: onDisconnect },
            React.createElement(HomeIcon, { className: isSmallWidth ? 'h-4 w-4' : 'h-5 w-5' }),
            React.createElement("div", { className: "absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black/80 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap" }, "Exit to Home"))));
};
_a = FloatingNavDock;
$RefreshReg$(_a, "FloatingNavDock");
_b(FloatingNavDock, "ripCG+HOyXWoclCvn6JuRYJM058=");
