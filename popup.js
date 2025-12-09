document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('toggleExtension');
  const status = document.getElementById('status');

  // Load the current enabled/disabled state from storage
  chrome.storage.sync.get(['isEnabled'], (data) => {
    const isEnabled = data.isEnabled || false;
    toggle.checked = isEnabled;
    updateStatus(isEnabled);
  });

  // Listen for clicks on the toggle switch
  toggle.addEventListener('change', (e) => {
    const isEnabled = e.target.checked;
    chrome.storage.sync.set({ isEnabled });
    updateStatus(isEnabled);

    // Send a message to the active tab's content script to apply/reset the rules
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].id) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'toggleState', isEnabled: isEnabled });
      }
    });
  });

  // Function to update the status text and color in the popup
  function updateStatus(isEnabled) {
    status.textContent = isEnabled ? 'Enabled' : 'Disabled';
    status.className = isEnabled ? 'status' : 'status inactive';
  }
});
