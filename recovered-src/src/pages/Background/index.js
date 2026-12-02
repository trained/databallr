// The current Sideline panel fetches and caches its own data. The service
// worker only proxies cross-origin requests and opens the side panel from the
// toolbar button; there are no background data pollers here.
import './api-proxy';

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error('Failed to set side panel behavior:', error));
