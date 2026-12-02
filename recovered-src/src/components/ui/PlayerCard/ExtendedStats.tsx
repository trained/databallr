var _a;
import React from 'react';
import { StatItem } from './StatItem';
export var ExtendedStats = function (_b) {
    var _c, _d, _e, _f, _g, _h, _j, _k, _l;
    var stats = _b.stats, onShowTooltip = _b.onShowTooltip, onHideTooltip = _b.onHideTooltip;
    return (React.createElement("div", { className: "grid grid-cols-3 gap-4 mt-4" },
        React.createElement(StatItem, { label: "MPG", value: (_c = stats.mins) !== null && _c !== void 0 ? _c : '', size: "sm", onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: "G", value: (_d = stats.gamesPlayed) !== null && _d !== void 0 ? _d : '', size: "sm", onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: "3P%", value: (_e = stats.tptfgp) !== null && _e !== void 0 ? _e : '', size: "sm", onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: "SPG", value: (_f = stats.stl) !== null && _f !== void 0 ? _f : '', size: "sm", onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: "BPG", value: (_g = stats.blk) !== null && _g !== void 0 ? _g : '', size: "sm", onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: "FT%", value: (_h = stats.ftp) !== null && _h !== void 0 ? _h : '', size: "sm", onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: "TPG", value: (_j = stats.TOV) !== null && _j !== void 0 ? _j : '', size: "sm", onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: "EFG%", value: (_k = stats.effectiveShootingPercentage) !== null && _k !== void 0 ? _k : '', size: "sm", onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: "TS%", value: (_l = stats.trueShootingPercentage) !== null && _l !== void 0 ? _l : '', size: "sm", onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip })));
};
_a = ExtendedStats;
$RefreshReg$(_a, "ExtendedStats");
