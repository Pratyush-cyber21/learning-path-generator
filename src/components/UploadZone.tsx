import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useLearningStore } from '../store/useLearningStore';
import type { FileData } from '../store/useLearningStore';
import { Upload, FileText, Image, Link, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UploadZone: React.FC = () => {
    const { files, addFile, removeFile } = useLearningStore();
    const [urlInput, setUrlInput] = useState('');

    const onDrop = useCallback((acceptedFiles: File[]) => {
        acceptedFiles.forEach((file) => {
            const fileData: FileData = {
                id: Math.random().toString(36).substring(7),
                name: file.name,
                type: file.type.includes('pdf') ? 'pdf' : 'image',
                content: file, // Store the File object
                preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
            };
            addFile(fileData);
        });
    }, [addFile]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'image/*': ['.png', '.jpg', '.jpeg', '.webp']
        }
    });

    const handleAddUrl = (e: React.FormEvent) => {
        e.preventDefault();
        if (!urlInput.trim()) return;

        const fileData: FileData = {
            id: Math.random().toString(36).substring(7),
            name: urlInput,
            type: 'url',
            content: urlInput
        };
        addFile(fileData);
        setUrlInput('');
    };

    return (
        <div className="w-full max-w-2xl mx-auto space-y-6">
            <div
                {...getRootProps()}
                className={`
                    relative p-8 rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer
                    ${isDragActive ? 'border-neon-blue bg-neon-blue/10' : 'border-white/20 hover:border-neon-blue/50 hover:bg-white/5'}
                `}
            >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-cyber-dark flex items-center justify-center border border-white/10 shadow-[0_0_15px_rgba(0,243,255,0.2)]">
                        <Upload className="w-8 h-8 text-neon-blue" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white">Upload Learning Materials</h3>
                        <p className="text-cyber-muted mt-1">Drag & drop PDFs, Images, or specific files</p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleAddUrl} className="flex gap-2">
                <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Link className="h-5 w-5 text-cyber-muted" />
                    </div>
                    <input
                        type="url"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        placeholder="Paste YouTube or Web Resource URL..."
                        className="w-full pl-10 pr-4 py-3 bg-cyber-dark border border-white/10 rounded-xl focus:outline-none focus:border-neon-purple focus:ring-1 focus:ring-neon-purple text-white transition-all"
                    />
                </div>
                <button
                    type="submit"
                    className="px-6 py-3 bg-cyber-gray border border-white/10 hover:border-neon-purple hover:text-neon-purple rounded-xl transition-all font-bold"
                >
                    ADD
                </button>
            </form>

            <AnimatePresence>
                {files.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-3"
                    >
                        {files.map((file: FileData) => (
                            <motion.div
                                key={file.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="flex items-center p-3 bg-cyber-gray/50 rounded-lg border border-white/5 group relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-neon-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                <div className="p-2 rounded-md bg-cyber-black mr-3 z-10">
                                    {file.type === 'pdf' && <FileText className="w-5 h-5 text-neon-pink" />}
                                    {file.type === 'image' && <Image className="w-5 h-5 text-neon-green" />}
                                    {file.type === 'url' && <Link className="w-5 h-5 text-neon-purple" />}
                                </div>
                                <div className="flex-1 min-w-0 z-10">
                                    <p className="text-sm font-medium text-white truncate">{file.name}</p>
                                    <p className="text-xs text-cyber-muted uppercase">{file.type}</p>
                                </div>
                                <button
                                    onClick={() => removeFile(file.id)}
                                    className="p-1 hover:bg-red-500/20 hover:text-red-500 rounded-full transition-colors z-10"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default UploadZone;
