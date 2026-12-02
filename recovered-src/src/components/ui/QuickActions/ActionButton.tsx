var _a;
var _b;
_b = $RefreshSig$();
import React, { useState } from 'react';
import { ActionMenu } from 'ui/QuickActions/ActionMenu';
import { HoverBorderGradient } from './hover-border-gradient';
import userEventTracker from '../../../lib/userEventTracker';
export function ActionButton() {
    _b();
    var _c = useState(false), isOpen = _c[0], setIsOpen = _c[1];
    var handleToggleMenu = function () {
        var newIsOpen = !isOpen;
        setIsOpen(newIsOpen);
        userEventTracker.track(newIsOpen ? 'action_menu_open' : 'action_menu_close', {
            location: 'main_action_button',
        });
    };
    return (React.createElement("div", { className: "fixed bottom-6 left-6 z-[2147483650]" },
        React.createElement("div", { className: "relative" },
            React.createElement(HoverBorderGradient, { containerClassName: "rounded-full", className: "w-24 h-24 transition-all duration-300 hover:scale-120 flex items-center justify-center bg-black/100", as: "button", onClick: handleToggleMenu },
                React.createElement("img", { src: chrome.runtime.getURL("GameDash_96.png"), alt: "GameDash", width: 96, height: 96, className: "text-white transition-transform duration-300" })),
            React.createElement("div", { className: "absolute left-full bottom-0 ml-4 transition-all duration-300 ".concat(isOpen
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-2 pointer-events-none') },
                React.createElement(ActionMenu, { isOpen: isOpen, onClose: function () { return setIsOpen(false); } })))));
}
_a = ActionButton;
$RefreshReg$(_a, "ActionButton");
_b(ActionButton, "+sus0Lb0ewKHdwiUhiTAJFoFyQ0=");
