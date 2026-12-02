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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var _a;
var _b;
_b = $RefreshSig$();
import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useRotatingHighlight } from './use-rotating-highlight';
import { movingGradients, highlightGradient } from './gradient-maps';
export function HoverBorderGradient(_c) {
    var children = _c.children, containerClassName = _c.containerClassName, className = _c.className, _d = _c.as, Tag = _d === void 0 ? 'button' : _d, _e = _c.duration, duration = _e === void 0 ? 1 : _e, _f = _c.clockwise, clockwise = _f === void 0 ? true : _f, props = __rest(_c, ["children", "containerClassName", "className", "as", "duration", "clockwise"]);
    _b();
    var _g = useRotatingHighlight(duration, clockwise), hovered = _g.hovered, setHovered = _g.setHovered, direction = _g.direction;
    return (React.createElement(Tag, __assign({ onMouseEnter: function () { return setHovered(true); }, onMouseLeave: function () { return setHovered(false); }, className: cn('relative p-[2px] group', containerClassName) }, props),
        React.createElement(motion.div, { className: "absolute inset-0 rounded-[inherit]", style: {
                filter: 'blur(2px)',
            }, initial: { background: movingGradients[direction] }, animate: {
                background: hovered
                    ? [movingGradients[direction], highlightGradient]
                    : movingGradients[direction],
            }, transition: { ease: 'linear', duration: duration } }),
        React.createElement("div", { className: cn('relative rounded-full px-4 py-2 bg-black/90', 'group-hover:bg-gray-950/90', 'transition-all duration-300', className) }, children)));
}
_a = HoverBorderGradient;
$RefreshReg$(_a, "HoverBorderGradient");
_b(HoverBorderGradient, "ZFWVUyUZbSWGu2Q3fS36p5XmeYQ=", false, function () { return [useRotatingHighlight]; });
