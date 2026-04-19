// utils/ai.js
const { ask: askGemini, askJSON: askGeminiJSON } = require('./gemini');
const { askOpenRouter, askOpenRouterJSON } = require('./openrouter');

// Simple in-memory throttle to prevent accidental double-clicks or loops
// (Key is prompt hash or substring; Value is timestamp)
const recentRequests = new Map();
const COOLDOWN_MS = 2500; // 2.5 seconds safety window

function checkThrottle(prompt) {
  const now = Date.now();
  const key = prompt.substring(0, 100); // Simple key based on start of prompt
  const lastTime = recentRequests.get(key);

  if (lastTime && (now - lastTime) < COOLDOWN_MS) {
    console.warn('⚠️ [AI] Throttling duplicate request...');
    const err = new Error('Too many requests (429). Please wait a moment.');
    err.status = 429;
    throw err;
  }
  recentRequests.set(key, now);

  // Periodic cleanup (keep map small)
  if (recentRequests.size > 100) {
    const cutoff = now - (COOLDOWN_MS * 10);
    for (const [k, t] of recentRequests.entries()) {
      if (t < cutoff) recentRequests.delete(k);
    }
  }
}

/**
 * Smart AI Orchestrator
 * Supports selecting between Gemini and OpenRouter.
 * Falls back to OpenRouter if Gemini hits quota limits.
 */

async function ask(prompt, provider = 'gemini', bypassThrottle = false) {
  if (!bypassThrottle) checkThrottle(prompt);

  // If user explicitly asks for OpenRouter
  if (provider === 'openrouter') {
    return await askOpenRouter(prompt);
  }

  // Default to Gemini with OpenRouter fallback on 429
  try {
    return await askGemini(prompt);
  } catch (err) {
    if ((err.message.includes('429') || err.message.includes('quota')) && process.env.OPENROUTER_API_KEY) {
      console.warn('⚠️ [AI] Gemini Quota hit! Falling back to OpenRouter...');
      return await askOpenRouter(prompt);
    }
    throw err;
  }
}

async function askJSON(prompt, provider = 'gemini', bypassThrottle = false) {
  if (!bypassThrottle) checkThrottle(prompt);

  if (provider === 'openrouter') {
    return await askOpenRouterJSON(prompt);
  }

  try {
    return await askGeminiJSON(prompt);
  } catch (err) {
    const isQuota = err.message.includes('429') || err.message.includes('quota');
    const isInvalidJSON = err.message.includes('invalid JSON');

    if ((isQuota || isInvalidJSON) && process.env.OPENROUTER_API_KEY) {
      console.warn('⚠️ [AI] Gemini issues! Falling back to OpenRouter...');
      return await askOpenRouterJSON(prompt);
    }
    throw err;
  }
}

module.exports = { ask, askJSON };


