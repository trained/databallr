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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var _a, _b, _c, _d;
var _e, _f, _g, _h;
_e = $RefreshSig$();
_f = $RefreshSig$();
_g = $RefreshSig$();
_h = $RefreshSig$();
import React, { useState, useEffect, useRef, useCallback, useMemo, } from 'react';
import { Loader2, ClockIcon, FilterIcon, ArrowUpDown } from 'lucide-react';
import PlayCard from '../../ui/PlayCard';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
// Define animation keyframes
var animationKeyframes = "\n  @keyframes fadeIn {\n    from { opacity: 0; }\n    to { opacity: 1; }\n  }\n\n  .animate-fade-in {\n    animation: fadeIn 0.3s ease-in-out;\n  }\n";
// Custom Period Selector for SidePanel with styled button
function SidePanelPeriodSelector(_j) {
    var periods = _j.periods, selectedPeriod = _j.selectedPeriod, onPeriodChange = _j.onPeriodChange, isSmallScreen = _j.isSmallScreen, closeOtherDropdowns = _j.closeOtherDropdowns, registerSetter = _j.registerSetter;
    _e();
    var _k = useState(false), showPeriods = _k[0], setShowPeriods = _k[1];
    var periodButtonRef = useRef(null);
    var dropdownRef = useRef(null);
    // Register setter on mount
    useEffect(function () {
        registerSetter(setShowPeriods);
    }, [registerSetter]);
    // Function to get period display text
    var getPeriodText = function (period) {
        if (period === null)
            return 'All';
        return period <= 4 ? "Q".concat(period) : "OT".concat(period - 4);
    };
    // Handle click outside
    useEffect(function () {
        var handleClickOutside = function (event) {
            var _j, _k;
            if (showPeriods &&
                !((_j = dropdownRef.current) === null || _j === void 0 ? void 0 : _j.contains(event.target)) &&
                !((_k = periodButtonRef.current) === null || _k === void 0 ? void 0 : _k.contains(event.target))) {
                setShowPeriods(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return function () {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showPeriods]);
    // Toggle dropdown handler
    var handleToggle = function () {
        if (!showPeriods) {
            closeOtherDropdowns();
        }
        setShowPeriods(!showPeriods);
    };
    return (React.createElement("div", { className: "relative z-50" },
        React.createElement("button", { ref: periodButtonRef, className: "flex items-center space-x-1 ".concat(isSmallScreen ? 'px-1.5 py-0.5' : 'px-2 py-1', " rounded-sm bg-black border border-white/20 hover:bg-gray-900 ").concat(isSmallScreen ? 'text-[0.65rem]' : 'text-xs', " text-white ").concat(showPeriods ? 'bg-gray-900' : ''), onClick: handleToggle },
            React.createElement(ClockIcon, { size: isSmallScreen ? 10 : 12 }),
            isSmallScreen ? (React.createElement("span", null,
                "Q",
                selectedPeriod || 'A')) : (React.createElement("span", null,
                "Period: ",
                getPeriodText(selectedPeriod)))),
        showPeriods && (React.createElement("div", { ref: dropdownRef, className: "absolute mt-1 bg-black rounded shadow-lg z-50 p-2 ".concat(isSmallScreen ? 'w-[120px]' : 'w-[140px]', " left-1/2 -translate-x-1/2 border border-transparent hover:border-blue-500 hover:shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-300") },
            React.createElement("div", { key: "all", className: "flex items-center py-1" },
                React.createElement("input", { type: "radio", id: "side-period-all", checked: selectedPeriod === null, onChange: function () {
                        onPeriodChange(null);
                        setShowPeriods(false);
                    }, className: "mr-2" }),
                React.createElement("label", { htmlFor: "side-period-all", className: "text-sm cursor-pointer" }, "All Periods")),
            periods.map(function (period) { return (React.createElement("div", { key: period, className: "flex items-center py-1" },
                React.createElement("input", { type: "radio", id: "side-period-".concat(period), checked: selectedPeriod === period, onChange: function () {
                        onPeriodChange(period);
                        setShowPeriods(false);
                    }, className: "mr-2" }),
                React.createElement("label", { htmlFor: "side-period-".concat(period), className: "text-sm cursor-pointer" }, period <= 4 ? "Quarter ".concat(period) : "Overtime ".concat(period - 4)))); })))));
}
_a = SidePanelPeriodSelector;
$RefreshReg$(_a, "SidePanelPeriodSelector");
_e(SidePanelPeriodSelector, "kzzWVDQSSpgODKixYgP3SXnde2k=");
// Custom Play Filter for SidePanel with styled button
function SidePanelPlayFilter(_j) {
    var activeFilters = _j.activeFilters, onFilterChange = _j.onFilterChange, isSmallScreen = _j.isSmallScreen, closeOtherDropdowns = _j.closeOtherDropdowns, registerSetter = _j.registerSetter;
    _f();
    var _k = useState(false), showFilters = _k[0], setShowFilters = _k[1];
    var filterButtonRef = useRef(null);
    var dropdownRef = useRef(null);
    // Register setter on mount
    useEffect(function () {
        registerSetter(setShowFilters);
    }, [registerSetter]);
    var filterOptions = [
        { id: 'scoring', label: 'Scoring' },
        { id: 'defensive', label: 'Defensive' },
        { id: 'rebounds', label: 'Rebounds' },
        { id: 'other', label: 'Other' },
    ];
    var activeCount = Object.values(activeFilters).filter(Boolean).length;
    // Handle click outside
    useEffect(function () {
        var handleClickOutside = function (event) {
            var _j, _k;
            if (showFilters &&
                !((_j = dropdownRef.current) === null || _j === void 0 ? void 0 : _j.contains(event.target)) &&
                !((_k = filterButtonRef.current) === null || _k === void 0 ? void 0 : _k.contains(event.target))) {
                setShowFilters(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return function () {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showFilters]);
    // Toggle dropdown handler
    var handleToggle = function () {
        if (!showFilters) {
            closeOtherDropdowns();
        }
        setShowFilters(!showFilters);
    };
    return (React.createElement("div", { className: "relative z-50" },
        React.createElement("button", { ref: filterButtonRef, className: "flex items-center space-x-1 ".concat(isSmallScreen ? 'px-1.5 py-0.5' : 'px-2 py-1', " rounded-sm bg-black border border-white/20 hover:bg-gray-900 ").concat(isSmallScreen ? 'text-[0.65rem]' : 'text-xs', " text-white ").concat(showFilters ? 'bg-gray-900' : ''), onClick: handleToggle },
            React.createElement(FilterIcon, { size: isSmallScreen ? 10 : 12 }),
            !isSmallScreen && React.createElement("span", null, "Filter"),
            activeCount > 0 && (React.createElement("span", { className: "inline-flex items-center justify-center ".concat(isSmallScreen ? 'w-3 h-3 text-[0.6rem]' : 'w-4 h-4 text-xs', " bg-blue-600 text-white rounded-full") }, activeCount))),
        showFilters && (React.createElement("div", { ref: dropdownRef, className: "absolute mt-1 bg-black rounded shadow-lg z-50 p-2 ".concat(isSmallScreen ? 'w-[120px]' : 'w-[140px]', " left-1/2 -translate-x-1/2 border border-transparent hover:border-blue-500 hover:shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-300") }, filterOptions.map(function (option) { return (React.createElement("div", { key: option.id, className: "flex items-center py-1" },
            React.createElement("input", { type: "checkbox", id: "side-filter-".concat(option.id), checked: activeFilters[option.id] || false, onChange: function (e) { return onFilterChange(option.id, e.target.checked); }, className: "mr-2" }),
            React.createElement("label", { htmlFor: "side-filter-".concat(option.id), className: "text-sm cursor-pointer" }, option.label))); })))));
}
_b = SidePanelPlayFilter;
$RefreshReg$(_b, "SidePanelPlayFilter");
_f(SidePanelPlayFilter, "piDXMLs8yrx7RLlCmm6y/sXs1PI=");
// Custom Sort Toggle Button
function SortToggleButton(_j) {
    var sortAscending = _j.sortAscending, onToggle = _j.onToggle, isSmallScreen = _j.isSmallScreen, closeAllDropdowns = _j.closeAllDropdowns;
    _g();
    var buttonRef = useRef(null);
    return (React.createElement("div", { className: "relative z-50" },
        React.createElement("button", { ref: buttonRef, className: "flex items-center space-x-1 ".concat(isSmallScreen ? 'px-1.5 py-0.5' : 'px-2 py-1', " rounded-sm bg-black border border-white/20 hover:bg-gray-900 ").concat(isSmallScreen ? 'text-[0.65rem]' : 'text-xs', " text-white"), onClick: function () {
                closeAllDropdowns();
                onToggle();
            }, title: sortAscending ? 'Sort Newest First' : 'Sort Oldest First' },
            React.createElement(ArrowUpDown, { size: isSmallScreen ? 10 : 12 }),
            !isSmallScreen && React.createElement("span", null, sortAscending ? 'Oldest' : 'Newest'))));
}
_c = SortToggleButton;
$RefreshReg$(_c, "SortToggleButton");
_g(SortToggleButton, "PvhYvZjqGdFMi5KDqD8tkkFprO8=");
// Helper function to filter plays
var filterPlays = function (allPlays, periodFilter, typeFilters, sortAscending) {
    var result = __spreadArray([], allPlays, true);
    // Filter by period if selected
    if (periodFilter !== null) {
        result = result.filter(function (play) { return play.period === periodFilter; });
    }
    // Apply action type filters
    var enabledTypes = Object.entries(typeFilters)
        .filter(function (_j) {
        var _ = _j[0], enabled = _j[1];
        return enabled;
    })
        .map(function (_j) {
        var type = _j[0];
        return type;
    });
    if (enabledTypes.length > 0) {
        result = result.filter(function (play) {
            var _j;
            var actionType = ((_j = play.actionType) === null || _j === void 0 ? void 0 : _j.toLowerCase()) || '';
            // Match based on filter categories
            // Scoring plays (2pt, 3pt, freethrow)
            if (enabledTypes.includes('scoring') &&
                (actionType.includes('2pt') ||
                    actionType.includes('3pt') ||
                    actionType.includes('freethrow'))) {
                return true;
            }
            // Defensive plays (blocks and steals)
            if (enabledTypes.includes('defensive') &&
                (actionType.includes('block') || actionType.includes('steal'))) {
                return true;
            }
            // Rebounds
            if (enabledTypes.includes('rebounds') && actionType.includes('rebound')) {
                return true;
            }
            // Other plays (everything else)
            if (enabledTypes.includes('other') &&
                !actionType.includes('2pt') &&
                !actionType.includes('3pt') &&
                !actionType.includes('freethrow') &&
                !actionType.includes('block') &&
                !actionType.includes('steal') &&
                !actionType.includes('rebound')) {
                return true;
            }
            return false;
        });
    }
    // Apply sorting (default is newest first = !sortAscending)
    // For each period, plays with lower clock values are more recent
    result.sort(function (a, b) {
        // First compare by period
        var periodDiff = a.period - b.period;
        if (periodDiff !== 0) {
            return sortAscending ? periodDiff : -periodDiff;
        }
        // Then compare by clock within the same period
        // Convert clock strings to seconds for comparison
        var aSeconds = convertClockToSeconds(a.clock);
        var bSeconds = convertClockToSeconds(b.clock);
        return sortAscending ? bSeconds - aSeconds : aSeconds - bSeconds;
    });
    return result;
};
// Helper function to convert clock string to seconds
var convertClockToSeconds = function (clock) {
    var _j, _k;
    if (!clock)
        return 0;
    // Handle PT format
    if (clock.startsWith('PT')) {
        var minutes = parseInt(((_j = clock.match(/(\d+)M/)) === null || _j === void 0 ? void 0 : _j[1]) || '0');
        var seconds = parseFloat(((_k = clock.match(/(\d+\.\d+)S/)) === null || _k === void 0 ? void 0 : _k[1]) || '0');
        return minutes * 60 + seconds;
    }
    // Handle MM:SS format
    if (clock.includes(':')) {
        var _l = clock.split(':').map(parseFloat), minutes = _l[0], seconds = _l[1];
        return minutes * 60 + seconds;
    }
    // Handle direct seconds
    return parseFloat(clock);
};
// Update the main component to handle dropdown coordination
export var SidePanelPlayByPlay = function (_j) {
    var plays = _j.plays, homeTeam = _j.homeTeam, awayTeam = _j.awayTeam, gameId = _j.gameId, loading = _j.loading, onReplayCenterChange = _j.onReplayCenterChange, playerNameMap = _j.playerNameMap, parentShowVideoQueue = _j.showVideoQueue, onOpenReplayCenter = _j.onOpenReplayCenter, parentHasPlaysWithVideos = _j.hasPlaysWithVideos, onPlayVideoClick = _j.onPlayVideoClick;
    _h();
    var _k = useState(null), selectedPeriod = _k[0], setSelectedPeriod = _k[1];
    var _l = useState({
        scoring: true,
        defensive: true,
        rebounds: true,
        other: false,
    }), activeFilters = _l[0], setActiveFilters = _l[1];
    var _m = useState(false), sortAscending = _m[0], setSortAscending = _m[1];
    var _o = useState(false), isSmallScreen = _o[0], setIsSmallScreen = _o[1];
    var _p = useState(false), showVideoQueue = _p[0], setShowVideoQueue = _p[1];
    var _q = useState([]), queuedPlays = _q[0], setQueuedPlays = _q[1];
    var _r = useState(false), showNoVideosTooltip = _r[0], setShowNoVideosTooltip = _r[1];
    var containerRef = useRef(null);
    var tooltipTimerRef = useRef(null);
    // References to dropdown state setters for cross-component communication
    var periodSelectorRef = useRef(null);
    var filterSelectorRef = useRef(null);
    // Memoize queuedPlays to prevent unnecessary re-renders
    var memoizedQueuedPlays = useMemo(function () { return queuedPlays; }, [queuedPlays]);
    // Memoize callback functions
    var handleCloseVideoQueue = useCallback(function () {
        setShowVideoQueue(false);
        setQueuedPlays([]); // Clear the queue when closing
        onReplayCenterChange === null || onReplayCenterChange === void 0 ? void 0 : onReplayCenterChange(false); // Notify parent that replay center is closed
    }, [onReplayCenterChange]);
    var handleAddPlayToQueue = useCallback(function (play) {
        if (play.videoUrl || play.videoUuid) {
            setQueuedPlays(function (prev) {
                // Check if play is already in queue
                if (prev.some(function (p) {
                    return (p.videoUuid && p.videoUuid === play.videoUuid) ||
                        (p.videoUrl && p.videoUrl === play.videoUrl);
                })) {
                    return prev;
                }
                return __spreadArray(__spreadArray([], prev, true), [play], false);
            });
        }
    }, []);
    // Memoize the gameDate extraction
    var gameDate = useMemo(function () {
        if (plays && plays.length > 0 && plays[0].timeActual) {
            return new Date(plays[0].timeActual)
                .toISOString()
                .split('T')[0]
                .replaceAll('-', '/');
        }
        return new Date().toISOString().split('T')[0].replaceAll('-', '/');
    }, [plays]);
    // Create a local copy of the filtered plays to ensure video updates cause re-renders
    var _s = useState([]), filteredPlaysWithVideo = _s[0], setFilteredPlaysWithVideo = _s[1];
    // Memoize the filtering of plays to avoid recomputation on every render
    var getFilteredPlays = useCallback(function () {
        return filterPlays(plays, selectedPeriod, activeFilters, sortAscending);
    }, [plays, selectedPeriod, activeFilters, sortAscending]);
    // This effect updates the filteredPlaysWithVideo whenever plays or filters change
    useEffect(function () {
        var filtered = getFilteredPlays();
        setFilteredPlaysWithVideo(filtered);
    }, [getFilteredPlays]);
    // Process video updates for plays data
    var processVideoUpdates = useCallback(function (videoUpdates, currentPlays) {
        if (!videoUpdates || !videoUpdates.length) {
            console.log('No video updates to process');
            return null;
        }
        console.log("Processing ".concat(videoUpdates.length, " video updates for plays"));
        // Create a map of existing plays by actionNumber only for quick lookup
        var playsMap = new Map();
        currentPlays.forEach(function (play, index) {
            if (play.actionNumber) {
                var key = "".concat(play.actionNumber);
                playsMap.set(key, { play: play, index: index });
            }
        });
        // Track if we've made any updates
        var hasUpdates = false;
        // For each video update, find matching play and update it
        var updatedPlays = __spreadArray([], currentPlays, true);
        videoUpdates.forEach(function (update) {
            var actionNumber = update.actionNumber, period = update.period, videoUuid = update.videoUuid, videoUrl = update.videoUrl;
            var key = "".concat(actionNumber);
            if (playsMap.has(key)) {
                var index = playsMap.get(key).index;
                console.log("Updating play at index ".concat(index, " (action ").concat(actionNumber, ") with video data"));
                updatedPlays[index] = __assign(__assign({}, updatedPlays[index]), { videoUuid: videoUuid || updatedPlays[index].videoUuid, videoUrl: videoUrl || updatedPlays[index].videoUrl });
                hasUpdates = true;
            }
            else {
                console.log("No matching play found for action ".concat(actionNumber));
            }
        });
        // Return updated plays if we made changes, null otherwise
        return hasUpdates ? updatedPlays : null;
    }, []);
    // Process win probability updates for plays data
    var processWinProbUpdates = useCallback(function (winProbUpdates, currentPlays) {
        if (!winProbUpdates || !winProbUpdates.length) {
            console.log('No win probability updates to process');
            return null;
        }
        console.log("Processing ".concat(winProbUpdates.length, " win probability updates for plays"));
        // Create a map of existing plays by actionNumber only for quick lookup
        var playsMap = new Map();
        currentPlays.forEach(function (play, index) {
            if (play.actionNumber) {
                var key = "".concat(play.actionNumber);
                playsMap.set(key, { play: play, index: index });
            }
        });
        // Track if we've made any updates
        var hasUpdates = false;
        // For each win probability update, find matching play and update it
        var updatedPlays = __spreadArray([], currentPlays, true);
        winProbUpdates.forEach(function (update) {
            var actionNumber = update.actionNumber, period = update.period, winProb = update.winProb;
            var key = "".concat(actionNumber);
            if (playsMap.has(key)) {
                var index = playsMap.get(key).index;
                console.log("Updating play at index ".concat(index, " (action ").concat(actionNumber, ") with win probability: ").concat(winProb));
                updatedPlays[index] = __assign(__assign({}, updatedPlays[index]), { winProb: winProb !== undefined ? winProb : updatedPlays[index].winProb });
                hasUpdates = true;
            }
            else {
                console.log("No matching play found for action ".concat(actionNumber));
            }
        });
        // Return updated plays if we made changes, null otherwise
        return hasUpdates ? updatedPlays : null;
    }, []);
    // Handle direct updates from parent component (video and win probability)
    useEffect(function () {
        var handleMessage = function (event) {
            var _j, _k;
            // Handle video updates
            if (((_j = event.data) === null || _j === void 0 ? void 0 : _j.type) === 'PBP_VIDEO_UPDATE_DIRECT') {
                console.log('SidePanelPlayByPlay received direct video update:', event.data);
                var _l = event.data.payload, videoUpdates = _l.data, playByPlayData = _l.playByPlayData;
                // Process video updates
                var updatedPlays = processVideoUpdates(videoUpdates, plays);
                // Only update state if we've made changes
                if (updatedPlays) {
                    console.log('Updating plays with video data');
                    // Notify the parent component about the updates to maintain them
                    // across filtering and other UI interactions
                    if (typeof window !== 'undefined') {
                        window.postMessage({
                            type: 'PBP_PLAYS_UPDATED',
                            data: {
                                gameId: playByPlayData === null || playByPlayData === void 0 ? void 0 : playByPlayData.gameId,
                                plays: updatedPlays,
                            },
                        }, '*');
                    }
                    // Create a new filtered plays array with the updates
                    var filteredUpdatedPlays = filterPlays(updatedPlays, selectedPeriod, activeFilters, sortAscending);
                    // Update our local state with the filtered plays that have video
                    setFilteredPlaysWithVideo(filteredUpdatedPlays);
                }
            }
            // Handle win probability updates
            if (((_k = event.data) === null || _k === void 0 ? void 0 : _k.type) === 'PBP_WINPROB_UPDATE_DIRECT') {
                console.log('SidePanelPlayByPlay received direct win probability update:', event.data);
                var _m = event.data.payload, winProbUpdates = _m.data, playByPlayData = _m.playByPlayData;
                // Process win probability updates
                var updatedPlays = processWinProbUpdates(winProbUpdates, plays);
                // Only update state if we've made changes
                if (updatedPlays) {
                    console.log('Updating plays with win probability data');
                    // Notify the parent component about the updates to maintain them
                    // across filtering and other UI interactions
                    if (typeof window !== 'undefined') {
                        window.postMessage({
                            type: 'PBP_PLAYS_UPDATED',
                            data: {
                                gameId: playByPlayData === null || playByPlayData === void 0 ? void 0 : playByPlayData.gameId,
                                plays: updatedPlays,
                            },
                        }, '*');
                    }
                    // Create a new filtered plays array with the updates
                    var filteredUpdatedPlays = filterPlays(updatedPlays, selectedPeriod, activeFilters, sortAscending);
                    // Update our local state with the filtered plays
                    setFilteredPlaysWithVideo(filteredUpdatedPlays);
                }
            }
        };
        window.addEventListener('message', handleMessage);
        return function () {
            window.removeEventListener('message', handleMessage);
        };
    }, [
        plays,
        selectedPeriod,
        activeFilters,
        sortAscending,
        processVideoUpdates,
        processWinProbUpdates,
    ]);
    useEffect(function () {
        var checkScreenSize = function () {
            if (containerRef.current) {
                var containerWidth = containerRef.current.offsetWidth;
                setIsSmallScreen(containerWidth < 320);
            }
        };
        // Check on initial render
        checkScreenSize();
        // Set up resize observer to detect container size changes
        var resizeObserver = new ResizeObserver(checkScreenSize);
        if (containerRef.current) {
            resizeObserver.observe(containerRef.current);
        }
        // Cleanup function
        return function () {
            resizeObserver.disconnect();
        };
    }, []);
    // Close all dropdowns
    var closeAllDropdowns = function () {
        if (periodSelectorRef.current)
            periodSelectorRef.current(false);
        if (filterSelectorRef.current)
            filterSelectorRef.current(false);
    };
    // Close period dropdown
    var closePeriodDropdown = function () {
        if (periodSelectorRef.current)
            periodSelectorRef.current(false);
    };
    // Close filter dropdown
    var closeFilterDropdown = function () {
        if (filterSelectorRef.current)
            filterSelectorRef.current(false);
    };
    // Register dropdown state setters
    var registerPeriodSetter = function (setter) {
        periodSelectorRef.current = setter;
    };
    var registerFilterSetter = function (setter) {
        filterSelectorRef.current = setter;
    };
    // Get all plays that have video URLs
    var getPlaysWithVideos = useCallback(function (allPlays) {
        return allPlays.filter(function (play) {
            return Boolean(play.videoUrl || play.videoUuid);
        });
    }, []);
    // Memoized plays with videos
    var playsWithVideos = useMemo(function () {
        return getPlaysWithVideos(plays);
    }, [plays, getPlaysWithVideos]);
    var hasPlaysWithVideos = playsWithVideos.length > 0;
    // Track if we've done the initial auto-show
    var hasAutoShownRef = useRef(false);
    // Track the previous gameId to detect game switches
    var prevGameIdRef = useRef(gameId);
    // Reset Replay Center state when gameId changes (game switch)
    useEffect(function () {
        if (prevGameIdRef.current !== gameId) {
            // Game has changed - reset all replay center state
            setShowVideoQueue(false);
            setQueuedPlays([]);
            hasAutoShownRef.current = false; // Allow auto-show for new game
            prevGameIdRef.current = gameId;
            onReplayCenterChange === null || onReplayCenterChange === void 0 ? void 0 : onReplayCenterChange(false);
        }
    }, [gameId, onReplayCenterChange]);
    // Auto-show Replay Center on mount if plays with videos exist
    useEffect(function () {
        if (hasPlaysWithVideos && !hasAutoShownRef.current) {
            setQueuedPlays(playsWithVideos);
            setShowVideoQueue(true);
            hasAutoShownRef.current = true;
        }
    }, [hasPlaysWithVideos, playsWithVideos]);
    // Handle toggle for Replay Center button (show/hide Replay Center)
    var handleHighlightsToggle = useCallback(function () {
        if (showVideoQueue) {
            // Hide the Replay Center
            setShowVideoQueue(false);
            setQueuedPlays([]);
            onReplayCenterChange === null || onReplayCenterChange === void 0 ? void 0 : onReplayCenterChange(false);
        }
        else {
            // Show the Replay Center
            var videosPlays = getPlaysWithVideos(plays);
            if (videosPlays.length > 0) {
                setQueuedPlays(videosPlays);
                setShowVideoQueue(true);
                onReplayCenterChange === null || onReplayCenterChange === void 0 ? void 0 : onReplayCenterChange(true);
            }
            else {
                // Show tooltip when no videos available
                setShowNoVideosTooltip(true);
                if (tooltipTimerRef.current) {
                    clearTimeout(tooltipTimerRef.current);
                }
                tooltipTimerRef.current = setTimeout(function () {
                    setShowNoVideosTooltip(false);
                }, 3000);
            }
        }
    }, [showVideoQueue, plays, getPlaysWithVideos, onReplayCenterChange]);
    // Handle play click with video
    var handlePlayClick = useCallback(function (play) {
        if (play.videoUrl || play.videoUuid) {
            // Update state with the newly clicked play
            setShowVideoQueue(true);
            onReplayCenterChange === null || onReplayCenterChange === void 0 ? void 0 : onReplayCenterChange(true); // Notify parent that replay center is open
            // Add to queue if not already there
            handleAddPlayToQueue(play);
            // Notify parent so it can open replay center on feed and scroll to top
            onPlayVideoClick === null || onPlayVideoClick === void 0 ? void 0 : onPlayVideoClick(play);
        }
    }, [handleAddPlayToQueue, onReplayCenterChange, onPlayVideoClick]);
    // Clear timeout on unmount
    useEffect(function () {
        return function () {
            if (tooltipTimerRef.current) {
                clearTimeout(tooltipTimerRef.current);
            }
        };
    }, []);
    if (loading) {
        return (React.createElement("div", { className: "flex items-center justify-center p-8" },
            React.createElement(Loader2, { className: "h-8 w-8 animate-spin text-blue-500" })));
    }
    // Get all unique periods from plays
    var periods = plays && plays.length > 0
        ? Array.from(new Set(plays
            .map(function (play) { return play.period; })
            .filter(function (p) { return p !== undefined; }))).sort(function (a, b) { return a - b; })
        : [1, 2, 3, 4]; // Default to 4 quarters if no data
    // Handle filter changes
    var handleFilterChange = function (filterType, enabled) {
        setActiveFilters(function (prev) {
            var _j;
            return (__assign(__assign({}, prev), (_j = {}, _j[filterType] = enabled, _j)));
        });
    };
    // Handle period selection
    var handlePeriodChange = function (period) {
        setSelectedPeriod(period);
    };
    // Toggle sort order
    var toggleSortOrder = function () {
        setSortAscending(!sortAscending);
    };
    // The filtered plays are now in the filteredPlaysWithVideo state variable
    // Map play data to PlayCard format
    var mapPlayToPlayCardFormat = function (play) {
        return {
            description: play.description,
            clock: play.clock,
            period: play.period,
            teamId: play.teamId,
            teamTricode: play.teamTricode,
            scoreHome: play.scoreHome,
            scoreAway: play.scoreAway,
            personId: play.personId,
            playerName: play.playerName || (play.personId ? playerNameMap.get(String(play.personId)) : ''),
            actionType: play.actionType,
            subType: play.subType,
            shotResult: play.shotResult,
            winProb: play.winProb,
        };
    };
    // Check if a play has video
    var hasVideo = function (play) {
        return Boolean(play.videoUrl || play.videoUuid);
    };
    // Custom Period Selector with responsive styling
    var renderPeriodSelector = function () { return (React.createElement(SidePanelPeriodSelector, { periods: periods, selectedPeriod: selectedPeriod, onPeriodChange: handlePeriodChange, isSmallScreen: isSmallScreen, closeOtherDropdowns: closeFilterDropdown, registerSetter: registerPeriodSetter })); };
    // Custom Filter selector with responsive styling
    var renderFilterSelector = function () { return (React.createElement(SidePanelPlayFilter, { activeFilters: activeFilters, onFilterChange: handleFilterChange, isSmallScreen: isSmallScreen, closeOtherDropdowns: closePeriodDropdown, registerSetter: registerFilterSetter })); };
    // Custom Sort toggle with responsive styling
    var renderSortToggle = function () { return (React.createElement(SortToggleButton, { sortAscending: sortAscending, onToggle: toggleSortOrder, isSmallScreen: isSmallScreen, closeAllDropdowns: closeAllDropdowns })); };
    return (React.createElement("div", { className: "pt-1 px-3 pb-3", ref: containerRef },
        React.createElement("style", null, animationKeyframes),
        React.createElement("h2", { className: "text-sm font-normal mb-2 uppercase border-b border-gray-800 pb-1 text-center bg-gradient-to-b from-white to-gray-400 text-transparent bg-clip-text" }, "Feed"),
        plays && plays.length > 0 ? (React.createElement(React.Fragment, null,
            React.createElement("div", { className: "mb-4" },
                React.createElement("div", { className: "flex justify-center items-center space-x-2" },
                    renderPeriodSelector(),
                    renderFilterSelector(),
                    renderSortToggle())),
            React.createElement("div", { className: "space-y-4 max-h-[70vh] overflow-y-auto pr-2" }, filteredPlaysWithVideo.map(function (play, index) { return (React.createElement("div", { key: "play-".concat(play.actionNumber, "-").concat(index), className: "shadow-lg flex justify-center w-full relative group" },
                React.createElement(PlayCard, { play: mapPlayToPlayCardFormat(play), homeTeamId: homeTeam === null || homeTeam === void 0 ? void 0 : homeTeam.team_id, awayTeamId: awayTeam === null || awayTeam === void 0 ? void 0 : awayTeam.team_id, variant: "simple" }),
                hasVideo(play) && (React.createElement("button", { onClick: function () { return handlePlayClick(play); }, className: "absolute top-[12px] left-1/2 transform -translate-x-1/2 px-3 py-1.5 text-xs rounded-full text-white font-medium transition-all duration-300 transform hover:scale-105 bg-gradient-to-r from-[#4F5BFF] to-[#161EC6] hover:shadow-[0_0_15px_rgba(79,91,255,0.6)] z-10 flex items-center justify-center gap-1.5 cursor-pointer", title: "Play video highlight" },
                    React.createElement(PlayArrowIcon, { className: "transition-opacity duration-200", style: { fontSize: '14px', color: 'white' } }),
                    React.createElement("span", null, "Play"))))); })))) : (React.createElement("div", { className: "text-center py-10 text-gray-400" }, "No play-by-play data available"))));
};
_d = SidePanelPlayByPlay;
$RefreshReg$(_d, "SidePanelPlayByPlay");
_h(SidePanelPlayByPlay, "czzhKfQVm7/yogkMxeeXcsFzlKQ=");
export default SidePanelPlayByPlay;
