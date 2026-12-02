var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var _a;
var _b;
_b = $RefreshSig$();
import React, { useState } from 'react';
import { X } from 'lucide-react';
import { BasicStats } from './BasicStats';
import { ExtendedStats } from './ExtendedStats';
import { AdvancedStats } from './AdvancedStats';
import { PlayerHeader } from './PlayerHeader';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/Sheet';
import userEventTracker from '@/lib/userEventTracker';
export var PlayerCard = function (_c) {
    var _d;
    var player = _c.player, onClose = _c.onClose, _e = _c.open, open = _e === void 0 ? true : _e, _f = _c.statContext, statContext = _f === void 0 ? 'season' : _f;
    _b();
    var _g = useState('basic'), activeTab = _g[0], setActiveTab = _g[1];
    var _g = useState({
        visible: false,
        text: '',
    }), tooltip = _g[0], setTooltip = _g[1];
    if (!player || !player.stats) {
        return null;
    }
    var isOpen = open && !!player;
    var showTooltip = function (text) {
        setTooltip({
            visible: true,
            text: text,
        });
    };
    var hideTooltip = function () {
        setTooltip(function (prev) { return (__assign(__assign({}, prev), { visible: false })); });
    };
    var handleClose = function () {
        var _c;
        var _d = ((_c = player.espnName) !== null && _c !== void 0 ? _c : '').split(' '), firstName = _d[0], lastParts = _d.slice(1);
        userEventTracker.trackButtonClick('player_card_close', {
            player_id: player.playerID,
            player_name: firstName + ' ' + lastParts.join(' '),
        });
        onClose();
    };
    return (React.createElement(Sheet, { open: isOpen, onOpenChange: function (value) { if (!value)
            onClose(); } },
        React.createElement(SheetContent, { side: "bottom", hideCloseButton: true, className: "bg-black/95 backdrop-blur-sm p-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t-0" },
            React.createElement(SheetTitle, { className: "sr-only" }, (_d = player.espnName) !== null && _d !== void 0 ? _d : 'Player Card'),
            React.createElement("button", { onClick: handleClose, className: "absolute top-1.5 right-1.5 bg-black/40 hover:bg-black/60 text-white/80 hover:text-white p-1 rounded-lg transition-colors z-20", title: "Close" },
                React.createElement(X, { size: 14 })),
            React.createElement(PlayerHeader, { player: player }),
            React.createElement("div", { className: "p-3" },
                tooltip.visible && (React.createElement("div", { className: "absolute bg-gray-800 text-white text-xs rounded py-1.5 px-3 shadow-lg z-[9999] pointer-events-none transition-opacity duration-200 ease-in-out", style: {
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        opacity: tooltip.visible ? 1 : 0,
                        width: 'auto',
                        maxWidth: '200px',
                        textAlign: 'center',
                    } }, tooltip.text)),
                activeTab === 'basic' && (React.createElement(BasicStats, { stats: player.stats, context: statContext, onShowTooltip: showTooltip, onHideTooltip: hideTooltip })),
                statContext !== 'game' && (React.createElement("div", { className: "flex mt-3 gap-1 w-full" },
                    React.createElement("button", { onClick: function () {
                            userEventTracker.trackButtonClick('player_card_tab', {
                                tab: 'basic',
                                player_id: player.playerID,
                                player_name: player.espnName,
                            });
                            setActiveTab('basic');
                        }, className: "flex-1 text-xs py-1.5 rounded-lg transition-colors ".concat(activeTab === 'basic'
                            ? 'bg-blue-500/30 text-white'
                            : 'bg-white/5 hover:bg-white/10 text-white/70 hover:text-white') }, "Basic"),
                    React.createElement("button", { onClick: function () {
                            userEventTracker.trackButtonClick('player_card_tab', {
                                tab: 'extended',
                                player_id: player.playerID,
                                player_name: player.espnName,
                            });
                            setActiveTab('extended');
                        }, className: "flex-1 text-xs py-1.5 rounded-lg transition-colors ".concat(activeTab === 'extended'
                            ? 'bg-blue-500/30 text-white'
                            : 'bg-white/5 hover:bg-white/10 text-white/70 hover:text-white') }, "Extended"),
                    React.createElement("button", { onClick: function () {
                            userEventTracker.trackButtonClick('player_card_tab', {
                                tab: 'advanced',
                                player_id: player.playerID,
                                player_name: player.espnName,
                            });
                            setActiveTab('advanced');
                        }, className: "flex-1 text-xs py-1.5 rounded-lg transition-colors ".concat(activeTab === 'advanced'
                            ? 'bg-blue-500/30 text-white'
                            : 'bg-white/5 hover:bg-white/10 text-white/70 hover:text-white') }, "Advanced"))),
                statContext === 'game' && (React.createElement("div", { className: "mt-4 text-center text-xs text-white/60" }, "Per-game stats shown for this matchup. Season stats are not available.")),
                activeTab === 'extended' && player.stats && (React.createElement(ExtendedStats, { stats: player.stats, context: statContext, onShowTooltip: showTooltip, onHideTooltip: hideTooltip })),
                activeTab === 'advanced' && player.advancedStats && (React.createElement(AdvancedStats, { advancedStats: player.advancedStats, onShowTooltip: showTooltip, onHideTooltip: hideTooltip })),
                activeTab === 'advanced' && !player.advancedStats && (React.createElement("div", { className: "mt-4 text-center text-sm text-white/60" }, "Advanced stats not available"))))));
};
_a = PlayerCard;
$RefreshReg$(_a, "PlayerCard");
_b(PlayerCard, "xurZ3MlwMzfZXtzzqLSTWXEWhZ8=");
