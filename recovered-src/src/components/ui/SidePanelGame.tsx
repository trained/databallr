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
import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { ClipboardList } from 'lucide-react';
import PlaylistPlayOutlinedIcon from '@mui/icons-material/PlaylistPlayOutlined';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import userEventTracker from '@/lib/userEventTracker';
// Import the specialized side panel components
import { CollapsibleScoreboard } from './SidePanel/CollapsibleScoreboard';
import { FloatingNavDock } from './SidePanel/FloatingNavDock';
import { SidePanelBoxScore } from './SidePanel/SidePanelBoxScore';
import { SidePanelPlayByPlay } from './SidePanel/SidePanelPlayByPlay';
import { SidePanelTeamStats } from './SidePanel/SidePanelTeamStats';
import { SidePanelAIInsights } from './SidePanel/SidePanelAIInsights';
import { NotificationContainer } from './Notifications/NotificationContainer';
import { NotificationListener } from './Notifications/NotificationListener';
import { NotificationProvider } from './Notifications/NotificationContext';
import { GameSummaryListener } from './Summary/GameSummaryListener';
import { PlayVideoQueue } from './HighlightVideo/PlayVideoQueue';
// Import the helper and types from dataUtils
import { enrichRosterWithAdvancedStats, } from '@/lib/dataUtils';
var FEED_FILTER_RESET_SENTINEL_ACTION = -1;
var SidePanelGame = function (_c) {
    var _d, _e;
    var event = _c.event, scoreboard = _c.scoreboard, teamStats = _c.teamStats, boxscore = _c.boxscore, playByPlay = _c.playByPlay, awayAdvancedStats = _c.awayAdvancedStats, homeAdvancedStats = _c.homeAdvancedStats, originalAwayRoster = _c.awayRoster, originalHomeRoster = _c.homeRoster, gameId = _c.gameId, onDisconnect = _c.onDisconnect, onPlayByPlayUpdate = _c.onPlayByPlayUpdate, _f = _c.gamesForDate, gamesForDate = _f === void 0 ? [] : _f, _g = _c.events, events = _g === void 0 ? [] : _g, selectedDate = _c.selectedDate, onGameSelect = _c.onGameSelect, preSelectedPlayerId = _c.preSelectedPlayerId;
    _b();
    // Log preSelectedPlayerId when component renders
    console.log('[SidePanelGame] Rendering with preSelectedPlayerId:', preSelectedPlayerId);
    var _h = useState('boxscore'), activeSection = _h[0], setActiveSection = _h[1];
    var _j = useState(false), isScoreboardMinimized = _j[0], setIsScoreboardMinimized = _j[1];
    var _k = useState(false), hideScore = _k[0], setHideScore = _k[1];
    // Replay Center state (lifted from SidePanelPlayByPlay to share across sections)
    var _l = useState(false), showVideoQueue = _l[0], setShowVideoQueue = _l[1];
    var _m = useState([]), queuedPlays = _m[0], setQueuedPlays = _m[1];
    var _o = useState(false), feedReplayCenterOpen = _o[0], setFeedReplayCenterOpen = _o[1];
    var _p = useState(null), focusedPlayActionNumber = _p[0], setFocusedPlayActionNumber = _p[1];
    var hasAutoShownRef = useRef(false);
    var prevGameIdRef = useRef(gameId);
    var contentRef = useRef(null);
    // Get all plays that have video URLs
    var getPlaysWithVideos = useCallback(function (allPlays) {
        return allPlays.filter(function (play) {
            return Boolean(play.videoUrl || play.videoUuid);
        });
    }, []);
    // Memoized plays with videos
    var playsWithVideos = useMemo(function () {
        return getPlaysWithVideos((playByPlay === null || playByPlay === void 0 ? void 0 : playByPlay.actions) || []);
    }, [playByPlay === null || playByPlay === void 0 ? void 0 : playByPlay.actions, getPlaysWithVideos]);
    var hasPlaysWithVideos = playsWithVideos.length > 0;
    // Memoize the gameDate extraction for PlayVideoQueue
    var gameDate = useMemo(function () {
        var plays = (playByPlay === null || playByPlay === void 0 ? void 0 : playByPlay.actions) || [];
        if (plays.length > 0 && plays[0].timeActual) {
            return new Date(plays[0].timeActual)
                .toISOString()
                .split('T')[0]
                .replaceAll('-', '/');
        }
        return new Date().toISOString().split('T')[0].replaceAll('-', '/');
    }, [playByPlay === null || playByPlay === void 0 ? void 0 : playByPlay.actions]);
    // Reset Replay Center state when gameId changes (game switch)
    useEffect(function () {
        if (prevGameIdRef.current !== gameId) {
            // Game has changed - reset all replay center state
            setShowVideoQueue(false);
            setQueuedPlays([]);
            setFeedReplayCenterOpen(false);
            setFocusedPlayActionNumber(null);
            hasAutoShownRef.current = false; // Allow auto-show for new game
            prevGameIdRef.current = gameId;
        }
    }, [gameId]);
    // Auto-show Replay Center on mount if plays with videos exist
    useEffect(function () {
        if (hasPlaysWithVideos && !hasAutoShownRef.current) {
            setQueuedPlays(playsWithVideos);
            setShowVideoQueue(true);
            hasAutoShownRef.current = true;
        }
    }, [hasPlaysWithVideos, playsWithVideos]);
    // Handle closing the Replay Center
    var handleCloseVideoQueue = useCallback(function () {
        setShowVideoQueue(false);
        setQueuedPlays([]);
        setFeedReplayCenterOpen(false);
        setFocusedPlayActionNumber(null);
    }, []);
    // Handle opening the Replay Center
    var handleOpenReplayCenter = useCallback(function () {
        if (hasPlaysWithVideos) {
            setQueuedPlays(playsWithVideos);
            setShowVideoQueue(true);
            userEventTracker.trackButtonClick('open_replay_center', {
                gameId: gameId,
                hasVideos: true,
            });
        }
    }, [hasPlaysWithVideos, playsWithVideos, gameId]);
    // Handle Play button click from the feed section
    var handleFeedPlayClick = useCallback(function (play) {
        var _c, _d;
        // Open replay center on the feed page
        setShowVideoQueue(true);
        setFeedReplayCenterOpen(true);
        // Set the focused play so PlayVideoQueue clears filters and navigates to it
        // Some feed plays can miss actionNumber; use a sentinel to still trigger filter reset.
        setFocusedPlayActionNumber((_c = play.actionNumber) !== null && _c !== void 0 ? _c : FEED_FILTER_RESET_SENTINEL_ACTION);
        // Ensure all plays with videos are queued
        setQueuedPlays(playsWithVideos);
        // Scroll content to top so replay center is visible
        (_d = contentRef.current) === null || _d === void 0 ? void 0 : _d.scrollTo({ top: 0, behavior: 'smooth' });
        userEventTracker.trackButtonClick('feed_play_video_click', {
            gameId: gameId,
            actionNumber: play.actionNumber,
        });
    }, [playsWithVideos, gameId]);
    // Listen for PBP_PLAYS_UPDATED events to update our local state
    useEffect(function () {
        var handleWindowMessage = function (event) {
            var _c, _d;
            if (((_c = event.data) === null || _c === void 0 ? void 0 : _c.type) === 'PBP_PLAYS_UPDATED' && ((_d = event.data) === null || _d === void 0 ? void 0 : _d.data)) {
                var _e = event.data.data, updatedGameId = _e.gameId, updatedPlays = _e.plays;
                // Only update if this is for our game
                if (updatedGameId === gameId && playByPlay && updatedPlays) {
                    console.log("SidePanelGame: Updating play-by-play data with ".concat(updatedPlays.length, " plays"));
                    // Create an updated PlayByPlayData object
                    var updatedPlayByPlayData = __assign(__assign({}, playByPlay), { actions: updatedPlays });
                    // Call the callback to update parent component's state if provided
                    if (onPlayByPlayUpdate) {
                        console.log('Calling onPlayByPlayUpdate to update SidePanel state');
                        onPlayByPlayUpdate(updatedPlayByPlayData);
                    }
                    // Forward this to any component that needs it
                    window.postMessage({
                        type: 'PBP_PLAYS_UPDATE_PROCESSED',
                        payload: {
                            gameId: updatedGameId,
                            playByPlayData: updatedPlayByPlayData
                        }
                    }, '*');
                }
            }
        };
        window.addEventListener('message', handleWindowMessage);
        return function () {
            window.removeEventListener('message', handleWindowMessage);
        };
    }, [gameId, playByPlay, onPlayByPlayUpdate]);
    // Set up message listener for notifications and game summary
    useEffect(function () {
        var _c;
        // Check if chrome.runtime is available (e.g., in browser extension context)
        if (!((_c = chrome === null || chrome === void 0 ? void 0 : chrome.runtime) === null || _c === void 0 ? void 0 : _c.onMessage)) {
            console.warn('chrome.runtime.onMessage is not available. Notification listener not initialized.');
            return;
        }
        var handleMessage = function (message) {
            var _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
            console.log('SidePanelGame received message:', message);
            // Check for notification action from background
            if (message.action === 'notification') {
                console.log("Received notification in side panel with server timestamp ".concat(((_c = message.payload) === null || _c === void 0 ? void 0 : _c.timestamp) || 'unknown', "."));
                try {
                    // Verify this notification is for the current game if it has a gameId
                    var notificationGameId = (_d = message.payload) === null || _d === void 0 ? void 0 : _d.gameId;
                    if (notificationGameId &&
                        gameId &&
                        notificationGameId !== gameId) {
                        console.log("Ignoring notification for game ".concat(notificationGameId, " - currently displaying ").concat(gameId));
                        return;
                    }
                    // Dispatch a custom event
                    window.postMessage({ type: 'NOTIFICATION', payload: message.payload || {} }, '*');
                    console.log('Dispatched NOTIFICATION event to window');
                }
                catch (error) {
                    console.error('Error processing notification:', error);
                }
            }
            // Handle play-by-play video update
            if (message.action === 'pbp_video_update') {
                console.log("Received video update in SidePanelGame:", message);
                try {
                    // Verify this video update is for the current game
                    var videoUpdateGameId = (_e = message.payload) === null || _e === void 0 ? void 0 : _e.gameId;
                    if (videoUpdateGameId && gameId && videoUpdateGameId !== gameId) {
                        console.log("Ignoring video update for game ".concat(videoUpdateGameId, " - currently displaying ").concat(gameId));
                        return;
                    }
                    if (playByPlay && ((_g = (_f = message.payload) === null || _f === void 0 ? void 0 : _f.data) === null || _g === void 0 ? void 0 : _g.length)) {
                        // Forward the update to any components that need it
                        window.postMessage({
                            type: 'PBP_VIDEO_UPDATE_DIRECT',
                            payload: {
                                data: message.payload.data,
                                playByPlayData: playByPlay
                            }
                        }, '*');
                        console.log('Forwarded video update to PlayByPlayList component with current playByPlay data');
                    }
                    else {
                        console.log('Cannot process video update - no play-by-play data available in SidePanelGame');
                    }
                }
                catch (error) {
                    console.error('Error handling video update in SidePanelGame:', error);
                }
            }
            // Handle play-by-play win probability update
            if (message.action === 'pbp_winprob_update') {
                console.log("Received win probability update in SidePanelGame:", message);
                try {
                    // Verify this win probability update is for the current game
                    var winProbUpdateGameId = (_h = message.payload) === null || _h === void 0 ? void 0 : _h.gameId;
                    if (winProbUpdateGameId && gameId && winProbUpdateGameId !== gameId) {
                        console.log("Ignoring win probability update for game ".concat(winProbUpdateGameId, " - currently displaying ").concat(gameId));
                        return;
                    }
                    if (playByPlay && ((_k = (_j = message.payload) === null || _j === void 0 ? void 0 : _j.data) === null || _k === void 0 ? void 0 : _k.length)) {
                        // Forward the update to any components that need it
                        window.postMessage({
                            type: 'PBP_WINPROB_UPDATE_DIRECT',
                            payload: {
                                data: message.payload.data,
                                playByPlayData: playByPlay
                            }
                        }, '*');
                        console.log('Forwarded win probability update to PlayByPlayList component with current playByPlay data');
                    }
                    else {
                        console.log('Cannot process win probability update - no play-by-play data available in SidePanelGame');
                    }
                }
                catch (error) {
                    console.error('Error handling win probability update in SidePanelGame:', error);
                }
            }
            // Handle play-by-play actions update
            if (message.action === 'PBP_PLAYS_UPDATED') {
                console.log("Received plays update in SidePanelGame:", message);
                try {
                    // Verify this plays update is for the current game
                    var playsUpdateGameId = (_l = message.payload) === null || _l === void 0 ? void 0 : _l.gameId;
                    if (playsUpdateGameId && gameId && playsUpdateGameId !== gameId) {
                        console.log("Ignoring plays update for game ".concat(playsUpdateGameId, " - currently displaying ").concat(gameId));
                        return;
                    }
                    if ((_m = message.payload) === null || _m === void 0 ? void 0 : _m.data) {
                        // Call the callback to update parent component's state if provided
                        if (onPlayByPlayUpdate && playByPlay) {
                            console.log('Calling onPlayByPlayUpdate from chrome message handler');
                            var updatedPlayByPlayData = __assign(__assign({}, playByPlay), { actions: message.payload.data });
                            onPlayByPlayUpdate(updatedPlayByPlayData);
                        }
                        // Update the play-by-play state
                        window.postMessage({
                            type: 'PBP_PLAYS_UPDATED_DIRECT',
                            payload: {
                                playByPlayData: message.payload.data
                            }
                        }, '*');
                        console.log('Forwarded updated plays to PlayByPlayList component');
                    }
                    else {
                        console.log('Cannot process plays update - no updated data available in message');
                    }
                }
                catch (error) {
                    console.error('Error handling plays update in SidePanelGame:', error);
                }
            }
            // Handle summary error
            if (message.action === 'summary_error') {
                console.error("Game summary error in side panel:", (_o = message.payload) === null || _o === void 0 ? void 0 : _o.error);
                try {
                    // Show error notification and reset the cooldown
                    window.postMessage({
                        type: 'gamedash-notification',
                        notificationData: {
                            type: 'gamedash-admin',
                            title: 'Error',
                            message: "Failed to generate summary: ".concat((_p = message.payload) === null || _p === void 0 ? void 0 : _p.error),
                            priority: 1,
                        },
                    }, '*');
                    // Also explicitly send another message to reset the cooldown
                    window.postMessage({
                        type: 'RESET_SUMMARY_COOLDOWN',
                    }, '*');
                    console.log('Dispatched summary error notifications to window');
                }
                catch (error) {
                    console.error('Error handling summary error in side panel:', error);
                }
            }
        };
        // Add message listener
        chrome.runtime.onMessage.addListener(handleMessage);
        // Clean up listener
        return function () {
            chrome.runtime.onMessage.removeListener(handleMessage);
        };
    }, [gameId, playByPlay, onPlayByPlayUpdate]);
    // Memoize the enriched rosters
    var enrichedHomeRoster = useMemo(function () {
        console.log('Memoizing enriched home roster...');
        return enrichRosterWithAdvancedStats(originalHomeRoster, homeAdvancedStats);
    }, [originalHomeRoster, homeAdvancedStats]);
    var enrichedAwayRoster = useMemo(function () {
        console.log('Memoizing enriched away roster...');
        return enrichRosterWithAdvancedStats(originalAwayRoster, awayAdvancedStats);
    }, [originalAwayRoster, awayAdvancedStats]);
    // Create player name lookup map from roster data (personId → full name)
    // Using roster data (loaded at game init) instead of boxscore for reliability
    var playerNameMap = useMemo(function () {
        var _c, _d;
        var map = new Map();
        (_c = originalHomeRoster === null || originalHomeRoster === void 0 ? void 0 : originalHomeRoster.roster) === null || _c === void 0 ? void 0 : _c.forEach(function (p) {
            if (p.nbaComID && p.longName) {
                map.set(p.nbaComID.toString(), p.longName);
            }
        });
        (_d = originalAwayRoster === null || originalAwayRoster === void 0 ? void 0 : originalAwayRoster.roster) === null || _d === void 0 ? void 0 : _d.forEach(function (p) {
            if (p.nbaComID && p.longName) {
                map.set(p.nbaComID.toString(), p.longName);
            }
        });
        return map;
    }, [originalHomeRoster, originalAwayRoster]);
    // Navigation items for the floating dock
    var navItems = [
        {
            id: 'boxscore',
            title: "Box Score",
            icon: React.createElement(ClipboardList, { className: "h-5 w-5" })
        },
        {
            id: 'feed',
            title: "Feed",
            icon: React.createElement(PlaylistPlayOutlinedIcon, { className: "h-4 w-4" })
        },
        {
            id: 'teamstats',
            title: "Team Stats",
            icon: React.createElement(GroupsRoundedIcon, { className: "h-4 w-4" })
        },
        {
            id: 'predictions',
            title: "AI Insights",
            icon: React.createElement(InsightsRoundedIcon, { className: "h-4 w-4" })
        }
    ];
    // Handle navigation item click
    var handleSectionChange = function (section) {
        setActiveSection(section);
        userEventTracker.track('side_panel_section_change', {
            game_id: gameId,
            section: section,
            home_team: event.game_data.team.home.team_abbreviation,
            away_team: event.game_data.team.away.team_abbreviation,
        });
    };
    // Handle scoreboard minimize/maximize
    var handleToggleScoreboardMinimize = function () {
        setIsScoreboardMinimized(!isScoreboardMinimized);
        userEventTracker.track('side_panel_scoreboard_minimize', {
            game_id: gameId,
            minimized: !isScoreboardMinimized,
            home_team: event.game_data.team.home.team_abbreviation,
            away_team: event.game_data.team.away.team_abbreviation,
        });
    };
    // Handle score visibility toggle
    var handleToggleScoreVisibility = function () {
        setHideScore(!hideScore);
        userEventTracker.track('side_panel_score_visibility', {
            game_id: gameId,
            hidden: !hideScore,
            home_team: event.game_data.team.home.team_abbreviation,
            away_team: event.game_data.team.away.team_abbreviation,
        });
    };
    // Handle replay center open/close (no-op, scoreboard stays as-is)
    var handleReplayCenterChange = function (_isOpen) {
    };
    // Handle disconnect - This wrapper calls the prop function
    var handleDisconnectWrapper = function () {
        userEventTracker.track('side_panel_disconnect', {
            game_id: gameId,
            home_team: event.game_data.team.home.team_abbreviation,
            away_team: event.game_data.team.away.team_abbreviation,
        });
        onDisconnect(); // Call the actual disconnect function passed via props
    };
    // Handle game selection from horizontal games list
    var handleGameSelect = function (selectedGameId) {
        // If the selected game is the same as current game, do nothing
        if (selectedGameId === gameId) {
            return;
        }
        // Find the event for the selected game
        var selectedEvent = events.find(function (e) { return e.game_data.game_id === selectedGameId; });
        if (!selectedEvent) {
            console.error("Event not found for game ID: ".concat(selectedGameId));
            return;
        }
        // Track the game selection
        userEventTracker.track('side_panel_game_select', {
            from_game_id: gameId,
            to_game_id: selectedGameId,
            home_team: selectedEvent.game_data.team.home.team_abbreviation,
            away_team: selectedEvent.game_data.team.away.team_abbreviation,
        });
        // Send side_panel_mode message to connect to the new game
        // This will trigger the same connection logic as EventCard's connect button
        try {
            chrome.runtime.sendMessage({
                action: 'side_panel_mode',
                event: selectedEvent,
                gameId: selectedGameId,
            });
        }
        catch (error) {
            console.error('Error sending side_panel_mode message:', error);
        }
        // If onGameSelect prop is provided, call it as well
        if (onGameSelect) {
            onGameSelect(selectedGameId);
        }
    };
    // Render content based on active section
    var renderContent = function () {
        switch (activeSection) {
            case 'feed':
                return (React.createElement(SidePanelPlayByPlay, { plays: (playByPlay === null || playByPlay === void 0 ? void 0 : playByPlay.actions) || [], homeTeam: event.game_data.team.home, awayTeam: event.game_data.team.away, gameId: gameId, loading: !playByPlay, onReplayCenterChange: handleReplayCenterChange, playerNameMap: playerNameMap, showVideoQueue: showVideoQueue, onOpenReplayCenter: handleOpenReplayCenter, hasPlaysWithVideos: hasPlaysWithVideos, onPlayVideoClick: handleFeedPlayClick }));
            case 'boxscore':
                return (React.createElement(SidePanelBoxScore, { rosters: { homeRoster: enrichedHomeRoster, awayRoster: enrichedAwayRoster }, boxscore: boxscore, homeTeam: event.game_data.team.home, awayTeam: event.game_data.team.away, loading: !boxscore || !enrichedHomeRoster || !enrichedAwayRoster }));
            case 'teamstats':
                return (React.createElement(SidePanelTeamStats, { teamStats: teamStats, homeAdvancedStats: homeAdvancedStats, awayAdvancedStats: awayAdvancedStats, homeTeam: event.game_data.team.home, awayTeam: event.game_data.team.away, loading: !teamStats, scoreboard: scoreboard }));
            case 'predictions':
                return React.createElement(SidePanelAIInsights, null);
            default:
                return (React.createElement("div", { className: "text-center py-10 text-gray-400" }, "Select a section to view"));
        }
    };
    return (React.createElement("div", { className: "h-full flex flex-col bg-black text-white" },
        React.createElement(CollapsibleScoreboard, { game: scoreboard, teamStats: teamStats, homeTeam: event.game_data.team.home, awayTeam: event.game_data.team.away, isMinimized: isScoreboardMinimized, hideScore: hideScore, onToggleMinimize: handleToggleScoreboardMinimize, onBack: onDisconnect, gamesForDate: gamesForDate, selectedDate: selectedDate, onGameSelect: handleGameSelect, events: events }),
        React.createElement("div", { ref: contentRef, className: "flex-1 overflow-y-auto pb-20 relative z-0" },
            showVideoQueue && queuedPlays.length > 0 && (activeSection === 'boxscore' || (activeSection === 'feed' && feedReplayCenterOpen)) && (React.createElement("div", { className: "px-3 pt-1 mb-2" },
                React.createElement(PlayVideoQueue, { plays: queuedPlays, gameDate: gameDate, gameId: gameId, homeTeamId: (_d = event.game_data.team.home) === null || _d === void 0 ? void 0 : _d.team_id, awayTeamId: (_e = event.game_data.team.away) === null || _e === void 0 ? void 0 : _e.team_id, onClose: handleCloseVideoQueue, playerNameMap: playerNameMap, preSelectedPlayerId: feedReplayCenterOpen ? null : preSelectedPlayerId, focusedPlayActionNumber: focusedPlayActionNumber }))),
            activeSection === 'boxscore' && !showVideoQueue && hasPlaysWithVideos && (React.createElement("div", { className: "flex justify-center w-full px-3 pt-4 mb-2" },
                React.createElement("div", { className: "relative w-full max-w-md p-[1px] rounded-full bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 shadow-[0_0_20px_rgba(0,0,0,0.6)] transition-all duration-300" },
                    React.createElement("button", { onClick: handleOpenReplayCenter, className: "w-full py-2.5 px-4 rounded-full text-xs font-semibold text-slate-200 bg-black/60 hover:bg-black/80 hover:text-white transition-all duration-300 flex items-center justify-center gap-2 border border-white/10" },
                        React.createElement("span", null, "\u25CF"),
                        " Open Replay Center")))),
            renderContent()),
        React.createElement(NotificationProvider, null,
            React.createElement(NotificationListener, null),
            React.createElement("div", { className: "fixed bottom-[5.5rem] left-0 right-0 z-51 px-2" },
                React.createElement(NotificationContainer, { mode: "inline" })),
            React.createElement(GameSummaryListener, null)),
        React.createElement(FloatingNavDock, { items: navItems, activeSection: activeSection, onSectionChange: handleSectionChange, onDisconnect: handleDisconnectWrapper })));
};
_a = SidePanelGame;
$RefreshReg$(_a, "SidePanelGame");
_b(SidePanelGame, "BFCgrLm7XukYTF5KGsJWniY5yg4=");
export default SidePanelGame;
