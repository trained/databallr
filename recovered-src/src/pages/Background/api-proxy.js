// Fetches API data for the extension pages using the extension's host permissions.

const REQUEST_TIMEOUT_MS = 20000;

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action !== 'api_proxy') return undefined;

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
