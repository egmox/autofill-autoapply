export function detectManualEdit(originalMapping, fieldSelector, newValue) {
  const oldValue = originalMapping[fieldSelector];
  const changed = oldValue !== newValue;
  return {
    selector: fieldSelector,
    oldValue,
    newValue,
    changed,
  };
}
