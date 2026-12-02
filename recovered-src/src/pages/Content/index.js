import compiledStyles from '@/styles/compiled.css';
import contentStyles from './content.styles.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BoxScore } from 'ui/BoxScore/BoxScore';
import { ActionButton } from 'ui/QuickActions/ActionButton';
import { Scoreboard } from 'ui/Scoreboard/Scoreboard';
import { NotificationContainer } from 'ui/Notifications/NotificationContainer';
import { NotificationProvider } from 'ui/Notifications/NotificationContext';
import { NotificationListener } from 'ui/Notifications/NotificationListener';
import { ContentNotificationListener } from 'ui/Notifications/ContentNotificationListener';
import { storageUtils, isExtensionContextValid } from 'utils';
import { DraggableHighlightPlayer } from 'ui/HighlightVideo/DraggableHighlightPlayer';
import { GameSummaryListener } from 'ui/Summary/GameSummaryListener';
import { DraggablePlayByPlay } from 'ui/PlayByPlay';

// Global rejection handler setup:
// Event listener for unhandled rejections
// Don't think it works though
window.addEventListener('unhandledrejection', function (event) {
  console.error('Unhandled Promise Rejection caught by handler:', event.reason);
  console.error(
    'Promise rejection stack:',
    event.reason?.stack || 'No stack available'
  );

  // Prevent the error from breaking the extension by marking it as handled
  event.preventDefault();
  event.stopPropagation();

  return false; // Explicitly return false to try to stop propagation
});

let root;

// Send content_ready message only if extension context is valid
if (isExtensionContextValid()) {
  try {
    chrome.runtime.sendMessage({ action: 'content_ready' });
    console.log('Content script loaded and ready.');
  } catch (error) {
    console.warn('Failed to send content_ready message:', error);
  }
} else {
  console.warn('Extension context invalid, cannot send content_ready message');
}

// Initialize ContentNotificationListener immediately on any page
let contentNotifRoot;
const initContentNotificationListener = () => {
  let notifContainer = document.getElementById('gamedash-content-notif-root');
  if (!notifContainer) {
    notifContainer = document.createElement('div');
    notifContainer.id = 'gamedash-content-notif-root';
    document.body.appendChild(notifContainer);
  }

  if (!notifContainer.shadowRoot) {
    notifContainer.attachShadow({ mode: 'open' });
  }

  const shadow = notifContainer.shadowRoot;

  // Add styles
  let style = shadow.querySelector('style');
  if (!style) {
    style = document.createElement('style');
    style.textContent = `${compiledStyles}\n${contentStyles}`;
    shadow.appendChild(style);
  }

  let wrapper = shadow.querySelector('#content-notif-wrapper');
  if (!wrapper) {
    wrapper = document.createElement('div');
    wrapper.id = 'content-notif-wrapper';
    shadow.appendChild(wrapper);
  }

  if (!contentNotifRoot) {
    contentNotifRoot = createRoot(wrapper);
    contentNotifRoot.render(<ContentNotificationListener />);
    console.log('ContentNotificationListener initialized');
  }
};

// Run on DOMContentLoaded or immediately if already loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initContentNotificationListener);
} else {
  initContentNotificationListener();
}

export const handleBoxscoreClose = () => {
  console.log('BoxScore close button clicked');

  // Update component visibility and re-render using the TOGGLE_COMPONENT system
  window.postMessage(
    {
      type: 'TOGGLE_COMPONENT',
      component: 'boxScore',
      visible: false,
    },
    '*'
  );

  // Also maintain backward compatibility with boxScoreHidden
  storageUtils.set('boxScoreHidden', true);

  // Update visibleComponents object to reflect this change
  visibleComponents.boxScore = false;
};

export const handlePlayByPlayClose = () => {
  console.log('PlayByPlay close button clicked');

  // Update component visibility and re-render using the TOGGLE_COMPONENT system
  window.postMessage(
    {
      type: 'TOGGLE_COMPONENT',
      component: 'playByPlay',
      visible: false,
    },
    '*'
  );

  // Update visibleComponents object to reflect this change
  visibleComponents.playByPlay = false;
};

const storeInitialData = async ({
  currentEvent,
  boxScore,
  homeRoster,
  awayRoster,
  homeAdvancedStats,
  awayAdvancedStats,
  teamStats,
  scoreboard,
  playByPlayData,
} = {}) => {
  try {
    const dataToStore = {
      currentEvent,
      boxScore,
      homeRoster,
      awayRoster,
      homeAdvancedStats,
      awayAdvancedStats,
      teamStats,
      scoreboard,
      playByPlayData,
    };

    await Promise.all(
      Object.entries(dataToStore)
        .filter(([_, value]) => value !== undefined)
        .map(([key, value]) => storageUtils.set(key, value))
    );

    console.log('Initial data successfully stored in sync storage');
  } catch (error) {
    console.error(
      `Failed to store game data: ${error instanceof Error ? error.message : 'Unknown error'
      }`
    );
    throw error;
  }
};

// Track which components should be visible
let visibleComponents = {
  boxScore: true,
  scoreboard: true,
  notifications: true,
  highlights: true,
  playByPlay: true,
};

// Initialize component visibility from storage
const initComponentVisibility = async () => {
  try {
    const savedVisibility = await storageUtils.get('componentVisibility');
    if (savedVisibility) {
      visibleComponents = { ...visibleComponents, ...savedVisibility };
    }

    // Also check the standalone scoreboard visibility for backward compatibility
    const scoreboardVisible = await storageUtils.get('scoreboardVisible');
    if (scoreboardVisible !== undefined) {
      visibleComponents.scoreboard = scoreboardVisible;
    }
  } catch (error) {
    console.error('Error loading component visibility:', error);
  }
};

// Call this on initial load
initComponentVisibility();

// Helper function to render overlay with all components
const renderOverlay = async ({
  currentEvent = null,
  boxScore = { homeRoster: [], awayRoster: [] },
  homeRoster = {
    team: '',
    teamID: '',
    roster: [],
  },
  awayRoster = {
    team: '',
    teamID: '',
    roster: [],
  },
  homeAdvancedStats = [],
  awayAdvancedStats = [],
  teamStats = null,
  scoreboard = null,
  playByPlayData = null,
  loading = false,
  showBoxScore = true, // Parameter to control BoxScore visibility
} = {}) => {
  console.log(
    `Rendering overlay with event: ${currentEvent ? currentEvent._id : 'No event'
    }${showBoxScore ? '' : ' (BoxScore hidden)'}`
  );

  // If advanced stats aren't provided in the payload, try to load them from storage
  if (!homeAdvancedStats || homeAdvancedStats.length === 0) {
    try {
      const storedHomeAdvanced = await storageUtils.get('homeAdvancedStats');
      if (storedHomeAdvanced && storedHomeAdvanced.length > 0) {
        console.log(
          'Loaded home advanced stats from storage:',
          storedHomeAdvanced.length
        );
        homeAdvancedStats = storedHomeAdvanced;
      }
    } catch (error) {
      console.error('Error loading home advanced stats from storage:', error);
    }
  }

  if (!awayAdvancedStats || awayAdvancedStats.length === 0) {
    try {
      const storedAwayAdvanced = await storageUtils.get('awayAdvancedStats');
      if (storedAwayAdvanced && storedAwayAdvanced.length > 0) {
        console.log(
          'Loaded away advanced stats from storage:',
          storedAwayAdvanced.length
        );
        awayAdvancedStats = storedAwayAdvanced;
      }
    } catch (error) {
      console.error('Error loading away advanced stats from storage:', error);
    }
  }

  // Add advanced stats to player info
  if (
    homeRoster &&
    homeRoster.roster &&
    homeAdvancedStats &&
    homeAdvancedStats.length > 0
  ) {
    homeRoster.roster = enrichRosterWithAdvancedStats(
      homeRoster.roster,
      homeAdvancedStats
    );
  }

  if (
    awayRoster &&
    awayRoster.roster &&
    awayAdvancedStats &&
    awayAdvancedStats.length > 0
  ) {
    awayRoster.roster = enrichRosterWithAdvancedStats(
      awayRoster.roster,
      awayAdvancedStats
    );
  }

  return (
    <>
      {showBoxScore && visibleComponents.boxScore && (
        <BoxScore
          onClose={handleBoxscoreClose}
          event={currentEvent}
          boxscore={boxScore}
          rosters={{ homeRoster, awayRoster }}
          loading={loading}
        />
      )}
      <ActionButton />
      {/* When null/undefined props sent to Scoreboard, shows loading spinner */}
      {visibleComponents.scoreboard && currentEvent && (
        <Scoreboard
          game={scoreboard?.games?.find(
            (game) =>
              game.game_id === currentEvent._id ||
              game.game_id === currentEvent.game_data?.game_id
          )}
          teamStats={teamStats}
        />
      )}
      {/* Play-by-Play Component */}
      {visibleComponents.playByPlay && currentEvent && (
        <DraggablePlayByPlay
          event={currentEvent}
          playByPlayData={playByPlayData}
        />
      )}
      <NotificationProvider>
        <div className="min-h-screen bg-gray-900">
          <NotificationContainer />
          <NotificationListener />
          <GameSummaryListener />
        </div>
      </NotificationProvider>
    </>
  );
};

// Helper function to add advanced stats to player info
const enrichRosterWithAdvancedStats = (roster, advancedStats) => {
  console.log('Enriching roster with advanced stats');
  console.log(
    'Roster:',
    roster ? `${roster.length} players` : 'null or undefined'
  );
  console.log(
    'Advanced stats:',
    advancedStats
      ? `${Array.isArray(advancedStats) ? advancedStats.length : 'not array'}`
      : 'null or undefined'
  );

  if (!roster || !advancedStats) {
    console.log(
      'Missing data for enriching roster with advanced stats - null/undefined data'
    );
    return roster;
  }

  if (!Array.isArray(advancedStats) || advancedStats.length === 0) {
    console.log('Advanced stats is empty or not an array:', advancedStats);
    return roster;
  }

  // Create lookup map by player_id
  const advancedStatsMap = new Map();
  advancedStats.forEach((stats) => {
    if (stats && stats.player_id) {
      advancedStatsMap.set(String(stats.player_id), stats);
      // console.log(
      //   `Added advanced stats for player ID: ${stats.player_id}, name: ${stats.player_name || 'unknown'
      //   }`
      // );
    } else {
      console.log('Found stats entry without player_id:', stats);
    }
  });

  console.log(`Built advanced stats map with ${advancedStatsMap.size} entries`);

  // Enrich roster data with advanced stats
  const enrichedRoster = roster.map((player) => {
    if (player.nbaComID) {
      const advancedStatsForPlayer = advancedStatsMap.get(
        String(player.nbaComID)
      );
      if (advancedStatsForPlayer) {
        // console.log(
        //   `Enriched player ${player.longName || player.shortName || 'unknown'
        //   } (ID: ${player.nbaComID}) with advanced stats`
        // );
        return { ...player, advancedStats: advancedStatsForPlayer };
      } else {
        console.log(
          `No advanced stats found for player ${player.longName || player.shortName || 'unknown'
          } (ID: ${player.nbaComID})`
        );
      }
    } else {
      console.log(
        `Player missing nbaComID:`,
        player.longName || player.shortName || 'unknown'
      );
    }
    return player;
  });

  console.log(
    `Enrichment complete, returning ${enrichedRoster.length} players`
  );
  return enrichedRoster;
};

const cleanupOverlay = async () => {
  try {
    // Cleanup React root
    if (root) {
      try {
        root.unmount();
      } catch (unmountError) {
        console.error('Error unmounting React root:', unmountError);
        // Continue execution despite unmount error
      }
      root = null;
    }

    // Get the container and shadow elements
    const container = document.getElementById('my-extension-root');
    if (!container) {
      console.log('No container found during cleanup, nothing to remove');
      return;
    }

    // Clean up shadow DOM
    if (container.shadowRoot) {
      // Safely remove shadow wrapper if it exists
      try {
        const shadowWrapper = container.shadowRoot.querySelector('#shadow-wrapper');
        if (shadowWrapper) {
          try {
            shadowWrapper.remove();
          } catch (wrapperError) {
            console.error('Error removing shadow wrapper:', wrapperError);
            // Clear innerHTML as a fallback
            shadowWrapper.innerHTML = '';
          }
        }
      } catch (querySelectorError) {
        console.error('Error querying for shadow wrapper:', querySelectorError);
      }

      // Clear the shadow root safely using innerHTML instead of removing children one by one
      try {
        container.shadowRoot.innerHTML = '';
      } catch (innerHTMLError) {
        console.error('Error clearing shadow root innerHTML:', innerHTMLError);
        
        // Fallback: try removing children one by one with defensive error handling
        try {
          while (container.shadowRoot.firstChild) {
            try {
              container.shadowRoot.removeChild(container.shadowRoot.firstChild);
            } catch (removeChildError) {
              console.error('Error removing shadow root child:', removeChildError);
              // If we hit an error, break the loop to avoid infinite looping
              break;
            }
          }
        } catch (whileLoopError) {
          console.error('Error in shadow root cleanup loop:', whileLoopError);
        }
      }
    }

    // Safely remove the container element
    try {
      container.remove();
    } catch (containerRemoveError) {
      console.error('Error removing container element:', containerRemoveError);
      // Try alternative approach if remove() fails
      if (container.parentNode) {
        try {
          container.parentNode.removeChild(container);
        } catch (parentRemoveError) {
          console.error('Error when parent removing container:', parentRemoveError);
        }
      }
    }

    console.log('Overlay cleanup completed');
  } catch (error) {
    console.error('Error during overlay cleanup:', error);
    // Log but don't rethrow to prevent unhandled rejection
  }
};

const handleUnsubscribe = async (reason) => {
  console.log(
    `Received unsubscribe request in content script. Reason: ${reason || 'unspecified'
    }`
  );

  try {
    // Check if this is the subscribed tab
    const isCorrectTab = await storageUtils.isSubscribedTab();
    if (!isCorrectTab) {
      console.log('Not handling unsubscribe - this is not the subscribed tab');
      return;
    }

    // If the unsubscribe is due to page refresh or navigation, don't process it
    if (
      reason &&
      (reason === 'page_unload' || reason.startsWith('navigation_'))
    ) {
      console.log(`Preserving subscription during ${reason} in content script`);
      return;
    }

    console.log('This is the subscribed tab - proceeding with unsubscribe');

    // Remove all cached data to prevent it from being shown when switching games
    await Promise.all([
      storageUtils.set('subscribed', false),
      storageUtils.set('currentEvent', null),
      storageUtils.set('boxScore', null),
      storageUtils.set('homeRoster', null),
      storageUtils.set('awayRoster', null),
      storageUtils.set('homeAdvancedStats', null),
      storageUtils.set('awayAdvancedStats', null),
      storageUtils.set('teamStats', null),
      storageUtils.set('scoreboard', null),
      storageUtils.set('scoreboardForGame', null),
      storageUtils.set('recentGameSummary', null),
    ]);
    await cleanupOverlay();
  } catch (error) {
    console.error('Failed to unsubscribe:', error);
  }
};

const handleShadowRoot = () => {
  let container = document.getElementById('my-extension-root');
  if (!container) {
    container = document.createElement('div');
    container.id = 'my-extension-root';
    document.body.appendChild(container);
  }

  try {
    // Prevent creating a second shadow root if one already exists
    if (!container.shadowRoot) {
      container.attachShadow({ mode: 'open' });
      console.log('Shadow root successfully attached to container.');
    } else {
      console.warn('Shadow root already exists; skipping attachShadow.');
    }
  } catch (error) {
    // Handle the attachShadow error gracefully
    console.error('Failed to create or attach shadow root:', error);
    // Early return or fallback logic goes here if needed
    return;
  }

  const shadow = container.shadowRoot;

  // Create or update the style element and React root as normal
  const style = document.createElement('style');
  style.textContent = `${compiledStyles}\n${contentStyles}`;

  // Optionally check for an existing style element or remove/replace it
  const existingStyles = shadow.querySelector('style');
  if (existingStyles) {
    existingStyles.remove();
  }
  shadow.appendChild(style);

  let shadowWrapper = shadow.querySelector('#shadow-wrapper');
  if (!shadowWrapper) {
    shadowWrapper = document.createElement('div');
    shadowWrapper.id = 'shadow-wrapper';
    shadow.appendChild(shadowWrapper);
  }
  return shadowWrapper;
};

const handleSubscribe = async (request) => {
  console.log('Content script received subscribe action:', request);
  try {
    const { event } = request;

    // Check if this is the correct tab to render in
    let isCorrectTab;
    try {
      isCorrectTab = await storageUtils.isSubscribedTab();
      console.log('Content script - isCorrectTab:', isCorrectTab);
    } catch (tabError) {
      console.error('Error checking subscribed tab:', tabError);
      isCorrectTab = true; // Default to true if check fails
    }

    if (!isCorrectTab) {
      console.log('Not rendering UI - this is not the subscribed tab');
      return;
    }
    
    // Check if we're in Side Panel Mode
    try {
      const subscriptionMode = await storageUtils.get('subscriptionMode');
      console.log('Content script - subscriptionMode:', subscriptionMode);
      
      if (subscriptionMode === 'sidepanel') {
        console.log('Not rendering overlay UI - this is Side Panel Mode');
        return;
      }
    } catch (modeError) {
      console.error('Error checking subscription mode:', modeError);
      // Continue with overlay rendering if we can't determine the mode
    }

    // When subscribing to a new game, reset all components to visible
    try {
      await Promise.all([
        storageUtils.set('subscribed', true),
        storageUtils.set('currentEvent', event),
        storageUtils.set('boxScoreHidden', false), // Reset BoxScore visibility when subscribing
      ]);
    } catch (storageError) {
      console.error('Error updating storage during subscribe:', storageError);
      // Continue execution despite storage error
    }

    // Set all components to visible in the visibility system
    visibleComponents = {
      boxScore: true,
      scoreboard: true,
      notifications: true,
      highlights: true,
      playByPlay: true,
    };

    // Store the updated component visibility
    try {
      await storageUtils.set('componentVisibility', visibleComponents);
      await storageUtils.set('scoreboardVisible', true);
    } catch (visibilityError) {
      console.error('Error updating component visibility:', visibilityError);
      // Continue execution despite storage error
    }

    // Team stats and scoreboard data will be fetched by the background script

    // The scoreboard will be handled in the renderOverlay function
    let shadowWrapper;
    try {
      shadowWrapper = handleShadowRoot();
    } catch (shadowError) {
      console.error('Error creating shadow root:', shadowError);
      return; // Cannot continue without shadow wrapper
    }

    try {
      if (!root) {
        // If using React 18's createRoot, ensure `root` is in outer scope
        root = createRoot(shadowWrapper);
      }
      const overlayParams = {
        currentEvent: event,
        loading: true,
        showBoxScore: true,
      };

      // Check if initial data exists in storage and populate if so
      const initialDataKeys = [
        'boxScore',
        'homeRoster',
        'awayRoster',
        'homeAdvancedStats',
        'awayAdvancedStats',
        'teamStats',
        'scoreboard',
        'playByPlayData',
      ];

      let maybeInitialData;
      try {
        maybeInitialData = await loadInitialDataFromStorage(initialDataKeys);
      } catch (loadDataError) {
        console.error(
          'Error loading initial data from storage:',
          loadDataError
        );
        maybeInitialData = {}; // Use empty object if data loading fails
      }

      let hasData = false;
      for (const key of initialDataKeys) {
        if (maybeInitialData[key]) {
          hasData = true;
          overlayParams[key] = maybeInitialData[key];
        }
      }

      overlayParams.loading = !hasData;
      console.log(`Overlay parameters:`, overlayParams);

      // Since renderOverlay is now async, we need to wait for it
      let overlayContent;
      try {
        overlayContent = await renderOverlay(overlayParams);
      } catch (renderOverlayError) {
        console.error('Error rendering overlay:', renderOverlayError);
        // Attempt a simpler render as fallback
        overlayContent = (
          <NotificationProvider>
            <div className="min-h-screen bg-gray-900">
              <NotificationContainer />
            </div>
          </NotificationProvider>
        );
      }

      root.render(overlayContent);
      console.log('Subscribe rendered successfully.');
    } catch (renderError) {
      console.error('Error rendering overlay on subscribe:', renderError);
    }
  } catch (outerError) {
    console.error('Unhandled error in handleSubscribe:', outerError);
  }
};

const handleInitialData = async (request) => {
  console.log('Received initial data action in content script', request);

  // Check if this is the correct tab to render in
  let isCorrectTab = false;
  try {
    isCorrectTab = await storageUtils.isSubscribedTab();
    console.log('Initial data - isCorrectTab:', isCorrectTab);
  } catch (error) {
    console.error('Error checking if tab is subscribed:', error);
    isCorrectTab = false;
  }

  if (!isCorrectTab) {
    console.log(
      'Not rendering UI for initialData - this is not the subscribed tab'
    );
    return;
  }
  
  // Check if we're in Side Panel Mode
  try {
    const subscriptionMode = await storageUtils.get('subscriptionMode');
    console.log('InitialData - subscriptionMode:', subscriptionMode);
    
    if (subscriptionMode === 'sidepanel') {
      console.log('Not rendering overlay UI for initialData - this is Side Panel Mode');
      return;
    }
  } catch (modeError) {
    console.error('Error checking subscription mode:', modeError);
    // Continue with overlay rendering if we can't determine the mode
  }

  const {
    boxscore,
    homeRoster,
    awayRoster,
    homeAdvancedStats,
    awayAdvancedStats,
    teamStats,
    scoreboard,
    playByPlayData,
    event,
  } = request;

  await storeInitialData({
    currentEvent: event,
    boxScore: boxscore,
    homeRoster,
    awayRoster,
    homeAdvancedStats,
    awayAdvancedStats,
    teamStats,
    scoreboard,
    playByPlayData,
  });

  // The scoreboard will be handled in the renderOverlay function

  if (root && root.render) {
    // Since renderOverlay is now async, we need to handle it properly
    try {
      // Use component visibility system
      const overlayContent = await renderOverlay({
        currentEvent: event,
        boxScore: boxscore,
        homeRoster,
        awayRoster,
        homeAdvancedStats,
        awayAdvancedStats,
        teamStats,
        scoreboard,
        playByPlayData,
        loading: false,
        showBoxScore: visibleComponents.boxScore,
      });
      root.render(overlayContent);
      console.log('Overlay updated with initial data');

      // Only send the "Connected" notification if the game is not finished
      if (!event.status || event.status !== 'finished') {
        sendSubscribedNotification();
      } else {
        console.log('Skipping subscription notification for finished game');
      }
    } catch (error) {
      console.error('Error rendering overlay with initial data:', error);
    }
  }
};

const loadInitialDataFromStorage = async (optKeys = null) => {
  // Define keys we want to retrieve
  const storageKeys = optKeys ?? [
    'boxScore',
    'homeRoster',
    'awayRoster',
    'homeAdvancedStats',
    'awayAdvancedStats',
    'currentEvent',
    'teamStats',
    'scoreboard',
    'playByPlayData',
  ];

  try {
    // Fetch all items concurrently and create object from results
    const data = await Promise.all(
      storageKeys.map(async (key) => [key, await storageUtils.get(key)])
    );

    const result = Object.fromEntries(data);
    console.log('Game data retrieved from sync storage:', result);
    return result;
  } catch (error) {
    console.error('Error loading data in sync:', error);
    // Create object with null values for all keys
    return Object.fromEntries(storageKeys.map((key) => [key, null]));
  }
};

const sendSubscribedNotification = () => {
  // Send a message to the listener to trigger a subscribed notif
  const payload = {
    data: {
      type: 'subscribed',
      message: "You'll receive live updates for this game!",
    },
    timestamp: new Date().getTime(),
  };
  window.postMessage({ type: 'NOTIFICATION', payload }, '*');
  console.log('Subscribed notification sent.');
};

const handleRenderVideoPlayer = async () => {
  // Check if this is the correct tab to render in
  let isCorrectTab = false;
  try {
    isCorrectTab = await storageUtils.isSubscribedTab();
    console.log('Video player - isCorrectTab:', isCorrectTab);
  } catch (error) {
    console.error('Error checking if tab is subscribed:', error);
    isCorrectTab = false;
  }

  if (!isCorrectTab) {
    console.log('Not rendering video player - this is not the subscribed tab');
    return;
  }

  let boxScore,
    homeRoster,
    awayRoster,
    homeAdvancedStats,
    awayAdvancedStats,
    currentEvent;
  try {
    const data = await loadInitialDataFromStorage();
    boxScore = data.boxScore;
    homeRoster = data.homeRoster;
    awayRoster = data.awayRoster;
    homeAdvancedStats = data.homeAdvancedStats;
    awayAdvancedStats = data.awayAdvancedStats;
    currentEvent = data.currentEvent;
  } catch (error) {
    console.error('Error loading initial data from storage:', error);
    // Initialize with defaults
    boxScore = null;
    homeRoster = null;
    awayRoster = null;
    homeAdvancedStats = [];
    awayAdvancedStats = [];
    currentEvent = null;
  }

  // Process advanced stats for the roster if available
  let processedHomeRoster = homeRoster;
  let processedAwayRoster = awayRoster;

  if (
    homeRoster &&
    homeRoster.roster &&
    homeAdvancedStats &&
    homeAdvancedStats.length > 0
  ) {
    processedHomeRoster = {
      ...homeRoster,
      roster: enrichRosterWithAdvancedStats(
        homeRoster.roster,
        homeAdvancedStats
      ),
    };
  }

  if (
    awayRoster &&
    awayRoster.roster &&
    awayAdvancedStats &&
    awayAdvancedStats.length > 0
  ) {
    processedAwayRoster = {
      ...awayRoster,
      roster: enrichRosterWithAdvancedStats(
        awayRoster.roster,
        awayAdvancedStats
      ),
    };
  }

  const highlightsData = [
    { eventNum: 268, uuid: '42b2c354-dbe2-a631-cb6c-bbb8829ac047' },
    { eventNum: 457, uuid: '8c2f9a44-6d72-e42e-6d86-2826e6c00241' },
    { eventNum: 566, uuid: 'ffc3a179-6e87-0122-bd96-bea6d1d3ef82' },
    { eventNum: 487, uuid: 'c4397920-78e0-a61d-f90f-b49c0b824ef2' },
    { eventNum: 529, uuid: '17fa3773-b7fe-e6df-bd57-22e13a1aa5c9' },
  ];

  // Use renderOverlay function to ensure consistent handling of advanced stats
  if (root && root.render) {
    try {
      // Use component visibility system

      // Create overlay with video player
      const overlayContent = await renderOverlay({
        currentEvent,
        boxScore,
        homeRoster: processedHomeRoster,
        awayRoster: processedAwayRoster,
        homeAdvancedStats,
        awayAdvancedStats,
        loading: false,
        showBoxScore: visibleComponents.boxScore,
      });

      // Render overlay with highlight player
      root.render(
        <>
          {overlayContent}
          <DraggableHighlightPlayer
            highlights={highlightsData}
            gameDate="2025/01/05"
            gameId="0022400487"
          />
        </>
      );
    } catch (error) {
      console.error('Error rendering video player overlay:', error);
    }
  }
};

// Page unload event - no longer unsubscribes to maintain state during refresh
window.addEventListener('beforeunload', async () => {
  // First check if extension context is still valid
  if (!isExtensionContextValid()) {
    console.warn(
      '[Extension] Context invalidated during page unload, skipping subscription checks'
    );
    return;
  }

  console.log(
    'Page is being unloaded - maintaining subscription during refresh'
  );

  try {
    // Check if this is the subscribed tab
    const isCorrectTab = await storageUtils.isSubscribedTab();
    if (!isCorrectTab) {
      console.log('Not taking action - this is not the subscribed tab');
      return;
    }

    console.log(
      'This is the subscribed tab - maintaining subscription during refresh'
    );

    // We no longer send unsubscribe messages during page unload/refresh
  } catch (error) {
    console.warn('Error during page unload handling:', error);
  }
});

// Handle navigation events
const originalPushState = history.pushState;
const originalReplaceState = history.replaceState;

// Helper function for handling navigation events - now preserves subscription
const handleNavigation = async (type) => {
  // First check if extension context is still valid
  if (!isExtensionContextValid()) {
    console.warn(
      `[Extension] Context invalidated during ${type} navigation, skipping subscription checks`
    );
    return;
  }

  console.log(`Navigation detected (${type}) - maintaining subscription`);

  try {
    // Check if this is the subscribed tab
    const isCorrectTab = await storageUtils.isSubscribedTab();
    if (!isCorrectTab) {
      console.log(
        `Not taking action on ${type} - this is not the subscribed tab`
      );
      return;
    }

    console.log(
      `This is the subscribed tab - maintaining subscription during ${type} navigation`
    );

    // We no longer unsubscribe during navigation events
  } catch (error) {
    console.warn(`Error during ${type} navigation handling:`, error);
  }
};

// Override pushState
history.pushState = function () {
  handleNavigation('pushState');
  return originalPushState.apply(this, arguments);
};

// Override replaceState
history.replaceState = function () {
  handleNavigation('replaceState');
  return originalReplaceState.apply(this, arguments);
};

// Listen for back/forward navigation
window.addEventListener('popstate', () => {
  handleNavigation('popstate');
});

// Listen for component visibility toggle messages and disconnect messages
window.addEventListener('message', async (event) => {
  // Only process messages from the same window
  if (event.source !== window) return;

  // First check if extension context is still valid for messages that will use Chrome APIs
  if (!isExtensionContextValid()) {
    console.warn(
      '[Extension] Context invalidated during message event, skipping message handling'
    );
    return;
  }

  const { type, component, visible } = event.data;

  // Handle GAMEDASH_DISCONNECT messages
  if (type === 'GAMEDASH_DISCONNECT') {
    console.log('Received GAMEDASH_DISCONNECT message');
    try {
      await handleUnsubscribe('user_disconnect');
    } catch (error) {
      console.error('Error handling disconnect message:', error);
    }
    return;
  }

  // Handle TOGGLE_COMPONENT messages
  if (type === 'TOGGLE_COMPONENT') {
    console.log(
      `Received toggle request for ${component}, visible: ${visible}`
    );

    try {
      // Update the visibility state in the visibleComponents object
      visibleComponents[component] = visible;

      // For backwards compatibility with scoreboardVisible
      if (component === 'scoreboard') {
        await storageUtils.set('scoreboardVisible', true);
      }

      // Store the updated component visibility
      await storageUtils.set('componentVisibility', visibleComponents);

      // If this is the subscribed tab, re-render the overlay
      try {
        const isCorrectTab = await storageUtils.isSubscribedTab();
        if (isCorrectTab && root) {
          try {
            const overlayData = await loadInitialDataFromStorage();
            const boxScoreHidden = await storageUtils.get('boxScoreHidden');

            try {
              const overlayContent = await renderOverlay({
                ...overlayData,
                loading: false,
                showBoxScore: visibleComponents.boxScore,
              });

              root.render(overlayContent);
              console.log(`Re-rendered overlay after toggling ${component}`);
            } catch (renderError) {
              console.error(
                `Error rendering overlay after toggling ${component}:`,
                renderError
              );
            }
          } catch (dataError) {
            console.error(
              'Error loading data for component toggle:',
              dataError
            );
          }
        }
      } catch (tabError) {
        console.error(
          'Error checking if tab is subscribed for component toggle:',
          tabError
        );
      }
    } catch (error) {
      console.error(`Error handling component toggle for ${component}:`, error);
    }
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // First check if extension context is still valid
  if (!isExtensionContextValid()) {
    console.warn(
      '[Extension] Context invalidated, ignoring message:',
      request?.action
    );
    return;
  }

  console.log('Content script received message:', request);

  // Ping/pong mechanism for content script readiness verification
  if (request.action === 'ping') {
    console.log('Received ping request, sending pong response');
    try {
      sendResponse({ action: 'pong' });
    } catch (error) {
      console.error('Error sending pong response:', error);
      // Try again with a basic response
      try {
        sendResponse({});
      } catch (secondError) {
        console.error('Failed to send any response:', secondError);
      }
    }
    return true; // Important to indicate we'll send a response asynchronously
  }

  // Handle other message types asynchronously with a top-level try/catch to prevent unhandled rejections
  (async () => {
    try {
      if (request.action === 'subscribe') {
        await handleSubscribe(request);
      }

      if (request.action === 'unsubscribe') {
        // Pass the reason to handleUnsubscribe so it can decide whether to preserve the subscription
        await handleUnsubscribe(request.reason);
      }

      if (request.action === 'initialData') {
        await handleInitialData(request);
      }

      if (request.action === 'initialDataError') {
        console.error(
          'Content script received initial data error:',
          request.error
        );
        // Optionally, display an error in the BoxScore component
        if (root && root.render) {
          try {
            const overlayContent = await renderOverlay({ loading: false });
            root.render(overlayContent);
          } catch (error) {
            console.error('Error rendering error overlay:', error);
          }
        }
      }

      if (request.action === 'boxscore') {
        console.log(
          `Received boxscore update in content script with server timestamp ${request.payload?.timestamp || 'unknown'
          }.`
        );

        // Load advanced stats from storage to ensure they're always included with boxscore updates
        try {
          // Verify this boxscore update is for the currently subscribed game
          const currentEvent = await storageUtils.get('currentEvent');
          const currentGameId =
            currentEvent?.game_data?.game_id || currentEvent?._id;
          const boxscoreGameId = request.payload?.gameId;

          if (
            currentGameId &&
            boxscoreGameId &&
            currentGameId !== boxscoreGameId
          ) {
            console.log(
              `Ignoring boxscore update for game ${boxscoreGameId} - currently displaying ${currentGameId}`
            );
            return;
          }

          // Store the boxscore data in local storage
          await storageUtils.set('boxScore', request.payload.data);

          const homeAdvancedStats = await storageUtils.get('homeAdvancedStats');
          const awayAdvancedStats = await storageUtils.get('awayAdvancedStats');

          // Add advanced stats to the payload if they exist in storage
          const enhancedPayload = {
            ...(request.payload || {}),
            homeAdvancedStats: homeAdvancedStats || [],
            awayAdvancedStats: awayAdvancedStats || [],
          };

          console.log('Adding cached advanced stats to boxscore update', {
            homeStatsCount: homeAdvancedStats?.length || 0,
            awayStatsCount: awayAdvancedStats?.length || 0,
          });

          // Dispatch a custom event with the enhanced payload
          window.postMessage(
            { type: 'BOXSCORE_UPDATE', data: enhancedPayload },
            '*'
          );
        } catch (error) {
          console.error('Error processing boxscore update:', error);
          // Send the original payload in case of any error
          window.postMessage(
            { type: 'BOXSCORE_UPDATE', data: request.payload || {} },
            '*'
          );
        }
      }

      if (request.action === 'notification') {
        console.log(
          `Received notification in content script with server timestamp ${request.payload?.timestamp || 'unknown'
          }.`
        );

        try {
          // Verify this notification is for the currently subscribed game if it has a gameId
          const currentEvent = await storageUtils.get('currentEvent');
          const currentGameId =
            currentEvent?.game_data?.game_id || currentEvent?._id;
          const notificationGameId = request.payload?.gameId;

          if (
            notificationGameId &&
            currentGameId &&
            notificationGameId !== currentGameId
          ) {
            console.log(
              `Ignoring notification for game ${notificationGameId} - currently displaying ${currentGameId}`
            );
            return;
          }

          // Dispatch a custom event in content script
          window.postMessage(
            { type: 'NOTIFICATION', payload: request.payload || {} },
            '*'
          );

          // Forward the notification to the side panel as well
          chrome.runtime.sendMessage({
            action: 'forward_to_sidepanel',
            originalAction: 'notification',
            payload: request.payload || {}
          });

          console.log('Forwarded notification to side panel');
        } catch (error) {
          console.error('Error processing notification:', error);
        }
      }

      if (request.action === 'render_video_player') {
        console.log(`Received render video player request in content script.`);
        try {
          // request.payload contains the boxscore data
          // Dispatch a custom event or store it in localStorage to access from your React app
          await handleRenderVideoPlayer();
        } catch (error) {
          console.error('Error handling video player render:', error);
        }
      }

      if (request.action === 'game_summary_response') {
        console.log(
          `Received game summary response in content script:`,
          request.payload
        );

        try {
          // Store the game summary for future access
          const summaryData = request.payload?.body;
          if (summaryData) {
            console.log('Storing game summary for future access');
            await storageUtils.set('recentGameSummary', summaryData);

            // Trigger a storage event to notify components about the new summary
            try {
              const storageEvent = new Event('storage');
              window.dispatchEvent(storageEvent);
            } catch (e) {
              console.error('Error dispatching storage event:', e);
            }
          }

          // Pass the game summary response to the GameSummaryListener component
          window.postMessage(
            {
              type: 'GAME_SUMMARY_RESPONSE',
              payload: request.payload,
            },
            '*'
          );

          // Forward the game summary response to the side panel
          chrome.runtime.sendMessage({
            action: 'forward_to_sidepanel',
            originalAction: 'game_summary_response',
            payload: request.payload
          });

          console.log('Forwarded game summary response to side panel');
        } catch (error) {
          console.error('Error handling game summary response:', error);
        }
      }

      if (request.action === 'summary_error') {
        console.error(`Game summary error:`, request.error);
        try {
          // Show error notification and reset the cooldown
          window.postMessage(
            {
              type: 'gamedash-notification',
              notificationData: {
                type: 'gamedash-admin',
                title: 'Error',
                message: `Failed to generate summary: ${request.error}`,
                priority: 1,
              },
            },
            '*'
          );

          // Also explicitly send another message to reset the cooldown
          // This is a direct message for any component that manages the AI button cooldown
          window.postMessage(
            {
              type: 'RESET_SUMMARY_COOLDOWN',
            },
            '*'
          );

          // Forward the summary error to the side panel
          chrome.runtime.sendMessage({
            action: 'forward_to_sidepanel',
            originalAction: 'summary_error',
            payload: { error: request.error }
          });

          console.log('Forwarded summary error to side panel');
        } catch (error) {
          console.error('Error handling summary error:', error);
        }
      }

      if (request.action === 'scoreboard_update') {
        console.log(
          `Received scoreboard update in content script:`,
          request.payload
        );

        try {
          // Verify this scoreboard update is for the currently subscribed game
          const currentEvent = await storageUtils.get('currentEvent');
          const currentGameId =
            currentEvent?.game_data?.game_id || currentEvent?._id;
          const scoreboardData = request.payload?.scoreboard;
          const scoreboardGameId = scoreboardData?.game_id;

          if (
            currentGameId &&
            scoreboardGameId &&
            currentGameId !== scoreboardGameId
          ) {
            console.log(
              `Ignoring scoreboard update for game ${scoreboardGameId} - currently displaying ${currentGameId}`
            );
            return;
          }

          // Pass the scoreboard update to any listening components
          window.postMessage(
            {
              type: 'SCOREBOARD_UPDATE',
              data: request.payload,
            },
            '*'
          );
        } catch (error) {
          console.error('Error handling scoreboard update:', error);
        }
      }

      if (request.action === 'play_by_play') {
        console.log(
          `Received play-by-play update in content script:`,
          request.payload
        );

        try {
          // Verify this play-by-play update is for the currently subscribed game
          const currentEvent = await storageUtils.get('currentEvent');
          const currentGameId =
            currentEvent?.game_data?.game_id || currentEvent?._id;
          const playByPlayData = request.payload?.data;
          const playByPlayGameId = playByPlayData?.gameId;

          if (
            currentGameId &&
            playByPlayGameId &&
            currentGameId !== playByPlayGameId
          ) {
            console.log(
              `Ignoring play-by-play update for game ${playByPlayGameId} - currently displaying ${currentGameId}`
            );
            return;
          }

          // Store the play-by-play data in local storage
          await storageUtils.set('playByPlayData', playByPlayData);

          // Pass the play-by-play update to any listening components
          window.postMessage(
            {
              type: 'PLAY_BY_PLAY_UPDATE',
              data: request.payload,
            },
            '*'
          );
        } catch (error) {
          console.error('Error handling play-by-play update:', error);
        }
      }

      if (request.action === 'pbp_video_update') {
        console.log(
          `Received play-by-play video update in content script:`,
          request.payload
        );

        try {
          // Verify this video update is for the currently subscribed game
          const currentEvent = await storageUtils.get('currentEvent');
          const currentGameId =
            currentEvent?.game_data?.game_id || currentEvent?._id;
          const videoUpdateGameId = request.payload?.gameId;

          if (
            currentGameId &&
            videoUpdateGameId &&
            currentGameId !== videoUpdateGameId
          ) {
            console.log(
              `Ignoring play-by-play video update for game ${videoUpdateGameId} - currently displaying ${currentGameId}`
            );
            return;
          }

          // Pass the video update to any listening components
          window.postMessage(
            {
              type: 'PLAY_BY_PLAY_VIDEO_UPDATE',
              data: request.payload,
            },
            '*'
          );
        } catch (error) {
          console.error('Error handling play-by-play video update:', error);
        }
      }

      if (request.action === 'pbp_winprob_update') {
        console.log(
          `Received play-by-play win probability update in content script:`,
          request.payload
        );

        try {
          // Verify this win probability update is for the currently subscribed game
          const currentEvent = await storageUtils.get('currentEvent');
          const currentGameId =
            currentEvent?.game_data?.game_id || currentEvent?._id;
          const winProbUpdateGameId = request.payload?.gameId;

          if (
            currentGameId &&
            winProbUpdateGameId &&
            currentGameId !== winProbUpdateGameId
          ) {
            console.log(
              `Ignoring play-by-play win probability update for game ${winProbUpdateGameId} - currently displaying ${currentGameId}`
            );
            return;
          }

          // Pass the win probability update to any listening components
          window.postMessage(
            {
              type: 'PLAY_BY_PLAY_WINPROB_UPDATE',
              data: request.payload,
            },
            '*'
          );

          // Forward the win probability update to the side panel as well
          chrome.runtime.sendMessage({
            action: 'forward_to_sidepanel',
            originalAction: 'pbp_winprob_update',
            payload: request.payload
          });

          console.log('Forwarded win probability update to side panel');
        } catch (error) {
          console.error('Error handling play-by-play win probability update:', error);
        }
      }

      if (request.action === 'content_notification') {
        console.log(
          `Received content notification in content script:`,
          request.payload
        );

        try {
          // Forward the notification to the ContentNotificationListener
          window.postMessage(
            {
              type: 'CONTENT_NOTIFICATION',
              payload: request.payload,
            },
            '*'
          );
          console.log('Forwarded content notification to listener');
        } catch (error) {
          console.error('Error handling content notification:', error);
        }
      }
    } catch (error) {
      // This outer catch will handle any unhandled promise rejections in the async IIFE
      console.error('Unhandled error in message handler:', error);
      console.error('Stack trace:', error?.stack || 'No stack available');
      console.error('For request:', request?.action || 'unknown action');
    }
  })();

  // Return true for async response for message types that might need it
  return true;
});
