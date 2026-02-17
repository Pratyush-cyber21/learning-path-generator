import { GoogleGenerativeAI } from "@google/generative-ai";
import type { FileData, LearningPath } from "../store/useLearningStore";

// Initialize Gemini API
const getApiKey = () => {
    return import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('GEMINI_API_KEY') || '';
};

export class GeminiError extends Error {
    isQuotaError: boolean;
    constructor(message: string, isQuotaError: boolean = false) {
        super(message);
        this.name = 'GeminiError';
        this.isQuotaError = isQuotaError;
    }
}

const handleGeminiError = (error: any): never => {
    console.error("Gemini API Error:", error);
    const msg = error.toString().toLowerCase();

    if (msg.includes('429') || msg.includes('quota') || msg.includes('too many requests')) {
        throw new GeminiError("Gemini API Quota Exceeded. Please try again later or use a different API Key.", true);
    }

    if (msg.includes('api key')) {
        throw new GeminiError("Invalid or Missing API Key. Please check your settings.", false);
    }

    throw new GeminiError("Failed to connect to AI service. Please try again.", false);
};

export const generateLearningPath = async (
    files: FileData[],
    targetDate: string,
    examMode: boolean,
    onProgress?: (status: string) => void
): Promise<LearningPath> => {

    const apiKey = getApiKey();
    if (!apiKey) {
        throw new GeminiError("Missing Gemini API Key. Please add it to your environment or settings.");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    onProgress?.("Analyzing content...");

    const fileDescriptions = files.map(f => `File: ${f.name} (Type: ${f.type})`).join('\n');

    const prompt = `
        Act as an expert educational planner. 
        I have the following learning materials:
        ${fileDescriptions}
        
        My target completion date is: ${targetDate}.
        Exam Mode is: ${examMode ? 'ON (Include mock quizzes and high yield topics)' : 'OFF'}.
        
        Create a detailed, day-by-day learning path.
        Return ONLY valid JSON with this structure:
        {
            "title": "Learning Path Title",
            "description": "Brief overview",
            "totalDays": <number>,
            "dailyTasks": [
                {
                    "id": "task-1",
                    "day": 1,
                    "title": "Topic Name",
                    "description": "What to study",
                    "completed": false,
                    "resources": ["Reference to specific file or concept"],
                    "estimatedTime": "2 hours"
                }
            ],
            "examPrep": {
                "highYieldTopics": ["Topic 1", "Topic 2"],
                "mockQuestions": [{"question": "Q", "answer": "A"}]
            }
        }
    `;

    try {
        onProgress?.("Generating plan...");
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Cleanup JSON markdown if present
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const data = JSON.parse(jsonStr) as LearningPath;

        return data;
    } catch (error) {
        throw mapToGeminiError(error);
    }
};

export const generateQuiz = async (dayTopic: string, _contextFiles?: string[]) => {
    const apiKey = getApiKey();
    if (!apiKey) throw new GeminiError("Missing API Key");

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
        Generate a "Stop-Gap" Quiz for the topic: "${dayTopic}".
        
        Create 3 Multiple Choice Questions.
        Return JSON ONLY:
        [
            {
                "question": "Question text",
                "options": ["A", "B", "C", "D"],
                "answer": 0 // Index of correct answer
            }
        ]
    `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(jsonStr);
    } catch (error) {
        throw mapToGeminiError(error);
    }
};

export const explainConcept = async (query: string, context: string) => {
    const apiKey = getApiKey();
    if (!apiKey) throw new GeminiError("Missing API Key");

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
        You are an AI Tutor. The student is stuck on: "${context}".
        Student asks: "${query}".
        
        Provide a concise, clear explanation. Use markdown for formatting.
    `;

    try {
        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (error) {
        throw mapToGeminiError(error);
    }
};
