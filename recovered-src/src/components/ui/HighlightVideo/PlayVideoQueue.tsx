var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var _a, _b;
var _c;
_c = $RefreshSig$();
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PlayVideoPlayer } from './HighlightPlayer';
import { X, ChevronDown } from 'lucide-react';
import { Button } from '../button';
import { Sheet, SheetContent } from '../Sheet';
import { usePlayFilters } from './hooks/usePlayFilters';
import { ReplayFilterBar } from './ReplayFilterBar';
import { PlayListItem } from './PlayListItem';
// Define a simple utility function for conditional class names since we can't import cn
var cn = function () {
    var classes = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        classes[_i] = arguments[_i];
    }
    return classes.filter(Boolean).join(' ');
};
// Using React.memo to prevent re-renders when props haven't changed
export var PlayVideoQueue = React.memo(_a = _c(function PlayVideoQueue(_d) {
    var plays = _d.plays, gameDate = _d.gameDate, gameId = _d.gameId, onClose = _d.onClose, onAddPlay = _d.onAddPlay, homeTeamId = _d.homeTeamId, awayTeamId = _d.awayTeamId, playerNameMap = _d.playerNameMap, preSelectedPlayerId = _d.preSelectedPlayerId, focusedPlayActionNumber = _d.focusedPlayActionNumber;
    _c();
    var _e = useState(0), currentPlayIndex = _e[0], setCurrentPlayIndex = _e[1];
    var _f = useState([]), queuedPlays = _f[0], setQueuedPlays = _f[1];
    var _g = useState(typeof window !== 'undefined' ? window.innerWidth : 1024), windowWidth = _g[0], setWindowWidth = _g[1];
    var _h = useState(false), isTheaterMode = _h[0], setIsTheaterMode = _h[1];
    var _j = useState(false), isDropdownOpen = _j[0], setIsDropdownOpen = _j[1];
    var dropdownRef = useRef(null);
    // Use filter hook for play filtering
    var _k = usePlayFilters(queuedPlays, playerNameMap), playerFilter = _k.playerFilter, teamFilter = _k.teamFilter, periodFilter = _k.periodFilter, playTypeFilter = _k.playTypeFilter, setPlayerFilter = _k.setPlayerFilter, togglePlayerFilter = _k.togglePlayerFilter, setTeamFilter = _k.setTeamFilter, setPeriodFilter = _k.setPeriodFilter, setPlayTypeFilter = _k.setPlayTypeFilter, filterOptions = _k.filterOptions, filteredPlays = _k.filteredPlays, effectiveTeamFilter = _k.effectiveTeamFilter, isTeamFilterLocked = _k.isTeamFilterLocked, availablePlayerOptions = _k.availablePlayerOptions;
    // Ref to track a pending focus navigation (set when focusedPlayActionNumber triggers filter clearing)
    var pendingFocusActionRef = useRef(null);
    // Reset to first play when filters change, or navigate to focused play if pending
    useEffect(function () {
        if (pendingFocusActionRef.current != null) {
            if (filteredPlays.length > 0) {
                // Find and navigate to the focused play (filters have been cleared so it should be visible)
                var actionNum_1 = pendingFocusActionRef.current;
                var index = filteredPlays.findIndex(function (p) { return p.actionNumber === actionNum_1; });
                setCurrentPlayIndex(index >= 0 ? index : 0);
                pendingFocusActionRef.current = null;
            }
        }
        else {
            setCurrentPlayIndex(0);
        }
    }, [playerFilter, teamFilter, periodFilter, playTypeFilter, filteredPlays]);
    // When focusedPlayActionNumber changes, clear all filters and queue navigation to that play
    var prevFocusedRef = useRef(null);
    useEffect(function () {
        if (focusedPlayActionNumber != null && focusedPlayActionNumber !== prevFocusedRef.current) {
            prevFocusedRef.current = focusedPlayActionNumber;
            pendingFocusActionRef.current = focusedPlayActionNumber;
            // Clear all filters so the specific play is visible
            setPlayTypeFilter('all');
            setPlayerFilter(null);
            setTeamFilter(null);
            setPeriodFilter(null);
        }
    }, [focusedPlayActionNumber, setPlayTypeFilter, setPlayerFilter, setTeamFilter, setPeriodFilter]);
    // Pre-select player filter when preSelectedPlayerId is provided
    // This runs once when plays are loaded and a preSelectedPlayerId is available
    var preSelectedAppliedRef = useRef(false);
    useEffect(function () {
        console.log('[PlayVideoQueue] Pre-select effect - preSelectedPlayerId:', preSelectedPlayerId, 'queuedPlays.length:', queuedPlays.length, 'alreadyApplied:', preSelectedAppliedRef.current);
        // Only apply pre-selection once, when plays are first loaded
        if (preSelectedPlayerId && queuedPlays.length > 0 && !preSelectedAppliedRef.current) {
            // Check if player exists in the plays
            var playerExists = queuedPlays.some(function (play) { return play.personId === preSelectedPlayerId; });
            console.log('[PlayVideoQueue] Player exists in plays:', playerExists);
            if (playerExists) {
                console.log('[PlayVideoQueue] Setting player filter to:', preSelectedPlayerId.toString());
                setPlayerFilter([preSelectedPlayerId.toString()]);
                preSelectedAppliedRef.current = true;
            }
        }
    }, [preSelectedPlayerId, queuedPlays.length, setPlayerFilter]);
    // Use refs to track state without causing re-renders
    var prevPlaysRef = useRef([]);
    var prevGameIdRef = useRef(gameId);
    var playerRef = useRef(null);
    var theaterPlayerRef = useRef(null);
    var isPlayingRef = useRef(false);
    // Reset internal state when gameId changes (game switch)
    useEffect(function () {
        if (prevGameIdRef.current !== gameId) {
            // Game has changed - reset all internal state
            setCurrentPlayIndex(0);
            setQueuedPlays([]);
            setIsTheaterMode(false);
            prevPlaysRef.current = [];
            prevGameIdRef.current = gameId;
            preSelectedAppliedRef.current = false; // Allow pre-selection for new game
        }
    }, [gameId]);
    // Memoize callback functions to prevent new function creation on re-render
    var handleResize = useCallback(function () {
        // Save current video state before resize
        if (playerRef.current) {
            currentVideoStateRef.current = {
                currentTime: playerRef.current.currentTime,
                playbackRate: playerRef.current.playbackRate,
                isPlaying: !playerRef.current.paused,
                volume: playerRef.current.volume
            };
        }
        // Update window width (which triggers re-render)
        setWindowWidth(window.innerWidth);
    }, []);
    // Restore video playback state after resize or re-render
    useEffect(function () {
        // Skip on initial render
        if (playerRef.current && currentVideoStateRef.current.currentTime > 0) {
            var _d = currentVideoStateRef.current, currentTime = _d.currentTime, playbackRate = _d.playbackRate, isPlaying_1 = _d.isPlaying, volume = _d.volume;
            // Restore position and settings
            playerRef.current.currentTime = currentTime;
            playerRef.current.playbackRate = playbackRate;
            playerRef.current.volume = volume;
            // Restore play/pause state with a small delay to allow the player to initialize
            setTimeout(function () {
                if (playerRef.current) {
                    if (isPlaying_1) {
                        playerRef.current.play().catch(function (e) { return console.error("Error resuming video after resize:", e); });
                    }
                    else {
                        playerRef.current.pause();
                    }
                }
            }, 100);
            // If theater mode is active, sync that player too
            if (isTheaterMode && theaterPlayerRef.current) {
                theaterPlayerRef.current.currentTime = currentTime;
                theaterPlayerRef.current.playbackRate = playbackRate;
                setTimeout(function () {
                    if (theaterPlayerRef.current) {
                        if (isPlaying_1) {
                            theaterPlayerRef.current.play().catch(function (e) { return console.error("Error resuming theater video after resize:", e); });
                        }
                        else {
                            theaterPlayerRef.current.pause();
                        }
                    }
                }, 100);
            }
        }
    }, [windowWidth, isTheaterMode]);
    // Track window resize for responsive design
    useEffect(function () {
        // Throttled resize handler to avoid excessive state updates
        var resizeTimeout;
        var throttledResize = function () {
            if (resizeTimeout) {
                clearTimeout(resizeTimeout);
            }
            resizeTimeout = window.setTimeout(handleResize, 150);
        };
        window.addEventListener('resize', throttledResize);
        return function () {
            window.removeEventListener('resize', throttledResize);
            if (resizeTimeout) {
                clearTimeout(resizeTimeout);
            }
        };
    }, [handleResize]);
    // Only set queuedPlays initially or when plays is intentionally changed
    // Avoids the infinite update loop by comparing plays to prevPlaysRef
    useEffect(function () {
        // If no plays, nothing to do
        if (!plays || plays.length === 0)
            return;
        // Get previous play IDs from our ref
        var prevPlayIds = new Set(prevPlaysRef.current
            .map(function (p) { return p.videoUuid || p.videoUrl; })
            .filter(Boolean));
        // Get new play IDs
        var newPlayIds = new Set(plays
            .map(function (p) { return p.videoUuid || p.videoUrl; })
            .filter(Boolean));
        // If queue is empty, initialize it
        if (queuedPlays.length === 0) {
            setQueuedPlays(plays);
        }
        // If the set of videos is different (explicit user action, not just metadata update)
        else if (prevPlayIds.size !== newPlayIds.size ||
            // Compare sets by checking if every item in prevPlayIds is in newPlayIds
            Array.from(prevPlayIds).some(function (id) { return !newPlayIds.has(id); })) {
            // Save the current playback state if possible
            if (isPlayingRef.current && playerRef.current) {
                var currentTime_1 = playerRef.current.currentTime;
                var playbackRate_1 = playerRef.current.playbackRate;
                // Update queue without interrupting playback
                setQueuedPlays(function (prevQueue) {
                    // Schedule restoration of playback state on next tick
                    setTimeout(function () {
                        if (playerRef.current) {
                            playerRef.current.currentTime = currentTime_1;
                            playerRef.current.playbackRate = playbackRate_1;
                            playerRef.current.play().catch(function (e) { return console.error("Error resuming playback:", e); });
                        }
                    }, 0);
                    return plays;
                });
            }
            else {
                setQueuedPlays(plays);
            }
        }
        // Always update our ref with the current plays for future comparisons
        prevPlaysRef.current = plays;
    }, [plays, queuedPlays.length]);
    // Handle when a play finishes - advance to next in filtered list
    var handlePlayEnded = useCallback(function () {
        if (currentPlayIndex < filteredPlays.length - 1) {
            setCurrentPlayIndex(currentPlayIndex + 1);
        }
    }, [currentPlayIndex, filteredPlays.length]);
    // Add a play to the queue - memoize to prevent re-renders
    var addPlayToQueue = useCallback(function (play) {
        // Check if play already exists in the queue to avoid duplicates
        setQueuedPlays(function (prevQueue) {
            if (!prevQueue.some(function (p) {
                return (p.videoUuid && p.videoUuid === play.videoUuid) ||
                    (p.videoUrl && p.videoUrl === play.videoUrl);
            })) {
                return __spreadArray(__spreadArray([], prevQueue, true), [play], false);
            }
            return prevQueue;
        });
    }, []);
    // Track video player state for main player
    var handlePlayerRef = useCallback(function (node) {
        playerRef.current = node;
    }, []);
    // Track video player state for theater player
    var handleTheaterPlayerRef = useCallback(function (node) {
        theaterPlayerRef.current = node;
    }, []);
    // Track playback state and current time
    var handlePlaybackStateChange = useCallback(function (isPlaying) {
        isPlayingRef.current = isPlaying;
    }, []);
    // Handle play selection from dropdown
    var handlePlaySelect = useCallback(function (index) {
        setCurrentPlayIndex(index);
        setIsDropdownOpen(false);
        // If in theater mode, sync players
        if (isTheaterMode) {
            setTimeout(function () {
                if (playerRef.current && theaterPlayerRef.current) {
                    playerRef.current.muted = true;
                }
            }, 100);
        }
    }, [isTheaterMode]);
    // Toggle dropdown
    var toggleDropdown = useCallback(function () {
        setIsDropdownOpen(function (prev) { return !prev; });
    }, []);
    // Close dropdown when clicking outside
    useEffect(function () {
        var handleClickOutside = function (event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        if (isDropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return function () {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isDropdownOpen]);
    // Save video state on unmount or before resize-triggered re-renders
    var currentVideoStateRef = useRef({
        currentTime: 0,
        playbackRate: 1,
        isPlaying: false,
        volume: 1
    });
    // Handle theater mode toggle - simplified to just mute the original player
    var handleTheaterModeChange = useCallback(function (open) {
        setIsTheaterMode(open);
        // When theater mode is active, we mute the original player
        // When theater mode is closed, we unmute the original player
        if (playerRef.current) {
            playerRef.current.muted = open;
        }
        // When opening theater mode, sync time position from main to theater
        if (open && playerRef.current && theaterPlayerRef.current) {
            // Synchronize the current time and playback rate
            var currentTime_2 = playerRef.current.currentTime;
            var playbackRate_2 = playerRef.current.playbackRate;
            // Set theater player to match the main player
            setTimeout(function () {
                var _d;
                if (theaterPlayerRef.current) {
                    theaterPlayerRef.current.currentTime = currentTime_2;
                    theaterPlayerRef.current.playbackRate = playbackRate_2;
                    // Ensure theater player matches play/pause state
                    if ((_d = playerRef.current) === null || _d === void 0 ? void 0 : _d.paused) {
                        theaterPlayerRef.current.pause();
                    }
                    else {
                        theaterPlayerRef.current.play().catch(function (e) { return console.error("Error playing theater video:", e); });
                    }
                }
            }, 100);
        }
    }, []);
    // Add play to the queue when onAddPlay prop is called
    useEffect(function () {
        if (onAddPlay) {
            onAddPlay(addPlayToQueue);
        }
    }, [onAddPlay, addPlayToQueue]);
    if (queuedPlays.length === 0) {
        return (React.createElement("div", { className: "bg-black border border-gray-800 rounded-lg p-2 sm:p-4 w-full animate-pulseShadow relative z-10" },
            React.createElement("div", { className: "flex justify-between items-center mb-3 sm:mb-4" },
                React.createElement("h3", { className: "text-white text-[13px] sm:text-base md:text-lg font-semibold" }, "Play Videos"),
                React.createElement("button", { onClick: onClose, className: "p-0.5 sm:p-1 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-300", "aria-label": "Close" },
                    React.createElement(X, { className: "w-3 h-3 sm:w-4 sm:h-4" }))),
            React.createElement("div", { className: "text-gray-400 text-center text-xs sm:text-sm md:text-base py-4 sm:py-6 md:py-8" }, "No videos available. Click on a play with video to add it to the queue.")));
    }
    // Get current play from filtered list
    var currentPlay = filteredPlays[currentPlayIndex];
    return (React.createElement("div", { className: "bg-black border border-gray-800 rounded-lg overflow-hidden w-full animate-pulseShadow relative z-10" },
        React.createElement("div", { className: "p-2 sm:p-3 border-b border-gray-800" },
            React.createElement("div", { className: "flex justify-between items-center" },
                React.createElement("div", { className: "w-6 sm:w-7" }),
                React.createElement("h2", { className: "text-[10px] sm:text-xs md:text-sm font-semibold uppercase bg-gradient-to-b from-blue-300 via-white to-blue-400 text-transparent bg-clip-text whitespace-nowrap tracking-wider" },
                    windowWidth >= 360 && React.createElement("span", { className: "inline" }, "\uD83C\uDFA5 "),
                    "Replay Center"),
                React.createElement("button", { onClick: onClose, className: "p-0.5 sm:p-1 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-300", "aria-label": "Close video player" },
                    React.createElement(X, { className: "w-3 h-3 sm:w-4 sm:h-4" })))),
        React.createElement("div", { className: "px-3 py-2 bg-gray-950" },
            React.createElement(ReplayFilterBar, { playerFilter: playerFilter, teamFilter: teamFilter, periodFilter: periodFilter, playTypeFilter: playTypeFilter, effectiveTeamFilter: effectiveTeamFilter, isTeamFilterLocked: isTeamFilterLocked, availablePlayerOptions: availablePlayerOptions, onPlayerFilterChange: setPlayerFilter, onPlayerToggle: togglePlayerFilter, onTeamFilterChange: setTeamFilter, onPeriodFilterChange: setPeriodFilter, onPlayTypeFilterChange: setPlayTypeFilter, filterOptions: filterOptions })),
        React.createElement("div", { className: "px-3 pb-2 bg-gray-950 relative", ref: dropdownRef },
            currentPlay ? (React.createElement(PlayListItem, { play: currentPlay, index: currentPlayIndex, isSelected: true, onSelect: toggleDropdown, homeTeamId: homeTeamId, awayTeamId: awayTeamId, playerNameMap: playerNameMap, rightContent: React.createElement("div", { className: "flex items-center gap-2 ml-2 flex-shrink-0" },
                    React.createElement("span", { className: "text-xs text-gray-500" }, filteredPlays.length > 0 ? "".concat(currentPlayIndex + 1, "/").concat(filteredPlays.length) : '0/0'),
                    React.createElement(ChevronDown, { className: cn("w-4 h-4 text-gray-400 transition-transform duration-200", isDropdownOpen && "rotate-180") })) })) : (React.createElement("div", { className: "p-2 text-gray-500 text-sm cursor-pointer", onClick: toggleDropdown }, "Select a play")),
            isDropdownOpen && (React.createElement("div", { className: "absolute left-3 right-3 top-full mt-1 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50" },
                React.createElement("div", { className: "max-h-[280px] overflow-y-auto overscroll-contain", role: "listbox" },
                    React.createElement("div", { className: "p-1" }, filteredPlays.length === 0 ? (React.createElement("div", { className: "text-center py-4 text-gray-500 text-xs" }, "No plays match the selected filters")) : (filteredPlays.map(function (play, index) { return (React.createElement(PlayListItem, { key: play.videoUuid || play.videoUrl || index, play: play, index: index, isSelected: index === currentPlayIndex, onSelect: function () { return handlePlaySelect(index); }, homeTeamId: homeTeamId, awayTeamId: awayTeamId, playerNameMap: playerNameMap })); }))))))),
        React.createElement("div", { className: "w-full p-2 bg-gray-900 ".concat(isTheaterMode ? 'opacity-0' : 'opacity-100', " transition-opacity duration-300") },
            React.createElement("div", { className: "w-full aspect-video bg-black relative" }, filteredPlays.length > 0 ? (React.createElement(PlayVideoPlayer, { plays: filteredPlays, currentPlayIndex: currentPlayIndex, onPlayEnded: handlePlayEnded, gameDate: gameDate, gameId: gameId, onPlayerRef: handlePlayerRef, onPlaybackStateChange: handlePlaybackStateChange, onTheaterModeClick: function () { return handleTheaterModeChange(true); } })) : (React.createElement("div", { className: "absolute inset-0 flex items-center justify-center text-gray-500 text-sm" }, "No plays match the selected filters")))),
        React.createElement(Sheet, { open: isTheaterMode, onOpenChange: handleTheaterModeChange },
            React.createElement(SheetContent, { side: "bottom", className: "p-0 bg-black/80 border-none w-full h-full flex items-center justify-center", hideCloseButton: true },
                React.createElement("div", { className: "w-full max-w-5xl aspect-video" }, filteredPlays.length > 0 ? (React.createElement(PlayVideoPlayer, { plays: filteredPlays, currentPlayIndex: currentPlayIndex, onPlayEnded: handlePlayEnded, gameDate: gameDate, gameId: gameId, onPlayerRef: handleTheaterPlayerRef, onPlaybackStateChange: function (isPlaying) {
                        // Update the main isPlayingRef
                        isPlayingRef.current = isPlaying;
                        // Match the main player's play/pause state
                        if (playerRef.current) {
                            if (isPlaying && playerRef.current.paused) {
                                playerRef.current.play().catch(function () { });
                            }
                            else if (!isPlaying && !playerRef.current.paused) {
                                playerRef.current.pause();
                            }
                        }
                    } })) : (React.createElement("div", { className: "w-full h-full flex items-center justify-center text-gray-500 text-lg" }, "No plays match the selected filters"))),
                React.createElement(Button, { variant: "ghost", size: "sm", className: "absolute right-4 top-4 bg-black/40 hover:bg-black/60 text-white", onClick: function () { return handleTheaterModeChange(false); } },
                    React.createElement(X, { className: "h-6 w-6" }),
                    React.createElement("span", { className: "sr-only" }, "Close"))))));
}, "T9yl7iq4CjFNzq1wv9TDofHsnAg=", false, function () { return [usePlayFilters]; }));
$RefreshReg$(_a, "PlayVideoQueue$React.memo");
_b = PlayVideoQueue;
$RefreshReg$(_b, "PlayVideoQueue");
