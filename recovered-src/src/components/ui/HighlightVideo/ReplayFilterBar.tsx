var _a, _b, _c, _d, _e, _f;
var _g, _h, _j, _k;
_g = $RefreshSig$();
_h = $RefreshSig$();
_j = $RefreshSig$();
_k = $RefreshSig$();
import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, X, Lock, User, Star, Target, List } from 'lucide-react';
import { getPlayerHeadshotSrc, getTeamLogoSrc } from '@/lib/api';
import userEventTracker from '@/lib/userEventTracker';
// Simple utility function for conditional class names
var cn = function () {
    var classes = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        classes[_i] = arguments[_i];
    }
    return classes.filter(Boolean).join(' ');
};
function FilterDropdown(_l) {
    var _m;
    var value = _l.value, options = _l.options, onChange = _l.onChange, _o = _l.placeholder, placeholder = _o === void 0 ? 'Select' : _o, _p = _l.disabled, disabled = _p === void 0 ? false : _p;
    _g();
    var _q = useState(false), isOpen = _q[0], setIsOpen = _q[1];
    var ref = useRef(null);
    useEffect(function () {
        var handleClickOutside = function (event) {
            if (ref.current && !ref.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        if (isOpen)
            document.addEventListener('mousedown', handleClickOutside);
        return function () { return document.removeEventListener('mousedown', handleClickOutside); };
    }, [isOpen]);
    var selectedLabel = value ? ((_m = options.find(function (o) { return o.value === value; })) === null || _m === void 0 ? void 0 : _m.label) || value : placeholder;
    var handleClick = function () {
        if (!disabled) {
            setIsOpen(!isOpen);
        }
    };
    return (React.createElement("div", { ref: ref, className: "relative flex-1 min-w-0" },
        React.createElement("button", { onClick: handleClick, disabled: disabled, className: cn("w-full h-9 px-3 text-xs bg-black border border-white/20 rounded text-left flex justify-between items-center gap-2 transition-all duration-300", isOpen && "bg-gray-900", disabled ? "opacity-60 cursor-not-allowed" : "hover:bg-gray-900") },
            React.createElement("span", { className: cn("truncate", value ? "text-white" : "text-gray-400") }, selectedLabel),
            disabled ? (React.createElement(Lock, { className: "w-4 h-4 flex-shrink-0 text-gray-500" })) : (React.createElement(ChevronDown, { className: cn("w-4 h-4 flex-shrink-0 text-gray-500 transition-transform", isOpen && "rotate-180") }))),
        isOpen && !disabled && (React.createElement("div", { className: "absolute top-full right-0 w-full mt-1 bg-black border border-transparent hover:border-blue-500 rounded max-h-56 overflow-y-auto z-50 shadow-lg hover:shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-300" },
            React.createElement("button", { onClick: function () { onChange(null); setIsOpen(false); }, className: cn("w-full px-3 py-2 text-xs text-left hover:bg-gray-900", !value ? "text-blue-400" : "text-gray-300") }, "All"),
            options.map(function (option) { return (React.createElement("button", { key: option.value, onClick: function () { onChange(option.value); setIsOpen(false); }, className: cn("w-full px-3 py-2 text-xs text-left hover:bg-gray-900 truncate", value === option.value ? "text-blue-400" : "text-gray-300") }, option.label)); })))));
}
_a = FilterDropdown;
$RefreshReg$(_a, "FilterDropdown");
_g(FilterDropdown, "ToG9rmXF9WtAhZvt+b52CAy06So=");
function PlayerFilterDropdown(_l) {
    var value = _l.value, options = _l.options, onToggle = _l.onToggle, onClear = _l.onClear, _m = _l.placeholder, placeholder = _m === void 0 ? 'Player' : _m;
    _h();
    var _o = useState(false), isOpen = _o[0], setIsOpen = _o[1];
    var ref = useRef(null);
    useEffect(function () {
        var handleClickOutside = function (event) {
            if (ref.current && !ref.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        if (isOpen)
            document.addEventListener('mousedown', handleClickOutside);
        return function () { return document.removeEventListener('mousedown', handleClickOutside); };
    }, [isOpen]);
    var selectedCount = (value === null || value === void 0 ? void 0 : value.length) || 0;
    var hasSelection = selectedCount > 0;
    // Determine display label
    var selectedLabel = placeholder;
    if (selectedCount === 1) {
        var selectedPlayer = options.find(function (o) { return o.id.toString() === value[0]; });
        selectedLabel = (selectedPlayer === null || selectedPlayer === void 0 ? void 0 : selectedPlayer.name) || placeholder;
    }
    else if (selectedCount > 1) {
        selectedLabel = 'Multiple';
    }
    // Get first selected player for single selection avatar display
    var firstSelectedPlayer = selectedCount === 1 ? options.find(function (o) { return o.id.toString() === value[0]; }) : null;
    return (React.createElement("div", { ref: ref, className: "relative flex-1 min-w-0" },
        React.createElement("button", { onClick: function () { return setIsOpen(!isOpen); }, className: cn("w-full h-9 px-3 text-xs bg-black border border-white/20 rounded text-left flex justify-between items-center gap-2 transition-all duration-300", isOpen && "bg-gray-900", "hover:bg-gray-900") },
            React.createElement("div", { className: "flex items-center gap-2 min-w-0" },
                firstSelectedPlayer && (React.createElement("img", { src: getPlayerHeadshotSrc(firstSelectedPlayer.id.toString()), alt: "", className: "w-5 h-5 rounded object-cover flex-shrink-0", onError: function (e) { e.currentTarget.style.display = 'none'; } })),
                selectedCount > 1 && (React.createElement("span", { className: "w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-[10px] font-medium flex-shrink-0" }, selectedCount)),
                React.createElement("span", { className: cn("truncate", hasSelection ? "text-white" : "text-gray-400") }, selectedLabel)),
            React.createElement(ChevronDown, { className: cn("w-4 h-4 flex-shrink-0 text-gray-500 transition-transform", isOpen && "rotate-180") })),
        isOpen && (React.createElement("div", { className: "absolute top-full left-0 w-[150%] mt-1 bg-black border border-transparent hover:border-blue-500 rounded max-h-56 overflow-y-auto z-50 shadow-lg hover:shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-300" },
            React.createElement("button", { onClick: function () { onClear(); setIsOpen(false); }, className: cn("w-full px-3 py-2 text-sm font-medium text-left hover:bg-gray-900", !hasSelection ? "text-blue-400" : "text-gray-300") }, "All Players"),
            options.map(function (option) {
                var isSelected = (value === null || value === void 0 ? void 0 : value.includes(option.id.toString())) || false;
                return (React.createElement("button", { key: option.id, onClick: function () { return onToggle(option.id.toString()); }, className: cn("w-full px-3 py-1 text-sm text-left hover:bg-gray-900 flex items-center gap-3", isSelected ? "text-blue-400 bg-blue-900/20" : "text-gray-300") },
                    React.createElement("div", { className: cn("w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center", isSelected ? "bg-blue-600 border-blue-600" : "border-gray-600") }, isSelected && (React.createElement("svg", { className: "w-3 h-3 text-white", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor" },
                        React.createElement("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 3, d: "M5 13l4 4L19 7" })))),
                    React.createElement("div", { className: "flex-shrink-0 w-11 h-11 rounded-md overflow-hidden bg-gray-900 flex items-center justify-center relative" },
                        option.teamId && (React.createElement("img", { src: getTeamLogoSrc(option.teamId.toString()), alt: "", className: "absolute inset-0 w-full h-full object-contain opacity-20", onError: function (e) { e.currentTarget.style.display = 'none'; } })),
                        React.createElement("img", { src: getPlayerHeadshotSrc(option.id.toString()), alt: "", className: "w-full h-full object-cover relative z-10", onError: function (e) {
                                var target = e.currentTarget;
                                target.style.display = 'none';
                                var fallback = target.nextElementSibling;
                                if (fallback)
                                    fallback.style.display = 'flex';
                            } }),
                        React.createElement("span", { className: "hidden w-full h-full bg-gray-700 items-center justify-center" },
                            React.createElement(User, { className: "w-5 h-5 text-gray-400" }))),
                    React.createElement("span", { className: "truncate font-medium" }, option.name)));
            })))));
}
_b = PlayerFilterDropdown;
$RefreshReg$(_b, "PlayerFilterDropdown");
_h(PlayerFilterDropdown, "ToG9rmXF9WtAhZvt+b52CAy06So=");
function TeamFilterDropdown(_l) {
    var value = _l.value, options = _l.options, onChange = _l.onChange, _m = _l.placeholder, placeholder = _m === void 0 ? 'Team' : _m, _o = _l.disabled, disabled = _o === void 0 ? false : _o;
    _j();
    var _p = useState(false), isOpen = _p[0], setIsOpen = _p[1];
    var ref = useRef(null);
    useEffect(function () {
        var handleClickOutside = function (event) {
            if (ref.current && !ref.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        if (isOpen)
            document.addEventListener('mousedown', handleClickOutside);
        return function () { return document.removeEventListener('mousedown', handleClickOutside); };
    }, [isOpen]);
    var selectedTeam = value ? options.find(function (o) { return o.tricode === value; }) : null;
    var selectedLabel = (selectedTeam === null || selectedTeam === void 0 ? void 0 : selectedTeam.tricode) || placeholder;
    var handleClick = function () {
        if (!disabled) {
            setIsOpen(!isOpen);
        }
    };
    return (React.createElement("div", { ref: ref, className: "relative flex-1 min-w-0" },
        React.createElement("button", { onClick: handleClick, disabled: disabled, className: cn("w-full h-9 px-3 text-xs bg-black border border-white/20 rounded text-left flex justify-between items-center gap-2 transition-all duration-300", isOpen && "bg-gray-900", disabled ? "opacity-60 cursor-not-allowed" : "hover:bg-gray-900") },
            React.createElement("div", { className: "flex items-center gap-2 min-w-0" },
                (selectedTeam === null || selectedTeam === void 0 ? void 0 : selectedTeam.teamId) && (React.createElement("img", { src: getTeamLogoSrc(selectedTeam.teamId.toString()), alt: "", className: "w-5 h-5 object-contain flex-shrink-0", onError: function (e) { e.currentTarget.style.display = 'none'; } })),
                React.createElement("span", { className: cn("truncate", value ? "text-white" : "text-gray-400") }, selectedLabel)),
            disabled ? (React.createElement(Lock, { className: "w-4 h-4 flex-shrink-0 text-gray-500" })) : (React.createElement(ChevronDown, { className: cn("w-4 h-4 flex-shrink-0 text-gray-500 transition-transform", isOpen && "rotate-180") }))),
        isOpen && !disabled && (React.createElement("div", { className: "absolute top-full right-0 w-full mt-1 bg-black border border-transparent hover:border-blue-500 rounded max-h-56 overflow-y-auto z-50 shadow-lg hover:shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-300" },
            React.createElement("button", { onClick: function () { onChange(null); setIsOpen(false); }, className: cn("w-full px-3 py-2 text-xs text-left hover:bg-gray-900", !value ? "text-blue-400" : "text-gray-300") }, "All Teams"),
            options.map(function (option) { return (React.createElement("button", { key: option.tricode, onClick: function () { onChange(option.tricode); setIsOpen(false); }, className: cn("w-full px-3 py-2 text-xs text-left hover:bg-gray-900 flex items-center gap-2", value === option.tricode ? "text-blue-400" : "text-gray-300") },
                option.teamId && (React.createElement("img", { src: getTeamLogoSrc(option.teamId.toString()), alt: "", className: "w-5 h-5 object-contain flex-shrink-0", onError: function (e) { e.currentTarget.style.display = 'none'; } })),
                React.createElement("span", { className: "truncate" }, option.tricode))); })))));
}
_c = TeamFilterDropdown;
$RefreshReg$(_c, "TeamFilterDropdown");
_j(TeamFilterDropdown, "ToG9rmXF9WtAhZvt+b52CAy06So=");
var PLAY_TYPE_OPTIONS = [
    { value: 'top', label: 'Top Plays', icon: React.createElement(Star, { className: "w-4 h-4" }) },
    { value: 'scoring', label: 'Scoring', icon: React.createElement(Target, { className: "w-4 h-4" }) },
    { value: 'all', label: 'All Plays', icon: React.createElement(List, { className: "w-4 h-4" }) },
];
function PlayTypeFilterDropdown(_l) {
    var value = _l.value, onChange = _l.onChange;
    _k();
    var _m = useState(false), isOpen = _m[0], setIsOpen = _m[1];
    var ref = useRef(null);
    useEffect(function () {
        var handleClickOutside = function (event) {
            if (ref.current && !ref.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        if (isOpen)
            document.addEventListener('mousedown', handleClickOutside);
        return function () { return document.removeEventListener('mousedown', handleClickOutside); };
    }, [isOpen]);
    var selectedOption = PLAY_TYPE_OPTIONS.find(function (o) { return o.value === value; }) || PLAY_TYPE_OPTIONS[0];
    return (React.createElement("div", { ref: ref, className: "relative flex-1 min-w-0" },
        React.createElement("button", { onClick: function () { return setIsOpen(!isOpen); }, className: cn("w-full h-9 px-3 text-xs bg-black border border-white/20 rounded text-left flex justify-between items-center gap-2 transition-all duration-300", isOpen && "bg-gray-900", "hover:bg-gray-900") },
            React.createElement("div", { className: "flex items-center gap-2 min-w-0" },
                React.createElement("span", { className: "text-gray-400 flex-shrink-0" }, selectedOption.icon),
                React.createElement("span", { className: "truncate text-white" }, selectedOption.label)),
            React.createElement(ChevronDown, { className: cn("w-4 h-4 flex-shrink-0 text-gray-500 transition-transform", isOpen && "rotate-180") })),
        isOpen && (React.createElement("div", { className: "absolute top-full left-0 w-full mt-1 bg-black border border-transparent hover:border-blue-500 rounded max-h-56 overflow-y-auto z-50 shadow-lg hover:shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-300" }, PLAY_TYPE_OPTIONS.map(function (option) { return (React.createElement("button", { key: option.value, onClick: function () { onChange(option.value); setIsOpen(false); }, className: cn("w-full px-3 py-2 text-xs text-left hover:bg-gray-900 flex items-center gap-2", value === option.value ? "text-blue-400" : "text-gray-300") },
            React.createElement("span", { className: cn("flex-shrink-0", value === option.value ? "text-blue-400" : "text-gray-500") }, option.icon),
            React.createElement("span", { className: "truncate" }, option.label))); })))));
}
_d = PlayTypeFilterDropdown;
$RefreshReg$(_d, "PlayTypeFilterDropdown");
_k(PlayTypeFilterDropdown, "ToG9rmXF9WtAhZvt+b52CAy06So=");
function FilterChip(_l) {
    var label = _l.label, onRemove = _l.onRemove, _m = _l.locked, locked = _m === void 0 ? false : _m;
    return (React.createElement("span", { className: cn("inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-full border transition-all duration-300", locked
            ? "bg-black/80 text-gray-400 border-white/10"
            : "bg-black text-white border-white/20 hover:border-blue-500 hover:shadow-[0_0_6px_rgba(59,130,246,0.4)]") },
        React.createElement("span", { className: "truncate max-w-[150px]" }, label),
        locked ? (React.createElement(Lock, { className: "w-3.5 h-3.5 text-gray-500" })) : (React.createElement("button", { onClick: onRemove, className: "hover:text-blue-400 transition-colors", "aria-label": "Remove ".concat(label, " filter") },
            React.createElement(X, { className: "w-4 h-4" })))));
}
_e = FilterChip;
$RefreshReg$(_e, "FilterChip");
// Helper to format period label
function formatPeriodLabel(period) {
    if (period > 4)
        return 'OT';
    return "Q".concat(period);
}
export function ReplayFilterBar(_l) {
    var _m;
    var playerFilter = _l.playerFilter, teamFilter = _l.teamFilter, periodFilter = _l.periodFilter, playTypeFilter = _l.playTypeFilter, effectiveTeamFilter = _l.effectiveTeamFilter, isTeamFilterLocked = _l.isTeamFilterLocked, availablePlayerOptions = _l.availablePlayerOptions, onPlayerFilterChange = _l.onPlayerFilterChange, onPlayerToggle = _l.onPlayerToggle, onTeamFilterChange = _l.onTeamFilterChange, onPeriodFilterChange = _l.onPeriodFilterChange, onPlayTypeFilterChange = _l.onPlayTypeFilterChange, filterOptions = _l.filterOptions;
    // hasActiveFilters: 'all' means no play type filter, others should show as active
    var hasPlayerFilter = playerFilter && playerFilter.length > 0;
    var hasActiveFilters = !!(hasPlayerFilter || teamFilter || periodFilter || playTypeFilter !== 'all');
    // Tracked player toggle handler
    var handlePlayerToggle = function (playerId) {
        var player = filterOptions.players.find(function (p) { return p.id.toString() === playerId; });
        var isCurrentlySelected = (playerFilter === null || playerFilter === void 0 ? void 0 : playerFilter.includes(playerId)) || false;
        userEventTracker.trackButtonClick('replay_filter_player', {
            player_id: playerId,
            player_name: (player === null || player === void 0 ? void 0 : player.name) || null,
            action: isCurrentlySelected ? 'deselect' : 'select',
            current_selection_count: (playerFilter === null || playerFilter === void 0 ? void 0 : playerFilter.length) || 0,
        });
        onPlayerToggle(playerId);
    };
    // Tracked clear all players handler
    var handleClearAllPlayers = function () {
        userEventTracker.trackButtonClick('replay_filter_player', {
            player_id: null,
            player_name: null,
            action: 'clear_all',
            previous_count: (playerFilter === null || playerFilter === void 0 ? void 0 : playerFilter.length) || 0,
        });
        onPlayerFilterChange(null);
    };
    // Tracked remove single player handler
    var handleRemovePlayer = function (playerId) {
        var player = filterOptions.players.find(function (p) { return p.id.toString() === playerId; });
        userEventTracker.trackButtonClick('replay_filter_player', {
            player_id: playerId,
            player_name: (player === null || player === void 0 ? void 0 : player.name) || null,
            action: 'remove',
            remaining_count: ((playerFilter === null || playerFilter === void 0 ? void 0 : playerFilter.length) || 1) - 1,
        });
        onPlayerToggle(playerId); // Toggle removes if already selected
    };
    var handleTeamFilterChange = function (value) {
        userEventTracker.trackButtonClick('replay_filter_team', {
            team: value,
            action: value ? 'select' : 'clear',
        });
        onTeamFilterChange(value);
    };
    var handlePeriodFilterChange = function (value) {
        userEventTracker.trackButtonClick('replay_filter_period', {
            period: value,
            action: value ? 'select' : 'clear',
        });
        onPeriodFilterChange(value);
    };
    var handlePlayTypeFilterChange = function (value) {
        userEventTracker.trackButtonClick('replay_filter_play_type', {
            play_type: value,
            previous_type: playTypeFilter,
        });
        onPlayTypeFilterChange(value);
    };
    // Period options still use simple format
    var periodOptions = filterOptions.periods.map(function (p) { return ({ value: p.toString(), label: formatPeriodLabel(p) }); });
    // Display value for team - use effective (derived from player) when locked
    var teamDisplayValue = isTeamFilterLocked ? effectiveTeamFilter : teamFilter;
    // Find the team option for the locked team display
    var lockedTeamOption = teamDisplayValue
        ? filterOptions.teams.find(function (t) { return t.tricode === teamDisplayValue; })
        : null;
    return (React.createElement("div", { className: "space-y-2" },
        React.createElement("div", { className: "grid grid-cols-2 gap-2" },
            React.createElement(PlayerFilterDropdown, { value: playerFilter, options: availablePlayerOptions, onToggle: handlePlayerToggle, onClear: handleClearAllPlayers, placeholder: "Player" }),
            React.createElement(TeamFilterDropdown, { value: teamDisplayValue, options: isTeamFilterLocked && lockedTeamOption ? [lockedTeamOption] : filterOptions.teams, onChange: handleTeamFilterChange, placeholder: "Team", disabled: isTeamFilterLocked }),
            React.createElement(PlayTypeFilterDropdown, { value: playTypeFilter, onChange: handlePlayTypeFilterChange }),
            React.createElement(FilterDropdown, { label: "Period", value: periodFilter, options: periodOptions, onChange: handlePeriodFilterChange, placeholder: "Period" })),
        hasActiveFilters && (React.createElement("div", { className: "flex flex-wrap gap-1" }, playerFilter === null || playerFilter === void 0 ? void 0 :
            playerFilter.map(function (playerId) {
                var player = filterOptions.players.find(function (p) { return p.id.toString() === playerId; });
                return (React.createElement(FilterChip, { key: playerId, label: (player === null || player === void 0 ? void 0 : player.name) || playerId, onRemove: function () { return handleRemovePlayer(playerId); } }));
            }),
            effectiveTeamFilter && (React.createElement(FilterChip, { label: effectiveTeamFilter, onRemove: function () { return handleTeamFilterChange(null); }, locked: isTeamFilterLocked })),
            playTypeFilter !== 'all' && (React.createElement(FilterChip, { label: ((_m = PLAY_TYPE_OPTIONS.find(function (o) { return o.value === playTypeFilter; })) === null || _m === void 0 ? void 0 : _m.label) || playTypeFilter, onRemove: function () { return handlePlayTypeFilterChange('all'); } })),
            periodFilter && (React.createElement(FilterChip, { label: formatPeriodLabel(parseInt(periodFilter)), onRemove: function () { return handlePeriodFilterChange(null); } }))))));
}
_f = ReplayFilterBar;
$RefreshReg$(_f, "ReplayFilterBar");
