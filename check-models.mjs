import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
    console.error("❌ No API key found in .env");
    process.exit(1);
}

console.log("✅ Key found, checking available models...\n");

const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
);

const data = await response.json();

if (data.error) {
    console.error("❌ API Error:", data.error.message);
    process.exit(1);
}

console.log("Available models that support generateContent:\n");
data.models
    .filter(m => m.supportedGenerationMethods?.includes('generateContent'))
    .forEach(m => console.log(" -", m.name));

