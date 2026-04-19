const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();
 
async function test() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  console.log('Testing gemini-2.5-flash...');
  try {
    const result = await model.generateContent('Say "AutoRank AI is working!" only.');
    console.log('✅ SUCCESS:', result.response.text().trim());
  } catch (e) {
    console.log('❌ FAILED:', e.message);
  }
}
test();
 