// listModels.js — Run: node listModels.js
// Fetches ALL available models from YOUR API key
const https = require('https');
require('dotenv').config();

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.error('❌ GEMINI_API_KEY not found in .env');
  process.exit(1);
}

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

https.get(url, (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    const json = JSON.parse(data);

    if (json.error) {
      console.error('❌ API Error:', json.error.message);
      return;
    }

    const models = json.models || [];

    // Filter only models that support generateContent
    const supported = models.filter(m =>
      m.supportedGenerationMethods?.includes('generateContent')
    );

    console.log(`\n✅ Models supporting generateContent (${supported.length} found):\n`);
    supported.forEach(m => {
      console.log(`  → ${m.name.replace('models/', '')}`);
    });

    console.log('\n📋 Copy the first one into your gemini.js!');
  });
}).on('error', (e) => console.error('Network error:', e.message));