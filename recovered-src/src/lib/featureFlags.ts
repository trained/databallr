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
import { getFeatureFlag, getAllFeatureFlags } from './remoteConfig';
import { getUserId as getAuthUserId } from './auth';
/**
 * Get the current user/device ID for rollout evaluation
 * Uses the auth system's user ID (authenticated user or guest ID)
 */
function getUserId() {
    return __awaiter(this, void 0, Promise, function () {
        var error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, getAuthUserId()];
                case 1: return [2 /*return*/, _a.sent()];
                case 2:
                    error_1 = _a.sent();
                    console.warn('[FeatureFlags] Error getting user ID:', error_1);
                    return [2 /*return*/, null];
                case 3: return [2 /*return*/];
            }
        });
    });
}
/**
 * Deterministic hash function for percentage-based rollouts
 * Produces a consistent value between 0-99 for a given user+flag combination
 *
 * @param userId - The user or device ID
 * @param flagName - The feature flag name (used as salt for different distributions per flag)
 * @returns A number between 0 and 99
 */
function hashUserForPercentage(userId, flagName) {
    // Combine userId and flagName for unique distribution per flag
    var combined = "".concat(userId, ":").concat(flagName);
    // Simple but effective hash (djb2 algorithm)
    var hash = 5381;
    for (var i = 0; i < combined.length; i++) {
        var char = combined.charCodeAt(i);
        hash = ((hash << 5) + hash) + char; // hash * 33 + char
    }
    // Convert to positive number and get 0-99 range
    return Math.abs(hash) % 100;
}
/**
 * Evaluate a rollout configuration to determine if user should see the feature
 *
 * @param rollout - The rollout configuration
 * @param userId - The user/device ID (optional, will be fetched if not provided)
 * @param flagName - The feature flag name (needed for percentage hashing)
 * @returns true if user should see the feature
 */
function evaluateRollout(rollout, userId, flagName) {
    switch (rollout.type) {
        case 'global':
            // Global rollouts are handled by the enabled flag
            return true;
        case 'percentage':
            if (!userId) {
                // No user ID, default to not showing the feature
                return false;
            }
            var percentage = rollout.value || 0;
            var userBucket = hashUserForPercentage(userId, flagName);
            var result = userBucket < percentage;
            return result;
        case 'user_list':
            if (!userId) {
                return false;
            }
            var userIds = rollout.userIds || [];
            return userIds.includes(userId);
        default:
            console.warn("[FeatureFlags] Unknown rollout type: ".concat(rollout.type));
            return false;
    }
}
/**
 * Check if a feature flag is enabled for the current user
 *
 * This is the main SDK function for checking feature flags.
 *
 * @param flagName - The name of the feature flag
 * @param userIdOverride - Optional user ID override (useful for testing)
 * @returns true if the feature is enabled for this user
 *
 * @example
 * // In an async context
 * if (await isFeatureEnabled('new_preview_cards')) {
 *   // Show new preview cards
 * }
 *
 * @example
 * // With user ID override
 * if (await isFeatureEnabled('beta_feature', 'user_123')) {
 *   // Show beta feature
 * }
 */
export function isFeatureEnabled(flagName, userIdOverride) {
    return __awaiter(this, void 0, Promise, function () {
        var flag, userId, _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, getFeatureFlag(flagName)];
                case 1:
                    flag = _b.sent();
                    // If flag doesn't exist, default to disabled
                    if (!flag) {
                        return [2 /*return*/, false];
                    }
                    // If master switch is disabled, feature is off regardless of rollout
                    if (!flag.enabled) {
                        return [2 /*return*/, false];
                    }
                    _a = userIdOverride;
                    if (_a) return [3 /*break*/, 3];
                    return [4 /*yield*/, getUserId()];
                case 2:
                    _a = (_b.sent());
                    _b.label = 3;
                case 3:
                    userId = _a;
                    // Evaluate the rollout
                    return [2 /*return*/, evaluateRollout(flag.rollout, userId, flagName)];
            }
        });
    });
}
/**
 * Get all feature flags with their enabled status for the current user
 *
 * @returns Record of flag names to their evaluated enabled status
 *
 * @example
 * const flags = await getEvaluatedFlags();
 * // { new_preview_cards: true, ai_summaries: false, ... }
 */
export function getEvaluatedFlags() {
    return __awaiter(this, void 0, Promise, function () {
        var flags, userId, result, _i, _a, _b, flagName, flag;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0: return [4 /*yield*/, getAllFeatureFlags()];
                case 1:
                    flags = _c.sent();
                    return [4 /*yield*/, getUserId()];
                case 2:
                    userId = _c.sent();
                    result = {};
                    for (_i = 0, _a = Object.entries(flags); _i < _a.length; _i++) {
                        _b = _a[_i], flagName = _b[0], flag = _b[1];
                        if (!flag.enabled) {
                            result[flagName] = false;
                            continue;
                        }
                        result[flagName] = evaluateRollout(flag.rollout, userId, flagName);
                    }
                    return [2 /*return*/, result];
            }
        });
    });
}
/**
 * Get all feature flags with their raw configuration
 * Useful for debugging or admin interfaces
 *
 * @returns Record of all feature flags with full configuration
 */
export function getAllFlags() {
    return __awaiter(this, void 0, Promise, function () {
        return __generator(this, function (_a) {
            return [2 /*return*/, getAllFeatureFlags()];
        });
    });
}
/**
 * Debug helper: Get detailed info about a specific flag
 *
 * @param flagName - The name of the feature flag
 * @returns Detailed flag info including rollout evaluation
 */
export function debugFlag(flagName) {
    return __awaiter(this, void 0, Promise, function () {
        var flag, userId, userBucket, enabled, _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, getFeatureFlag(flagName)];
                case 1:
                    flag = _b.sent();
                    return [4 /*yield*/, getUserId()];
                case 2:
                    userId = _b.sent();
                    userBucket = null;
                    if (userId && (flag === null || flag === void 0 ? void 0 : flag.rollout.type) === 'percentage') {
                        userBucket = hashUserForPercentage(userId, flagName);
                    }
                    if (!flag) return [3 /*break*/, 4];
                    return [4 /*yield*/, isFeatureEnabled(flagName)];
                case 3:
                    _a = _b.sent();
                    return [3 /*break*/, 5];
                case 4:
                    _a = false;
                    _b.label = 5;
                case 5:
                    enabled = _a;
                    return [2 /*return*/, {
                            exists: !!flag,
                            flag: flag,
                            userId: userId,
                            userBucket: userBucket,
                            enabled: enabled,
                        }];
            }
        });
    });
}
