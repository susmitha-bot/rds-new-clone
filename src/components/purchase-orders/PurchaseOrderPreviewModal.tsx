"use client"

import * as React from "react"
import {
    X,
    ZoomIn,
    ZoomOut,
    Printer,
    Truck,
    Maximize,
    Download
} from "lucide-react"
import { useSearchParams } from "react-router-dom"
import { IconCheck, IconX } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { type PurchaseOrder } from "./purchase-order-types"
import PurchaseOrderForm from "./PurchaseOrderForm"
import { QuotePreview } from "./QuotePreview"
import { buildMergedPurchaseOrderPdf, downloadBlob, printPdfBlob } from "@/lib/poToPdf"
import { toast } from "sonner"

interface PurchaseOrderPreviewModalProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    po: PurchaseOrder | null
    onStatusChange?: (id: string, status: PurchaseOrder['status']) => void
}

const PurchaseOrderPreviewModal = ({ isOpen, onOpenChange, po, onStatusChange }: PurchaseOrderPreviewModalProps) => {
    const [zoom, setZoom] = React.useState(0.8)
    const [isBusy, setIsBusy] = React.useState(false)
    const [searchParams] = useSearchParams()
    const poRootRef = React.useRef<HTMLDivElement | null>(null)

    React.useEffect(() => {
        if (isOpen) {
            fitScreen();
        }
    }, [isOpen]);

    const zoomIn = () => setZoom((z) => Math.min(z + 0.1, 1.5));
    const zoomOut = () => setZoom((z) => Math.max(z - 0.1, 0.4));

    // Logic to fit the A4 height into the current screen
    const fitScreen = () => {
        const availableHeight = window.innerHeight - 150;
        const a4HeightPx = 1122; // approx 297mm in px at 96dpi
        setZoom(Number((availableHeight / a4HeightPx).toFixed(2)));
    };

    if (!isOpen || !po) return null

    const withPdf = async (action: "print" | "download") => {
        if (!poRootRef.current) return
        try {
            setIsBusy(true)
            const blob = await buildMergedPurchaseOrderPdf(poRootRef.current, po.quoteFile)
            if (action === "print") {
                printPdfBlob(blob)
            } else {
                const safeId = (po.id || "purchase-order").replace(/[^a-z0-9_-]/gi, "_")
                downloadBlob(blob, `${safeId}.pdf`)
            }
        } catch (e) {
            console.error(e)
            toast.error("Failed to generate PDF")
        } finally {
            setIsBusy(false)
        }
    }

    const handlePrint = () => withPdf("print")
    const handleDownload = () => withPdf("download")

    const isAdmin = searchParams.get('admin') === 'true';

    return (
        <div className="fixed inset-0 z-100 flex flex-col bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-200 overflow-hidden no-print">
            {/* MODAL HEADER */}
            <nav className="flex h-16 items-center justify-between px-6 bg-white border-b shadow-sm shrink-0">
                <div className="flex items-center gap-4">
                    {/* <div className="h-10 w-10 bg-indigo-50 rounded-lg flex items-center justify-center">
                        <ScrollText className="h-5 w-5 text-indigo-600" />
                    </div> */}
                    <div>
                        <h2 className="text-sm font-bold text-slate-900 leading-none">{po.id}</h2>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Purchase Order Preview</p>
                    </div>
                </div>

                {/* VIEW CONTROLS */}
                <div className="flex items-center bg-slate-100 rounded-full px-2 py-1 border">
                    <Button variant="ghost" size="icon" onClick={zoomOut} className="h-8 w-8 rounded-full hover:bg-white text-slate-500"><ZoomOut className="h-4 w-4" /></Button>
                    <span className="text-[11px] font-mono font-bold w-12 text-center text-slate-600">
                        {Math.round(zoom * 100)}%
                    </span>
                    <Button variant="ghost" size="icon" onClick={zoomIn} className="h-8 w-8 rounded-full hover:bg-white text-slate-500"><ZoomIn className="h-4 w-4" /></Button>
                    <Separator orientation="vertical" className="mx-2 h-4 bg-slate-300" />
                    <Button variant="ghost" size="sm" onClick={fitScreen} className="text-[10px] font-bold uppercase h-8 hover:bg-white text-slate-600"><Maximize className="h-3 w-3 mr-1" /> Fit</Button>
                </div>

                <div className="flex items-center gap-3">
                    {/* Admin Approval Actions */}
                    {isAdmin && (po.status === 'Waiting for Approval' || po.status === 'waiting_for_approval') && onStatusChange && (
                        <>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    onStatusChange(po.id, 'Approved');
                                    onOpenChange(false);
                                }}
                                className="h-9 w-9 rounded-full bg-green-50/60 border border-[#79BDB8] hover:bg-[#79BDB8]/20 text-[#79BDB8] hover:text-[#79BDB8] p-0"
                                title="Approve"
                            >
                                <IconCheck className="h-5 w-5" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    onStatusChange(po.id, 'Rejected');
                                    onOpenChange(false);
                                }}
                                className="h-9 w-9 rounded-full bg-red-50/60 hover:bg-red-100/60 text-red-300 hover:text-red-400 border border-red-300/60 p-0 mr-2"
                                title="Reject"
                            >
                                <IconX className="h-5 w-5" />
                            </Button>
                        </>
                    )}

                    {(po.status === 'Approved' || po.status === 'approved') && onStatusChange && (
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-9 gap-2 text-primary hover:text-primary hover:bg-primary/5 cursor-pointer font-bold border-primary/30 hover:border-primary mr-2"
                            onClick={() => {
                                onStatusChange(po.id, 'Purchased');
                                onOpenChange(false);
                            }}
                        >
                            <Truck size={16} />
                            Mark as Purchased
                        </Button>
                    )}

                    <Button
                        className="cursor-pointer bg-slate-700 hover:bg-slate-900 text-white font-bold text-xs pr-4 pl-3 h-9"
                        onClick={handlePrint}
                        disabled={isBusy}
                    >
                        <Printer className="h-4 w-4 mr-2" /> {isBusy ? "PREPARING..." : "PRINT"}
                    </Button>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={handleDownload}
                        disabled={isBusy}
                        title="Download merged PDF"
                        className=" rounded-full hover:bg-slate-200 hover:text-black border-slate-200"
                    >
                        <Download className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onOpenChange(false)}
                        className="rounded-full hover:bg-rose-50 hover:text-rose-600 border border-transparent hover:border-rose-200 text-slate-400 transition-all h-9 w-9"
                    >
                        <X className="h-5 w-5" />
                    </Button>
                </div>
            </nav>

            {/* VIEWPORT AREA */}
            {/* pt/px stay at 48px; pb is a fixed 25px that lives OUTSIDE the zoom so it
                never changes size regardless of zoom level. */}
            <div className="flex-1 overflow-auto pt-12 px-12 pb-[25px] flex justify-center custom-scrollbar bg-transparent" onClick={(e) => {
                if (e.target === e.currentTarget) onOpenChange(false)
            }}>
                {/* Use CSS `zoom` instead of `transform: scale` so the element's layout size
                    shrinks/grows with the visual size — no phantom whitespace below the content. */}
                <div
                    className="relative transition-all duration-200 ease-out self-start"
                    style={{
                        zoom: zoom,
                        width: 'fit-content',
                    }}
                >
                    <div className="flex flex-col items-center gap-3 print:gap-0">
                        <div ref={poRootRef}>
                            <PurchaseOrderForm po={po} readOnly={true} />
                        </div>

                        {po.quoteFile && (
                            <div className="bg-transparent">
                                <QuotePreview file={po.quoteFile} readOnly={true} />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PurchaseOrderPreviewModal
