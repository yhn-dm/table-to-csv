importScripts('shared/constants.js');

const DEFAULT_PREFS = { delimiter: ';', bom: true };

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const type = message && message.type;

  if (type === 'getPrefs') {
    chrome.storage.local.get(PREFS_KEY, (result) => {
      const prefs = result[PREFS_KEY];
      sendResponse({
        delimiter: prefs?.delimiter ?? DEFAULT_PREFS.delimiter,
        bom: prefs?.bom !== undefined ? prefs.bom : DEFAULT_PREFS.bom
      });
    });
    return true; 
  }

  if (type === 'setPrefs') {
    const { delimiter, bom } = message;
    const prefs = {
      delimiter: typeof delimiter === 'string' ? delimiter : DEFAULT_PREFS.delimiter,
      bom: typeof bom === 'boolean' ? bom : DEFAULT_PREFS.bom
    };
    chrome.storage.local.set({ [PREFS_KEY]: prefs }, () => sendResponse('ok'));
    return true;
  }

  if (type === 'getTables' || type === 'exportTable') {
    const tabId = sender.tab?.id;
    if (tabId) {
      chrome.tabs.sendMessage(tabId, message)
        .then(sendResponse)
        .catch((err) => sendResponse({ error: err?.message || 'Content script not injected or unavailable.' }));
    } else {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tab = tabs[0];
        if (!tab?.id) {
          sendResponse({ error: 'No active tab.' });
          return;
        }
        chrome.tabs.sendMessage(tab.id, message)
          .then(sendResponse)
          .catch((err) => sendResponse({ error: err?.message || 'Content script not injected. Open a web page and click Detect.' }));
      });
    }
    return true;
  }

  sendResponse({ error: 'Unknown message type.' });
  return false;
});
