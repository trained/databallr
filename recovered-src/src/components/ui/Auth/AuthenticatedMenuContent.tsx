var _a;
import React from 'react';
import { Megaphone, Settings, Star, User as UserIcon, LogOut, ZoomIn, Bell } from 'lucide-react';
import { DiscordButton } from '../DiscordButton';
export function AuthenticatedMenuContent(_b) {
    var user = _b.user, onOpenLink = _b.onOpenLink, onOpenFeedback = _b.onOpenFeedback, onSignOut = _b.onSignOut, onOpenZoomModal = _b.onOpenZoomModal, onOpenNotificationSettings = _b.onOpenNotificationSettings;
    return (React.createElement(React.Fragment, null,
        React.createElement("div", { className: "px-4 py-2 border-b border-gray-700" },
            React.createElement("p", { className: "text-sm font-medium text-white truncate" }, user.name),
            React.createElement("p", { className: "text-xs text-gray-400 truncate" }, user.email)),
        React.createElement("button", { onClick: function () { return onOpenLink('https://www.espn.com/nba/', 'profile'); }, className: "w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors flex items-center gap-2" },
            React.createElement(UserIcon, { className: "w-4 h-4" }),
            "View Profile"),
        React.createElement("button", { onClick: function () {
                return onOpenLink('https://www.espn.com/nba/', 'favorites');
            }, className: "w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors flex items-center gap-2" },
            React.createElement(Star, { className: "w-4 h-4" }),
            "Manage Favorites"),
        React.createElement("button", { onClick: onOpenNotificationSettings, className: "w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors flex items-center gap-2" },
            React.createElement(Bell, { className: "w-4 h-4" }),
            "Notifications"),
        React.createElement("button", { onClick: onOpenFeedback, className: "w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors flex items-center gap-2" },
            React.createElement(Megaphone, { className: "w-4 h-4" }),
            "Got Feedback?"),
        React.createElement(DiscordButton, { onClick: function () { return onOpenLink('https://discord.gg/BKKYPXHwZE', 'profile'); } }),
        React.createElement("button", { onClick: function () { return onOpenLink('https://www.espn.com/nba/', 'settings'); }, className: "w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors flex items-center gap-2" },
            React.createElement(Settings, { className: "w-4 h-4" }),
            "Settings"),
        React.createElement("div", { className: "border-t border-gray-700 mt-1" }),
        React.createElement("button", { onClick: onOpenZoomModal, className: "w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors flex items-center gap-2" },
            React.createElement(ZoomIn, { className: "w-4 h-4" }),
            "Zoom Controls"),
        React.createElement("button", { onClick: onSignOut, className: "w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700 transition-colors flex items-center gap-2 border-t border-gray-700 mt-1 pt-1" },
            React.createElement(LogOut, { className: "w-4 h-4" }),
            "Sign Out")));
}
_a = AuthenticatedMenuContent;
$RefreshReg$(_a, "AuthenticatedMenuContent");
