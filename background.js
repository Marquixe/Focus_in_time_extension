const siteRules = {
  "tiktok.com": { mode: "block" },
  "instagram.com": { mode: "block" },
  "youtube.com": { mode: "limit", dailyMinutes: 90, allowExtension: true }
};

let usedExtensionToday = false;
let usageData = { youtube: { usedMs: 0, start: null, lastReset: null } };

function resetIfNeeded() {
  const today = new Date().toDateString();
  if (usageData.youtube.lastReset !== today) {
    usageData.youtube = { usedMs: 0, start: null, lastReset: today };
    usedExtensionToday = false;
  }
}

function getDomain(url) {
  try { return new URL(url).hostname.replace("www.", ""); }
  catch { return ""; }
}

function handleTabUpdate(tabId, changeInfo, tab) {
  if (!tab.url) return;
  resetIfNeeded();
  const domain = getDomain(tab.url);
  if (domain.includes("tiktok.com") || domain.includes("instagram.com")) {
    chrome.tabs.update(tabId, { url: chrome.runtime.getURL("pages/blocked.html") });
    return;
  }
  const rule = Object.entries(siteRules).find(([d]) => domain.endsWith(d))?.[1];
  if (!rule) return;
  if (rule.mode === "limit") {
    if (!usageData.youtube.start) usageData.youtube.start = Date.now();
    const elapsed = usageData.youtube.usedMs + (Date.now() - usageData.youtube.start);
    const allowedMs = rule.dailyMinutes * 60000;
    if (elapsed > allowedMs) {
      chrome.tabs.update(tabId, { url: chrome.runtime.getURL("pages/limitReached.html") });
    }
  }
}

chrome.tabs.onUpdated.addListener(handleTabUpdate);
chrome.tabs.onActivated.addListener(() => {
  if (usageData.youtube.start) {
    usageData.youtube.usedMs += Date.now() - usageData.youtube.start;
    usageData.youtube.start = Date.now();
  }
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "EXTEND_TIME") {
    const domain = msg.domain;
    const rule = siteRules[domain];
    if (rule?.allowExtension && !usedExtensionToday) {
      usedExtensionToday = true;
      rule.dailyMinutes += 10;
      chrome.runtime.sendMessage({ type: "TIME_EXTENDED" });
    } else {
      chrome.runtime.sendMessage({ type: "EXTEND_DENIED" });
    }
  }
});
