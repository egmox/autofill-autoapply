import { scanFields } from './modules/fieldScanner.js';
import { fillFields } from './modules/fieldFiller.js';
import { detectManualEdit } from './modules/editDetector.js';

let lastFieldMapping = {};
const attachedSelectors = new Set();
const fieldInfoBySelector = new Map();

function sendBackgroundMessage(message) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        console.warn('Failed to send message to background:', chrome.runtime.lastError);
        resolve(null);
        return;
      }
      resolve(response);
    });
  });
}

function attachFieldListeners(mapping) {
  Object.keys(mapping).forEach((selector) => {
    if (attachedSelectors.has(selector)) {
      return;
    }

    const fieldElement = document.querySelector(selector);
    if (!fieldElement) {
      return;
    }

    const fieldInfo = fieldInfoBySelector.get(selector) || { selector };

    const handleChange = () => {
      const edit = detectManualEdit(lastFieldMapping, selector, fieldElement.value);
      if (!edit.changed) {
        return;
      }

      chrome.runtime.sendMessage({
        type: 'FIELD_EDITED',
        selector,
        field: fieldInfo,
        oldValue: edit.oldValue,
        newValue: edit.newValue,
      });
    };

    fieldElement.addEventListener('change', handleChange);
    attachedSelectors.add(selector);
  });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== 'SCAN_AND_FILL') {
    return;
  }

  const fields = scanFields();
  fields.forEach((field) => {
    fieldInfoBySelector.set(field.selector, field);
  });

  sendBackgroundMessage({ type: 'GET_MAPPING', fields })
    .then((mapping) => {
      if (!mapping || typeof mapping !== 'object') {
        return;
      }

      lastFieldMapping = { ...mapping };
      fillFields(mapping);
      attachFieldListeners(mapping);
    })
    .finally(() => {
      sendResponse({ success: true });
    });

  return true;
});
