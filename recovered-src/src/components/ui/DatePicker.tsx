var _a;
var _b;
_b = $RefreshSig$();
import React, { useRef, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import userEventTracker from '../../lib/userEventTracker';
export var DatePicker = function (_c) {
    var selectedDate = _c.selectedDate, onDateChange = _c.onDateChange, availableDates = _c.availableDates;
    _b();
    var scrollContainerRef = useRef(null);
    var scrollViewportRef = useRef(null);
    var _d = useState(0), sidePadding = _d[0], setSidePadding = _d[1];
    // Measure viewport and set dynamic side padding so first/last items can be centered
    useEffect(function () {
        var updatePadding = function () {
            if (!scrollViewportRef.current)
                return;
            var viewportWidth = scrollViewportRef.current.clientWidth;
            setSidePadding(Math.max(0, Math.floor(viewportWidth / 2)));
        };
        updatePadding();
        window.addEventListener('resize', updatePadding);
        return function () { return window.removeEventListener('resize', updatePadding); };
    }, []);
    // Center a given element in the horizontal scroller
    var centerElementInScroller = function (el) {
        var scroller = scrollContainerRef.current;
        if (!scroller)
            return;
        var elementCenter = el.offsetLeft + el.offsetWidth / 2;
        var rawTarget = elementCenter - scroller.clientWidth / 2;
        var maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
        var targetScrollLeft = Math.min(Math.max(0, rawTarget), maxScroll);
        scroller.scrollTo({ left: targetScrollLeft, behavior: 'smooth' });
    };
    // Auto-center selected date into view when selection changes or padding updates
    useEffect(function () {
        var scroller = scrollContainerRef.current;
        if (!scroller)
            return;
        // Use rAF to ensure layout is settled after padding changes/render
        var id = requestAnimationFrame(function () {
            var selectedButton = scroller.querySelector('[data-selected="true"]');
            if (selectedButton) {
                centerElementInScroller(selectedButton);
            }
        });
        return function () { return cancelAnimationFrame(id); };
    }, [selectedDate, sidePadding, availableDates.length]);
    var handleScroll = function (direction) {
        if (scrollContainerRef.current) {
            var scrollAmount = 120; // Approximate width of 1-2 date pills
            scrollContainerRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };
    var handleDateClick = function (date) {
        userEventTracker.trackButtonClick('date_select', {
            from_date: selectedDate.toISOString().split('T')[0],
            to_date: date.toISOString().split('T')[0],
            available_dates_count: availableDates.length,
        });
        onDateChange(date);
    };
    var isToday = function (date) {
        var today = new Date();
        return (date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear());
    };
    var formatDateDisplay = function (date) {
        var dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'short' });
        var monthShort = date.toLocaleDateString('en-US', { month: 'short' });
        var dayNumber = date.getDate();
        return { dayOfWeek: dayOfWeek, monthShort: monthShort, dayNumber: dayNumber };
    };
    return (React.createElement("div", { className: "relative flex items-center gap-1 px-2 pb-3 max-[280px]:pb-2" },
        React.createElement("button", { onClick: function () { return handleScroll('left'); }, className: "flex-shrink-0 p-1.5 max-[340px]:p-1 rounded-lg text-gray-400 hover:text-blue-400 hover:bg-gray-800 transition-all z-10", "aria-label": "Scroll left" },
            React.createElement(ChevronLeft, { className: "w-5 h-5 max-[340px]:w-4 max-[340px]:h-4" })),
        React.createElement("div", { ref: scrollViewportRef, className: "relative flex-1 overflow-hidden" },
            React.createElement("div", { className: "absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-black to-transparent pointer-events-none z-10" }),
            React.createElement("div", { ref: scrollContainerRef, className: "flex gap-2 overflow-x-auto scrollbar-hide scroll-smooth snap-x snap-mandatory", style: {
                    paddingLeft: sidePadding,
                    paddingRight: sidePadding,
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none',
                } }, availableDates.map(function (date) {
                var _c = formatDateDisplay(date), dayOfWeek = _c.dayOfWeek, monthShort = _c.monthShort, dayNumber = _c.dayNumber;
                var isSelected = date.toDateString() === selectedDate.toDateString();
                var isTodayDate = isToday(date);
                return (React.createElement("button", { key: date.toISOString(), onClick: function () { return handleDateClick(date); }, "data-selected": isSelected, className: "\n                  flex-shrink-0 snap-center flex flex-col items-center justify-center\n                  px-3 max-[340px]:px-2.5 py-2 max-[340px]:py-1.5\n                  rounded-xl font-medium transition-all duration-200 transform-gpu backdrop-blur-sm\n                  border\n                  ".concat(isSelected
                        ? 'bg-transparent text-white scale-105 border-blue-500'
                        : 'bg-white/5 text-gray-300 hover:bg-white/10 hover:scale-[1.02] border-transparent hover:border-blue-500', "\n                ") },
                    React.createElement("span", { className: "text-[9px] max-[340px]:text-[8px] uppercase tracking-wide ".concat(isTodayDate
                            ? 'text-blue-400 font-semibold opacity-100'
                            : 'opacity-70') }, isTodayDate ? 'Today' : "".concat(monthShort, " ").concat(dayNumber)),
                    React.createElement("span", { className: "text-base max-[340px]:text-sm font-bold" }, dayOfWeek),
                    !isTodayDate && (React.createElement("div", { className: "w-1 h-1 rounded-full mt-0.5 ".concat(isSelected ? 'bg-white' : 'bg-gray-600') }))));
            })),
            React.createElement("div", { className: "absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-black to-transparent pointer-events-none z-10" })),
        React.createElement("button", { onClick: function () { return handleScroll('right'); }, className: "flex-shrink-0 p-1.5 max-[340px]:p-1 rounded-lg text-gray-400 hover:text-blue-400 hover:bg-gray-800 transition-all z-10", "aria-label": "Scroll right" },
            React.createElement(ChevronRight, { className: "w-5 h-5 max-[340px]:w-4 max-[340px]:h-4" }))));
};
_a = DatePicker;
$RefreshReg$(_a, "DatePicker");
_b(DatePicker, "JUmjUWwyaAQ/COYEnsvomgyADug=");
