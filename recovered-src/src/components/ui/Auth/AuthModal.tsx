var _a;
var _b;
_b = $RefreshSig$();
// src/components/ui/Auth/AuthModal.tsx
import React, { useState, useEffect } from 'react';
import { WebsiteSignIn } from './GameDashSignIn';
import userEventTracker from '../../../lib/userEventTracker';
export function AuthModal(_c) {
    var isOpen = _c.isOpen, onClose = _c.onClose, onSuccess = _c.onSuccess, enableGuestMode = _c.enableGuestMode, _d = _c.mode, mode = _d === void 0 ? 'login' : _d;
    _b();
    var _e = useState(null), error = _e[0], setError = _e[1];
    var _f = useState(false), loading = _f[0], setLoading = _f[1];
    // Reset loading state when modal is closed
    useEffect(function () {
        if (!isOpen) {
            setLoading(false);
        }
    }, [isOpen]);
    // Track modal open
    useEffect(function () {
        if (isOpen) {
            userEventTracker.track('auth_modal_view', {
                context: mode === 'login' ? 'sign_in' : 'sign_up',
            });
        }
    }, [isOpen, mode]);
    if (!isOpen)
        return null;
    var handleSuccess = function (user) {
        setError(null);
        if (onSuccess) {
            onSuccess(user);
        }
        onClose();
    };
    var handleError = function (error) {
        setError(error.message);
    };
    var handleGuestMode = function () {
        if (enableGuestMode) {
            enableGuestMode();
        }
        // Track guest mode selection
        userEventTracker.track('auth_guest_mode', {
            action: 'selected',
        });
    };
    return (React.createElement("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" },
        React.createElement("div", { className: "bg-gray-900 rounded-lg shadow-xl w-96 max-w-full overflow-hidden" },
            React.createElement("div", { className: "flex justify-center items-center p-4 border-b border-gray-700" },
                React.createElement("h2", { className: "text-lg font-semibold text-white" }, mode === 'login' ? 'Sign In' : 'Sign Up')),
            React.createElement("div", { className: "p-6 space-y-6" },
                React.createElement("div", { className: "text-center mb-4" },
                    React.createElement("p", { className: "text-gray-300" }, loading
                        ? "Please complete your authentication on the provider website"
                        : "To save your preferences and manage settings")),
                error && (React.createElement("div", { className: "bg-red-900/20 border border-red-800 text-red-300 px-4 py-2 rounded-md text-sm mb-4" }, error)),
                React.createElement("div", { className: "space-y-4" },
                    loading ? (React.createElement("div", { className: "flex flex-col items-center justify-center gap-4" },
                        React.createElement("div", { className: "w-8 h-8 border-4 border-gray-600 border-t-blue-500 rounded-full animate-spin" }),
                        React.createElement("p", { className: "text-gray-400 text-sm" }, "Waiting for authentication..."))) : (React.createElement(WebsiteSignIn, { onSuccess: handleSuccess, onError: handleError, buttonText: mode === 'login' ? "Continue" : "Sign up", className: "mb-3", mode: mode })),
                    enableGuestMode && !loading && (React.createElement("div", { className: "relative" },
                        React.createElement("div", { className: "absolute inset-0 flex items-center" },
                            React.createElement("div", { className: "w-full border-t border-gray-700" })),
                        React.createElement("div", { className: "relative flex justify-center text-sm" },
                            React.createElement("span", { className: "px-2 bg-gray-900 text-gray-400" }, "or")))),
                    enableGuestMode && !loading && (React.createElement("button", { onClick: handleGuestMode, className: "w-2/3 mx-auto py-2 px-4 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 flex items-center justify-center transition-colors" }, "Continue as Guest")))))));
}
_a = AuthModal;
$RefreshReg$(_a, "AuthModal");
_b(AuthModal, "HeT1zrxzn3IJW+uvJSfgcbdux/U=");
