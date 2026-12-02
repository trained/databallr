var _a;
import React from 'react';
import { StatItem } from './StatItem';
export var BasicStats = function (_b) {
    var _c, _d, _e, _f;
    var stats = _b.stats, onShowTooltip = _b.onShowTooltip, onHideTooltip = _b.onHideTooltip, _g = _b.context, context = _g === void 0 ? 'season' : _g;
    var isGame = context === 'game';
    return (React.createElement("div", { className: "grid grid-cols-4 gap-4 mt-4" },
        React.createElement(StatItem, { label: isGame ? 'PTS' : 'PPG', value: (_c = stats.pts) !== null && _c !== void 0 ? _c : '', onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: isGame ? 'REB' : 'RPG', value: (_d = stats.reb) !== null && _d !== void 0 ? _d : '', onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: isGame ? 'AST' : 'APG', value: (_e = stats.ast) !== null && _e !== void 0 ? _e : '', onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: 'FG%', value: (_f = stats.fgp) !== null && _f !== void 0 ? _f : '', onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip })));
};
_a = BasicStats;
$RefreshReg$(_a, "BasicStats");
