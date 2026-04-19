/**
 * Safely extracts a string from an AI response that might be wrapped in an object.
 * Fixes "Objects are not valid as a React child" errors.
 */
function flattenAIResponse(data) {
  if (data === null || typeof data === 'undefined') return '';

  // If it's a string, just return it
  if (typeof data === 'string') return data;

  // If it's an array, flatten each element
  if (Array.isArray(data)) {
    return data.map(item => flattenAIResponse(item));
  }

  // If it's an object, check for common string container keys
  if (typeof data === 'object') {
    const commonKeys = ['tip', 'suggestion', 'text', 'content', 'message', 'advice', 'value', 'result'];
    for (const key of commonKeys) {
      if (data[key] && typeof data[key] === 'string') {
        return data[key];
      }
    }

    // Fallback: If no common key found, check for the first string property
    for (const key in data) {
      if (typeof data[key] === 'string') return data[key];
    }

    // Deep fallback: if it's an object but we can't find a string, stringify it
    // (This prevents the React crash, even if the content isn't perfect)
    try {
      return JSON.stringify(data);
    } catch (e) {
      return String(data);
    }
  }

  return String(data);
}

module.exports = { flattenAIResponse };
