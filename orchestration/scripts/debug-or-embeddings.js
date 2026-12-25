import axios from 'axios';
const key = process.env.OPENROUTER_API_KEY;
if (!key) {
    throw new Error('Missing required environment variable: OPENROUTER_API_KEY');
}
const model = "openai/text-embedding-3-small";

async function test() {
    try {
        console.log(`Testing OpenRouter with ${model}...`);
        const res = await axios.post("https://openrouter.ai/api/v1/embeddings", {
            model: model,
            input: "test"
        }, {
            headers: { Authorization: `Bearer ${key}` }
        });
        console.log(`✅ Success! Size: ${res.data.data[0].embedding.length}`);
    } catch (e) {
        console.log(`❌ Failed: ${e.response?.data?.error?.message || e.message}`);
    }
}
test();
