// Fetches API data for the extension pages using the extension's host permissions.

const REQUEST_TIMEOUT_MS = 20000;

// Only the hosts the manifest asks for, so a compromised or future page cannot
// borrow the extension's permissions to fetch anything it likes.
const ALLOWED_HOSTS = [
  'site.api.espn.com',
  'site.web.api.espn.com',
  'sports.core.api.espn.com',
  'a.espncdn.com',
  'sportsbook-nash.draftkings.com',
  'sbapi.nj.sportsbook.fanduel.com',
  'api.elections.kalshi.com',
  'gamma-api.polymarket.com',
  'raw.githubusercontent.com',
];

function isAllowed(endpoint) {
  if (typeof endpoint !== 'string') return false;
  let url;
  try {
    url = new URL(endpoint);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:') return false;
  return ALLOWED_HOSTS.includes(url.host);
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action !== 'api_proxy') return undefined;
  if (sender?.id !== chrome.runtime.id || !isAllowed(request.endpoint)) {
    sendResponse({ ok: false, status: 0, error: 'Blocked request' });
    return false;
  }

  fetch(request.endpoint, {
    // The panel keeps its own TTL cache. Bypassing the browser cache here
    // stops a transient ESPN error (a one-off 404) from sticking around.
    cache: 'no-store',
    // Without a limit, a stalled request would stay "in flight" indefinitely.
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
    .then((response) =>
      response
        .json()
        .then((data) => ({ ok: response.ok, status: response.status, data }))
        .catch((error) => {
          if (error.name === 'TimeoutError') throw error;
          return { ok: false, status: response.status, error: 'Invalid JSON response' };
        }),
    )
    .then(sendResponse)
    .catch((error) => {
      sendResponse({
        ok: false,
        status: 0,
        error: error.name === 'TimeoutError' ? 'Request timed out' : error.message || 'Network error',
      });
    });

  // Keep the message channel open for the asynchronous response.
  return true;
});
