import { getLabelForField, getNearbyText } from './domUtils.js';

function isHiddenOrInvisible(el) {
  if (el.disabled) return true;
  const tag = el.tagName && el.tagName.toLowerCase();
  if (tag === 'input') {
    const t = (el.type || '').toLowerCase();
    if (t === 'hidden' || t === 'submit' || t === 'button' || t === 'reset' || t === 'image') return true;
  }
  // rough visibility check
  try {
    if (typeof el.offsetParent === 'undefined') return false;
    if (el.offsetParent === null && el.getClientRects && el.getClientRects().length === 0) return true;
  } catch (e) {}
  return false;
}

function escapeAttributeValue(val) {
  return String(val).replace(/"/g, '\\"');
}

function getUniqueSelector(el) {
  if (!el || el.nodeType !== 1) return '';
  if (el.id) {
    // prefer ID selector
    try {
      if (typeof CSS !== 'undefined' && CSS.escape) return `#${CSS.escape(el.id)}`;
    } catch (e) {}
    return `#${el.id}`;
  }

  if (el.name) {
    return `${el.tagName.toLowerCase()}[name="${escapeAttributeValue(el.name)}"]`;
  }

  // fallback: build a path using nth-of-type
  const parts = [];
  let node = el;
  while (node && node.nodeType === 1 && node.tagName.toLowerCase() !== 'html') {
    const tag = node.tagName.toLowerCase();
    let nth = 1;
    let sibling = node.previousElementSibling;
    while (sibling) {
      if (sibling.tagName && sibling.tagName.toLowerCase() === tag) nth++;
      sibling = sibling.previousElementSibling;
    }
    parts.unshift(`${tag}:nth-of-type(${nth})`);
    node = node.parentElement;
  }
  return parts.length ? parts.join(' > ') : '';
}

export function scanFields() {
  const nodeList = Array.from(document.querySelectorAll('input, select, textarea'));
  const fields = [];

  for (const el of nodeList) {
    if (isHiddenOrInvisible(el)) continue;

    const selector = getUniqueSelector(el);
    const name = el.getAttribute('name') || '';
    const id = el.id || '';
    const type = (el.type && el.type.toLowerCase()) || el.tagName.toLowerCase();

    const label = typeof getLabelForField === 'function' ? getLabelForField(el) : '';
    const nearbyText = typeof getNearbyText === 'function' ? getNearbyText(el) : '';

    fields.push({ selector, name, id, type, label, nearbyText });
  }

  return fields;
}

export default {
  scanFields,
};
