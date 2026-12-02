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
import { storageUtils, isExtensionContextValid } from './utils';
// Constants
var REMOTE_CONFIG_URL = '';
var STORAGE_KEY = 'sideline_remote_config';
var CONFIG_TTL_MS = 60 * 60 * 1000; // 1 hour
var FETCH_TIMEOUT_MS = 5000; // 5 seconds
/**
 * Default configuration values - used as fallback if remote fetch fails
 */
export var DEFAULT_CONFIG = {
    version: '1.0.0',
    lastUpdated: new Date().toISOString(),
    features: {
        content_notifications: {
            enabled: false,
            rollout: { type: 'global' },
            metadata: {
                description: 'Show floating game alert notifications in content script when sidepanel is inactive',
                createdAt: '2025-12-31',
            },
        },
        live_game_banner: {
            enabled: false,
            rollout: { type: 'global' },
            metadata: {
                description: 'Show live game banner at top of Home page highlighting priority live games',
                createdAt: '2026-01-03',
            },
        },
    },
    config: {
        api: {
            backendUrl: 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba',
            websocketUrl: '',
            authUrl: '',
        },
        cache: {
            liveTtlMs: 2 * 60 * 1000,
            completedTtlMs: 7 * 24 * 60 * 60 * 1000,
            pastEventsTtlMs: 24 * 60 * 60 * 1000,
            futureEventsTtlMs: 5 * 60 * 1000,
            topPerformersTtlMs: 30 * 60 * 1000, // 30 minutes
        },
        polling: {
            liveIntervalMin: 1,
            upcomingIntervalMin: 5,
            noGamesIntervalMin: 240,
        },
        analytics: {
            mixpanelProjectId: '',
            batchSize: 10,
            sendIntervalMs: 5000,
            timeoutMs: 5000,
        },
        retry: {
            maxRetries: 3,
            initialDelayMs: 250,
        },
    },
    killSwitches: {
        disableWebsocket: true,
        disableAnalytics: false,
        maintenanceMode: false,
        forceRefresh: false,
    },
    assets: {
        cdnBaseUrl: '',
        logoUrl: '',
    },
};
/**
 * Validates that the config has the required structure.
 * Used to protect against malformed CDN responses or corrupted cache.
 */
function validateConfig(data) {
    if (!data || typeof data !== 'object')
        return false;
    var config = data;
    return (typeof config.version === 'string' &&
        typeof config.config === 'object' && config.config !== null &&
        typeof config.killSwitches === 'object' && config.killSwitches !== null &&
        typeof config.features === 'object' && config.features !== null &&
        typeof config.assets === 'object' && config.assets !== null);
}
// Guard to prevent concurrent background refresh calls
var isRefreshing = false;
/**
 * Fetches remote config from CDN with timeout
 */
function fetchFromCDN() {
    return __awaiter(this, void 0, Promise, function () {
        var controller_1, timeoutId, response, data, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!REMOTE_CONFIG_URL) {
                        return [2 /*return*/, null];
                    }
                    _a.trys.push([0, 3, , 4]);
                    controller_1 = new AbortController();
                    timeoutId = setTimeout(function () { return controller_1.abort(); }, FETCH_TIMEOUT_MS);
                    return [4 /*yield*/, fetch(REMOTE_CONFIG_URL, {
                            signal: controller_1.signal,
                            headers: {
                                'Cache-Control': 'no-cache',
                            },
                        })];
                case 1:
                    response = _a.sent();
                    clearTimeout(timeoutId);
                    if (!response.ok) {
                        console.warn("[RemoteConfig] Failed to fetch: ".concat(response.status));
                        return [2 /*return*/, null];
                    }
                    return [4 /*yield*/, response.json()];
                case 2:
                    data = _a.sent();
                    if (!validateConfig(data)) {
                        console.warn('[RemoteConfig] Invalid config structure from CDN');
                        return [2 /*return*/, null];
                    }
                    console.log('[RemoteConfig] Config validation passed');
                    console.log('[RemoteConfig] Successfully fetched remote config');
                    return [2 /*return*/, data];
                case 3:
                    error_1 = _a.sent();
                    if (error_1 instanceof Error && error_1.name === 'AbortError') {
                        console.warn('[RemoteConfig] Fetch timeout');
                    }
                    else {
                        console.warn('[RemoteConfig] Fetch error:', error_1);
                    }
                    return [2 /*return*/, null];
                case 4: return [2 /*return*/];
            }
        });
    });
}
/**
 * Gets cached config from storage
 */
function getCachedConfig() {
    return __awaiter(this, void 0, Promise, function () {
        var cached, cachedTime, now, ttl, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    if (!isExtensionContextValid()) {
                        return [2 /*return*/, null];
                    }
                    return [4 /*yield*/, storageUtils.get(STORAGE_KEY)];
                case 1:
                    cached = _a.sent();
                    if (!cached || !cached.data) {
                        return [2 /*return*/, null];
                    }
                    cachedTime = new Date(cached.cachedAt).getTime();
                    now = Date.now();
                    ttl = cached.ttlMs || CONFIG_TTL_MS;
                    if (now - cachedTime > ttl) {
                        console.log('[RemoteConfig] Cache expired');
                        return [2 /*return*/, null];
                    }
                    // Validate cached config structure
                    if (!validateConfig(cached.data)) {
                        console.warn('[RemoteConfig] Invalid cached config structure');
                        return [2 /*return*/, null];
                    }
                    console.log('[RemoteConfig] Cached config validation passed');
                    return [2 /*return*/, cached.data];
                case 2:
                    error_2 = _a.sent();
                    console.warn('[RemoteConfig] Error reading cache:', error_2);
                    return [2 /*return*/, null];
                case 3: return [2 /*return*/];
            }
        });
    });
}
/**
 * Saves config to storage cache
 */
function setCachedConfig(config) {
    return __awaiter(this, void 0, Promise, function () {
        var cached, error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    if (!isExtensionContextValid()) {
                        return [2 /*return*/];
                    }
                    cached = {
                        data: config,
                        cachedAt: new Date().toISOString(),
                        ttlMs: CONFIG_TTL_MS,
                    };
                    return [4 /*yield*/, storageUtils.set(STORAGE_KEY, cached)];
                case 1:
                    _a.sent();
                    console.log('[RemoteConfig] Saved to cache');
                    return [3 /*break*/, 3];
                case 2:
                    error_3 = _a.sent();
                    console.warn('[RemoteConfig] Error saving cache:', error_3);
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        });
    });
}
/**
 * Initialize remote config on extension startup.
 * Should be called in the background service worker.
 */
export function initRemoteConfig() {
    return __awaiter(this, void 0, Promise, function () {
        var cached, fresh;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log('[RemoteConfig] Initializing...');
                    return [4 /*yield*/, getCachedConfig()];
                case 1:
                    cached = _a.sent();
                    if (cached) {
                        console.log('[RemoteConfig] Loaded from cache');
                        // Refresh in background to keep cache fresh
                        refreshConfigInBackground();
                        return [2 /*return*/, cached];
                    }
                    return [4 /*yield*/, fetchFromCDN()];
                case 2:
                    fresh = _a.sent();
                    if (!fresh) return [3 /*break*/, 4];
                    return [4 /*yield*/, setCachedConfig(fresh)];
                case 3:
                    _a.sent();
                    return [2 /*return*/, fresh];
                case 4:
                    // Fallback to defaults
                    console.log('[RemoteConfig] Using default config');
                    return [2 /*return*/, DEFAULT_CONFIG];
            }
        });
    });
}
/**
 * Refresh config in background (non-blocking)
 */
function refreshConfigInBackground() {
    var _this = this;
    if (isRefreshing) {
        console.log('[RemoteConfig] Background refresh already in progress, skipping');
        return;
    }
    isRefreshing = true;
    console.log('[RemoteConfig] Starting background refresh');
    fetchFromCDN().then(function (fresh) { return __awaiter(_this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!fresh) return [3 /*break*/, 2];
                    return [4 /*yield*/, setCachedConfig(fresh)];
                case 1:
                    _a.sent();
                    console.log('[RemoteConfig] Background refresh complete');
                    _a.label = 2;
                case 2: return [2 /*return*/];
            }
        });
    }); }).catch(function (error) {
        console.warn('[RemoteConfig] Background refresh failed:', error);
    }).finally(function () {
        isRefreshing = false;
    });
}
/**
 * Force refresh the remote config
 */
export function refreshRemoteConfig() {
    return __awaiter(this, void 0, Promise, function () {
        var fresh, cached;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log('[RemoteConfig] Force refreshing...');
                    return [4 /*yield*/, fetchFromCDN()];
                case 1:
                    fresh = _a.sent();
                    if (!fresh) return [3 /*break*/, 3];
                    return [4 /*yield*/, setCachedConfig(fresh)];
                case 2:
                    _a.sent();
                    return [2 /*return*/, fresh];
                case 3: return [4 /*yield*/, getCachedConfig()];
                case 4:
                    cached = _a.sent();
                    return [2 /*return*/, cached || DEFAULT_CONFIG];
            }
        });
    });
}
/**
 * Get the current config (async, reads from Chrome storage)
 * This is the primary way to access remote config across all extension contexts.
 */
export function getConfigAsync() {
    return __awaiter(this, void 0, Promise, function () {
        var cached;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getCachedConfig()];
                case 1:
                    cached = _a.sent();
                    if (cached) {
                        return [2 /*return*/, cached];
                    }
                    return [2 /*return*/, DEFAULT_CONFIG];
            }
        });
    });
}
/**
 * Get API configuration values
 */
export function getApiConfig() {
    return __awaiter(this, void 0, Promise, function () {
        var config;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getConfigAsync()];
                case 1:
                    config = _a.sent();
                    return [2 /*return*/, config.config.api];
            }
        });
    });
}
/**
 * Get cache TTL configuration values
 */
export function getCacheConfig() {
    return __awaiter(this, void 0, Promise, function () {
        var config;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getConfigAsync()];
                case 1:
                    config = _a.sent();
                    return [2 /*return*/, config.config.cache];
            }
        });
    });
}
/**
 * Get polling interval configuration values
 */
export function getPollingConfig() {
    return __awaiter(this, void 0, Promise, function () {
        var config;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getConfigAsync()];
                case 1:
                    config = _a.sent();
                    return [2 /*return*/, config.config.polling];
            }
        });
    });
}
/**
 * Get analytics configuration values
 */
export function getAnalyticsConfig() {
    return __awaiter(this, void 0, Promise, function () {
        var config;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getConfigAsync()];
                case 1:
                    config = _a.sent();
                    return [2 /*return*/, config.config.analytics];
            }
        });
    });
}
/**
 * Get retry configuration values
 */
export function getRetryConfig() {
    return __awaiter(this, void 0, Promise, function () {
        var config;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getConfigAsync()];
                case 1:
                    config = _a.sent();
                    return [2 /*return*/, config.config.retry];
            }
        });
    });
}
/**
 * Get kill switches
 */
export function getKillSwitches() {
    return __awaiter(this, void 0, Promise, function () {
        var config;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getConfigAsync()];
                case 1:
                    config = _a.sent();
                    return [2 /*return*/, config.killSwitches];
            }
        });
    });
}
/**
 * Get assets configuration
 */
export function getAssetsConfig() {
    return __awaiter(this, void 0, Promise, function () {
        var config;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getConfigAsync()];
                case 1:
                    config = _a.sent();
                    return [2 /*return*/, config.assets];
            }
        });
    });
}
/**
 * Get a specific feature flag by name
 */
export function getFeatureFlag(flagName) {
    return __awaiter(this, void 0, Promise, function () {
        var config;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getConfigAsync()];
                case 1:
                    config = _a.sent();
                    return [2 /*return*/, config.features[flagName]];
            }
        });
    });
}
/**
 * Get all feature flags
 */
export function getAllFeatureFlags() {
    return __awaiter(this, void 0, Promise, function () {
        var config;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getConfigAsync()];
                case 1:
                    config = _a.sent();
                    return [2 /*return*/, config.features];
            }
        });
    });
}
/**
 * Check if the config indicates we should be in maintenance mode
 */
export function isMaintenanceMode() {
    return __awaiter(this, void 0, Promise, function () {
        var killSwitches;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getKillSwitches()];
                case 1:
                    killSwitches = _a.sent();
                    return [2 /*return*/, killSwitches.maintenanceMode];
            }
        });
    });
}
/**
 * Check if WebSocket should be disabled
 */
export function isWebSocketDisabled() {
    return __awaiter(this, void 0, Promise, function () {
        var killSwitches;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getKillSwitches()];
                case 1:
                    killSwitches = _a.sent();
                    return [2 /*return*/, killSwitches.disableWebsocket];
            }
        });
    });
}
/**
 * Check if analytics should be disabled
 */
export function isAnalyticsDisabled() {
    return __awaiter(this, void 0, Promise, function () {
        var killSwitches;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getKillSwitches()];
                case 1:
                    killSwitches = _a.sent();
                    return [2 /*return*/, killSwitches.disableAnalytics];
            }
        });
    });
}
