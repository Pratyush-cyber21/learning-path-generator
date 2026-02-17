import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
    console.error("No API KEY found in .env");
    process.exit(1);
}

console.log("Testing API Key ending in:", apiKey.slice(-4));

async function listModels() {
    try {
        console.log("Listing available models via REST API...");
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

        // Node 18+ has native fetch. If on older node, this might fail, but let's assume modern env.
        const response = await fetch(url);

        if (!response.ok) {
            console.error(`HTTP Error: ${response.status} ${response.statusText}`);
            const text = await response.text();
            console.error("Response Body:", text);
            return;
        }

        const data = await response.json();

        if (data.models) {
            console.log("\n--- AVAILABLE MODELS ---");
            data.models.forEach(m => {
                console.log(`Name: ${m.name}`);
                console.log(`Methods: ${m.supportedGenerationMethods.join(', ')}`);
                console.log("-------------------------");
            });
        } else {
            console.error("No models found in response:", data);
        }

    } catch (error) {
        console.error("List Models Error:", error);
    }
}

listModels();
