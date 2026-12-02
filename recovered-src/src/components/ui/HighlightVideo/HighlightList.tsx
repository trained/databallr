var _a;
var _b;
_b = $RefreshSig$();
import React, { useRef, useEffect } from 'react';
import { ScrollArea } from 'ui/HighlightVideo/scroll-area';
export function HighlightList(_c) {
    var highlights = _c.highlights, currentIndex = _c.currentIndex, onHighlightClick = _c.onHighlightClick;
    _b();
    var listRef = useRef(null);
    useEffect(function () {
        if (listRef.current) {
            var currentItem = listRef.current.children[currentIndex];
            if (currentItem) {
                currentItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    }, [currentIndex]);
    if (!highlights || highlights.length === 0) {
        return React.createElement("div", { className: "p-4 text-center" }, "No highlights available");
    }
    return (React.createElement(ScrollArea, { className: "h-64" },
        React.createElement("div", { ref: listRef }, highlights.map(function (highlight, index) { return (React.createElement("div", { key: highlight.uuid, className: "flex items-center p-2 cursor-pointer transition-colors duration-200 ".concat(index === currentIndex ? 'bg-blue-600' : 'hover:bg-gray-700'), onClick: function () { return onHighlightClick(index); } },
            React.createElement("div", { className: "flex-grow" },
                React.createElement("p", { className: "text-sm" },
                    "Highlight ",
                    index + 1),
                React.createElement("p", { className: "text-xs text-gray-400" },
                    "Event ",
                    highlight.eventNum)))); }))));
}
_a = HighlightList;
$RefreshReg$(_a, "HighlightList");
_b(HighlightList, "84n7gRvM2a8Nl9i4H/fLGxCIUPc=");
