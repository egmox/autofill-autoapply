export async function getContext() {
  return new Promise((resolve) => {
    chrome.storage.local.get({ userContext: {} }, (result) => {
      resolve(result.userContext || {});
    });
  });
}

export async function mergeContext(updates) {
  const currentContext = await getContext();
  const mergedContext = {
    ...currentContext,
    ...updates,
  };

  return new Promise((resolve) => {
    chrome.storage.local.set({ userContext: mergedContext }, () => {
      resolve(mergedContext);
    });
  });
}
