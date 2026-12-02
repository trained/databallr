var _a, _b;
var _c, _d;
_c = $RefreshSig$();
_d = $RefreshSig$();
import { buildNbaVideoEventUrl, buildNbaVideoPosterUrl } from '@/lib/api';
import React, { useRef, useEffect, useState } from 'react';
import { Maximize } from 'lucide-react';
import userEventTracker from '@/lib/userEventTracker';
// Traditional highlight player for use with NBA event data
export default function HighlightPlayer(_e) {
    var highlights = _e.highlights, gameDate = _e.gameDate, gameId = _e.gameId;
    _c();
    highlights.sort(function (a, b) { return a.eventNum - b.eventNum; });
    var videoRef = useRef(null);
    var _f = useState(0), currentIndex = _f[0], setCurrentIndex = _f[1];
    var _g = useState(''), videoSrc = _g[0], setVideoSrc = _g[1];
    var _h = useState(''), poster = _h[0], setPoster = _h[1];
    useEffect(function () {
        var videoEl = videoRef.current;
        if (!videoEl)
            return;
        var handleEnded = function () {
            setCurrentIndex(function (idx) { return idx + 1; });
        };
        videoEl.addEventListener('ended', handleEnded);
        return function () {
            videoEl.removeEventListener('ended', handleEnded);
        };
    }, []);
    useEffect(function () {
        // If we have more highlights
        highlights.sort(function (a, b) { return a.eventNum - b.eventNum; });
        if (currentIndex < highlights.length) {
            var _e = highlights[currentIndex], eventNum = _e.eventNum, uuid = _e.uuid;
            var videoEl = videoRef.current;
            var videoSrc_1 = buildNbaVideoEventUrl(gameDate, gameId, eventNum, uuid);
            setVideoSrc(videoSrc_1);
            var poster_1 = buildNbaVideoPosterUrl(gameDate, gameId, eventNum, uuid);
            setPoster(poster_1);
            videoEl.src = videoSrc_1;
            // Attempt to play. Mute if you need guaranteed autoplay.
            videoEl.play().catch(function (err) {
                console.warn('Autoplay failed. Possibly browser policy?', err);
            });
        }
        else {
            console.log('All highlights finished.');
        }
    }, [currentIndex, highlights]);
    return (React.createElement("video", { ref: videoRef, id: "gamedash-highlight-player", controls: true, preload: "auto", playsInline: true, poster: poster, muted // Enable muted for autoplay
        : true, style: { width: '100%', maxWidth: 800 }, autoPlay: true }));
}
_a = HighlightPlayer;
$RefreshReg$(_a, "HighlightPlayer");
_c(HighlightPlayer, "ZuQXoe/VB5wzUfU4MWv1/eJNp8E=");
// Play video component that works with the Play type
export function PlayVideoPlayer(_e) {
    var plays = _e.plays, currentPlayIndex = _e.currentPlayIndex, onPlayEnded = _e.onPlayEnded, gameDate = _e.gameDate, gameId = _e.gameId, onPlayerRef = _e.onPlayerRef, onPlaybackStateChange = _e.onPlaybackStateChange, onTheaterModeClick = _e.onTheaterModeClick;
    _d();
    var videoRef = useRef(null);
    var _f = useState(''), videoSrc = _f[0], setVideoSrc = _f[1];
    var _g = useState(''), poster = _g[0], setPoster = _g[1];
    // Pass the video element to parent through ref callback if provided
    useEffect(function () {
        if (onPlayerRef && videoRef.current) {
            onPlayerRef(videoRef.current);
        }
        return function () {
            if (onPlayerRef) {
                onPlayerRef(null);
            }
        };
    }, [onPlayerRef]);
    useEffect(function () {
        var videoEl = videoRef.current;
        if (!videoEl)
            return;
        var handleEnded = function () {
            onPlayEnded();
        };
        var handlePlay = function () {
            if (onPlaybackStateChange) {
                onPlaybackStateChange(true);
            }
        };
        var handlePause = function () {
            if (onPlaybackStateChange) {
                onPlaybackStateChange(false);
            }
        };
        videoEl.addEventListener('ended', handleEnded);
        videoEl.addEventListener('play', handlePlay);
        videoEl.addEventListener('pause', handlePause);
        return function () {
            videoEl.removeEventListener('ended', handleEnded);
            videoEl.removeEventListener('play', handlePlay);
            videoEl.removeEventListener('pause', handlePause);
        };
    }, [onPlayEnded, onPlaybackStateChange]);
    useEffect(function () {
        if (plays.length === 0 || currentPlayIndex >= plays.length) {
            return;
        }
        var currentPlay = plays[currentPlayIndex];
        var videoEl = videoRef.current;
        if (!videoEl)
            return;
        // Notify of pause state when changing videos
        if (onPlaybackStateChange) {
            onPlaybackStateChange(false);
        }
        if (currentPlay.videoUrl) {
            // Direct URL provided
            setVideoSrc(currentPlay.videoUrl);
            setPoster(''); // No poster for direct URLs
            videoEl.src = currentPlay.videoUrl;
        }
        else if (currentPlay.videoUuid && currentPlay.actionNumber) {
            // Build URL from components using the NBA video API
            var eventNum = currentPlay.actionNumber;
            var uuid = currentPlay.videoUuid;
            var videoSrc_2 = buildNbaVideoEventUrl(gameDate, gameId, eventNum, uuid);
            var poster_2 = buildNbaVideoPosterUrl(gameDate, gameId, eventNum, uuid);
            setVideoSrc(videoSrc_2);
            setPoster(poster_2);
            videoEl.src = videoSrc_2;
        }
        else {
            console.warn('Play does not have valid video data:', currentPlay);
            onPlayEnded(); // Skip to next if this one doesn't have video
            return;
        }
        // Attempt to play
        videoEl.play()
            .then(function () {
            if (onPlaybackStateChange) {
                onPlaybackStateChange(true);
            }
        })
            .catch(function (err) {
            console.warn('Autoplay failed. Possibly browser policy?', err);
            if (onPlaybackStateChange) {
                onPlaybackStateChange(false);
            }
        });
    }, [currentPlayIndex, plays, gameDate, gameId, onPlayEnded, onPlaybackStateChange]);
    return (React.createElement("div", { className: "relative w-full h-full group" },
        React.createElement("video", { ref: videoRef, id: "gamedash-play-video-player", controls: true, controlsList: "nofullscreen", preload: "auto", playsInline: true, poster: poster, className: "absolute inset-0 w-full h-full object-contain rounded-lg", autoPlay: true }),
        onTheaterModeClick && (React.createElement("button", { onClick: function () {
                userEventTracker.trackButtonClick('replay_theater_mode', {
                    game_id: gameId,
                    current_play_index: currentPlayIndex,
                    total_plays: plays.length,
                });
                onTheaterModeClick();
            }, className: "absolute bottom-[32px] right-[56px] p-1.5 bg-black/60 hover:bg-black/80 rounded-md text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10", title: "Theater Mode" },
            React.createElement(Maximize, { className: "h-4 w-4" })))));
}
_b = PlayVideoPlayer;
$RefreshReg$(_b, "PlayVideoPlayer");
_d(PlayVideoPlayer, "gEaCDvzH+W/lmdZPSWuTUj4nXrU=");
