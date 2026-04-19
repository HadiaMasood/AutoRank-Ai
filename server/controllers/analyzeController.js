const { ask } = require('../utils/ai');
const { getRetryData } = require('../utils/gemini');
const { jsonrepair } = require('jsonrepair');
const { flattenAIResponse } = require('../utils/aiUtils');

async function analyzeGig(req, res) {
  const {
    title = '',
    description = '',
    link = '',
    service = '',
    platform = 'fiverr',
    provider = 'gemini'
  } = req.body;

  const inputTitle = (title || service).trim();

  if (!inputTitle) return res.status(400).json({ error: 'Title or service name is required.' });

  const prompt = `You are a Fiverr/Upwork SEO expert. Carefully analyze this gig and give REAL specific feedback.

Platform: ${platform}
Title: "${inputTitle}"
Description: "${(description || 'Not provided').replace(/"/g, "'").substring(0, 600)}"
Link: "${link || 'Not provided'}"

Analyze and return a JSON object with these exact fields:

score: A number from 0-100 based on actual quality of this specific gig.

breakdown: Array of exactly 5 objects. Each has:
  - label (one of: "Title Quality", "Keyword Relevance", "Description Quality", "Gig Link", "Platform Optimization")
  - points (actual score earned)
  - max (25, 25, 25, 15, 10 respectively)
  - status ("good" if above 70%, "warn" if 40-70%, "bad" if below 40%)

suggestions: Array of 5 SPECIFIC tips for THIS gig. Each tip must:
  - Mention actual words from the title or description
  - Suggest exact keywords to add or remove
  - Be actionable (start with Add, Remove, Replace, Include, Use)
  - NOT be generic advice

optimizedTitle: Rewrite the title with better SEO keywords for ${platform}. Max 80 characters.

foundKeywords: Array of good SEO keywords already present in title/description.

missingKeywords: Array of 4-6 high-value keywords buyers search for this service on ${platform}.

competitorTip: One specific strategy to outrank competitors for this exact service.

Return ONLY the JSON object. No markdown. No code fences. No explanation. No example values. Start with { and end with }`;

  const MAX_RETRIES = 3;
  let lastError = null;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`[Analyze] [${provider}] Attempt ${attempt}/${MAX_RETRIES} — "${inputTitle}"`);
      const raw = await ask(prompt, provider, attempt > 1); // ✅ Bypass throttle for retries (attempt > 1)
      console.log('[Analyze] Raw:', raw.substring(0, 200));

      let cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();
      const startIdx = cleaned.indexOf('{');
      const endIdx = cleaned.lastIndexOf('}');
      if (startIdx === -1 || endIdx === -1) throw new Error('No JSON object found');

      const repaired = jsonrepair(cleaned.slice(startIdx, endIdx + 1));
      const data = JSON.parse(repaired);

      if (typeof data.score === 'undefined' || !Array.isArray(data.breakdown)) {
        throw new Error('Response missing required fields');
      }

      // ✅ Flatten early so we validate strings
      data.suggestions = flattenAIResponse(data.suggestions || []);
      data.optimizedTitle = flattenAIResponse(data.optimizedTitle || inputTitle);
      data.foundKeywords = flattenAIResponse(data.foundKeywords || []);
      data.missingKeywords = flattenAIResponse(data.missingKeywords || []);
      data.competitorTip = flattenAIResponse(data.competitorTip || '');

      // ✅ Check for placeholder values — retry if found
      const s = data.suggestions;
      const firstSug = Array.isArray(s) ? s[0] : (typeof s === 'string' ? s : '');
      
      if (!firstSug || firstSug.length < 15 || 
          (typeof firstSug === 'string' && (firstSug === 'tip1' || firstSug.toLowerCase().startsWith('tip')))) {
        throw new Error('Gemini returned placeholder values — retrying');
      }

      if (Array.isArray(data.breakdown)) {
        data.breakdown = data.breakdown.map(b => ({
          ...b,
          label: flattenAIResponse(b.label)
        }));
      }

      console.log(`[Analyze] ✅ Score: ${data.score}/100`);
      return res.json({ ...data, ai: true, provider });

    } catch (err) {
      lastError = err;
      const is429 = err.message.includes('429');
      const is503 = err.message.includes('503');

      if (is429) {
        const retry = getRetryData(err.message);
        console.warn(`[Analyze] Quota exceeded. Retry in: ${retry.message}`);
        return res.status(429).json({
          error: `AI quota exceeded. Please try again in ${retry.message}.`,
          retryAfter: retry.message,
          retryAfterSeconds: retry.seconds,
          isQuotaError: true,
        });
      }

      console.error(`[Analyze] Attempt ${attempt} failed: ${err.message}`);
      if (attempt < MAX_RETRIES) {
        await sleep(is503 ? 3000 * attempt : 1500);
      }
    }
  }

  return res.status(500).json({
    error: 'Analysis failed. Please try again.',
    details: lastError?.message,
  });
}

module.exports = { analyzeGig };