const MODEL_NAME = "gemini-2.5-flash";

const getApiKey = () => {
    const key = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
    if (key && key.trim() !== '') return key.trim();
    return localStorage.getItem('GEMINI_API_KEY') ?? '';
};

export interface QuizQuestion {
    q: string;
    o: string[];
    a: number;
}

async function callGeminiAPI(prompt: string, apiKey: string): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
        })
    });

    if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) throw new Error('No response');

    return text;
}

export const generateQuiz = async (dayTopic: string): Promise<QuizQuestion[]> => {
    const apiKey = getApiKey();
    if (!apiKey) {
        throw new Error("Missing API Key");
    }

    const prompt = `
Generate quiz for: "${dayTopic}"

Create 3 MCQ questions.

Return ONLY JSON:

[
  {
    "q": "Question?",
    "o": ["A", "B", "C", "D"],
    "a": 0
  }
]

No markdown.
`;

    try {
        const text = await callGeminiAPI(prompt, apiKey);

        const jsonStr = text
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/```\s*$/i, '')
            .trim();

        const questions = JSON.parse(jsonStr) as QuizQuestion[];

        if (!Array.isArray(questions)) {
            throw new Error("Invalid format");
        }

        return questions;
    } catch (error) {
        throw error;
    }
};