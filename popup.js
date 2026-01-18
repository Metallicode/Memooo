document.addEventListener('DOMContentLoaded', async () => {
  // 1. Grab all UI elements
  const textarea = document.getElementById('note-area');
  const label = document.getElementById('domain-label');
  const status = document.getElementById('status');
  const manageBtn = document.getElementById('manage-btn');

  // SAFETY CHECK: If the HTML is broken, stop here to prevent errors
  if (!textarea || !label || !status || !manageBtn) {
    console.error("Critical Error: One or more HTML elements are missing IDs.");
    return;
  }

  // 2. Identify the current site
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if (!tab || !tab.url) {
    label.innerText = "Unknown Site";
    return;
  }

  const url = new URL(tab.url);
  const domain = url.hostname;
  
  // Set the header text
  label.innerText = domain;

  // 3. Load saved note
  chrome.storage.local.get([domain], (result) => {
    if (result[domain]) {
      textarea.value = result[domain];
    }
  });

  // 4. Auto-Save & Badge Logic
  textarea.addEventListener('input', () => {
    const note = textarea.value;
    
    chrome.storage.local.set({ [domain]: note }, () => {
      // Visual Feedback (Green "Saved" text)
      status.style.opacity = '1';
      setTimeout(() => status.style.opacity = '0', 1000);

      // Badge Feedback (Icon !)
      if (note.trim().length > 0) {
        chrome.action.setBadgeText({ text: "!", tabId: tab.id });
        chrome.action.setBadgeBackgroundColor({ color: "#e1b12c", tabId: tab.id });
      } else {
        chrome.action.setBadgeText({ text: "", tabId: tab.id });
      }
    });
  });

  // 5. "See All Notes" Button Logic
  manageBtn.addEventListener('click', () => {
    if (chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open(chrome.runtime.getURL('options.html'));
    }
  });
});
