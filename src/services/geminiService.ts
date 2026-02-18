import type { FileData, LearningPath } from "../store/useLearningStore";

// ───────────────────────────────────────────────────────────────────────────
// CONFIRMED WORKING MODEL for your API key: gemini-2.5-flash
// ───────────────────────────────────────────────────────────────────────────

const MODEL_NAME = "gemini-2.5-flash";
console.log("Gemini Service Loaded v: " + new Date().toISOString());

const getApiKey = () => {
    const key = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
    if (key && key.trim() !== '') return key.trim();
    return localStorage.getItem('GEMINI_API_KEY') ?? '';
};

export class GeminiError extends Error {
    isQuotaError: boolean;
    constructor(message: string, isQuotaError = false) {
        super(message);
        this.name = 'GeminiError';
        this.isQuotaError = isQuotaError;
    }
}

// Direct API call using fetch (more reliable than SDK)
async function callGeminiAPI(prompt: string, apiKey: string): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{
                parts: [{ text: prompt }]
            }]
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        const msg = errorText.toLowerCase();

        if (msg.includes('quota') || msg.includes('429')) {
            throw new GeminiError(
                "⏱️ Rate limit hit! Wait 60 seconds or create new API key.",
                true
            );
        }
        if (msg.includes('api key')) {
            throw new GeminiError("🔑 Invalid API Key. Check your .env file.");
        }
        throw new GeminiError(`API Error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
        throw new Error('No response from AI');
    }

    return text;
}

const daysBetween = (targetDate: string): number => {
    const now = new Date();
    const end = new Date(targetDate);
    const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
};

export const generateLearningPath = async (
    files: FileData[],
    targetDate: string,
    examMode: boolean,
    onProgress?: (status: string) => void
): Promise<LearningPath> => {

    const apiKey = getApiKey();
    if (!apiKey || apiKey === 'PASTE_YOUR_KEY_HERE') {
        throw new GeminiError(
            "No API Key configured.\n\n" +
            "Setup:\n" +
            "1. Get key: https://aistudio.google.com/app/apikey\n" +
            "2. Create .env file in project root\n" +
            "3. Add: VITE_GEMINI_API_KEY=AIza...\n" +
            "4. Restart: npm run dev"
        );
    }

    onProgress?.("Connecting to AI...");

    const totalDays = daysBetween(targetDate);
    const fileDescriptions = files.map(f => `• ${f.name} (${f.type})`).join('\n');

    const prompt = `
You are an expert educational planner. Create a day-by-day learning path.

MATERIALS:
${fileDescriptions}

CONSTRAINTS:
- Total days: ${totalDays}
- Target: ${targetDate}
- Exam Mode: ${examMode ? 'ON' : 'OFF'}

Return ONLY valid JSON (no markdown):

{
  "courseTitle": "Title",
  "description": "Overview",
  "totalDays": ${totalDays},
  "knowledgeTree": ["concept1", "concept2"],
  "dailyPlan": [
    {
      "id": "day-1",
      "day": 1,
      "topic": "Topic",
      "tasks": ["Task 1", "Task 2", "Task 3"],
      "completedTasks": [],
      "isHighYield": false,
      "examTip": null
    }
  ]
}

RULES:
- EXACTLY ${totalDays} days in dailyPlan
- completedTasks always []
- No markdown fences
`;

    try {
        onProgress?.("Generating path...");
        const text = await callGeminiAPI(prompt, apiKey);

        const jsonStr = text
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/```\s*$/i, '')
            .trim();

        const data = JSON.parse(jsonStr) as LearningPath;

        data.dailyPlan = data.dailyPlan.map(day => ({
            ...day,
            completedTasks: day.completedTasks ?? [],
        }));

        return data;

    } catch (error) {
        if (error instanceof GeminiError) throw error;
        if (error instanceof SyntaxError) {
            throw new GeminiError("AI returned invalid JSON. Try again.");
        }
        throw new GeminiError(`Error: ${String(error)}`);
    }
};

export const explainConcept = async (query: string, context: string): Promise<string> => {
    const apiKey = getApiKey();
    if (!apiKey) throw new GeminiError("Missing API Key");

    const prompt = `${context}\n\nStudent: "${query}"\n\nExplain clearly in markdown.`;

    try {
        return await callGeminiAPI(prompt, apiKey);
    } catch (error) {
        if (error instanceof GeminiError) throw error;
        throw new GeminiError(`Error: ${String(error)}`);
    }
};