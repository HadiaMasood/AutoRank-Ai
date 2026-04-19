// utils/gemini.js

const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash',   // ✅ Using the latest 2.5 model as requested
  generationConfig: {
    temperature: 0.2,
    topP: 0.95,
    maxOutputTokens: 2048,
  },
});

async function ask(prompt) {
  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err) {
    throw new Error('Gemini API call failed: ' + err.message);
  }
}

async function askJSON(prompt) {
  const text = await ask(prompt);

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

  console.error('❌ Raw Gemini output:\n', text);
  throw new Error('Gemini returned invalid JSON. Check server logs.');
}

function getRetryData(errorMsg) {
  const match = errorMsg.match(/retry in (\d+(\.\d+)?)s/i);
  if (match) {
    const secs = Math.ceil(parseFloat(match[1]));
    return {
      seconds: secs,
      message: secs < 60 ? `${secs} seconds` : `${Math.ceil(secs / 60)} minutes`
    };
  }
  if (errorMsg.includes('PerDay')) return { seconds: 3600, message: 'tomorrow (daily quota resets at midnight)' };
  return { seconds: 60, message: '60 seconds' };
}

module.exports = { ask, askJSON, getRetryData };