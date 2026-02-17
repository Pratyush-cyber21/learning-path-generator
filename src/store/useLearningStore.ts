import { create } from 'zustand';

export interface FileData {
    id: string;
    name: string;
    type: 'pdf' | 'image' | 'url';
    content: string | File; // URL string or File object
    preview?: string;
}

export interface DailyTask {
    day: number;
    topic: string;
    tasks: string[];
    isHighYield: boolean;
    examTip?: string;
    // Internal state
    id: string;
    completedTasks: string[];
    quizTaken?: boolean;
}

export interface LearningPath {
    courseTitle: string;
    totalDays: number;
    dailyPlan: DailyTask[];
    knowledgeTree: string[];
    description?: string;
}

interface LearningState {
    files: FileData[];
    learningPath: LearningPath | null;
    targetDate: string; // ISO date string
    examMode: boolean;
    isGenerating: boolean;

    // New Feature State
    activeQuiz: { q: string; o: string[]; a: number }[] | null; // Updated schema
    chatHistory: { role: 'user' | 'model'; parts: string }[];
    isChatOpen: boolean;
    currentDayContext: number | null; // For "I'm Stuck" context
    activeChatQuery: string | null; // Pre-filled query text

    // PDF State
    activePdf: FileData | null;
    pdfPage: number;

    // Tracking State
    quizScores: Record<string, number>; // Day ID -> Score
    completedPdfPages: Record<string, number[]>; // PDF Name -> Page Numbers

    // Actions
    addFile: (file: FileData) => void;
    removeFile: (id: string) => void;
    setTargetDate: (date: string) => void;
    toggleExamMode: () => void;
    setLearningPath: (path: LearningPath) => void;

    // Updated Task Completion (Toggle specific sub-task string)
    toggleSubTask: (day: number, taskText: string) => void;

    setGenerating: (isGenerating: boolean) => void;

    // New Actions
    setActiveQuiz: (quiz: { q: string; o: string[]; a: number }[] | null) => void;
    addChatMessage: (role: 'user' | 'model', text: string) => void;
    toggleChat: (isOpen: boolean, dayContext?: number) => void;
    setChatQuery: (query: string | null) => void;
    clearChat: () => void;
    setPdfState: (file: FileData | null, page?: number) => void;

    // Tracking Actions
    saveQuizScore: (dayId: string, score: number) => void;
    markPdfPageCompleted: (pdfName: string, page: number) => void;
}

export const useLearningStore = create<LearningState>((set) => ({
    files: [],
    learningPath: null,
    targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Default 30 days
    examMode: false,
    isGenerating: false,

    activeQuiz: null,
    chatHistory: [],
    isChatOpen: false,
    currentDayContext: null,
    activeChatQuery: null,

    activePdf: null,
    pdfPage: 1,

    quizScores: {},
    completedPdfPages: {},

    addFile: (file: FileData) => set((state: LearningState) => ({ files: [...state.files, file] })),
    removeFile: (id: string) => set((state: LearningState) => ({ files: state.files.filter((f) => f.id !== id) })),
    setTargetDate: (date: string) => set({ targetDate: date }),
    toggleExamMode: () => set((state: LearningState) => ({ examMode: !state.examMode })),
    setLearningPath: (path: LearningPath) => set({ learningPath: path }),

    toggleSubTask: (day: number, taskText: string) => set((state: LearningState) => {
        if (!state.learningPath) return state;
        const updatedPlan = state.learningPath.dailyPlan.map((dayPlan) => {
            if (dayPlan.day !== day) return dayPlan;

            const isCompleted = dayPlan.completedTasks.includes(taskText);
            let newCompleted = [...dayPlan.completedTasks];
            if (isCompleted) {
                newCompleted = newCompleted.filter(t => t !== taskText);
            } else {
                newCompleted.push(taskText);
            }
            return { ...dayPlan, completedTasks: newCompleted };
        });
        return { learningPath: { ...state.learningPath, dailyPlan: updatedPlan } };
    }),

    setGenerating: (isGenerating: boolean) => set({ isGenerating }),

    setActiveQuiz: (quiz) => set({ activeQuiz: quiz }),
    addChatMessage: (role, text) => set((state: LearningState) => ({
        chatHistory: [...state.chatHistory, { role, parts: text }]
    })),
    toggleChat: (isOpen, dayContext) => set({ isChatOpen: isOpen, currentDayContext: dayContext ?? null }),
    setChatQuery: (query) => set({ activeChatQuery: query }),
    clearChat: () => set({ chatHistory: [] }),
    setPdfState: (file, page) => set({ activePdf: file, pdfPage: page || 1 }),

    saveQuizScore: (dayId, score) => set((state) => ({
        quizScores: { ...state.quizScores, [dayId]: score }
    })),

    markPdfPageCompleted: (pdfName, page) => set((state) => {
        const currentPages = state.completedPdfPages[pdfName] || [];
        if (currentPages.includes(page)) return state;
        return {
            completedPdfPages: {
                ...state.completedPdfPages,
                [pdfName]: [...currentPages, page]
            }
        };
    }),
}));
