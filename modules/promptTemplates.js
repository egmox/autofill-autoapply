export function buildFillPrompt(fields, context) {
  const profile = JSON.stringify(context || {}, null, 2);
  const fieldsJson = JSON.stringify(fields || [], null, 2);

  return (
`You are an expert form-filling assistant.

Use the provided user profile and the list of page fields to determine the best value for each field.

Profile (JSON):
${profile}

Fields (array of objects; each object includes: selector, name, id, type, label, nearbyText):
${fieldsJson}

REQUIRED OUTPUT FORMAT — READ CAREFULLY:
- Return EXACTLY one JSON object and NOTHING ELSE (no explanation, no text, no markdown, no code fences).
- The object's keys must be the fields' selector values (as given in the `selector` property).
- The object's values must be the value to place into that field.

FILLING RULES:
- For text-like fields (text, email, search, textarea) return a string value.
- For `select` fields return the visible option text to choose.
- For `checkbox` return `true` or `false` (boolean).
- For `radio` return the exact value/label that should be selected.
- For `date` use ISO format `YYYY-MM-DD`.
- For numeric fields return a number or numeric string as appropriate.
- If no suitable value exists in the profile, use an empty string for that field.

Do not add any extra keys, comments, or metadata. Produce only the JSON object now.
`
  );
}

export default buildFillPrompt;
