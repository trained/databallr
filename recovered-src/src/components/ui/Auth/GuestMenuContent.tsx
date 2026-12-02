var _a;
import React from 'react';
import { Megaphone, ZoomIn, Bell } from 'lucide-react';
import { DiscordButton } from '../DiscordButton';
export function GuestMenuContent(_b) {
    var onOpenFeedback = _b.onOpenFeedback, onOpenLink = _b.onOpenLink, onOpenZoomModal = _b.onOpenZoomModal, onOpenNotificationSettings = _b.onOpenNotificationSettings;
    return (React.createElement(React.Fragment, null,
        React.createElement("button", { onClick: onOpenFeedback, className: "w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors flex items-center gap-2" },
            React.createElement(Megaphone, { className: "w-4 h-4" }),
            "Got Feedback?"),
        React.createElement(DiscordButton, { onClick: function () { return onOpenLink('https://discord.gg/BKKYPXHwZE', 'profile'); } }),
        React.createElement("button", { onClick: onOpenNotificationSettings, className: "w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors flex items-center gap-2" },
            React.createElement(Bell, { className: "w-4 h-4" }),
            "Notifications"),
        React.createElement("div", { className: "border-t border-gray-700 mt-1" }),
        React.createElement("button", { onClick: onOpenZoomModal, className: "w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 transition-colors flex items-center gap-2" },
            React.createElement(ZoomIn, { className: "w-4 h-4" }),
            "Zoom Controls")));
}
_a = GuestMenuContent;
$RefreshReg$(_a, "GuestMenuContent");
