
const axios = require('axios');
require('dotenv').config();

const apiKey = process.env.OPENROUTER_API_KEY;
if (!apiKey) {
    throw new Error('Missing required environment variable: OPENROUTER_API_KEY');
}

async function test() {
    try {
        const res = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
            model: "google/gemini-2.0-flash-001",
            messages: [{ role: "user", content: "hi" }]
        }, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'HTTP-Referer': 'https://scarmonit.com',
                'X-Title': 'n8n Swarm'
            }
        });
        console.log('✅ OpenRouter Response:', res.data.choices[0].message.content);
    } catch (e) {
        console.error('❌ OpenRouter Error:', e.response?.data || e.message);
    }
}
test();
