/**
 * Munshin Background Service Worker
 * Handles session lifecycle, tab management, and declarative blocking rules.
 */

/**
 * Initializes default storage state on extension installation.
 */
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    sessionActive: false,
    savedTabs: [],
    blockedCount: 0,
    startTime: null,
    durationMinutes: 25,
    sessionHistory: [],
    blockedSites: [
      { id: 1, domain: 'reddit.com' },
      { id: 2, domain: 'twitter.com' },
      { id: 3, domain: 'x.com' },
      { id: 4, domain: 'facebook.com' },
      { id: 5, domain: 'instagram.com' },
      { id: 7, domain: 'tiktok.com' },
      { id: 8, domain: 'linkedin.com' },
      { id: 9, domain: 'hacker-news.firebaseapp.com' },
      { id: 10, domain: 'news.ycombinator.com' }
    ]
  });
  chrome.action.setBadgeText({ text: '' });
});

/**
 * Handles browser startup recovery for orphaned sessions.
 */
chrome.runtime.onStartup.addListener(async () => {
  const { sessionActive, savedTabs, startTime } = await chrome.storage.local.get(['sessionActive', 'savedTabs', 'startTime']);
  if (sessionActive && savedTabs && savedTabs.length > 0) {
    // Session was active when browser was closed — open recovery page
    chrome.tabs.create({ url: chrome.runtime.getURL('recovery.html') });
  }
});

// ── Alarm: session timer ended naturally ──
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'sessionTimer') {
    await completeSession(true);
  }
});

/**
 * Tears down the active focus session, restores tabs, and records history.
 * @param {boolean} natural - Whether the session ended naturally via timer.
 */
async function completeSession(natural = true) {
  const { savedTabs, durationMinutes, blockedCount, startTime, sessionHistory } = await chrome.storage.local.get([
    'savedTabs', 'durationMinutes', 'blockedCount', 'startTime', 'sessionHistory'
  ]);

  // Save to history
  const historyEntry = {
    date: new Date().toISOString(),
    durationMinutes: durationMinutes || 25,
    blockedCount: blockedCount || 0,
    tabCount: savedTabs ? savedTabs.length : 0,
    completedNaturally: natural
  };
  const history = Array.isArray(sessionHistory) ? sessionHistory : [];
  history.unshift(historyEntry); // Newest first

  await chrome.storage.local.set({
    sessionActive: false,
    sessionJustCompleted: true,
    toastNeeded: true,
    sessionHistory: history.slice(0, 100) // Keep last 100 sessions
  });

  // Reopen tabs with hibernation to prevent memory spikes
  if (savedTabs && savedTabs.length > 0) {
    for (const tab of savedTabs) {
      if (tab.url) {
        chrome.tabs.create({ url: tab.url, active: false }, (newTab) => {
          if (newTab && newTab.id) {
            chrome.tabs.discard(newTab.id).catch(() => {}); 
          }
        });
      }
    }
  }

  // Clear all blocking rules
  const { blockedSites } = await chrome.storage.local.get(['blockedSites']);
  const ruleIds = (blockedSites || []).map(s => s.id);
  if (ruleIds.length > 0) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: ruleIds
    });
  }

  // Notify the active tab to show the on-screen alert
  try {
    // Query all active tabs across all windows to ensure we hit the user's focus
    const tabs = await chrome.tabs.query({ active: true });
    for (const tab of tabs) {
      if (tab.id && tab.url && !tab.url.startsWith('chrome')) {
        chrome.tabs.sendMessage(tab.id, { 
          action: 'showCompletionToast', 
          tabCount: savedTabs?.length || 0 
        }).catch(() => {
          // Tab might not have content script loaded yet or be a restricted page
        });
      }
    }
  } catch (err) {
    console.warn('Could not send toast message to active tabs:', err);
  }

  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icon128.png',
    title: 'Session complete 🎯',
    message: `${durationMinutes || 25} min deep work done. Reopening ${savedTabs?.length || 0} saved tabs.`
  });

  chrome.action.setBadgeText({ text: '' });
  chrome.alarms.clear('sessionTimer');
}

// ── Message Listener ──
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // ── Security: Ensure messages come from our own extension context ──
  if (sender.id !== chrome.runtime.id) {
    console.warn('Blocked unauthorized message from:', sender.id);
    return;
  }

  if (request.action === 'startSession') {
    startSession(request.tabsToKeep, request.durationMinutes).then(sendResponse);
    return true;
  }
  if (request.action === 'endSessionEarly') {
    completeSession(false).then(sendResponse);
    return true;
  }
  if (request.action === 'intercepted') {
    // Interceptor page loaded — increment blocked count
    chrome.storage.local.get(['blockedCount'], (result) => {
      const newCount = (result.blockedCount || 0) + 1;
      chrome.storage.local.set({ blockedCount: newCount });
      // Update badge to show intercept count
      chrome.action.setBadgeText({ text: newCount.toString() });
      chrome.action.setBadgeBackgroundColor({ color: '#E24B4A' });
    });
    sendResponse({ success: true });
    return true;
  }
  if (request.action === 'restoreTabs') {
    chrome.storage.local.get(['savedTabs'], async (result) => {
      if (result.savedTabs && result.savedTabs.length > 0) {
        for (const tab of result.savedTabs) {
          if (tab.url) {
            chrome.tabs.create({ url: tab.url, active: false }, (newTab) => {
              if (newTab && newTab.id) {
                chrome.tabs.discard(newTab.id).catch(() => {});
              }
            });
          }
        }
      }
      await chrome.storage.local.set({ sessionActive: false, sessionJustCompleted: false, savedTabs: [] });
      sendResponse({ success: true });
    });
    return true;
  }
});

// ── Start Session ──
/**
 * Initializes a new focus session.
 * @param {number[]} tabsToKeepIds - Array of tab IDs to remain open.
 * @param {number} durationMinutes - Session length in minutes.
 * @returns {Promise<{success: boolean}>}
 */
async function startSession(tabsToKeepIds, durationMinutes) {
  const allTabs = await chrome.tabs.query({ currentWindow: true });
  const tabsToSave = allTabs.filter(t => !tabsToKeepIds.includes(t.id));

  await chrome.storage.local.set({
    sessionActive: true,
    sessionJustCompleted: false,
    savedTabs: tabsToSave.map(t => ({ url: t.url, title: t.title, favicon: t.favIconUrl })),
    startTime: Date.now(),
    durationMinutes,
    blockedCount: 0
  });

  chrome.alarms.create('sessionTimer', { delayInMinutes: durationMinutes });

  chrome.action.setBadgeText({ text: 'LIVE' });
  chrome.action.setBadgeBackgroundColor({ color: '#C8834A' });

  // Close unneeded tabs — wrap in try/catch to prevent race conditions from breaking session start
  const tabIdsToClose = tabsToSave.map(t => t.id).filter(id => id !== undefined);
  if (tabIdsToClose.length > 0) {
    try {
      await chrome.tabs.remove(tabIdsToClose);
    } catch (err) {
      console.warn('Failed to close some tabs (they may have already been closed):', err);
    }
  }

  // Block distracting sites from storage
  const { blockedSites } = await chrome.storage.local.get(['blockedSites']);
  const sitesToBlock = blockedSites || [];
  
  const totalMs = durationMinutes * 60 * 1000;

  if (sitesToBlock.length > 0) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: sitesToBlock.map(s => s.id),
      addRules: sitesToBlock.map(site => ({
        id: site.id,
        priority: 1,
        action: {
          type: 'redirect',
          redirect: {
            extensionPath: `/interceptor.html?blocked=${site.domain}&remaining=${Math.floor(totalMs / 1000)}`
          }
        },
        condition: {
          urlFilter: site.domain,
          resourceTypes: ['main_frame']
        }
      }))
    });
  }

  return { success: true };
}
