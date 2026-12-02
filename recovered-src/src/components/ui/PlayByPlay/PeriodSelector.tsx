var _a;
var _b;
_b = $RefreshSig$();
import React, { useState } from 'react';
import { ClockIcon } from 'lucide-react';
export function PeriodSelector(_c) {
    var periods = _c.periods, selectedPeriod = _c.selectedPeriod, onPeriodChange = _c.onPeriodChange;
    _b();
    var _d = useState(false), showPeriods = _d[0], setShowPeriods = _d[1];
    // Function to get period display text
    var getPeriodText = function (period) {
        if (period === null)
            return 'All';
        return period <= 4 ? "Q".concat(period) : "OT".concat(period - 4);
    };
    return (React.createElement("div", { className: "relative z-50" },
        React.createElement("button", { className: "flex items-center space-x-1 px-1.5 py-1 rounded-sm bg-gray-800 hover:bg-gray-700 text-xs ".concat(showPeriods ? 'bg-gray-700' : ''), onClick: function () { return setShowPeriods(!showPeriods); } },
            React.createElement(ClockIcon, { size: 12 }),
            React.createElement("span", null,
                "Period: ",
                getPeriodText(selectedPeriod))),
        showPeriods && (React.createElement("div", { className: "absolute left-0 mt-1 bg-gray-800 rounded shadow-lg z-50 p-2 w-32" },
            React.createElement("div", { key: "all", className: "flex items-center py-1" },
                React.createElement("input", { type: "radio", id: "period-all", checked: selectedPeriod === null, onChange: function () {
                        onPeriodChange(null);
                        setShowPeriods(false);
                    }, className: "mr-2" }),
                React.createElement("label", { htmlFor: "period-all", className: "text-sm cursor-pointer" }, "All Periods")),
            periods.map(function (period) { return (React.createElement("div", { key: period, className: "flex items-center py-1" },
                React.createElement("input", { type: "radio", id: "period-".concat(period), checked: selectedPeriod === period, onChange: function () {
                        onPeriodChange(period);
                        setShowPeriods(false);
                    }, className: "mr-2" }),
                React.createElement("label", { htmlFor: "period-".concat(period), className: "text-sm cursor-pointer" }, period <= 4 ? "Quarter ".concat(period) : "Overtime ".concat(period - 4)))); })))));
}
_a = PeriodSelector;
$RefreshReg$(_a, "PeriodSelector");
_b(PeriodSelector, "zVgaEsjy2Vm0yomH+4ojp72bsW4=");
