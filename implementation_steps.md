**Files needed:**
/ (root)
├── manifest.json
├── popup.html
├── popup.js
├── content.js
├── background.js
├── /modules
│   ├── domUtils.js
│   ├── fieldScanner.js
│   ├── fieldFiller.js
│   ├── editDetector.js
│   ├── promptTemplates.js
│   ├── llmClient.js
│   ├── contextStore.js
│   └── settings.js

**Steps (each is a standalone prompt):**

1. Create `manifest.json` for a Manifest V3 Chrome extension named "AI Autofill". Include permissions: `storage`, `scripting`, `activeTab`. Register `content.js` as a content script running on `<all_urls>` at `document_idle`, `background.js` as the service worker, and `popup.html` as the default popup action.

2. Create `domUtils.js` with exported utility functions: `getLabelForField(fieldElement)` (returns label text via `<label for>`, wrapping label, `aria-label`, or `placeholder`, in that priority), and `getNearbyText(fieldElement)` (returns innerText of the closest parent container, trimmed to 100 chars, as fallback context). No dependencies on other files.

3. Create `fieldScanner.js` exporting one function `scanFields()` that queries all `input`, `select`, and `textarea` elements on the page, filters out hidden/disabled/submit/button types, and returns an array of objects: `{ selector, name, id, type, label, nearbyText }`. Assume helper functions `getLabelForField` and `getNearbyText` exist in scope (imported from `domUtils.js`) — just call them, don't redefine them.

4. Create `fieldFiller.js` exporting one function `fillFields(mapping)` where `mapping` is an object of `{ selector: value }`. For each entry, select the DOM element via `document.querySelector(selector)`, set its `.value`, and dispatch both `input` and `change` events on it so frameworks like React detect the change. Skip silently if selector not found.

5. Create `editDetector.js` exporting one function `detectManualEdit(originalMapping, fieldSelector, newValue)` that returns `{ selector: fieldSelector, oldValue, newValue, changed: boolean }` by comparing `newValue` against `originalMapping[fieldSelector]`. Pure function, no DOM or storage access.

6. Create `promptTemplates.js` exporting one function `buildFillPrompt(fields, context)` that returns a prompt string instructing an LLM to act as a form-filling assistant, given the array of scanned fields (with label/name/type/nearbyText) and a JSON context/profile object, and to respond with ONLY a JSON object mapping each field's `selector` to the value to fill, with no extra text or markdown.

7. Create `llmClient.js` exporting one async function `getFieldMapping(fields, context, apiKey)` that calls the Anthropic API (`https://api.anthropic.com/v1/messages`, model `claude-sonnet-4-6`, max_tokens 1000) using a prompt built from `buildFillPrompt` (assume it's imported from `promptTemplates.js`), parses the response text as JSON (stripping any markdown code fences), and returns the parsed mapping object. Wrap in try/catch and return `{}` on failure.

8. Create `contextStore.js` exporting two async functions: `getContext()` which reads and returns the `userContext` object from `chrome.storage.local` (default `{}` if unset), and `mergeContext(updates)` which merges a partial object into the stored `userContext` and saves it back.

9. Create `settings.js` exporting two async functions: `getSettings()` which reads `{ apiKey, autofillEnabled }` from `chrome.storage.local` (defaults: `apiKey: ""`, `autofillEnabled: true`), and `saveSettings(settings)` which writes them back.

10. Create `content.js` as the content script entry point. It should listen for a `chrome.runtime.onMessage` message of type `SCAN_AND_FILL`, call `scanFields()` (from `fieldScanner.js`), send the result to the background script via `chrome.runtime.sendMessage({ type: "GET_MAPPING", fields })`, receive back a mapping, call `fillFields(mapping)` (from `fieldFiller.js`), and store the mapping in a module-level variable for later comparison. Also attach `change` event listeners to all filled fields that call `detectManualEdit()` (from `editDetector.js`) and send a `FIELD_EDITED` message to the background script if `changed` is true.

11. Create `background.js` as the service worker. It should handle two incoming messages: `GET_MAPPING` — calls `getContext()` (from `contextStore.js`) and `getSettings()` (from `settings.js`), then calls `getFieldMapping(fields, context, apiKey)` (from `llmClient.js`) and sends the result back as the response; and `FIELD_EDITED` — calls `mergeContext()` (from `contextStore.js`) to save the corrected value under a key derived from the field's label/name.

12. Create `popup.html` with a simple form containing: an API key input field, a save button, an "autofill enabled" checkbox, and a "Scan & Fill This Page" button. Link a `popup.js` script.

13. Create `popup.js` that on load calls `getSettings()` to populate the API key field and checkbox, saves changes via `saveSettings()` on save button click, and on "Scan & Fill" click sends a `chrome.tabs.sendMessage` to the active tab with `{ type: "SCAN_AND_FILL" }`.