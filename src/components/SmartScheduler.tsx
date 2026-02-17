import React from 'react';
import { useLearningStore } from '../store/useLearningStore';
import { generateQuiz } from '../services/quizService';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle, Trophy, BrainCircuit, FileText } from 'lucide-react';
import clsx from 'clsx';

const SmartScheduler: React.FC = () => {
    const { learningPath, toggleSubTask, setActiveQuiz, toggleChat, setChatQuery, files, setPdfState } = useLearningStore();
    const [loadingQuizDay, setLoadingQuizDay] = React.useState<number | null>(null);

    if (!learningPath) return null;

    const handleTakeQuiz = async (day: number, topic: string) => {
        setLoadingQuizDay(day);
        try {
            const quiz = await generateQuiz(topic);
            setActiveQuiz(quiz);
        } catch (error: any) {
            console.error(error);
            const errorMessage = error?.message || "Failed to generate quiz. Try again.";
            alert(errorMessage);
        } finally {
            setLoadingQuizDay(null);
        }
    };

    const handleTaskClick = (e: React.MouseEvent, day: number, taskText: string) => {
        // Check if text contains "pages X" or "pages X-Y"
        // Simple regex for "page X" or "pages X-Y"
        const pageMatch = taskText.match(/pages?\s+(\d+)/i);
        if (pageMatch) {
            e.stopPropagation(); // Don't toggle task
            const pageNum = parseInt(pageMatch[1], 10);

            // Find first PDF
            const pdfFile = files.find(f => f.type === 'pdf');
            if (pdfFile) {
                setPdfState(pdfFile, pageNum);
                return;
            }
        }

        // If no page match, toggle task as before
        toggleSubTask(day, taskText);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-8 bg-neon-green rounded-full shadow-[0_0_10px_#0aff00]" />
                    Mission Control
                </h2>
                <div className="bg-cyber-gray px-4 py-2 rounded-lg border border-white/10 text-sm font-mono">
                    <span className="text-cyber-muted">Total Days:</span> <span className="text-neon-blue">{learningPath.totalDays}</span>
                </div>
            </div>

            <div className="space-y-4">
                {learningPath.dailyPlan.map((dayPlan, index) => (
                    <motion.div
                        key={dayPlan.day}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={clsx(
                            "group p-5 rounded-xl border transition-all duration-300 relative overflow-hidden",
                            dayPlan.completedTasks.length === dayPlan.tasks.length && dayPlan.tasks.length > 0
                                ? "bg-cyber-dark/50 border-neon-green/30"
                                : "bg-cyber-gray/30 border-white/5 hover:border-neon-blue/50"
                        )}
                    >
                        {/* High Yield Marker */}
                        {dayPlan.isHighYield && (
                            <div className="absolute top-0 right-0 p-2">
                                <span className="text-[10px] font-bold bg-neon-pink/20 text-neon-pink px-2 py-1 rounded border border-neon-pink/20 uppercase tracking-wider">
                                    High Yield
                                </span>
                            </div>
                        )}

                        <div className="flex flex-col gap-4 z-10 relative">
                            <div className="flex justify-between items-start">
                                <div>
                                    <span className="text-xs font-mono text-neon-purple mb-1 block">Day {dayPlan.day}</span>
                                    <h3 className="text-lg font-bold text-white mb-2">{dayPlan.topic}</h3>
                                    {dayPlan.examTip && (
                                        <p className="text-xs text-neon-blue bg-neon-blue/5 border border-neon-blue/10 p-2 rounded mb-3 inline-block">
                                            💡 {dayPlan.examTip}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                {dayPlan.tasks.map((taskText, i) => {
                                    const isCompleted = dayPlan.completedTasks.includes(taskText);
                                    const hasPageLink = /pages?\s+(\d+)/i.test(taskText);

                                    return (
                                        <div key={i} className="flex items-start gap-3 group/task">
                                            <div
                                                onClick={() => toggleSubTask(dayPlan.day, taskText)}
                                                className={clsx(
                                                    "mt-0.5 w-5 h-5 rounded-full flex items-center justify-center transition-all cursor-pointer",
                                                    isCompleted ? "text-neon-green" : "text-cyber-muted group-hover/task:text-white"
                                                )}
                                            >
                                                {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                                            </div>

                                            <div className="flex-1">
                                                <span
                                                    onClick={() => toggleSubTask(dayPlan.day, taskText)}
                                                    className={clsx(
                                                        "text-sm transition-all cursor-pointer hover:text-white",
                                                        isCompleted ? "text-cyber-muted line-through" : "text-cyber-text"
                                                    )}
                                                >
                                                    {taskText}
                                                </span>

                                                {hasPageLink && files.some(f => f.type === 'pdf') && (
                                                    <button
                                                        onClick={(e) => handleTaskClick(e, dayPlan.day, taskText)}
                                                        className="ml-2 inline-flex items-center gap-1 text-[10px] bg-neon-blue/10 text-neon-blue px-2 py-0.5 rounded border border-neon-blue/20 hover:bg-neon-blue/20 transition-colors"
                                                    >
                                                        <FileText className="w-3 h-3" />
                                                        Open PDF
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="flex gap-2 mt-2 pt-4 border-t border-white/5">
                                <button
                                    onClick={() => handleTakeQuiz(dayPlan.day, dayPlan.topic)}
                                    disabled={loadingQuizDay === dayPlan.day}
                                    className="flex-1 py-2 px-4 rounded bg-cyber-black border border-white/10 hover:border-neon-green hover:text-neon-green transition-all text-xs font-bold flex items-center justify-center gap-2"
                                >
                                    {loadingQuizDay === dayPlan.day ? 'Generating...' : (
                                        <>
                                            <Trophy className="w-4 h-4" />
                                            Test Knowledge
                                        </>
                                    )}
                                </button>
                                <button
                                    onClick={() => {
                                        setChatQuery(`I need help understanding "${dayPlan.topic}" from Day ${dayPlan.day}.`);
                                        toggleChat(true, dayPlan.day);
                                    }}
                                    className="flex-1 py-2 px-4 rounded bg-cyber-black border border-white/10 hover:border-neon-blue hover:text-neon-blue transition-all text-xs font-bold flex items-center justify-center gap-2"
                                >
                                    <BrainCircuit className="w-4 h-4" />
                                    Explain Concept
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default SmartScheduler;
