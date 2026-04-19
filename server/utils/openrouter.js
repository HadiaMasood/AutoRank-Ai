// utils/openrouter.js
const axios = require('axios');

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const API_KEY = process.env.OPENROUTER_API_KEY;

async function askOpenRouter(prompt, model = 'meta-llama/llama-3.3-70b-instruct:free') {
  if (!API_KEY) throw new Error('OPENROUTER_API_KEY is missing in .env');

  try {
    const { data } = await axios.post(
      OPENROUTER_URL,
      {
        model: model,
        messages: [{ role: 'user', content: prompt }],
      },
      {
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://autorank.ai',
          'X-Title': 'AutoRank AI',
        },
      }
    );

    return data.choices[0].message.content;
  } catch (err) {
    const msg = err.response?.data?.error?.message || err.message;
    console.error('❌ OpenRouter Error:', msg);
    throw new Error('OpenRouter AI call failed: ' + msg);
  }
}

async function askOpenRouterJSON(prompt, model = 'meta-llama/llama-3.3-70b-instruct:free') {
  const text = await askOpenRouter(prompt, model);

  const stripped = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(stripped);
  } catch (_) { }

  const match = stripped.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      return JSON.parse(match[0]);
    } catch (_) { }
  }

  console.error('❌ Raw OpenRouter output:\n', text);
  throw new Error('OpenRouter returned invalid JSON.');
}

module.exports = { askOpenRouter, askOpenRouterJSON };
