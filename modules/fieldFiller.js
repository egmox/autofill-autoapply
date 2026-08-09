export function fillFields(mapping) {
  if (!mapping || typeof mapping !== 'object') {
    return;
  }

  for (const selector of Object.keys(mapping)) {
    try {
      const element = document.querySelector(selector);
      if (!element) {
        continue;
      }

      element.value = mapping[selector] ?? '';

      const inputEvent = new Event('input', { bubbles: true, cancelable: true });
      const changeEvent = new Event('change', { bubbles: true, cancelable: true });

      element.dispatchEvent(inputEvent);
      element.dispatchEvent(changeEvent);
    } catch (error) {
      // Skip silently if selector is invalid or if setting value fails.
      continue;
    }
  }
}
