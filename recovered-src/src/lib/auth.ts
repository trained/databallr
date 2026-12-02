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
import { storageUtils } from './utils';
import { perfTracker } from './performanceTracker';
// Storage keys
var TOKEN_STORAGE_KEY = 'authToken';
var USER_STORAGE_KEY = 'userData';
var GUEST_ID_STORAGE_KEY = 'guestUserId';
var AUTH_WEBSITE_URL = '';
/**
 * Handles the legacy website auth handshake (unused by the Sideline panel)
 * Opens the login page in a new tab
 * @param {string} mode - Whether to open sign-up or login page (default: 'login')
 */
export function signInWithWebsite(mode) {
    if (mode === void 0) { mode = 'login'; }
    return __awaiter(this, void 0, Promise, function () {
        var authPath, authURL;
        return __generator(this, function (_a) {
            try {
                authPath = mode === 'sign-up' ? '/auth/sign-up' : '/auth/login';
                authURL = "".concat(AUTH_WEBSITE_URL).concat(authPath, "?extension=true");
                console.log('Opening website auth flow with URL:', authURL);
                // Simply open the URL in a new tab
                window.open(authURL, '_blank');
                // Since we're not handling the response directly anymore,
                // we'll need the user to manually close the tab after auth
                // and the background/session check will handle the rest
                return [2 /*return*/, checkUserSession()];
            }
            catch (error) {
                console.error('Website sign-in failed:', error);
                throw error;
            }
            return [2 /*return*/];
        });
    });
}
/**
 * Stores authentication data in Chrome storage
 */
function storeAuthData(authResponse) {
    return __awaiter(this, void 0, Promise, function () {
        var error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    return [4 /*yield*/, storageUtils.set(TOKEN_STORAGE_KEY, authResponse.token)];
                case 1:
                    _a.sent();
                    return [4 /*yield*/, storageUtils.set(USER_STORAGE_KEY, authResponse.user)];
                case 2:
                    _a.sent();
                    return [3 /*break*/, 4];
                case 3:
                    error_1 = _a.sent();
                    console.error('Error storing auth data:', error_1);
                    throw error_1;
                case 4: return [2 /*return*/];
            }
        });
    });
}
/**
 * Generate a unique guest user ID
 */
export function generateGuestUserId() {
    return 'guest_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}
/**
 * Gets or creates a guest user ID
 */
export function getGuestUserId() {
    return __awaiter(this, void 0, Promise, function () {
        var guestId;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, storageUtils.get(GUEST_ID_STORAGE_KEY)];
                case 1:
                    guestId = _a.sent();
                    if (!!guestId) return [3 /*break*/, 3];
                    guestId = generateGuestUserId();
                    return [4 /*yield*/, storageUtils.set(GUEST_ID_STORAGE_KEY, guestId)];
                case 2:
                    _a.sent();
                    _a.label = 3;
                case 3: return [2 /*return*/, guestId];
            }
        });
    });
}
/**
 * Gets the current user from storage
 */
export function getCurrentUser() {
    return __awaiter(this, void 0, Promise, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, storageUtils.get(USER_STORAGE_KEY)];
                case 1: return [2 /*return*/, _a.sent()];
            }
        });
    });
}
/**
 * Gets the current user ID (authenticated or guest)
 * Always returns a user ID - will create a guest ID if none exists
 */
export function getUserId() {
    return __awaiter(this, void 0, Promise, function () {
        var user;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getCurrentUser()];
                case 1:
                    user = _a.sent();
                    if (user === null || user === void 0 ? void 0 : user.id) {
                        return [2 /*return*/, user.id];
                    }
                    return [4 /*yield*/, getGuestUserId()];
                case 2: 
                // If no authenticated user, use or create guest ID
                return [2 /*return*/, _a.sent()];
            }
        });
    });
}
/**
 * Gets the authentication token
 */
export function getAuthToken() {
    return __awaiter(this, void 0, Promise, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, storageUtils.get(TOKEN_STORAGE_KEY)];
                case 1: return [2 /*return*/, _a.sent()];
            }
        });
    });
}
/**
 * Checks if the user is authenticated by first verifying with the API
 * and falling back to local token if needed
 */
export function isAuthenticated() {
    return __awaiter(this, void 0, Promise, function () {
        var user, token, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    return [4 /*yield*/, checkUserSession()];
                case 1:
                    user = _a.sent();
                    if (user) {
                        return [2 /*return*/, true];
                    }
                    return [4 /*yield*/, getAuthToken()];
                case 2:
                    token = _a.sent();
                    return [2 /*return*/, !!token];
                case 3:
                    error_2 = _a.sent();
                    console.error('Authentication check failed:', error_2);
                    return [2 /*return*/, false];
                case 4: return [2 /*return*/];
            }
        });
    });
}
/**
 * Quick auth state from cache (instant, no network)
 * Returns the cached auth state without hitting the API
 */
export function getQuickAuthState() {
    return __awaiter(this, void 0, Promise, function () {
        var _a, token, user, guestModeStorage;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, Promise.all([
                        storageUtils.get(TOKEN_STORAGE_KEY),
                        storageUtils.get(USER_STORAGE_KEY),
                        chrome.storage.local.get(['guestMode']),
                    ])];
                case 1:
                    _a = _b.sent(), token = _a[0], user = _a[1], guestModeStorage = _a[2];
                    return [2 /*return*/, {
                            hasToken: !!token,
                            hasUser: !!user,
                            guestMode: (guestModeStorage === null || guestModeStorage === void 0 ? void 0 : guestModeStorage.guestMode) === true,
                            cachedUser: user,
                        }];
            }
        });
    });
}
/**
 * Validates the cached auth state by calling the API
 * Returns the validated user or null if invalid
 */
export function validateAuthState() {
    return __awaiter(this, void 0, Promise, function () {
        var user, error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 5, , 6]);
                    return [4 /*yield*/, checkUserSession()];
                case 1:
                    user = _a.sent();
                    if (!!user) return [3 /*break*/, 4];
                    // Clear stale cached data if API says not authenticated
                    return [4 /*yield*/, storageUtils.remove(TOKEN_STORAGE_KEY)];
                case 2:
                    // Clear stale cached data if API says not authenticated
                    _a.sent();
                    return [4 /*yield*/, storageUtils.remove(USER_STORAGE_KEY)];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4: return [2 /*return*/, user];
                case 5:
                    error_3 = _a.sent();
                    console.error('Auth validation failed:', error_3);
                    return [2 /*return*/, null];
                case 6: return [2 /*return*/];
            }
        });
    });
}
/**
 * Internal implementation for checking user session
 */
function checkUserSessionImpl() {
    return __awaiter(this, void 0, Promise, function () {
        var response, data, parseError_1, userData, storageError_1, error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 11, , 12]);
                    return [4 /*yield*/, fetch("".concat(AUTH_WEBSITE_URL, "/api/users/me"), {
                            method: 'GET',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                        })];
                case 1:
                    response = _a.sent();
                    if (!response.ok) {
                        if (response.status === 401) {
                            console.log('User is not authenticated');
                            return [2 /*return*/, null];
                        }
                        throw new Error("API error: ".concat(response.status));
                    }
                    data = void 0;
                    _a.label = 2;
                case 2:
                    _a.trys.push([2, 4, , 5]);
                    return [4 /*yield*/, response.json()];
                case 3:
                    data = (_a.sent());
                    return [3 /*break*/, 5];
                case 4:
                    parseError_1 = _a.sent();
                    console.error('Error parsing user data JSON:', parseError_1);
                    throw new Error('Invalid user data format');
                case 5:
                    // Validate the response contains the expected user object
                    if (!data || !data.user) {
                        console.error('Invalid user data structure:', data);
                        throw new Error('Invalid user data structure');
                    }
                    userData = {
                        id: data.user.id,
                        email: data.user.email,
                        name: data.user.name,
                        avatar: data.user.avatar,
                        favorites: data.user.favorites || [],
                        last_sign_in_at: data.user.last_sign_in_at,
                        created_at: data.user.created_at,
                    };
                    _a.label = 6;
                case 6:
                    _a.trys.push([6, 9, , 10]);
                    // Store the user data
                    return [4 /*yield*/, storageUtils.set(USER_STORAGE_KEY, userData)];
                case 7:
                    // Store the user data
                    _a.sent();
                    // We don't have a token directly, but we can set a placeholder
                    // since we know the user is authenticated via cookies
                    return [4 /*yield*/, storageUtils.set(TOKEN_STORAGE_KEY, 'session-authenticated')];
                case 8:
                    // We don't have a token directly, but we can set a placeholder
                    // since we know the user is authenticated via cookies
                    _a.sent();
                    return [3 /*break*/, 10];
                case 9:
                    storageError_1 = _a.sent();
                    console.error('Error storing auth data:', storageError_1);
                    return [3 /*break*/, 10];
                case 10: return [2 /*return*/, userData];
                case 11:
                    error_4 = _a.sent();
                    console.error('Session check failed:', error_4);
                    return [2 /*return*/, null];
                case 12: return [2 /*return*/];
            }
        });
    });
}
/**
 * Checks if the user has a valid session by calling the API
 * If valid, updates local storage with user data
 */
export function checkUserSession() {
    return __awaiter(this, void 0, Promise, function () {
        return __generator(this, function (_a) {
            return [2 /*return*/, perfTracker.measure('auth_session_check', function () { return checkUserSessionImpl(); })];
        });
    });
}
/**
 * Signs out the current user
 * Clears all auth-related data from storage
 */
export function signOut() {
    return __awaiter(this, void 0, Promise, function () {
        var remainingStorage, error_5;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 9, , 10]);
                    // Clear main auth data
                    return [4 /*yield*/, storageUtils.remove(TOKEN_STORAGE_KEY)];
                case 1:
                    // Clear main auth data
                    _a.sent();
                    return [4 /*yield*/, storageUtils.remove(USER_STORAGE_KEY)];
                case 2:
                    _a.sent();
                    // Clear any potential additional auth-related data
                    // This ensures we don't leave any lingering auth state
                    return [4 /*yield*/, storageUtils.remove('auth_session')];
                case 3:
                    // Clear any potential additional auth-related data
                    // This ensures we don't leave any lingering auth state
                    _a.sent();
                    return [4 /*yield*/, storageUtils.remove('auth_expiry')];
                case 4:
                    _a.sent();
                    return [4 /*yield*/, storageUtils.remove('auth_refresh_token')];
                case 5:
                    _a.sent();
                    // Clear any favorites or user preferences that might be tied to the user account
                    return [4 /*yield*/, storageUtils.remove('userFavorites')];
                case 6:
                    // Clear any favorites or user preferences that might be tied to the user account
                    _a.sent();
                    return [4 /*yield*/, storageUtils.remove('userPreferences')];
                case 7:
                    _a.sent();
                    return [4 /*yield*/, storageUtils.getAll()];
                case 8:
                    remainingStorage = _a.sent();
                    console.log('Storage after sign out:', remainingStorage);
                    console.log('Successfully signed out and cleared all auth-related storage');
                    // Return a promise that resolves after a short delay to ensure storage operations complete
                    return [2 /*return*/, new Promise(function (resolve) { return setTimeout(resolve, 50); })];
                case 9:
                    error_5 = _a.sent();
                    console.error('Error during sign out storage cleanup:', error_5);
                    throw error_5;
                case 10: return [2 /*return*/];
            }
        });
    });
}
/**
 * Adds auth token to fetch requests
 */
export function fetchWithAuth(url, options) {
    if (options === void 0) { options = {}; }
    return __awaiter(this, void 0, Promise, function () {
        var token, authOptions;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getAuthToken()];
                case 1:
                    token = _a.sent();
                    if (!token) {
                        throw new Error('Not authenticated');
                    }
                    authOptions = __assign(__assign({}, options), { headers: __assign(__assign({}, options.headers), { Authorization: "Bearer ".concat(token) }) });
                    return [2 /*return*/, fetch(url, authOptions)];
            }
        });
    });
}
