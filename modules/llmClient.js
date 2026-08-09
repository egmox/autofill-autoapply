import { buildFillPrompt } from './promptTemplates.js';

/**
 * Calls the Anthropic messages API with a prompt built from fields and context,
 * parses the assistant response as JSON (stripping markdown fences) and returns
 * the mapping object. Returns {} on any failure.
 *
 * @param {Array} fields - scanned fields array
 * @param {Object} context - user/profile context
 * @param {string} apiKey - Anthropic API key
 * @returns {Promise<Object>} mapping of { selector: value }
 */
export async function getFieldMapping(fields, context, apiKey) {
  try {
    const prompt = buildFillPrompt(fields, context);

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1000,
      }),
    });

    const text = await res.text();

    // Remove common markdown fences and surrounding backticks
    let cleaned = text.replace(/```(?:json)?\n?/g, '').replace(/```/g, '').trim();

    // Try to extract the first JSON object in the response
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const candidate = cleaned.slice(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(candidate);
      } catch (e) {
        // fall through to try parsing the whole cleaned text
      }
    }

    // As a last resort, try parsing the full cleaned string
    return JSON.parse(cleaned);
  } catch (err) {
    return {};
  }
}
