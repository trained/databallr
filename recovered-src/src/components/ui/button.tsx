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
var _a, _b;
import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import userEventTracker from '../../lib/userEventTracker';
import { cn } from '@/lib/utils';
var buttonVariants = cva('inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0', {
    variants: {
        variant: {
            default: 'bg-primary text-primary-foreground shadow hover:bg-primary/90',
            destructive: 'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
            outline: 'border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
            secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
            ghost: 'hover:bg-accent hover:text-accent-foreground',
            link: 'text-primary underline-offset-4 hover:underline',
        },
        size: {
            default: 'h-9 px-4 py-2',
            sm: 'h-8 rounded-md px-3 text-xs',
            lg: 'h-10 rounded-md px-8',
            icon: 'h-9 w-9',
        },
    },
    defaultVariants: {
        variant: 'default',
        size: 'default',
    },
});
var Button = React.forwardRef(_a = function (_c, ref) {
    var className = _c.className, variant = _c.variant, size = _c.size, _d = _c.asChild, asChild = _d === void 0 ? false : _d, onClick = _c.onClick, trackingId = _c.trackingId, props = __rest(_c, ["className", "variant", "size", "asChild", "onClick", "trackingId"]);
    var Comp = asChild ? Slot : 'button';
    var handleClick = function (event) {
        // Track button click if trackingId is provided
        if (trackingId && !props.disabled) {
            userEventTracker.trackButtonClick(trackingId, __assign({ variant: variant, size: size }, props['data-tracking-props']));
        }
        // Call the original onClick handler if provided
        if (onClick) {
            onClick(event);
        }
    };
    return (React.createElement(Comp, __assign({ className: cn(buttonVariants({ variant: variant, size: size, className: className })), ref: ref, onClick: handleClick }, props)));
});
$RefreshReg$(_a, "Button$React.forwardRef");
_b = Button;
$RefreshReg$(_b, "Button");
Button.displayName = 'Button';
export { Button, buttonVariants };
