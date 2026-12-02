var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var _a;
var _b;
_b = $RefreshSig$();
import React, { useState, useEffect, useRef } from 'react';
import { Star, ExternalLink } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from './Sheet';
import userEventTracker from '../../lib/userEventTracker';
import { getUserId } from '../../lib/auth';
var CHROME_REVIEW_URL = 'https://chromewebstore.google.com/detail/nchdkiiggpcnpjhljlfkiidfagkcpmjd/reviews';
export function FeedbackSheet(_c) {
    var _this = this;
    var isOpen = _c.isOpen, onClose = _c.onClose;
    _b();
    var _d = useState(null), rating = _d[0], setRating = _d[1];
    var _e = useState(null), hoverRating = _e[0], setHoverRating = _e[1];
    var _f = useState(''), comment = _f[0], setComment = _f[1];
    var _g = useState(false), isSubmitting = _g[0], setIsSubmitting = _g[1];
    var _h = useState(false), isSubmitted = _h[0], setIsSubmitted = _h[1];
    var _j = useState(false), showReviewPrompt = _j[0], setShowReviewPrompt = _j[1];
    var hasTrackedRef = useRef(false);
    // Track when rating changes to 5
    useEffect(function () {
        if (rating === 5) {
            setShowReviewPrompt(true);
        }
        else {
            setShowReviewPrompt(false);
        }
    }, [rating]);
    var handleRatingClick = function (selectedRating) {
        setRating(selectedRating);
    };
    var handleRatingHover = function (hoveredRating) {
        setHoverRating(hoveredRating);
    };
    var resetRatingHover = function () {
        setHoverRating(null);
    };
    var handleCommentChange = function (e) {
        setComment(e.target.value);
    };
    var handleSubmit = function () { return __awaiter(_this, void 0, void 0, function () {
        var userId, error_1;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    if (!rating || isSubmitting || isSubmitted || hasTrackedRef.current)
                        return [2 /*return*/];
                    setIsSubmitting(true);
                    _c.label = 1;
                case 1:
                    _c.trys.push([1, 4, 5, 6]);
                    return [4 /*yield*/, getUserId()];
                case 2:
                    userId = _c.sent();
                    // Set the flag before tracking to prevent multiple submissions
                    hasTrackedRef.current = true;
                    // Track the feedback submission event
                    return [4 /*yield*/, userEventTracker.track('rating_feedback_submitted', {
                            rating: rating,
                            comment: comment.trim() || null,
                            user_id: userId,
                        })];
                case 3:
                    // Track the feedback submission event
                    _c.sent();
                    setIsSubmitted(true);
                    // Auto-close after successful submission
                    setTimeout(function () {
                        handleClose();
                    }, 2000);
                    return [3 /*break*/, 6];
                case 4:
                    error_1 = _c.sent();
                    console.error('Error submitting feedback:', error_1);
                    hasTrackedRef.current = false; // Reset on error
                    return [3 /*break*/, 6];
                case 5:
                    setIsSubmitting(false);
                    return [7 /*endfinally*/];
                case 6: return [2 /*return*/];
            }
        });
    }); };
    var handleReviewClick = function () { return __awaiter(_this, void 0, void 0, function () {
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0: 
                // First submit the feedback
                return [4 /*yield*/, handleSubmit()];
                case 1:
                    // First submit the feedback
                    _c.sent();
                    // Then open the review page
                    window.open(CHROME_REVIEW_URL, '_blank');
                    return [2 /*return*/];
            }
        });
    }); };
    var handleClose = function () {
        // If the user has selected a rating but hasn't submitted, submit it automatically
        if (rating !== null && !isSubmitted && !isSubmitting && !hasTrackedRef.current) {
            handleSubmit();
        }
        // Reset the form state
        if (isSubmitted) {
            setTimeout(function () {
                setRating(null);
                setComment('');
                setIsSubmitted(false);
                setShowReviewPrompt(false);
                hasTrackedRef.current = false; // Reset for next opening
            }, 300);
        }
        onClose();
    };
    // Generate stars for rating
    var renderStars = function () {
        var displayRating = hoverRating !== null ? hoverRating : rating;
        var stars = [];
        var _loop_1 = function (i) {
            var isActive = displayRating !== null && i <= displayRating;
            stars.push(React.createElement("button", { key: "star-".concat(i), type: "button", onClick: function () { return handleRatingClick(i); }, onMouseEnter: function () { return handleRatingHover(i); }, className: "text-2xl focus:outline-none transition-all duration-200", "aria-label": "Rate ".concat(i, " out of 5 stars") },
                React.createElement(Star, { className: "h-8 w-8 transition-all duration-200 ".concat(isActive
                        ? 'text-white fill-white drop-shadow-[0_0_6px_rgba(255,255,255,0.5)]'
                        : 'text-gray-600') })));
        };
        for (var i = 1; i <= 5; i++) {
            _loop_1(i);
        }
        return (React.createElement("div", { className: "flex justify-center space-x-3 py-6", onMouseLeave: resetRatingHover }, stars));
    };
    return (React.createElement(Sheet, { open: isOpen, onOpenChange: handleClose },
        React.createElement(SheetContent, { side: "bottom", className: "max-h-[85vh] rounded-t-xl px-6 py-8 bg-black border-t border-gray-800" },
            React.createElement(SheetHeader, { className: "mb-6" },
                React.createElement(SheetTitle, { className: "text-center text-xl text-white" }, isSubmitted ? 'Thank You!' : 'We Value Your Feedback'),
                !isSubmitted && !showReviewPrompt && (React.createElement(SheetDescription, { className: "text-center text-gray-300" }, "How would you rate your experience with our extension?")),
                !isSubmitted && showReviewPrompt && (React.createElement(SheetDescription, { className: "text-center text-gray-300" }, "We're so glad you're enjoying ESPN Sideline! \u2764\uFE0F Mind leaving a quick review to help others discover it too?"))),
            isSubmitted ? (React.createElement("div", { className: "flex flex-col items-center justify-center py-8" },
                React.createElement("div", { className: "flex mb-4 space-x-2" }, Array.from({ length: 5 }).map(function (_, i) { return (React.createElement(Star, { key: i, className: "h-8 w-8 text-white fill-white drop-shadow-[0_0_6px_rgba(255,255,255,0.5)]" })); })),
                React.createElement("p", { className: "text-center text-gray-300" }, "Your feedback has been submitted successfully. We appreciate your input!"))) : (React.createElement(React.Fragment, null,
                renderStars(),
                React.createElement("div", { className: "mt-4 mb-6" },
                    React.createElement("label", { htmlFor: "feedback-comment", className: "block text-sm font-medium text-gray-300 mb-2" }, "Additional comments (optional)"),
                    React.createElement("textarea", { id: "feedback-comment", value: comment, onChange: handleCommentChange, rows: 4, className: "w-full rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:border-purple-500 focus:ring-purple-500", placeholder: "Tell us about your experience..." })),
                React.createElement(SheetFooter, { className: "flex flex-col gap-3" },
                    showReviewPrompt && (React.createElement("button", { type: "button", onClick: handleReviewClick, className: "w-full rounded-md py-2 px-4 text-white font-medium transition-all duration-300 bg-gradient-to-r from-purple-600 to-sky-600 hover:from-purple-500 hover:to-sky-500 hover:shadow-[0_0_15px_rgba(147,51,234,0.5)] flex items-center justify-center gap-2" },
                        "Leave a Review ",
                        React.createElement(ExternalLink, { className: "h-4 w-4" }))),
                    React.createElement("button", { type: "button", onClick: handleSubmit, disabled: isSubmitting || rating === null, className: "w-full rounded-md py-2 px-4 text-white font-medium transition-all duration-300 ".concat(rating === null
                            ? 'bg-gray-800 cursor-not-allowed opacity-50'
                            : showReviewPrompt
                                ? 'bg-gray-700 hover:bg-gray-600'
                                : 'bg-gradient-to-r from-purple-600 to-sky-600 hover:from-purple-500 hover:to-sky-500 hover:shadow-[0_0_15px_rgba(147,51,234,0.5)]') }, isSubmitting ? 'Submitting...' : 'Submit Feedback')))))));
}
_a = FeedbackSheet;
$RefreshReg$(_a, "FeedbackSheet");
_b(FeedbackSheet, "Z3H8cEubwC7zLmx+26vHXpTGjco=");
