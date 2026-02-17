import React, { useState } from 'react';
import { useLearningStore } from '../store/useLearningStore';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { motion } from 'framer-motion';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Set worker source
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const PDFIntegration: React.FC = () => {
    const { activePdf, pdfPage, setPdfState, markPdfPageCompleted } = useLearningStore();
    const [numPages, setNumPages] = useState<number | null>(null);
    const [scale, setScale] = useState(1.0);
    const [pageNumber, setPageNumber] = useState(pdfPage || 1);

    // Sync internal page with store page when it changes
    React.useEffect(() => {
        setPageNumber(pdfPage);
    }, [pdfPage]);

    // Mark page as completed when viewing for more than 5 seconds? 
    // Or just simple visit logic for now as per "Completed Pages" requirement.
    React.useEffect(() => {
        if (activePdf && pageNumber) {
            const timer = setTimeout(() => {
                markPdfPageCompleted(activePdf.name, pageNumber);
            }, 2000); // Mark as read after 2 seconds
            return () => clearTimeout(timer);
        }
    }, [activePdf, pageNumber, markPdfPageCompleted]);

    if (!activePdf) return null;

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        setNumPages(numPages);
    }

    const changePage = (offset: number) => {
        setPageNumber(prev => Math.min(Math.max(1, prev + offset), numPages || 1));
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-cyber-dark w-full max-w-6xl h-[95vh] rounded-2xl flex flex-col border border-neon-blue/30 shadow-[0_0_50px_rgba(0,243,255,0.1)]"
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-white/10 bg-cyber-black/80 rounded-t-2xl">
                    <h3 className="text-white font-bold truncate max-w-md font-mono text-neon-blue">{activePdf.name}</h3>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-cyber-gray rounded-lg p-1 border border-white/5">
                            <button onClick={() => setScale(s => Math.max(0.5, s - 0.1))} className="p-1 hover:text-neon-blue"><ZoomOut className="w-4 h-4" /></button>
                            <span className="text-xs font-mono w-12 text-center text-white">{Math.round(scale * 100)}%</span>
                            <button onClick={() => setScale(s => Math.min(2.0, s + 0.1))} className="p-1 hover:text-neon-blue"><ZoomIn className="w-4 h-4" /></button>
                        </div>

                        <div className="flex items-center gap-2 bg-cyber-gray rounded-lg p-1 border border-white/5">
                            <button onClick={() => changePage(-1)} disabled={pageNumber <= 1} className="p-1 hover:text-neon-blue disabled:opacity-50"><ChevronLeft className="w-4 h-4" /></button>
                            <span className="text-xs font-mono w-20 text-center text-white">{pageNumber} / {numPages || '--'}</span>
                            <button onClick={() => changePage(1)} disabled={pageNumber >= (numPages || 1)} className="p-1 hover:text-neon-blue disabled:opacity-50"><ChevronRight className="w-4 h-4" /></button>
                        </div>

                        <button onClick={() => setPdfState(null)} className="p-2 hover:bg-red-500/20 hover:text-red-500 rounded-full transition-colors ml-4">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-auto bg-gray-900 flex justify-center p-8">
                    <Document
                        file={activePdf.content}
                        onLoadSuccess={onDocumentLoadSuccess}
                        className="shadow-2xl"
                    >
                        <Page
                            pageNumber={pageNumber}
                            scale={scale}
                            renderTextLayer={true}
                            renderAnnotationLayer={true}
                            className="bg-white"
                        />
                    </Document>
                </div>
            </motion.div>
        </div>
    );
};

export default PDFIntegration;
