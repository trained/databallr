// src/cache/GameInitCache.ts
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
import { storageUtils } from '@/lib/utils';
import { CACHE_TTL, CACHE_MAX_AGE_MS, } from '@/types/gameCache';
import { GameStatus } from '@/types/event';
import { fetchGameInit } from '@/lib/api';
import { perfTracker } from '@/lib/performanceTracker';
// Storage key prefix for individual game caches
var CACHE_KEY_PREFIX = 'gameCache_';
/**
 * Cache service for game initialization data.
 * Uses per-gameID storage keys for efficiency - each game's data (~300-500KB)
 * is stored separately so reading one game doesn't load all cached games.
 */
var GameInitCache = /** @class */ (function () {
    function GameInitCache() {
    }
    /**
     * Get cached data for a game
     */
    GameInitCache.prototype.get = function (gameId) {
        return __awaiter(this, void 0, Promise, function () {
            var _this = this;
            return __generator(this, function (_a) {
                return [2 /*return*/, perfTracker.measure('cache_get', function () { return __awaiter(_this, void 0, void 0, function () {
                        var entry, now, ttlRemaining, error_1;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    _a.trys.push([0, 2, , 3]);
                                    return [4 /*yield*/, this.loadGameEntry(gameId)];
                                case 1:
                                    entry = _a.sent();
                                    if (!entry) {
                                        return [2 /*return*/, { data: null, status: 'miss' }];
                                    }
                                    now = Date.now();
                                    ttlRemaining = entry.expiresAt - now;
                                    if (now > entry.expiresAt) {
                                        return [2 /*return*/, { data: entry.data, status: 'stale', entry: entry }];
                                    }
                                    return [2 /*return*/, { data: entry.data, status: 'hit', entry: entry }];
                                case 2:
                                    error_1 = _a.sent();
                                    console.error("[GameInitCache] Error getting cache:", error_1);
                                    return [2 /*return*/, { data: null, status: 'error' }];
                                case 3: return [2 /*return*/];
                            }
                        });
                    }); }, { game_id: gameId })];
            });
        });
    };
    /**
     * Store data for a game
     */
    GameInitCache.prototype.set = function (gameId, data, status) {
        return __awaiter(this, void 0, Promise, function () {
            var _this = this;
            return __generator(this, function (_a) {
                return [2 /*return*/, perfTracker.measure('cache_set', function () { return __awaiter(_this, void 0, void 0, function () {
                        var now, ttl, entry, error_2;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    _a.trys.push([0, 2, , 3]);
                                    now = Date.now();
                                    ttl = status === 'live' ? CACHE_TTL.LIVE : CACHE_TTL.COMPLETED;
                                    entry = {
                                        gameId: gameId,
                                        data: data,
                                        fetchedAt: now,
                                        expiresAt: now + ttl,
                                        status: status,
                                    };
                                    return [4 /*yield*/, this.saveGameEntry(gameId, entry)];
                                case 1:
                                    _a.sent();
                                    return [3 /*break*/, 3];
                                case 2:
                                    error_2 = _a.sent();
                                    console.error('[GameInitCache] Error setting cache:', error_2);
                                    return [3 /*break*/, 3];
                                case 3: return [2 /*return*/];
                            }
                        });
                    }); }, { game_id: gameId, status: status })];
            });
        });
    };
    /**
     * Invalidate cache for a specific game
     */
    GameInitCache.prototype.invalidate = function (gameId) {
        return __awaiter(this, void 0, Promise, function () {
            var error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, storageUtils.remove("".concat(CACHE_KEY_PREFIX).concat(gameId))];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_3 = _a.sent();
                        console.error('[GameInitCache] Error invalidating cache:', error_3);
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Merge a WebSocket update into cached data
     */
    GameInitCache.prototype.mergeUpdate = function (gameId, type, data) {
        return __awaiter(this, void 0, Promise, function () {
            var entry, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, this.loadGameEntry(gameId)];
                    case 1:
                        entry = _a.sent();
                        if (!entry) {
                            return [2 /*return*/];
                        }
                        // Merge the update into the cached data
                        if (type === 'scoreboard' && data) {
                            entry.data.scoreboard = data;
                        }
                        else if (type === 'boxscore' && data) {
                            entry.data.boxscore = data;
                        }
                        else if (type === 'plays' && data) {
                            entry.data.plays = data;
                        }
                        // Update timestamp but keep existing expiry (don't extend TTL on merge)
                        entry.data.timestamp = new Date().toISOString();
                        return [4 /*yield*/, this.saveGameEntry(gameId, entry)];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_4 = _a.sent();
                        console.error('[GameInitCache] Error merging update:', error_4);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Pre-load data for multiple games
     * Fetches and caches data for games that are live or completed
     */
    GameInitCache.prototype.preloadGames = function (events) {
        return __awaiter(this, void 0, Promise, function () {
            var cacheableEvents, BATCH_SIZE, i, batch;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        cacheableEvents = events.filter(function (event) {
                            var status = event.game_status;
                            return status === GameStatus.LIVE || status === GameStatus.FINISHED;
                        });
                        if (cacheableEvents.length === 0) {
                            return [2 /*return*/];
                        }
                        // Clean up old entries first
                        return [4 /*yield*/, this.cleanupOldEntries()];
                    case 1:
                        // Clean up old entries first
                        _a.sent();
                        BATCH_SIZE = 3;
                        i = 0;
                        _a.label = 2;
                    case 2:
                        if (!(i < cacheableEvents.length)) return [3 /*break*/, 5];
                        batch = cacheableEvents.slice(i, i + BATCH_SIZE);
                        return [4 /*yield*/, Promise.allSettled(batch.map(function (event) { return _this.ensureCached(event); }))];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4:
                        i += BATCH_SIZE;
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Ensure a game is cached (fetch if not already cached and valid)
     */
    GameInitCache.prototype.ensureCached = function (event) {
        return __awaiter(this, void 0, Promise, function () {
            var gameId, cached, cacheStatus, data, error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        gameId = event.game_data.game_id;
                        return [4 /*yield*/, this.get(gameId)];
                    case 1:
                        cached = _a.sent();
                        // Skip if already cached and not stale
                        if (cached.status === 'hit') {
                            return [2 /*return*/];
                        }
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 5, , 6]);
                        cacheStatus = this.getGameCacheStatus(event);
                        if (!cacheStatus) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, perfTracker.measure('game_init_preload', function () { return fetchGameInit(gameId); }, { game_id: gameId, preload: true })];
                    case 3:
                        data = _a.sent();
                        return [4 /*yield*/, this.set(gameId, data, cacheStatus)];
                    case 4:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        error_5 = _a.sent();
                        console.error("[GameInitCache] Error pre-loading game ".concat(gameId, ":"), error_5);
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Remove cache entries older than 7 days
     */
    GameInitCache.prototype.cleanupOldEntries = function () {
        return __awaiter(this, void 0, Promise, function () {
            var allData, now, cutoff, removedCount, _i, _a, key, entry, error_6;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 6, , 7]);
                        return [4 /*yield*/, storageUtils.getAll()];
                    case 1:
                        allData = _b.sent();
                        if (!allData)
                            return [2 /*return*/, 0];
                        now = Date.now();
                        cutoff = now - CACHE_MAX_AGE_MS;
                        removedCount = 0;
                        _i = 0, _a = Object.keys(allData);
                        _b.label = 2;
                    case 2:
                        if (!(_i < _a.length)) return [3 /*break*/, 5];
                        key = _a[_i];
                        if (!key.startsWith(CACHE_KEY_PREFIX))
                            return [3 /*break*/, 4];
                        entry = allData[key];
                        if (!(entry && entry.fetchedAt && entry.fetchedAt < cutoff)) return [3 /*break*/, 4];
                        return [4 /*yield*/, storageUtils.remove(key)];
                    case 3:
                        _b.sent();
                        removedCount++;
                        _b.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/, removedCount];
                    case 6:
                        error_6 = _b.sent();
                        console.error('[GameInitCache] Error cleaning up old entries:', error_6);
                        return [2 /*return*/, 0];
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Clear all cached game data
     */
    GameInitCache.prototype.clear = function () {
        return __awaiter(this, void 0, Promise, function () {
            var allData, _i, _a, key, error_7;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 6, , 7]);
                        return [4 /*yield*/, storageUtils.getAll()];
                    case 1:
                        allData = _b.sent();
                        if (!allData)
                            return [2 /*return*/];
                        _i = 0, _a = Object.keys(allData);
                        _b.label = 2;
                    case 2:
                        if (!(_i < _a.length)) return [3 /*break*/, 5];
                        key = _a[_i];
                        if (!key.startsWith(CACHE_KEY_PREFIX)) return [3 /*break*/, 4];
                        return [4 /*yield*/, storageUtils.remove(key)];
                    case 3:
                        _b.sent();
                        _b.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5: return [3 /*break*/, 7];
                    case 6:
                        error_7 = _b.sent();
                        console.error('[GameInitCache] Error clearing cache:', error_7);
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Get cache statistics
     */
    GameInitCache.prototype.getStats = function () {
        return __awaiter(this, void 0, Promise, function () {
            var allData, count, liveGames, completedGames, _i, _a, key, entry, error_8;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, storageUtils.getAll()];
                    case 1:
                        allData = _b.sent();
                        if (!allData)
                            return [2 /*return*/, { count: 0, liveGames: 0, completedGames: 0 }];
                        count = 0;
                        liveGames = 0;
                        completedGames = 0;
                        for (_i = 0, _a = Object.keys(allData); _i < _a.length; _i++) {
                            key = _a[_i];
                            if (!key.startsWith(CACHE_KEY_PREFIX))
                                continue;
                            entry = allData[key];
                            if (entry) {
                                count++;
                                if (entry.status === 'live')
                                    liveGames++;
                                if (entry.status === 'completed')
                                    completedGames++;
                            }
                        }
                        return [2 /*return*/, { count: count, liveGames: liveGames, completedGames: completedGames }];
                    case 2:
                        error_8 = _b.sent();
                        return [2 /*return*/, { count: 0, liveGames: 0, completedGames: 0 }];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Load game entry from storage
     */
    GameInitCache.prototype.loadGameEntry = function (gameId) {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, storageUtils.get("".concat(CACHE_KEY_PREFIX).concat(gameId))];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    };
    /**
     * Save game entry to storage
     */
    GameInitCache.prototype.saveGameEntry = function (gameId, entry) {
        return __awaiter(this, void 0, Promise, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, storageUtils.set("".concat(CACHE_KEY_PREFIX).concat(gameId), entry)];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Determine cacheable status from event
     * Returns null for upcoming games (not cacheable)
     */
    GameInitCache.prototype.getGameCacheStatus = function (event) {
        var status = event.game_status;
        if (status === GameStatus.LIVE) {
            return 'live';
        }
        else if (status === GameStatus.FINISHED) {
            return 'completed';
        }
        // Upcoming games are not cached
        return null;
    };
    return GameInitCache;
}());
export { GameInitCache };
// Export singleton instance
export var gameInitCache = new GameInitCache();
