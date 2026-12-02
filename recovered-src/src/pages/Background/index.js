// Import API proxy handler first to ensure it's loaded
import './api-proxy';

// Import core modules
import { WebSocketManager } from '../../websocket/WebSocketManager';
import { ScoreboardService } from '../../data/ScoreboardService';
import { EventsPollingService } from '../../data/EventsPollingService';
import { GameInitPollingService } from '../../data/GameInitPollingService';
import { GameDataHandler } from '../../subscription/GameDataHandler';
import { SubscriptionManager } from '../../subscription/SubscriptionManager';
import { MessageRouter } from './MessageRouter';
import { BadgeManager } from '../../badge/BadgeManager';
import { ContentNotificationService } from '../../notification/ContentNotificationService';
import messagePublisher from '../../utils/MessageUtils';
import { initRemoteConfig, refreshRemoteConfig } from '../../lib/remoteConfig';

// Make sure api-proxy is fully loaded before the rest of the background script
console.log('API Proxy loaded and initialized');

// Create service instances with dependency injection
const scoreboardService = new ScoreboardService();
const webSocketManager = new WebSocketManager();
// Set circular dependency between WebSocketManager and ScoreboardService
webSocketManager.setScoreboardService(scoreboardService);

const gameDataHandler = new GameDataHandler(scoreboardService);
const subscriptionManager = new SubscriptionManager(webSocketManager, gameDataHandler);
const badgeManager = new BadgeManager();
const eventsPollingService = new EventsPollingService(badgeManager);
const gameInitPollingService = new GameInitPollingService(eventsPollingService);
const contentNotificationService = new ContentNotificationService();
// Set badge manager reference on WebSocketManager for real-time updates
webSocketManager.setBadgeManager(badgeManager);

const messageRouter = new MessageRouter(subscriptionManager, scoreboardService, webSocketManager, badgeManager);

// Centralized alarm listener - prevents duplicate listeners on service worker revival
// Each service uses a unique alarm name, so we dispatch based on the alarm name
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'poll-events') {
    eventsPollingService.handleAlarmTrigger();
  } else if (alarm.name === 'poll-game-init') {
    gameInitPollingService.handleAlarmTrigger();
  } else if (alarm.name === 'content-notifications') {
    contentNotificationService.handleAlarmTrigger();
  } else if (alarm.name === 'refreshRemoteConfig') {
    try {
      console.log('Refreshing remote config (scheduled)...');
      await refreshRemoteConfig();
      console.log('Remote config refreshed successfully');
    } catch (error) {
      console.error('Error refreshing remote config:', error);
    }
  }
});

// Set up message listeners
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // Route the message to the appropriate handler - this returns a Promise
  const routePromise = messageRouter.routeMessage(request, sender, sendResponse);
  
  // Handle potential errors in the Promise
  routePromise.catch(error => {
    console.error('Error in message router:', error);
    // Make sure we send a response even if there's an error
    sendResponse({ success: false, error: error.message || 'Unknown error' });
  });
  
  // Return true to indicate that we will be calling sendResponse asynchronously
  return true;
});

// Install event listener - open landing page when extension is installed
chrome.runtime.onInstalled.addListener(async (details) => {
  // Initialize remote config on install/update
  try {
    console.log('Initializing remote config...');
    await initRemoteConfig();
    console.log('Remote config initialized successfully');
  } catch (error) {
    console.error('Error initializing remote config:', error);
  }

  // Set up alarm for periodic config refresh (every hour)
  chrome.alarms.create('refreshRemoteConfig', { periodInMinutes: 60 });
  console.log('Remote config refresh alarm created (every 60 minutes)');

  if (details.reason === 'install') {
    console.log('ESPN Sideline installed');
  }
});

// Configure and enable the side panel
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error('Failed to set side panel behavior:', error));

// Consolidated startup initialization
(async () => {
  try {
    // 1. Initialize remote config first (other services may depend on it)
    console.log('Initializing remote config on startup...');
    await initRemoteConfig();
    console.log('Remote config initialized on startup');

    // 2. Initialize events polling (game init polling depends on cached events)
    console.log('Initializing events polling service...');
    await eventsPollingService.initialize();
    console.log('Events polling service initialized successfully');

    // 3. Initialize game init polling (keeps caches hot for snappy Connect)
    console.log('Initializing game init polling service...');
    await gameInitPollingService.initialize();
    console.log('Game init polling service initialized successfully');

    // 4. Initialize content notification service (polls cached events for notifications)
    console.log('Initializing content notification service...');
    await contentNotificationService.initialize();
    console.log('Content notification service initialized successfully');

    // 5. Process any queued messages
    console.log('Processing message queue on startup...');
    await messagePublisher.processMessageQueue();
    console.log('Message queue processing complete');

    // 6. Set up periodic processing of the message queue
    setInterval(async () => {
      await messagePublisher.processMessageQueue();
    }, 60000); // Process queue every minute
  } catch (error) {
    console.error('Error during startup initialization:', error);
  }
})();

// Export key services for testing or external access if needed
export {
  webSocketManager,
  scoreboardService,
  eventsPollingService,
  gameInitPollingService,
  contentNotificationService,
  gameDataHandler,
  subscriptionManager,
  messageRouter,
  messagePublisher,
  badgeManager
};