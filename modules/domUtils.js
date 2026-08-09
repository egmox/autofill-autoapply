// Utility DOM helpers for form autofill

export function getLabelForField(fieldElement) {
  if (!fieldElement) return '';

  // 1) <label for="id">
  const id = fieldElement.id;
  if (id) {
    const escapedId = (window.CSS && CSS.escape) ? CSS.escape(id) : id.replace(/"/g, '\\"');
    const label = document.querySelector(`label[for="${escapedId}"]`);
    if (label && label.innerText && label.innerText.trim()) return label.innerText.trim();
  }

  // 2) Wrapping <label> ancestor
  let parent = fieldElement.parentElement;
  while (parent) {
    if (parent.tagName && parent.tagName.toLowerCase() === 'label') {
      const txt = parent.innerText && parent.innerText.trim();
      if (txt) return txt;
    }
    parent = parent.parentElement;
  }

  // 3) aria-label
  try {
    const aria = fieldElement.getAttribute && fieldElement.getAttribute('aria-label');
    if (aria && aria.trim()) return aria.trim();
  } catch (e) {
    // ignore
  }

  // 4) placeholder
  if (fieldElement.placeholder && fieldElement.placeholder.trim()) return fieldElement.placeholder.trim();

  return '';
}

export function getNearbyText(fieldElement) {
  if (!fieldElement) return '';

  // Walk up parent chain and return the first non-empty innerText (trimmed to 100 chars)
  let el = fieldElement.parentElement;
  while (el && el !== document.body) {
    const text = el.innerText && el.innerText.trim();
    if (text) {
      const cleaned = text.replace(/\s+/g, ' ').trim();
      return cleaned.length > 100 ? cleaned.slice(0, 100) + '...' : cleaned;
    }
    el = el.parentElement;
  }

  // Fallback to document title
  const title = (document && document.title) ? document.title.trim() : '';
  if (title) return title.length > 100 ? title.slice(0, 100) + '...' : title;

  return '';
}
