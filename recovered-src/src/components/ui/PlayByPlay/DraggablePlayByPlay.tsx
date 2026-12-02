var _a;
var _b;
_b = $RefreshSig$();
import React, { useState, useEffect } from 'react';
import { PlayByPlay } from './PlayByPlay';
import userEventTracker from '@/lib/userEventTracker';
export function DraggablePlayByPlay(_c) {
    var event = _c.event, playByPlayData = _c.playByPlayData;
    _b();
    var _d = useState(true), isVisible = _d[0], setIsVisible = _d[1];
    var _e = useState(playByPlayData), playsData = _e[0], setPlaysData = _e[1];
    var _f = useState(!playByPlayData), isLoading = _f[0], setIsLoading = _f[1];
    useEffect(function () {
        var _c;
        // Track component rendered
        userEventTracker.track('play_by_play_opened', {
            event_id: event === null || event === void 0 ? void 0 : event._id,
            game_id: (_c = event === null || event === void 0 ? void 0 : event.game_data) === null || _c === void 0 ? void 0 : _c.game_id,
            view_type: 'horizontal_cards',
        });
        // Update plays data when props change
        if (playByPlayData) {
            console.log('PlayByPlayData received:', playByPlayData);
            setPlaysData(playByPlayData);
            setIsLoading(false);
        }
        // Listen for visibility toggle messages and play-by-play updates
        var handleMessage = function (msg) {
            var _c, _d, _e, _f, _g, _h, _j, _k;
            if (((_c = msg.data) === null || _c === void 0 ? void 0 : _c.type) === 'TOGGLE_COMPONENT' &&
                (((_d = msg.data) === null || _d === void 0 ? void 0 : _d.component) === 'playByPlay' ||
                    ((_e = msg.data) === null || _e === void 0 ? void 0 : _e.component) === 'playbyplay')) {
                setIsVisible(!!msg.data.visible);
            }
            // Handle play-by-play updates
            if (((_f = msg.data) === null || _f === void 0 ? void 0 : _f.type) === 'PLAY_BY_PLAY_UPDATE') {
                console.log('Received play-by-play update:', msg.data);
                if ((_j = (_h = (_g = msg.data) === null || _g === void 0 ? void 0 : _g.data) === null || _h === void 0 ? void 0 : _h.data) === null || _j === void 0 ? void 0 : _j.plays) {
                    setPlaysData({
                        actions: msg.data.data.data.plays,
                        gameId: msg.data.data.data.gameId || ((_k = event === null || event === void 0 ? void 0 : event.game_data) === null || _k === void 0 ? void 0 : _k.game_id),
                    });
                    setIsLoading(false);
                }
            }
        };
        window.addEventListener('message', handleMessage);
        // Add smooth scrolling behavior for horizontal play scrolling
        document.documentElement.style.scrollBehavior = 'smooth';
        // Enable horizontal scroll with mousewheel
        var enableHorizontalScroll = function (event) {
            var playListElement = document.querySelector('.overflow-x-auto');
            if (playListElement &&
                event.target &&
                playListElement.contains(event.target)) {
                event.preventDefault();
                playListElement.scrollLeft += event.deltaY;
            }
        };
        document.addEventListener('wheel', enableHorizontalScroll, {
            passive: false,
        });
        return function () {
            window.removeEventListener('message', handleMessage);
            document.removeEventListener('wheel', enableHorizontalScroll);
            // Reset scrolling behavior
            document.documentElement.style.scrollBehavior = '';
        };
    }, [event, playByPlayData]);
    var handleClose = function () {
        var _c;
        setIsVisible(false);
        // Track component closed
        userEventTracker.track('play_by_play_closed', {
            event_id: event === null || event === void 0 ? void 0 : event._id,
            game_id: (_c = event === null || event === void 0 ? void 0 : event.game_data) === null || _c === void 0 ? void 0 : _c.game_id,
        });
        // Notify other components about visibility change
        window.postMessage({
            type: 'TOGGLE_COMPONENT',
            component: 'playByPlay',
            visible: false,
        }, '*');
    };
    if (!isVisible) {
        return null;
    }
    return (React.createElement(PlayByPlay, { onClose: handleClose, event: event, initialData: playsData, loading: isLoading }));
}
_a = DraggablePlayByPlay;
$RefreshReg$(_a, "DraggablePlayByPlay");
_b(DraggablePlayByPlay, "EjsUd08+CanAILLoHSR1Qiq/S0M=");
