import React, { useState, useRef, useEffect } from 'react';
import { useLearningStore } from '../store/useLearningStore';
import { explainConcept } from '../services/geminiService';
import { motion } from 'framer-motion';
import { MessageSquare, X, Send, Bot } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const ChatBot: React.FC = () => {
    const { isChatOpen, toggleChat, chatHistory, addChatMessage, learningPath, currentDayContext, activeChatQuery, setChatQuery } = useLearningStore();
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [chatHistory, isChatOpen]);

    // Handle pre-filled query
    useEffect(() => {
        if (isChatOpen && activeChatQuery) {
            setInput(activeChatQuery);
            // Optionally auto-send? User requirement says "pre-fill", so we assume they click send or just see it.
            // Requirement: "chat should open and pre-fill with a query".
            // Let's just set input. 
            setChatQuery(null); // Clear once consumed so it doesn't persist
        }
    }, [isChatOpen, activeChatQuery, setChatQuery]);

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim() || isLoading) return;

        const query = input;
        setInput('');
        addChatMessage('user', query);
        setIsLoading(true);

        try {
            // "System Context" Construction
            let context = "You are a helpful AI Tutor.";
            if (learningPath && currentDayContext !== null) {
                const dayPlan = learningPath.dailyPlan.find(d => d.day === currentDayContext);
                if (dayPlan) {
                    context = `
                        System Instruction:
                        You are a tutor. The user is currently on Day ${dayPlan.day} of their learning path.
                        Topic: "${dayPlan.topic}".
                        Specific Tasks: ${dayPlan.tasks.join(', ')}.
                        
                        Answer questions ONLY related to this context if possible.
                    `;
                }
            }

            const response = await explainConcept(query, context);
            addChatMessage('model', response);
        } catch (error: any) {
            console.error(error);
            const errorMessage = error?.message || "Sorry, I couldn't process that request right now.";
            addChatMessage('model', errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isChatOpen) {
        return (
            <button
                onClick={() => toggleChat(true)}
                className="fixed bottom-6 right-6 w-14 h-14 bg-neon-blue rounded-full shadow-[0_0_20px_rgba(0,243,255,0.5)] flex items-center justify-center text-cyber-black z-50 hover:scale-110 transition-transform"
            >
                <MessageSquare className="w-7 h-7" />
            </button>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-6 right-6 w-[350px] md:w-[450px] h-[600px] max-h-[80vh] bg-cyber-black border border-neon-blue/50 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
        >
            {/* Header */}
            <div className="p-4 bg-cyber-dark border-b border-white/10 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <Bot className="w-5 h-5 text-neon-blue" />
                    <h3 className="font-bold text-white">AI Tutor</h3>
                </div>
                <button
                    onClick={() => toggleChat(false)}
                    className="p-1 hover:bg-white/10 rounded-full transition-colors"
                >
                    <X className="w-5 h-5 text-cyber-muted" />
                </button>
            </div>

            {/* Chat Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-cyber-gray/20">
                {chatHistory.length === 0 && (
                    <div className="text-center text-cyber-muted text-sm mt-10">
                        <p>I'm here to help! Ask me anything about today's topic.</p>
                    </div>
                )}

                {chatHistory.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-3 rounded-xl text-sm ${msg.role === 'user'
                            ? 'bg-neon-blue/20 text-white border border-neon-blue/30 rounded-br-none'
                            : 'bg-cyber-gray text-cyber-text border border-white/10 rounded-bl-none'
                            }`}>
                            <ReactMarkdown>{msg.parts}</ReactMarkdown>
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-cyber-gray px-4 py-2 rounded-xl rounded-bl-none border border-white/10 flex gap-1">
                            <span className="w-2 h-2 bg-neon-blue rounded-full animate-bounce" />
                            <span className="w-2 h-2 bg-neon-blue rounded-full animate-bounce delay-100" />
                            <span className="w-2 h-2 bg-neon-blue rounded-full animate-bounce delay-200" />
                        </div>
                    </div>
                )}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-3 bg-cyber-dark border-t border-white/10 flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a question..."
                    className="flex-1 bg-cyber-black border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-neon-blue text-sm"
                />
                <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="p-2 bg-neon-blue rounded-lg text-cyber-black hover:bg-neon-blue/80 transition-colors disabled:opacity-50"
                >
                    <Send className="w-5 h-5" />
                </button>
            </form>
        </motion.div>
    );
};

export default ChatBot;
