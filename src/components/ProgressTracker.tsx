import React from 'react';
import { useLearningStore } from '../store/useLearningStore';
import { motion } from 'framer-motion';
import { Trophy, Brain, BookOpen, Star } from 'lucide-react';

const ProgressTracker: React.FC = () => {
    const { learningPath, quizScores, completedPdfPages } = useLearningStore();

    if (!learningPath) return null;

    // Calculate total progress based on subtasks
    let totalTasks = 0;
    let completedTasks = 0;

    learningPath.dailyPlan.forEach(day => {
        totalTasks += day.tasks.length;
        completedTasks += day.completedTasks.length;
    });

    const taskProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    // Calculate Quiz Average
    const scores = Object.values(quizScores);
    const avgScore = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / (scores.length * 3)) * 100 : 0; // Assuming 3 questions max score 3

    // Weighted Progress: 60% Tasks, 40% Quizzes
    // If no quizzes taken yet, maybe just task progress? Stick to formula for "System Mastery".
    const overallProgress = (taskProgress * 0.6) + (avgScore * 0.4);

    // Calculate Total Pages Read
    const totalPagesRead = Object.values(completedPdfPages).reduce((acc, pages) => acc + pages.length, 0);

    return (
        <div className="space-y-6">
            {/* Main Progress Bar */}
            <div className="glass-panel p-6">
                <div className="flex justify-between items-end mb-2">
                    <h3 className="text-white font-bold flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-neon-yellow" />
                        System Mastery
                    </h3>
                    <div className="text-right">
                        <span className="text-2xl font-mono font-bold text-neon-blue">{Math.round(overallProgress)}%</span>
                        <p className="text-[10px] text-cyber-muted">60% Tasks • 40% Quiz</p>
                    </div>
                </div>
                <div className="h-2 bg-cyber-dark rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${overallProgress}%` }}
                        className="h-full bg-gradient-to-r from-neon-blue to-neon-purple shadow-[0_0_10px_rgba(188,19,254,0.5)]"
                    />
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
                <div className="glass-panel p-4 flex flex-col items-center justify-center bg-cyber-dark/30">
                    <Star className="w-6 h-6 text-neon-green mb-2" />
                    <span className="text-2xl font-bold text-white">{Math.round(avgScore)}%</span>
                    <span className="text-xs text-cyber-muted">Quiz Avg</span>
                </div>
                <div className="glass-panel p-4 flex flex-col items-center justify-center bg-cyber-dark/30">
                    <BookOpen className="w-6 h-6 text-neon-pink mb-2" />
                    <span className="text-2xl font-bold text-white">{totalPagesRead}</span>
                    <span className="text-xs text-cyber-muted">Pages Read</span>
                </div>
            </div>

            {/* Knowledge Tree (Simulated from knowledgeTree array) */}
            <div className="glass-panel p-6 min-h-[300px]">
                <h3 className="text-white font-bold flex items-center gap-2 mb-4">
                    <Brain className="w-5 h-5 text-neon-pink" />
                    Knowledge Tree
                </h3>
                <div className="flex flex-col gap-2">
                    {learningPath.knowledgeTree.map((node, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-cyber-text">
                            <div className="w-1.5 h-1.5 rounded-full bg-neon-purple" />
                            {node}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ProgressTracker;
