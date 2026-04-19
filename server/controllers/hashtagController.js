const { askJSON } = require('../utils/ai');
const { getRetryData } = require('../utils/gemini');
const { jsonrepair } = require('jsonrepair');
const { flattenAIResponse } = require('../utils/aiUtils');

async function getHashtags(req, res) {
  const keyword = (req.query.keyword || req.body?.keyword || '').trim();
  const provider = (req.query.provider || req.body?.provider || 'gemini').toLowerCase();

  if (!keyword) return res.status(400).json({ error: 'Keyword is required.' });

  const prompt = `Generate the BEST 25 hashtags for: "${keyword}"
Return ONLY raw JSON:
{
  "hashtags": ["tag1", "tag2", ...],
  "powerHashtags": ["t1", "t2", "t3"],
  "strategy": "one sentence tip"
}`;

  const MAX_RETRIES = 2;
  let lastError = null;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`#️⃣ [${provider}] Attempt ${attempt} — "${keyword}"`);
      const raw = await askJSON(prompt, provider);
      
      // Ensure it's treated as a string then repair
      const repaired = typeof raw === 'string' ? JSON.parse(jsonrepair(raw)) : raw;
      
      const formatted = (repaired.hashtags || []).map(t => `#${flattenAIResponse(t).replace(/^#/, '').trim()}`);
      const powerFormatted = (repaired.powerHashtags || []).map(t => `#${flattenAIResponse(t).replace(/^#/, '').trim()}`);

      return res.json({
        keyword,
        hashtags: formatted,
        powerHashtags: powerFormatted,
        strategy: flattenAIResponse(repaired.strategy || ''),
        ai: true,
        provider
      });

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
    }
  }

  return res.status(500).json({ error: 'Hashtag generation failed.', details: lastError?.message });
}


module.exports = { getHashtags };