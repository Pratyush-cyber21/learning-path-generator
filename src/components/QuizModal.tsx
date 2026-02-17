import React, { useState } from 'react';
import { useLearningStore } from '../store/useLearningStore';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle } from 'lucide-react';
import clsx from 'clsx';

const QuizModal: React.FC = () => {
    const { activeQuiz, setActiveQuiz, saveQuizScore } = useLearningStore();
    const [selections, setSelections] = useState<number[]>([]);
    const [submitted, setSubmitted] = useState(false);

    if (!activeQuiz) return null;

    const handleSelect = (qIndex: number, optionIndex: number) => {
        if (submitted) return;
        const newSelections = [...selections];
        newSelections[qIndex] = optionIndex;
        setSelections(newSelections);
    };

    const handleSubmit = () => {
        setSubmitted(true);
        // Calculate score
        const score = selections.reduce((acc, sel, idx) => {
            return acc + (sel === activeQuiz[idx].a ? 1 : 0);
        }, 0);

        const quizKey = new Date().toISOString();
        saveQuizScore(quizKey, score);
    };

    const handleClose = () => {
        setActiveQuiz(null);
        setSelections([]);
        setSubmitted(false);
    };

    const score = selections.reduce((acc, sel, idx) => {
        return acc + (sel === activeQuiz[idx].a ? 1 : 0);
    }, 0);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-cyber-dark border border-neon-blue/30 rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-[0_0_50px_rgba(0,243,255,0.2)]"
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white">Knowledge Check</h2>
                    {submitted && (
                        <span className="text-xl font-mono text-neon-green font-bold">
                            Score: {score}/{activeQuiz.length}
                        </span>
                    )}
                </div>

                <div className="space-y-8">
                    {activeQuiz.map((q, qIdx) => (
                        <div key={qIdx} className="space-y-3">
                            <p className="text-lg text-white font-medium">{qIdx + 1}. {q.q}</p>
                            <div className="grid grid-cols-1 gap-2">
                                {q.o.map((opt, oIdx) => {
                                    const isSelected = selections[qIdx] === oIdx;
                                    const isCorrect = q.a === oIdx;

                                    let borderClass = 'border-white/10';
                                    let bgClass = 'bg-white/5';

                                    if (submitted) {
                                        if (isCorrect) {
                                            borderClass = 'border-neon-green';
                                            bgClass = 'bg-neon-green/20';
                                        } else if (isSelected && !isCorrect) {
                                            borderClass = 'border-red-500';
                                            bgClass = 'bg-red-500/20';
                                        }
                                    } else if (isSelected) {
                                        borderClass = 'border-neon-blue';
                                        bgClass = 'bg-neon-blue/20';
                                    }

                                    return (
                                        <button
                                            key={oIdx}
                                            onClick={() => handleSelect(qIdx, oIdx)}
                                            className={clsx(
                                                "p-3 rounded-lg border text-left transition-all flex justify-between items-center",
                                                borderClass,
                                                bgClass,
                                                !submitted && "hover:border-neon-blue/50"
                                            )}
                                        >
                                            <span className="text-sm text-cyber-text">{opt}</span>
                                            {submitted && isCorrect && <CheckCircle className="w-5 h-5 text-neon-green" />}
                                            {submitted && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-500" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-8 flex justify-end gap-3 pt-6 border-t border-white/10">
                    <button
                        onClick={handleClose}
                        className="px-4 py-2 rounded text-cyber-muted hover:text-white transition-colors"
                    >
                        Close
                    </button>
                    {!submitted ? (
                        <button
                            onClick={handleSubmit}
                            disabled={selections.length !== activeQuiz.length}
                            className="px-6 py-2 bg-neon-blue text-cyber-black font-bold rounded shadow-neon-blue hover:shadow-[0_0_20px_rgba(0,243,255,0.6)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Submit
                        </button>
                    ) : (
                        <button
                            onClick={handleClose}
                            className="px-6 py-2 bg-neon-green text-cyber-black font-bold rounded shadow-neon-green hover:shadow-[0_0_20px_rgba(10,255,0,0.6)] transition-all"
                        >
                            Finish
                        </button>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default QuizModal;
