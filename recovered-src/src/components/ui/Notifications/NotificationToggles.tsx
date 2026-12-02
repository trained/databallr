var _a, _b, _c;
import React from 'react';
function ToggleRow(_d) {
    var label = _d.label, description = _d.description, enabled = _d.enabled, dataTestId = _d.dataTestId, onToggle = _d.onToggle;
    return (React.createElement("div", { className: "flex items-center justify-between py-3 px-3 rounded-lg border border-transparent bg-gray-900/30 transition-all duration-300 hover:border-blue-500/30 hover:shadow-[0_0_10px_rgba(59,130,246,0.2)]" },
        React.createElement("div", { className: "flex-1 mr-3" },
            React.createElement("p", { className: "text-sm font-semibold text-gray-100" }, label),
            React.createElement("p", { className: "text-xs text-gray-300 mt-0.5" }, description)),
        React.createElement("button", { "data-testid": dataTestId, type: "button", onClick: onToggle, className: "relative inline-flex h-6 w-11 items-center rounded-full border shrink-0 transition-all duration-300 ".concat(enabled
                ? 'bg-gradient-to-r from-[#4F5BFF] to-[#161EC6] border-blue-500/80 shadow-[0_0_10px_rgba(79,91,255,0.35)]'
                : 'bg-gray-700/80 border-gray-600/80 hover:border-gray-500'), role: "switch", "aria-checked": enabled },
            React.createElement("span", { className: "inline-block h-4 w-4 transform rounded-full bg-white transition-transform ".concat(enabled ? 'translate-x-6' : 'translate-x-1') }))));
}
_a = ToggleRow;
$RefreshReg$(_a, "ToggleRow");
function TeamScopeToggle(_d) {
    var favoritesOnly = _d.favoritesOnly, dataTestIdPrefix = _d.dataTestIdPrefix, onChange = _d.onChange;
    var labelId = "".concat(dataTestIdPrefix, "-label");
    return (React.createElement("div", { className: "space-y-1.5 pl-2 pb-1" },
        React.createElement("p", { id: labelId, className: "text-[10px] uppercase tracking-[0.12em] text-gray-400" }, "Notify for:"),
        React.createElement("div", { "data-testid": dataTestIdPrefix, className: "inline-flex items-center rounded-full border border-gray-600/70 bg-black/40 p-0.5", role: "group", "aria-labelledby": labelId },
            React.createElement("button", { "data-testid": "".concat(dataTestIdPrefix, "-all-teams"), type: "button", onClick: function () { return onChange(false); }, className: "px-2.5 py-1 rounded-full text-xs font-medium transition-all ".concat(!favoritesOnly
                    ? 'bg-gray-100 text-gray-900 shadow-[0_0_10px_rgba(255,255,255,0.18)]'
                    : 'text-gray-300 hover:text-white hover:bg-gray-700/70'), "aria-pressed": !favoritesOnly }, "All teams"),
            React.createElement("div", { className: "mx-0.5 h-4 w-px bg-gray-600/80" }),
            React.createElement("button", { "data-testid": "".concat(dataTestIdPrefix, "-favorites-only"), type: "button", onClick: function () { return onChange(true); }, className: "px-2.5 py-1 rounded-full text-xs font-medium transition-all ".concat(favoritesOnly
                    ? 'bg-gradient-to-r from-[#4F5BFF] to-[#161EC6] text-white shadow-[0_0_12px_rgba(79,91,255,0.4)]'
                    : 'text-gray-300 hover:text-white hover:bg-gray-700/70'), "aria-pressed": favoritesOnly }, "Favorites only"))));
}
_b = TeamScopeToggle;
$RefreshReg$(_b, "TeamScopeToggle");
export function NotificationToggles(_d) {
    var preferences = _d.preferences, onToggle = _d.onToggle, _e = _d.showFavoritesOnly, showFavoritesOnly = _e === void 0 ? false : _e;
    return (React.createElement("div", { className: "space-y-2" },
        React.createElement(ToggleRow, { label: "Close Game Alerts", description: "Close games in the 4th quarter", enabled: preferences.showCloseGameAlerts, dataTestId: "toggle-close-game-alerts", onToggle: function () { return onToggle('showCloseGameAlerts', !preferences.showCloseGameAlerts); } }),
        showFavoritesOnly && preferences.showCloseGameAlerts && (React.createElement("div", { className: "pl-1 pb-1" },
            React.createElement(TeamScopeToggle, { favoritesOnly: preferences.closeGameAlertsFavoritesOnly, dataTestIdPrefix: "chip-close-game-favorites", onChange: function (favoritesOnly) { return onToggle('closeGameAlertsFavoritesOnly', favoritesOnly); } }))),
        React.createElement(ToggleRow, { label: "Game Starting Alerts", description: "15 minutes before tip-off", enabled: preferences.showGameStartingAlerts, dataTestId: "toggle-game-starting-alerts", onToggle: function () { return onToggle('showGameStartingAlerts', !preferences.showGameStartingAlerts); } }),
        showFavoritesOnly && preferences.showGameStartingAlerts && (React.createElement("div", { className: "pl-1 pb-1" },
            React.createElement(TeamScopeToggle, { favoritesOnly: preferences.gameStartingAlertsFavoritesOnly, dataTestIdPrefix: "chip-game-starting-favorites", onChange: function (favoritesOnly) { return onToggle('gameStartingAlertsFavoritesOnly', favoritesOnly); } }))),
        React.createElement(ToggleRow, { label: "Performance Alerts", description: "Player milestones (30-pieces, triple-doubles)", enabled: preferences.showPerformanceAlerts, dataTestId: "toggle-performance-alerts", onToggle: function () { return onToggle('showPerformanceAlerts', !preferences.showPerformanceAlerts); } }),
        showFavoritesOnly && preferences.showPerformanceAlerts && (React.createElement("div", { className: "pl-1 pb-1" },
            React.createElement(TeamScopeToggle, { favoritesOnly: preferences.performanceAlertsFavoritesOnly, dataTestIdPrefix: "chip-performance-favorites", onChange: function (favoritesOnly) { return onToggle('performanceAlertsFavoritesOnly', favoritesOnly); } })))));
}
_c = NotificationToggles;
$RefreshReg$(_c, "NotificationToggles");
