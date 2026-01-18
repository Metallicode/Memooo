document.addEventListener('DOMContentLoaded', loadNotes);
document.getElementById('clear-btn').addEventListener('click', clearAll);

function loadNotes() {
  const container = document.getElementById('list');
  container.innerHTML = ''; // Clear current list

  // "null" means get everything
  chrome.storage.local.get(null, (items) => {
    const keys = Object.keys(items);
    
    if (keys.length === 0) {
      container.innerHTML = '<div class="empty-state">No notes found. Go surf the web!</div>';
      return;
    }

    for (const [domain, note] of Object.entries(items)) {
      // Create Card
      const card = document.createElement('div');
      card.className = 'note-card';
      
      // Safety: Escape HTML to prevent XSS if you pasted code into a note
      const safeDomain = domain.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const safeNote = note.replace(/</g, "&lt;").replace(/>/g, "&gt;");

      card.innerHTML = `
        <div class="note-domain">${safeDomain}</div>
        <div class="note-text">${safeNote}</div>
      `;
      
      container.appendChild(card);
    }
  });
}

function clearAll() {
  if (confirm("Are you sure you want to delete ALL notes? This cannot be undone.")) {
    chrome.storage.local.clear(() => {
      loadNotes(); // Refresh to show empty state
      // Also clear badges on tabs (optional but nice)
      chrome.action.setBadgeText({ text: "" });
    });
  }
}
