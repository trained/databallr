var _a;
var _b;
_b = $RefreshSig$();
import React, { useRef, useEffect, useState } from 'react';
import { buildNbaVideoEventUrl, buildNbaVideoPosterUrl } from '@/lib/api';
import { HighlightList } from './HighlightList';
import { Maximize2, Minimize2 } from 'lucide-react';
import { Button } from 'ui/button';
export function DraggableHighlightPlayer(_c) {
    var highlights = _c.highlights, gameDate = _c.gameDate, gameId = _c.gameId;
    _b();
    var _d = useState(0), currentIndex = _d[0], setCurrentIndex = _d[1];
    var _e = useState(''), videoSrc = _e[0], setVideoSrc = _e[1];
    var _f = useState(''), poster = _f[0], setPoster = _f[1];
    var _g = useState(true), isExpanded = _g[0], setIsExpanded = _g[1];
    var _h = useState({ x: 0, y: 0 }), position = _h[0], setPosition = _h[1];
    var _j = useState(false), isDragging = _j[0], setIsDragging = _j[1];
    var videoRef = useRef(null);
    var containerRef = useRef(null);
    useEffect(function () {
        var videoEl = videoRef.current;
        if (!videoEl || !highlights || highlights.length === 0)
            return;
        var handleEnded = function () {
            setCurrentIndex(function (idx) { return (idx + 1) % highlights.length; });
        };
        videoEl.addEventListener('ended', handleEnded);
        return function () {
            videoEl.removeEventListener('ended', handleEnded);
        };
    }, [highlights]);
    useEffect(function () {
        if (!highlights || highlights.length === 0)
            return;
        var _c = highlights[currentIndex], eventNum = _c.eventNum, uuid = _c.uuid;
        var videoEl = videoRef.current;
        if (!videoEl)
            return;
        var newVideoSrc = buildNbaVideoEventUrl(gameDate, gameId, eventNum, uuid);
        setVideoSrc(newVideoSrc);
        var newPoster = buildNbaVideoPosterUrl(gameDate, gameId, eventNum, uuid);
        setPoster(newPoster);
        videoEl.src = newVideoSrc;
        videoEl.play().catch(function (err) {
            console.warn('Autoplay failed. Possibly browser policy?', err);
        });
    }, [currentIndex, highlights, gameDate, gameId]);
    var handleHighlightClick = function (index) {
        setCurrentIndex(index);
    };
    var toggleExpand = function () {
        setIsExpanded(!isExpanded);
    };
    var handleMouseDown = function (e) {
        if (e.target instanceof HTMLElement &&
            e.target.classList.contains('drag-handle')) {
            setIsDragging(true);
        }
    };
    var handleMouseMove = function (e) {
        if (isDragging) {
            setPosition(function (prevPosition) { return ({
                x: prevPosition.x + e.movementX,
                y: prevPosition.y + e.movementY,
            }); });
        }
    };
    var handleMouseUp = function () {
        setIsDragging(false);
    };
    useEffect(function () {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        }
        else {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        }
        return function () {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging]);
    return (React.createElement("div", { ref: containerRef, className: "fixed bg-black bg-opacity-80 text-white rounded-lg shadow-lg overflow-hidden", style: {
            width: isExpanded ? '400px' : '200px',
            transition: 'width 0.3s ease-in-out',
            transform: "translate(".concat(position.x, "px, ").concat(position.y, "px)"),
            bottom: '1rem',
            right: '1rem',
        }, onMouseDown: handleMouseDown },
        React.createElement("div", { className: "drag-handle p-2 bg-gray-800 cursor-move flex justify-between items-center" },
            React.createElement("span", null, "Highlight Player"),
            React.createElement("div", null,
                React.createElement(Button, { variant: "ghost", size: "icon", onClick: toggleExpand }, isExpanded ? (React.createElement(Minimize2, { className: "h-4 w-4" })) : (React.createElement(Maximize2, { className: "h-4 w-4" }))))),
        highlights && highlights.length > 0 ? (React.createElement(React.Fragment, null,
            React.createElement("div", { className: "relative", style: { paddingTop: '56.25%' } },
                React.createElement("video", { ref: videoRef, controls: true, preload: "auto", playsInline: true, poster: poster, muted: true, className: "absolute top-0 left-0 w-full h-full object-cover" })),
            isExpanded && (React.createElement(HighlightList, { highlights: highlights, currentIndex: currentIndex, onHighlightClick: handleHighlightClick })))) : (React.createElement("div", { className: "p-4 text-center" }, "No highlights available"))));
}
_a = DraggableHighlightPlayer;
$RefreshReg$(_a, "DraggableHighlightPlayer");
_b(DraggableHighlightPlayer, "VEtzBVQpQLs4G8T6JV60xwj+b6U=");
