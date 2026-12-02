var _a;
import React from 'react';
export var statDescriptions = {
    PPG: 'Points per game',
    RPG: 'Rebounds per game',
    APG: 'Assists per game',
    'FG%': 'Field goal %',
    '3P%': 'Three-point %',
    'FT%': 'Free throw %',
    MPG: 'Minutes per game',
    SPG: 'Steals per game',
    BPG: 'Blocks per game',
    TPG: 'Turnovers per game',
    'TS%': 'True shooting %',
    'EFG%': 'Effective shooting %',
    G: 'Games played',
    // Advanced stats will use the tooltip prop directly
    EPM: '',
    'EPM%': '',
    'Off EPM%': '',
    'Def EPM%': '',
    DPM: '',
    'DPM%': '',
    'Off DPM%': '',
    'Def DPM%': '',
};
export var StatItem = function (_b) {
    var label = _b.label, value = _b.value, _c = _b.size, size = _c === void 0 ? 'lg' : _c, customColor = _b.customColor, tooltip = _b.tooltip, onShowTooltip = _b.onShowTooltip, onHideTooltip = _b.onHideTooltip;
    var tooltipText = tooltip || statDescriptions[label];
    var handleMouseEnter = function () {
        if (tooltipText && onShowTooltip) {
            onShowTooltip(tooltipText);
        }
    };
    return (React.createElement("div", { className: "relative text-center cursor-help", onMouseEnter: handleMouseEnter, onMouseLeave: onHideTooltip },
        React.createElement("div", { className: "font-bold ".concat(customColor || 'text-white', " ").concat(size === 'lg' ? 'text-xl' : 'text-lg') }, value != null ? value : '\u2014'),
        React.createElement("div", { className: "text-xs text-white/70" }, label)));
};
_a = StatItem;
$RefreshReg$(_a, "StatItem");
