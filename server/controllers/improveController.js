const { ask } = require('../utils/ai');
const { jsonrepair } = require('jsonrepair');

async function improveGig(req, res) {
  const { title = '', description = '', service = '', platform = 'fiverr', missingKeywords = [], optimizedTitle = '', provider = 'gemini' } = req.body;
  const inputTitle = (title || service).trim();

  if (!inputTitle) return res.status(400).json({ error: 'Title is required.' });

  const keywordsList = missingKeywords.slice(0, 6).join(', ');

  const prompt = `You are a Fiverr SEO expert. Improve this gig completely.

Current Title: "${inputTitle}"
Current Description: "${(description || '').replace(/"/g, "'").substring(0, 600)}"
Platform: ${platform}
Keywords to add: ${keywordsList || 'relevant keywords'}
Suggested Title: "${optimizedTitle}"

Return ONLY raw JSON, no markdown:
{
  "improvedTitle": "better SEO title here using the suggested keywords",
  "improvedDescription": "completely rewritten description with keywords naturally included, structured with sections, 200-300 words",
  "suggestedTags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
}

Rules:
- improvedTitle: use the suggested title or make it better, max 80 chars
- improvedDescription: rewrite professionally, include missing keywords naturally, add bullet points for services offered
- suggestedTags: 5 most relevant search tags for ${platform}
- No markdown, no code fences, just raw JSON`;

  try {
    console.log(`[Improve] Improving gig: "${inputTitle}"`);
    const raw = await ask(prompt, provider);

    let cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start === -1 || end === -1) throw new Error('No JSON found');

    const repaired = jsonrepair(cleaned.slice(start, end + 1));
    const data = JSON.parse(repaired);

    if (!data.improvedTitle || !data.improvedDescription) {
      throw new Error('Missing required fields in response');
    }

    console.log(`[Improve] Done!`);
    return res.json({
      improvedTitle: data.improvedTitle,
      improvedDescription: data.improvedDescription,
      suggestedTags: data.suggestedTags || [],
    });

  } catch (err) {
    console.error(`[Improve] Error:`, err.message);
    const is429 = err.status === 429 || err.message.includes('429') || err.message.includes('quota');
    if (is429) {
      const match = err.message.match(/retry in (\d+)s/i);
      const secs = match ? parseInt(match[1]) : 60;
      return res.status(429).json({
        error: `AI quota exceeded or too many requests. Please wait a moment.`,
        retryAfter: `${secs} seconds`,
        retryAfterSeconds: secs,
        isQuotaError: true,
      });
    }
    return res.status(500).json({ error: err.message });
  }
}

module.exports = { improveGig };