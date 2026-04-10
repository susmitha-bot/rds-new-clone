import React from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface SuccessDetail {
    label: string;
    value: string;
    isMono?: boolean;
}

interface CreationSuccessDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    message: string;
    details: SuccessDetail[];
    onViewDetails: () => void;
    onBackToList: () => void;
    onClose?: () => void;
}

export function CreationSuccessDialog({
    open,
    onOpenChange,
    title,
    message,
    details,
    onViewDetails,
    onBackToList,
    onClose
}: CreationSuccessDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent showCloseButton={false} className="sm:max-w-md bg-white rounded-2xl shadow-2xl border-0 overflow-hidden p-0 outline-none">
                <button
                    onClick={() => {
                        onClose?.();
                        onOpenChange(false);
                    }}
                    className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition-colors bg-slate-100/50 p-2 rounded-full z-20"
                >
                    <X className="w-4 h-4" />
                </button>

                <div className="p-8 text-center bg-white">
                    <div className="flex justify-center pt-4 mb-2">
                        <div className="bg-emerald-100 p-3 rounded-full">
                            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">{title}</h2>
                    <p className="text-slate-500 mb-8 italic">{message}</p>

                    <div className="bg-slate-50 rounded-xl p-6 text-left mb-8 space-y-4 border border-slate-100">
                        {details.map((detail, index) => (
                            <div 
                                key={index} 
                                className={cn(
                                    "flex justify-between items-center",
                                    index !== details.length - 1 && "border-b border-slate-100 pb-3"
                                )}
                            >
                                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">{detail.label}</span>
                                <span className={cn(
                                    "text-sm font-bold text-slate-800",
                                    detail.isMono && "text-xs font-mono bg-slate-200/50 px-2 py-0.5 rounded text-slate-700"
                                )}>
                                    {detail.value}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={onBackToList}
                            className="px-4 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                            Back to List
                        </button>
                        <button
                            onClick={onViewDetails}
                            className="px-4 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 active:scale-95 flex items-center justify-center gap-2"
                        >
                            View Details
                        </button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
