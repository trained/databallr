// src/pages/Background/api-proxy.js
// Handle cross-origin API requests from the extension

const BACKEND_URL = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba';

console.log(`[API Proxy] Initializing with ESPN API base: ${BACKEND_URL}`);

// Listen for message events requesting API calls
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // Only handle messages with the 'api_proxy' action
  if (request.action === 'api_proxy') {
    const { endpoint, method, body, headers } = request;

    console.log(`[API Proxy] Received request`);

    // Construct the full URL
    const url = endpoint.startsWith('http')
      ? endpoint
      : `${BACKEND_URL}/${endpoint}`;

    // Prepare the fetch options
    const fetchOptions = {
      method: method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      // The panel keeps its own TTL cache. Bypassing the browser cache here
      // stops a transient ESPN error (a one-off 404) from sticking around.
      cache: 'no-store',
      // Use keepalive for requests during unload events
      keepalive: request.keepalive || false,
    };

    // Only add body for non-GET requests
    if (method !== 'GET' && body) {
      fetchOptions.body = JSON.stringify(body);
    }

    // console.log(`[API Proxy] Making request to ${url} with method ${method || 'GET'}`);

    // Make the API request from the background script (no CORS restrictions)
    fetch(url, fetchOptions)
      .then((response) => {
        // Read the response data
        return response
          .json()
          .then((data) => ({ ok: response.ok, status: response.status, data }))
          .catch((error) => {
            // console.error('[API Proxy] Error parsing JSON response:', error);
            return {
              ok: response.ok,
              status: response.status,
              error: 'Invalid JSON response',
            };
          });
      })
      .then((result) => {
        console.log(`[API Proxy] Result:`, result.ok ? 'Success' : `Error ${result.status}`);
        // Send the response back to the requesting script
        sendResponse(result);
      })
      .catch((error) => {
        // console.error(`[API Proxy] Error making request to ${endpoint}:`, error);
        // Send error response
        sendResponse({
          ok: false,
          error: error.message || 'Network error',
          status: 0,
        });
      });

    // Return true to indicate we will send a response asynchronously
    return true;
  }
});

// Export a function that can be imported by other scripts to make API requests
export const proxyFetch = async (endpoint, options = {}) => {
  // console.log('[API Proxy] proxyFetch called, but this should be replaced with direct chrome.runtime.sendMessage calls');

  return new Promise((resolve, reject) => {
    try {
      chrome.runtime.sendMessage(
        {
          action: 'api_proxy',
          endpoint,
          method: options.method || 'GET',
          body: options.body,
          headers: options.headers,
          keepalive: options.keepalive || false,
        },
        (response) => {
          try {
            if (chrome.runtime.lastError) {
              // console.error('[API Proxy] Runtime error:', chrome.runtime.lastError.message);
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }

            if (!response) {
              // console.error('[API Proxy] No response received from background script');
              reject(new Error('No response received from background script'));
              return;
            }

            if (!response.ok) {
              // console.error('[API Proxy] API request failed:', response.error || `Request failed with status ${response.status}`);
              reject(new Error(response.error || `Request failed with status ${response.status}`));
              return;
            }

            // console.log('[API Proxy] Request successful with data:', response.data);
            resolve(response.data);
          } catch (error) {
            // Handle errors in the response callback
            reject(error);
          }
        }
      );
    } catch (error) {
      // Handle errors in the initial chrome.runtime.sendMessage call
      reject(error);
    }
  });
};
