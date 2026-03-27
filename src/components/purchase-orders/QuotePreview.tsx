"use client"

import { useState } from "react"
import { Document, Page, pdfjs } from 'react-pdf'
import { Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

// Configure PDF worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

interface QuotePreviewProps {
    file: {
        name: string;
        base64?: string;
        url?: string;
    };
    onRemove?: () => void;
    readOnly?: boolean;
}

export function QuotePreview({ file, onRemove, readOnly = false }: QuotePreviewProps) {
    const [numPages, setNumPages] = useState<number>(0)

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        setNumPages(numPages);
    }

    function onDocumentLoadError(error: Error) {
        console.error('Error loading PDF:', error);
    }

    const fileSource = file.base64 || file.url;

    if (!fileSource) return null;

    const isPdf = file.name.toLowerCase().endsWith('.pdf') || file.base64?.startsWith('data:application/pdf');

    return (
        <div className="w-[210mm] mt-8 no-print animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Info */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-white p-4  ">
                <div className="flex items-center gap-3">

                    <div>
                        <h3 className="text-sm font-bold text-slate-900 leading-tight">Attached Quotation</h3>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">{file.name}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {/* <Button
                        variant="outline"
                        size="sm"
                        className="text-[10px] font-bold uppercase tracking-widest h-8"
                        onClick={() => {
                            const link = document.createElement('a');
                            link.href = fileSource;
                            link.download = file.name;
                            link.target = "_blank";
                            link.click();
                        }}
                    >
                        <Download className="h-3.5 w-3.5 mr-2" /> Download
                    </Button> */}
                    {!readOnly && onRemove && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-[10px] font-bold uppercase tracking-widest h-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={onRemove}
                        >
                            Remove
                        </Button>
                    )}
                </div>
            </div>

            {/* Document Preview Area */}
            <div className="w-full! bg-transparent!   flex justify-center min-h-[400px]">
                {isPdf ? (
                    <Document
                        file={fileSource}
                        onLoadSuccess={onDocumentLoadSuccess}
                        onLoadError={onDocumentLoadError}
                        className="flex bg-transparent! flex-col w-full! gap-6 items-center"
                        loading={
                            <div className="flex flex-col items-center justify-center py-20">
                                <Loader2 className="h-10 w-10 animate-spin text-primary/40" />
                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-4">Loading Document...</p>
                            </div>
                        }
                        error={
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <AlertCircle className="h-10 w-10 text-red-400 mb-4" />
                                <p className="text-sm font-bold text-slate-900">Failed to render PDF preview</p>
                                <p className="text-xs text-slate-500 mt-1">Don't worry, you can still download the file using the button above.</p>
                            </div>
                        }
                    >
                        {Array.from(new Array(numPages), (_, index) => (
                            <div key={`page_container_${index + 1}`} className="shadow-[0_20px_50px_rgba(0,0,0,0.1)]  overflow-hidden">
                                <Page
                                    key={`page_${index + 1}`}
                                    pageNumber={index + 1}
                                    scale={1}
                                    width={750} // Approx A4 width in px
                                    renderTextLayer={false}
                                    renderAnnotationLayer={false}
                                    className="bg-white w-[210mm]"
                                />
                                {/* <div className="bg-white py-2  text-center">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Page {index + 1} of {numPages}</span>
                                </div> */}
                            </div>
                        ))}
                    </Document>
                ) : (
                    <div className="w-full max-w-[750px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-200 rounded-lg overflow-hidden bg-white">
                        <img
                            src={fileSource}
                            alt="Quote preview"
                            className="w-full h-auto"
                        />
                        <div className="bg-slate-50 py-3 border-t border-slate-100 text-center">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Image Preview</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
