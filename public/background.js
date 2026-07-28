// Set panel behavior to open on action button click
chrome.runtime.onInstalled.addListener(() => {
  if (chrome.sidePanel && typeof chrome.sidePanel.setPanelBehavior === 'function') {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
      .then(() => console.log('Successfully configured side panel behavior.'))
      .catch((error) => console.error('Error setting panel behavior:', error));
  }
});

// Fallback listener in case side panel behavior configuration fails or is unsupported in older versions
chrome.action.onClicked.addListener(async (tab) => {
  if (chrome.sidePanel && typeof chrome.sidePanel.open === 'function') {
    try {
      await chrome.sidePanel.open({ tabId: tab.id });
    } catch (e) {
      console.error('Error opening side panel:', e);
    }
  }
});
