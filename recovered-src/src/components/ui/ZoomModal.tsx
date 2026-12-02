var _a;
var _b;
_b = $RefreshSig$();
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { ZoomControls } from './ZoomControls';
export function ZoomModal(_c) {
    var isOpen = _c.isOpen, onClose = _c.onClose, zoom = _c.zoom, onZoomIn = _c.onZoomIn, onZoomOut = _c.onZoomOut, onReset = _c.onReset;
    _b();
    useEffect(function () {
        var handleEscape = function (e) {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }
        return function () {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen, onClose]);
    if (!isOpen)
        return null;
    // Render the modal in a portal to document.body so it's outside the zoomed container
    var modalContent = (React.createElement("div", { className: "fixed inset-0 z-[2147483647] flex items-end justify-end p-4 pointer-events-none animate-in fade-in duration-200" },
        React.createElement("div", { className: "bg-gray-900/95 rounded-lg shadow-2xl overflow-hidden border border-gray-700 pointer-events-auto animate-in slide-in-from-bottom-2 duration-200" },
            React.createElement("div", { className: "flex items-center justify-between px-3 py-2 border-b border-gray-700" },
                React.createElement("h2", { className: "text-sm font-semibold text-gray-100" }, "Zoom"),
                React.createElement("button", { onClick: onClose, className: "text-gray-400 hover:text-gray-200 transition-colors", "aria-label": "Close" },
                    React.createElement(X, { className: "w-4 h-4" }))),
            React.createElement("div", { className: "px-2 py-3" },
                React.createElement(ZoomControls, { zoom: zoom, onZoomIn: onZoomIn, onZoomOut: onZoomOut, onReset: onReset })))));
    return createPortal(modalContent, document.body);
}
_a = ZoomModal;
$RefreshReg$(_a, "ZoomModal");
_b(ZoomModal, "OD7bBpZva5O2jO+Puf00hKivP7c=");
