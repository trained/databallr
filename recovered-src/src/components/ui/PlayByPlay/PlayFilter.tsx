var _a;
var _b;
_b = $RefreshSig$();
import React, { useState } from 'react';
import { FilterIcon } from 'lucide-react';
export function PlayFilter(_c) {
    var activeFilters = _c.activeFilters, onFilterChange = _c.onFilterChange;
    _b();
    var _d = useState(false), showFilters = _d[0], setShowFilters = _d[1];
    var filterOptions = [
        { id: 'scoring', label: 'Scoring' },
        { id: 'defensive', label: 'Defensive' },
        { id: 'rebounds', label: 'Rebounds' },
        { id: 'other', label: 'Other' },
    ];
    var activeCount = Object.values(activeFilters).filter(Boolean).length;
    return (React.createElement("div", { className: "relative z-50" },
        React.createElement("button", { className: "flex items-center space-x-1 px-1.5 py-1 rounded-sm bg-gray-800 hover:bg-gray-700 text-xs ".concat(showFilters ? 'bg-gray-700' : ''), onClick: function () { return setShowFilters(!showFilters); } },
            React.createElement(FilterIcon, { size: 12 }),
            React.createElement("span", null, "Filter"),
            activeCount > 0 && (React.createElement("span", { className: "inline-flex items-center justify-center w-4 h-4 text-xs bg-blue-600 text-white rounded-full" }, activeCount))),
        showFilters && (React.createElement("div", { className: "absolute right-0 mt-1 bg-black rounded shadow-lg z-50 p-2 w-40 border border-transparent hover:border-blue-500 hover:shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-300" }, filterOptions.map(function (option) { return (React.createElement("div", { key: option.id, className: "flex items-center py-1" },
            React.createElement("input", { type: "checkbox", id: "filter-".concat(option.id), checked: activeFilters[option.id] || false, onChange: function (e) { return onFilterChange(option.id, e.target.checked); }, className: "mr-2" }),
            React.createElement("label", { htmlFor: "filter-".concat(option.id), className: "text-sm cursor-pointer" }, option.label))); })))));
}
_a = PlayFilter;
$RefreshReg$(_a, "PlayFilter");
_b(PlayFilter, "oJ1PYJsWFrwlzYtlEiE9hrxrFU0=");
