import fs from 'fs';
const N8N_URL = 'https://n8n.srv1368175.hstgr.cloud/api/v1';
const N8N_API_KEY = process.env.N8N_API_KEY;
if (!N8N_API_KEY) {
    throw new Error('Missing required environment variable: N8N_API_KEY');
}

async function getExecutionDetails(executionId) {
    const url = `${N8N_URL}/executions/${executionId}?includeData=true`;
    const response = await fetch(url, {
        headers: { "X-N8N-API-KEY": N8N_API_KEY }
    });
    const data = await response.json();
    fs.writeFileSync(`exec_${executionId}.json`, JSON.stringify(data, null, 2));
    console.log(`Saved to exec_${executionId}.json`);
}

getExecutionDetails('987');
