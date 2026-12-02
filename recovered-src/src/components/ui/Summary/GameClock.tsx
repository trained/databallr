var _a;
import React from 'react';
export var GameClock = function (_b) {
    var period = _b.period, gameClock = _b.gameClock;
    // Determine if it's a quarter or overtime period
    var periodDisplay = period <= 4 ? "Q".concat(period) : "OT".concat(period - 4);
    return (React.createElement("div", { className: "mx-1 xs:mx-2 sm:mx-3 md:mx-4 lg:mx-8" },
        React.createElement("div", { className: "bg-black/90 backdrop-blur-sm px-1.5 py-0.5 xs:px-3 xs:py-1 sm:px-3.5 sm:py-1 md:px-4 md:py-1.5 lg:px-6 lg:py-2 rounded-md xs:rounded-lg sm:rounded-lg md:rounded-xl flex items-center gap-1 xs:gap-2 sm:gap-2.5 md:gap-3 animate-clock whitespace-nowrap" },
            React.createElement("span", { className: "text-[10px] xs:text-sm sm:text-sm md:text-base lg:text-xl font-bold" }, periodDisplay),
            React.createElement("div", { className: "w-px h-3 xs:h-4 sm:h-4.5 md:h-5 bg-white/20" }),
            React.createElement("span", { className: "text-[10px] xs:text-sm sm:text-sm md:text-base lg:text-xl font-bold tracking-wider" }, gameClock))));
};
_a = GameClock;
$RefreshReg$(_a, "GameClock");
