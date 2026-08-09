const apiKeyInput = document.getElementById("apiKey");
const autofillEnabledCheckbox = document.getElementById("autofillEnabled");
const saveSettingsButton = document.getElementById("saveSettings");
const scanFillButton = document.getElementById("scanFill");
const settingsForm = document.getElementById("settings-form");

async function loadSettings() {
  try {
    const { getSettings } = await import("./modules/settings.js");
    const settings = await getSettings();
    apiKeyInput.value = settings.apiKey || "";
    autofillEnabledCheckbox.checked = settings.autofillEnabled;
  } catch (error) {
    console.error("Failed to load settings:", error);
  }
}

async function saveCurrentSettings() {
  try {
    const { saveSettings } = await import("./modules/settings.js");
    await saveSettings({
      apiKey: apiKeyInput.value.trim(),
      autofillEnabled: autofillEnabledCheckbox.checked,
    });
  } catch (error) {
    console.error("Failed to save settings:", error);
  }
}

function sendScanAndFillMessage() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const activeTab = tabs && tabs[0];
    if (!activeTab?.id) {
      console.warn("No active tab found for Scan & Fill action.");
      return;
    }

    chrome.tabs.sendMessage(activeTab.id, { type: "SCAN_AND_FILL" }, (response) => {
      if (chrome.runtime.lastError) {
        console.error("Failed to send SCAN_AND_FILL message:", chrome.runtime.lastError);
      }
    });
  });
}

function attachEventListeners() {
  settingsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    saveCurrentSettings();
  });

  saveSettingsButton.addEventListener("click", () => {
    saveCurrentSettings();
  });

  scanFillButton.addEventListener("click", () => {
    sendScanAndFillMessage();
  });
}

window.addEventListener("DOMContentLoaded", () => {
  attachEventListeners();
  loadSettings();
});
