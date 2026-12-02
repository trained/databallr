var _a, _b, _c, _d, _e;
var _f;
_f = $RefreshSig$();
import React from 'react';
import { useAuth } from './Auth/AuthProvider';
import { UserMenu } from './Auth/UserMenu';
import { DatePicker } from './DatePicker';
var ACTIVE_TAB_CLASS = 'text-white [text-shadow:0_0_12px_rgba(96,165,250,0.6),0_0_4px_rgba(96,165,250,0.3)]';
var INACTIVE_TAB_CLASS = 'text-gray-500 hover:text-gray-300 hover:bg-white/[0.04]';
/** Sideline mark linking to ESPN's NBA page */
var Logo = function () { return (React.createElement("a", { href: "https://www.espn.com/nba/", target: "_blank", rel: "noopener noreferrer", className: "flex items-center hover:opacity-80 transition-opacity flex-shrink-0" },
    React.createElement("img", { src: chrome.runtime.getURL("sideline-96.png"), alt: "ESPN Sideline", className: "w-6 h-6 max-[280px]:w-5 max-[280px]:h-5 rounded-md" }))); };
_a = Logo;
$RefreshReg$(_a, "Logo");
/** Single tab button with active/inactive styling */
var TabButton = function (_g) {
    var label = _g.label, isActive = _g.isActive, onClick = _g.onClick;
    return (React.createElement("button", { onClick: onClick, className: "py-1 text-sm font-semibold tracking-wide transition-all duration-200 rounded-md px-1 max-[280px]:text-xs ".concat(isActive ? ACTIVE_TAB_CLASS : INACTIVE_TAB_CLASS) }, label));
};
_b = TabButton;
$RefreshReg$(_b, "TabButton");
/** GAMES | STANDINGS | UPCOMING tab toggle */
var TabToggle = function (_g) {
    var activeTab = _g.activeTab, onTabChange = _g.onTabChange;
    return (React.createElement("div", { className: "flex justify-center" },
        React.createElement("div", { className: "inline-flex gap-4 max-[280px]:gap-3" },
            React.createElement(TabButton, { label: "GAMES", isActive: activeTab === 'games', onClick: function () { return onTabChange('games'); } }),
            React.createElement(TabButton, { label: "STANDINGS", isActive: activeTab === 'standings', onClick: function () { return onTabChange('standings'); } }),
            React.createElement(TabButton, { label: "UPCOMING", isActive: activeTab === 'upcoming', onClick: function () { return onTabChange('upcoming'); } }))));
};
_c = TabToggle;
$RefreshReg$(_c, "TabToggle");
/** Authenticated / guest user menu */
var HeaderUserMenu = function () {
    _f();
    var _g = useAuth(), authenticated = _g.authenticated, user = _g.user, guestMode = _g.guestMode, handleSignOut = _g.handleSignOut;
    return (React.createElement("div", { className: "flex items-center justify-end" }, authenticated && user ? (React.createElement(UserMenu, { variant: "user", user: user, onSignOut: handleSignOut })) : guestMode ? (React.createElement(UserMenu, { variant: "guest", onSignOut: handleSignOut })) : null));
};
_d = HeaderUserMenu;
$RefreshReg$(_d, "HeaderUserMenu");
_f(HeaderUserMenu, "Q8LWj0wHV0kvcdqcEYdFE1xiouo=", false, function () { return [useAuth]; });
export var Header = function (_g) {
    var selectedDate = _g.selectedDate, onDateChange = _g.onDateChange, availableDates = _g.availableDates, _h = _g.topOffset, topOffset = _h === void 0 ? false : _h, activeTab = _g.activeTab, onTabChange = _g.onTabChange;
    return (React.createElement("div", { className: "fixed w-full flex flex-col border-b border-gray-800/80 bg-black z-10 ".concat(topOffset ? 'top-[40px]' : 'top-0') },
        React.createElement("div", { className: "grid grid-cols-[40px_1fr_40px] items-center px-3 py-2.5 max-[340px]:px-2 max-[340px]:py-2" },
            React.createElement(Logo, null),
            React.createElement(TabToggle, { activeTab: activeTab, onTabChange: onTabChange }),
            React.createElement(HeaderUserMenu, null)),
        activeTab === 'games' && (React.createElement(DatePicker, { selectedDate: selectedDate, onDateChange: onDateChange, availableDates: availableDates }))));
};
_e = Header;
$RefreshReg$(_e, "Header");
