export async function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.local.get(
      {
        apiKey: "",
        autofillEnabled: true,
      },
      (result) => {
        resolve({
          apiKey: result.apiKey || "",
          autofillEnabled:
            typeof result.autofillEnabled === "boolean"
              ? result.autofillEnabled
              : true,
        });
      }
    );
  });
}

export async function saveSettings(settings) {
  const { apiKey = "", autofillEnabled = true } = settings || {};
  return new Promise((resolve) => {
    chrome.storage.local.set(
      {
        apiKey,
        autofillEnabled,
      },
      () => {
        resolve();
      }
    );
  });
}
