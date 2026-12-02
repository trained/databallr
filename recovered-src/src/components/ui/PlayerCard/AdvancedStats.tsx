var _a;
import React from 'react';
import { StatItem } from './StatItem';
// Define tooltips for advanced stats
var statInfo = {
    EPM: {
        label: 'EPM',
        tooltip: "Estimated Plus-Minus from dunksandthrees.com - measures player's overall impact per 100 possessions",
    },
    'EPM%': {
        label: 'EPM%',
        tooltip: 'Percentile rank for Estimated Plus-Minus from dunksandthrees.com among all NBA players',
    },
    'Off EPM%': {
        label: 'Off EPM%',
        tooltip: 'Percentile rank for Offensive Estimated Plus-Minus from dunksandthrees.com',
    },
    'Def EPM%': {
        label: 'Def EPM%',
        tooltip: 'Percentile rank for Defensive Estimated Plus-Minus from dunksandthrees.com',
    },
    DPM: {
        label: 'DPM',
        tooltip: 'DARKO Plus-Minus - predictive composite metric using box score and plus-minus data',
    },
    'DPM%': {
        label: 'DPM%',
        tooltip: 'Percentile rank for DARKO Plus-Minus among all NBA players',
    },
    'Off DPM%': {
        label: 'Off DPM%',
        tooltip: 'Percentile rank for Offensive DARKO Plus-Minus',
    },
    'Def DPM%': {
        label: 'Def DPM%',
        tooltip: 'Percentile rank for Defensive DARKO Plus-Minus',
    },
};
export var AdvancedStats = function (_b) {
    var advancedStats = _b.advancedStats, onShowTooltip = _b.onShowTooltip, onHideTooltip = _b.onHideTooltip;
    console.log('AdvancedStats component rendering with data:', advancedStats);
    // Format number - percentiles to 1 decimal place, other values to 2 decimal places
    var formatValue = function (value, isPercentile) {
        if (isPercentile === void 0) { isPercentile = false; }
        // Handle string values
        if (typeof value === 'string') {
            // Try to convert string to number if possible
            var numValue = parseFloat(value);
            if (!isNaN(numValue)) {
                return formatValue(numValue, isPercentile);
            }
            return value;
        }
        // Handle number values
        if (Number.isInteger(value)) {
            return value.toString();
        }
        // Use 1 decimal place for percentiles, 2 for other values
        return isPercentile ? value.toFixed(1) : value.toFixed(2);
    };
    // Get color for percentile values (red-yellow-green scale)
    var getPercentileColor = function (percentile) {
        if (percentile >= 80)
            return 'text-green-400'; // Great
        if (percentile >= 60)
            return 'text-green-300'; // Good
        if (percentile >= 40)
            return 'text-yellow-300'; // Average
        if (percentile >= 20)
            return 'text-orange-300'; // Below average
        return 'text-red-400'; // Poor
    };
    // Get color for +/- values
    var getPlusMinusColor = function (value) {
        if (value >= 2)
            return 'text-green-400'; // Great
        if (value >= 0.5)
            return 'text-green-300'; // Good
        if (value >= -0.5)
            return 'text-yellow-300'; // Average
        if (value >= -2)
            return 'text-orange-300'; // Below average
        return 'text-red-400'; // Poor
    };
    // Get color for raw values - use percentile color when available, otherwise fallback to +/- scale
    var getStatColor = function (value, percentile) {
        // If percentile is available and valid, use the percentile color
        if (percentile !== undefined && !isNaN(percentile)) {
            return getPercentileColor(percentile);
        }
        // Otherwise fallback to the raw value coloring
        return getPlusMinusColor(value);
    };
    return (React.createElement("div", { className: "grid grid-cols-2 gap-4 mt-4" },
        React.createElement(StatItem, { label: statInfo['EPM'].label, value: formatValue(advancedStats.total_rating), size: "sm", customColor: getStatColor(advancedStats.total_rating, advancedStats.total_rating_percentile), tooltip: statInfo['EPM'].tooltip, onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: statInfo['DPM'].label, value: formatValue(advancedStats.dpm), size: "sm", customColor: getStatColor(advancedStats.dpm, advancedStats.dpm_percentile), tooltip: statInfo['DPM'].tooltip, onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: statInfo['EPM%'].label, value: formatValue(advancedStats.total_rating_percentile, true), size: "sm", customColor: getPercentileColor(advancedStats.total_rating_percentile), tooltip: statInfo['EPM%'].tooltip, onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: statInfo['DPM%'].label, value: formatValue(advancedStats.dpm_percentile, true), size: "sm", customColor: getPercentileColor(advancedStats.dpm_percentile), tooltip: statInfo['DPM%'].tooltip, onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: statInfo['Off EPM%'].label, value: formatValue(advancedStats.offensive_rating_percentile, true), size: "sm", customColor: getPercentileColor(advancedStats.offensive_rating_percentile), tooltip: statInfo['Off EPM%'].tooltip, onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: statInfo['Off DPM%'].label, value: formatValue(advancedStats.offensive_dpm_percentile, true), size: "sm", customColor: getPercentileColor(advancedStats.offensive_dpm_percentile), tooltip: statInfo['Off DPM%'].tooltip, onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: statInfo['Def EPM%'].label, value: formatValue(advancedStats.defensive_rating_percentile, true), size: "sm", customColor: getPercentileColor(advancedStats.defensive_rating_percentile), tooltip: statInfo['Def EPM%'].tooltip, onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip }),
        React.createElement(StatItem, { label: statInfo['Def DPM%'].label, value: formatValue(advancedStats.defensive_dpm_percentile, true), size: "sm", customColor: getPercentileColor(advancedStats.defensive_dpm_percentile), tooltip: statInfo['Def DPM%'].tooltip, onShowTooltip: onShowTooltip, onHideTooltip: onHideTooltip })));
};
_a = AdvancedStats;
$RefreshReg$(_a, "AdvancedStats");
