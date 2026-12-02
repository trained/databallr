var _a;
import React from 'react';
import userEventTracker from '../../../lib/userEventTracker';
export function ActionMenuItem(_b) {
    var label = _b.label, description = _b.description, secondaryDescription = _b.secondaryDescription, Icon = _b.icon, color = _b.color, onClick = _b.onClick, delay = _b.delay, _c = _b.disabled, disabled = _c === void 0 ? false : _c, _d = _b.cooldown, cooldown = _d === void 0 ? 0 : _d, _e = _b.id, id = _e === void 0 ? '' : _e;
    var isComingSoon = description === 'COMING SOON';
    var isCooldown = description.startsWith('Wait');
    var isDisconnect = label === 'Disconnect';
    var handleClick = function () {
        // Track the action
        if (!disabled) {
            userEventTracker.track('action_menu_item_click', {
                item_id: id || label.toLowerCase().replace(/\s+/g, '_'),
                item_label: label,
                has_cooldown: cooldown > 0,
                is_disabled: false,
            });
        }
        // Call the original onClick handler
        onClick();
    };
    return (React.createElement("button", { onClick: handleClick, disabled: disabled, className: "w-full p-4 flex items-start space-x-4 transition-colors duration-200 ".concat(disabled ? 'cursor-not-allowed' : 'hover:bg-gray-800/30', " ").concat(isDisconnect ? 'hover:bg-red-900/20' : '', " relative"), style: {
            animation: "slideIn 0.3s ease-out ".concat(delay, "ms both"),
        } },
        React.createElement("div", { className: "flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br ".concat(color, " p-3 shadow-lg transform transition-transform duration-200 ").concat(!disabled && 'hover:scale-110'), style: {
                filter: disabled && !isCooldown ? 'grayscale(0) contrast(1)' : 'none',
                opacity: isCooldown ? '0.7' : '1',
            } },
            React.createElement(Icon, { className: "w-full h-full text-white" })),
        React.createElement("div", { className: "flex-1 text-left" },
            React.createElement("h3", { className: "font-semibold ".concat(isDisconnect ? 'text-red-400' : 'text-white/90') }, label),
            isComingSoon ? (React.createElement(React.Fragment, null,
                React.createElement("p", { className: "text-sm font-bold", style: {
                        background: 'linear-gradient(to right, #ff0000, #ff8000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundSize: '200% auto',
                        animation: 'rainbow 4s linear infinite',
                    } }, description),
                secondaryDescription && (React.createElement("p", { className: "text-sm text-gray-300/80 mt-1" }, secondaryDescription)))) : isCooldown ? (React.createElement("p", { className: "text-sm font-medium text-orange-400" }, description)) : isDisconnect ? (React.createElement("p", { className: "text-sm font-medium text-red-300/80" }, description)) : (React.createElement("p", { className: "text-sm text-gray-300/80" }, description))),
        cooldown > 0 && (React.createElement("div", { className: "absolute top-0 left-0 h-full bg-gray-800/50", style: {
                width: "".concat(Math.max(0, Math.min(100, (cooldown / (5 * 60)) * 100)), "%"),
                transition: 'width 1s linear',
            } }))));
}
_a = ActionMenuItem;
$RefreshReg$(_a, "ActionMenuItem");
