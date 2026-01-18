// Function to check URL and set badge
function checkAndSetBadge(tabId, urlString) {
  if (!urlString || urlString.startsWith("chrome://")) {
    chrome.action.setBadgeText({ text: "", tabId: tabId });
    return;
  }

  try {
    const url = new URL(urlString);
    const domain = url.hostname;

    chrome.storage.local.get([domain], (result) => {
      const note = result[domain];
      
      // If note exists and is not empty/whitespace
      if (note && note.trim().length > 0) {
        chrome.action.setBadgeText({ text: "!", tabId: tabId });
        chrome.action.setBadgeBackgroundColor({ color: "#e1b12c", tabId: tabId }); // Dark Yellow
      } else {
        chrome.action.setBadgeText({ text: "", tabId: tabId });
      }
    });
  } catch (e) {
    // Ignore invalid URLs
    chrome.action.setBadgeText({ text: "", tabId: tabId });
  }
}

// 1. Listen for Tab Switches
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const tab = await chrome.tabs.get(activeInfo.tabId);
  checkAndSetBadge(activeInfo.tabId, tab.url);
});

// 2. Listen for Page Updates (Navigation)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    checkAndSetBadge(tabId, tab.url);
  }
});
