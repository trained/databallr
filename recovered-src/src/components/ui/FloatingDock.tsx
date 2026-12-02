"use client";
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
var _a, _b, _c;
var _d, _e;
_d = $RefreshSig$();
_e = $RefreshSig$();
import { cva } from "class-variance-authority";
import { motion, useMotionValue, useSpring, useTransform, } from "framer-motion";
import React, { useRef } from "react";
import { cn } from "@/lib/utils";
var DEFAULT_SIZE = 40;
var DEFAULT_MAGNIFICATION = 60;
var DEFAULT_DISTANCE = 140;
var dockVariants = cva("supports-backdrop-blur:bg-white/10 supports-backdrop-blur:dark:bg-black/10 mx-auto mt-8 flex h-[58px] w-max items-center justify-center gap-2 rounded-2xl border p-2 backdrop-blur-md", {
    variants: {
        size: {
            default: "",
            small: "h-[48px] gap-1 p-1.5",
        },
    },
    defaultVariants: {
        size: "default",
    },
});
var Dock = React.forwardRef(_a = _d(function (_f, ref) {
    var className = _f.className, children = _f.children, _g = _f.iconSize, iconSize = _g === void 0 ? DEFAULT_SIZE : _g, _h = _f.iconMagnification, iconMagnification = _h === void 0 ? DEFAULT_MAGNIFICATION : _h, _j = _f.iconDistance, iconDistance = _j === void 0 ? DEFAULT_DISTANCE : _j, _k = _f.direction, direction = _k === void 0 ? "middle" : _k, size = _f.size, props = __rest(_f, ["className", "children", "iconSize", "iconMagnification", "iconDistance", "direction", "size"]);
    _d();
    var mouseX = useMotionValue(Infinity);
    // Adjust icon size for small variant
    var adjustedIconSize = size === "small" ? Math.max(30, iconSize * 0.8) : iconSize;
    var adjustedMagnification = size === "small" ? Math.max(45, iconMagnification * 0.8) : iconMagnification;
    var renderChildren = function () {
        return React.Children.map(children, function (child) {
            if (React.isValidElement(child) && child.type === DockIcon) {
                return React.cloneElement(child, __assign(__assign({}, child.props), { mouseX: mouseX, size: adjustedIconSize, magnification: adjustedMagnification, distance: iconDistance }));
            }
            return child;
        });
    };
    return (React.createElement(motion.div, __assign({ ref: ref, onMouseMove: function (e) { return mouseX.set(e.pageX); }, onMouseLeave: function () { return mouseX.set(Infinity); } }, props, { className: cn(dockVariants({ size: size, className: className }), {
            "items-start": direction === "top",
            "items-center": direction === "middle",
            "items-end": direction === "bottom",
        }) }), renderChildren()));
}, "Srbxi5whgdQe76YJROaLRJds4Bo=", false, function () { return [useMotionValue]; }));
$RefreshReg$(_a, "Dock$React.forwardRef");
_b = Dock;
$RefreshReg$(_b, "Dock");
Dock.displayName = "Dock";
var DockIcon = function (_f) {
    var _g = _f.size, size = _g === void 0 ? DEFAULT_SIZE : _g, _h = _f.magnification, magnification = _h === void 0 ? DEFAULT_MAGNIFICATION : _h, _j = _f.distance, distance = _j === void 0 ? DEFAULT_DISTANCE : _j, mouseX = _f.mouseX, className = _f.className, children = _f.children, props = __rest(_f, ["size", "magnification", "distance", "mouseX", "className", "children"]);
    _e();
    var ref = useRef(null);
    var padding = Math.max(6, size * 0.2);
    var defaultMouseX = useMotionValue(Infinity);
    var distanceCalc = useTransform(mouseX !== null && mouseX !== void 0 ? mouseX : defaultMouseX, function (val) {
        var _f, _g;
        var bounds = (_g = (_f = ref.current) === null || _f === void 0 ? void 0 : _f.getBoundingClientRect()) !== null && _g !== void 0 ? _g : { x: 0, width: 0 };
        return val - bounds.x - bounds.width / 2;
    });
    var sizeTransform = useTransform(distanceCalc, [-distance, 0, distance], [size, magnification, size]);
    var scaleSize = useSpring(sizeTransform, {
        mass: 0.1,
        stiffness: 150,
        damping: 12,
    });
    return (React.createElement(motion.div, __assign({ ref: ref, style: { width: scaleSize, height: scaleSize, padding: padding }, className: cn("flex aspect-square cursor-pointer items-center justify-center rounded-full", className) }, props), children));
};
_c = DockIcon;
$RefreshReg$(_c, "DockIcon");
_e(DockIcon, "bgHgzMUgIJHYGS0iOBc/yA7pakI=", false, function () { return [useMotionValue, useTransform, useTransform, useSpring]; });
DockIcon.displayName = "DockIcon";
export { Dock, DockIcon, dockVariants };
