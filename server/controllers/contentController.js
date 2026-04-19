const { ask } = require('../utils/ai');
const { getRetryData } = require('../utils/gemini');
const { flattenAIResponse } = require('../utils/aiUtils');

async function generateContent(req, res) {
  const { service = '', link = '', platform = 'all', provider = 'gemini' } = req.body;

  if (!service.trim()) return res.status(400).json({ error: 'Service name is required.' });
  
  const platformsToGenerate = platform === 'all'
    ? ['linkedin', 'instagram', 'facebook', 'twitter']
    : [platform.toLowerCase()];

  const gigLink = link.trim() || 'https://fiverr.com/your-gig';
  const captions = {};

  for (const p of platformsToGenerate) {
    const prompt = `Write ONE promotional caption for platform: ${p.toUpperCase()}
Service: "${service.trim()}"
Link: ${gigLink}
Rules: Write ONLY the caption text. No intro. No placeholders.`;

    const MAX_RETRIES = 2;
    let lastError = null;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        console.log(`📝 [${provider}] Content for ${p} — Attempt ${attempt}`);
        const text = await ask(prompt, provider);
        captions[p] = flattenAIResponse(text).trim();
        break; // Success
      } catch (err) {
        lastError = err;
        const is429 = err.message.includes('429');

        if (is429 && provider === 'gemini') {
          const retry = getRetryData(err.message);
          return res.status(429).json({
            error: `AI quota exceeded. Try in ${retry.message}.`,
            retryAfter: retry.message,
            retryAfterSeconds: retry.seconds,
            isQuotaError: true
          });
        }
        
        if (attempt < MAX_RETRIES) await sleep(1000 * attempt);
        else captions[p] = `Check out my ${service} service: ${gigLink}`;
      }
    }
  }

  console.log('✅ Content generated');
  return res.json({ captions, ai: true, provider });
}


module.exports = { generateContent };