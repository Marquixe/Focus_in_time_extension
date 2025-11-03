const DAILY_LIMIT = 2 * 60 * 60; // 2 hours total
const whitelist = ["stackoverflow.com", "wikipedia.org", "docs.google.com"];

let totalUsage = 0;
let active = false;
let startTime = null;

// Load saved usage
chrome.storage.local.get("totalUsage", (data) => {
  totalUsage = data.totalUsage || 0;
});

// Track browser activity
function startTracking() {
  if (!active) {
    startTime = Date.now();
    active = true;
  }
}

function stopTracking() {
  if (active && startTime) {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    totalUsage += elapsed;
    chrome.storage.local.set({ totalUsage });
    active = false;
  }
}

// Listen to window focus changes
chrome.windows.onFocusChanged.addListener((windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) stopTracking();
  else startTracking();
});

// Check time every few seconds
setInterval(() => {
  if (!active) return;
  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  const total = totalUsage + elapsed;
  if (total >= DAILY_LIMIT) {
    // Time up: block all sites (except whitelist)
    chrome.tabs.query({}, (tabs) => {
      for (const tab of tabs) {
        const domain = new URL(tab.url).hostname;
        if (!whitelist.some(w => domain.includes(w))) {
          chrome.tabs.update(tab.id, { url: chrome.runtime.getURL("blocked.html") });
        }
      }
    });
    stopTracking();
  }
}, 5000);

// Reset daily usage every 24h
chrome.alarms.create("resetUsage", { periodInMinutes: 24 * 60 });
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "resetUsage") {
    totalUsage = 0;
    chrome.storage.local.set({ totalUsage });
  }
});

