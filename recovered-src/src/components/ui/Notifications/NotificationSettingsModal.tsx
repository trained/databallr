var _a;
import React from 'react';
import { NotificationPreferencesModal } from './NotificationPreferencesModal';
export function NotificationSettingsModal(_b) {
    var isOpen = _b.isOpen, onClose = _b.onClose;
    return (React.createElement(NotificationPreferencesModal, { isOpen: isOpen, onClose: onClose, title: "Notification Settings", subtitle: "Choose which game moments should notify you.", primaryActionLabel: "Done", onPrimaryAction: onClose, onEscape: onClose, toggleEventName: "notification_setting_changed", buildToggleEventPayload: function (key, value, updated) { return ({
            setting: key,
            enabled: value,
            all_preferences: updated,
        }); }, showCloseButton: true, closeOnBackdropClick: true, footerNote: "You can update these anytime from settings." }));
}
_a = NotificationSettingsModal;
$RefreshReg$(_a, "NotificationSettingsModal");
