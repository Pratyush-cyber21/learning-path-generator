import React, { useState } from 'react';
import { useLearningStore } from '../store/useLearningStore';
import { generateLearningPath } from '../services/geminiService';
import UploadZone from './UploadZone';
import SmartScheduler from './SmartScheduler';
import ProgressTracker from './ProgressTracker';
import QuizModal from './QuizModal';
import ChatBot from './ChatBot';
import PDFIntegration from './PDFIntegration';
import { BrainCircuit, Loader2, Calendar, Target } from 'lucide-react';

const Dashboard: React.FC = () => {
    const {
        files,
        learningPath,
        setLearningPath,
        isGenerating,
        setGenerating,
        targetDate,
        setTargetDate,
        examMode,
        toggleExamMode
    } = useLearningStore();

    const [statusMessage, setStatusMessage] = useState('');

    const handleGenerate = async () => {
        if (files.length === 0) return;

        setGenerating(true);
        setStatusMessage("Initializing AI core...");

        try {
            const path = await generateLearningPath(
                files,
                targetDate,
                examMode,
                (msg) => setStatusMessage(msg)
            );
            setLearningPath(path);
        } catch (error: any) {
            console.error(error);
            const errorMessage = error?.message || "Failed to generate path. Please check your API Key and try again.";
            alert(errorMessage);
        } finally {
            setGenerating(false);
            setStatusMessage('');
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Input Zone */}
            <div className="lg:col-span-1 space-y-8">
                <section className="glass-panel p-6">
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <BrainCircuit className="text-neon-blue" />
                        Data Ingestion
                    </h2>
                    <UploadZone />

                    {/* Controls */}
                    <div className="mt-8 space-y-4 border-t border-white/10 pt-6">
                        <div>
                            <label className="block text-sm text-cyber-muted mb-2 flex items-center gap-2">
                                <Calendar className="w-4 h-4" /> Target Completion
                            </label>
                            <input
                                type="date"
                                value={targetDate}
                                onChange={(e) => setTargetDate(e.target.value)}
                                className="w-full bg-cyber-black border border-white/10 rounded-lg p-2 text-white focus:border-neon-blue outline-none"
                            />
                        </div>

                        <div className="flex items-center justify-between p-3 bg-cyber-black/50 rounded-lg border border-white/5">
                            <span className="text-sm text-white flex items-center gap-2">
                                <Target className="w-4 h-4 text-neon-pink" />
                                Exam Mode
                            </span>
                            <button
                                onClick={toggleExamMode}
                                className={`w-12 h-6 rounded-full transition-colors relative ${examMode ? 'bg-neon-pink' : 'bg-cyber-gray'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${examMode ? 'left-7' : 'left-1'}`} />
                            </button>
                        </div>

                        <button
                            onClick={handleGenerate}
                            disabled={isGenerating || files.length === 0}
                            className={`w-full py-4 rounded-xl font-bold text-lg relative overflow-hidden group transition-all ${files.length === 0 ? 'opacity-50 cursor-not-allowed bg-cyber-gray' : 'bg-gradient-to-r from-neon-blue to-neon-purple hover:shadow-[0_0_20px_rgba(0,243,255,0.4)]'
                                }`}
                        >
                            {isGenerating ? (
                                <span className="flex items-center justify-center gap-2">
                                    <Loader2 className="animate-spin" />
                                    {statusMessage}
                                </span>
                            ) : (
                                <span className="text-white">GENERATE PATH</span>
                            )}
                        </button>
                    </div>
                </section>

                {learningPath && <ProgressTracker />}
            </div>

            {/* Right Column: Results & Schedule */}
            <div className="lg:col-span-2">
                {learningPath ? (
                    <SmartScheduler />
                ) : (
                    <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-cyber-muted space-y-4 border-2 border-dashed border-white/5 rounded-2xl bg-white/5">
                        <BrainCircuit className="w-16 h-16 opacity-20" />
                        <p>Upload materials and generate to view your path</p>
                    </div>
                )}
            </div>

            <QuizModal />
            <ChatBot />
            <PDFIntegration />
        </div>
    );
};

export default Dashboard;
