// Service worker for the extension background logic
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || !message.type) return;

  if (message.type === 'GET_MAPPING') {
    (async () => {
      try {
        const { getContext } = await import(chrome.runtime.getURL('modules/contextStore.js'));
        const { getSettings } = await import(chrome.runtime.getURL('modules/settings.js'));
        const { getFieldMapping } = await import(chrome.runtime.getURL('modules/llmClient.js'));

        const context = await getContext();
        const settings = await getSettings();
        const apiKey = (settings && settings.apiKey) || '';

        const mapping = await getFieldMapping(message.fields, context, apiKey);
        sendResponse({ mapping });
      } catch (err) {
        console.error('GET_MAPPING error', err);
        sendResponse({ mapping: {} });
      }
    })();

    // Indicate we'll respond asynchronously
    return true;
  }

  if (message.type === 'FIELD_EDITED') {
    (async () => {
      try {
        const { mergeContext } = await import(chrome.runtime.getURL('modules/contextStore.js'));

        // Expect message to include: selector, oldValue, newValue, label, name
        const { selector, newValue, label, name } = message;

        // Derive a storage key from label, then name, then selector
        const key = (label || name || selector || '').toString();
        if (!key) return;

        const updates = { [key]: newValue };
        await mergeContext(updates);
      } catch (err) {
        console.error('FIELD_EDITED error', err);
      }
    })();
  }
});
