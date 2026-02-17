import { GoogleGenerativeAI } from "@google/generative-ai";

const getApiKey = () => {
    return import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('GEMINI_API_KEY') || '';
};

export interface QuizQuestion {
    q: string; // Question
    o: string[]; // Options
    a: number; // Answer Index
}

export const generateQuiz = async (dayContent: string): Promise<QuizQuestion[]> => {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("Missing Gemini API Key");

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
        Generate a "Stop-Gap" Quiz for the following learning content: "${dayContent}".
        
        Create 3 Multiple Choice Questions that test understanding of this specific topic.
        
        Return ONLY valid JSON in this STRICT compact format:
        [
            {
                "q": "Question text...",
                "o": ["Option A", "Option B", "Option C", "Option D"],
                "a": 0 // 0-3 index of correct answer
            }
        ]
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonStr) as QuizQuestion[];
    } catch (error) {
        console.error("Quiz Generation Error:", error);
        throw error;
    }
};
