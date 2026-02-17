import React from 'react';
import { motion } from 'framer-motion';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <div className="min-h-screen bg-cyber-black text-cyber-text selection:bg-neon-pink selection:text-white overflow-x-hidden relative">
            {/* Background Elements */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(0,243,255,0.1),transparent_50%)]" />
                <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-neon-purple/5 rounded-full blur-[100px]" />

                {/* Grid Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(18,18,26,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(18,18,26,0.8)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20" />
            </div>

            {/* Main Content */}
            <motion.main
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 container mx-auto px-4 py-8 max-w-7xl"
            >
                <header className="flex justify-between items-center mb-12 border-b border-white/10 pb-6 backdrop-blur-sm sticky top-0 bg-cyber-black/80 z-50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-neon-blue to-neon-purple flex items-center justify-center shadow-neon-blue">
                            <span className="text-xl font-bold text-white">AI</span>
                        </div>
                        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-blue via-white to-neon-purple tracking-wider">
                            PATH GENESIS
                        </h1>
                    </div>
                    <nav className="flex gap-6 text-sm font-mono text-cyber-muted">
                        <button className="hover:text-neon-blue transition-colors">DASHBOARD</button>
                        <button className="hover:text-neon-blue transition-colors">ARCHIVES</button>
                        <button className="hover:text-neon-blue transition-colors">SETTINGS</button>
                    </nav>
                </header>

                {children}
            </motion.main>
        </div>
    );
};

export default Layout;
