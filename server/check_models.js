heck models · JS
Copy

// check_models.js
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();
 
async function test() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-3.1-pro-preview' });
 
  console.log('Testing gemini-3.1-pro-preview...');
  try {
    const result = await model.generateContent('Say "AutoRank AI is working!" only.');
    console.log('✅ SUCCESS:', result.response.text());
  } catch (e) {
    console.log('❌ FAILED:', e.message);
  }
}
 
test();
 