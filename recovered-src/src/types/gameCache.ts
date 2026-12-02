// src/types/gameCache.ts
/**
 * Cache TTL constants in milliseconds
 */
export var CACHE_TTL = {
    LIVE: 2 * 60 * 1000,
    COMPLETED: 7 * 24 * 60 * 60 * 1000, // 7 days
    // Upcoming games are not cached (no data)
};
/**
 * Maximum age for cache entries before cleanup (7 days)
 */
export var CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
/**
 * Current cache store version
 */
export var CACHE_STORE_VERSION = 1;
