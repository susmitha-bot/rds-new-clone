import React, { useState, useRef, useEffect } from "react"
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogFooter 
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Maximize, ZoomIn, ZoomOut, RotateCw } from "lucide-react"

interface LogoCropperModalProps {
    isOpen: boolean
    onClose: () => void
    imageSrc: string | null
    onCrop: (croppedBlob: Blob, originalFile?: File) => void
}

export function LogoCropperModal({ isOpen, onClose, imageSrc, onCrop }: LogoCropperModalProps) {
    const [zoom, setZoom] = useState(1)
    const [rotation, setRotation] = useState(0)
    const [offset, setOffset] = useState({ x: 0, y: 0 })
    const [isDragging, setIsDragging] = useState(false)
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
    
    const containerRef = useRef<HTMLDivElement>(null)
    const imageRef = useRef<HTMLImageElement>(null)

    // Reset state when modal opens with new image
    useEffect(() => {
        if (isOpen) {
            setZoom(1)
            setRotation(0)
            setOffset({ x: 0, y: 0 })
        }
    }, [isOpen, imageSrc])

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true)
        setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y })
    }

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return
        setOffset({
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y
        })
    }

    const handleMouseUp = () => {
        setIsDragging(false)
    }

    const handleApply = () => {
        if (!imageRef.current || !containerRef.current) return

        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d")
        if (!ctx) return

        // We want a 1:1 output, say 512x512
        const size = 512
        canvas.width = size
        canvas.height = size

        const img = imageRef.current
        const scale = img.naturalWidth / (img.width * zoom)

        ctx.save()
        ctx.translate(size / 2, size / 2)
        ctx.rotate((rotation * Math.PI) / 180)
        
        // Offset is in screen pixels, scale it to natural image pixels
        // The 0,0 of the offset is the center of the aperture
        const drawX = (offset.x * scale) - (img.naturalWidth / 2)
        const drawY = (offset.y * scale) - (img.naturalHeight / 2)

        ctx.drawImage(
            img,
            drawX,
            drawY,
            img.naturalWidth,
            img.naturalHeight
        )
        ctx.restore()

        canvas.toBlob((blob) => {
            if (blob) {
                onCrop(blob)
            }
        }, "image/png", 1.0)
    }

    if (!imageSrc) return null

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-xl p-0 overflow-hidden bg-white border-none shadow-2xl">
                <DialogHeader className="p-6 border-b bg-slate-50/50">
                    <DialogTitle className="text-sm font-bold uppercase tracking-widest text-slate-900">Adjust Company Logo</DialogTitle>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Select a 1:1 portion for the directory thumbnail</p>
                </DialogHeader>

                <div className="p-8 space-y-8">
                    {/* Cropping Area */}
                    <div 
                        ref={containerRef}
                        className="relative w-full aspect-square bg-slate-100 rounded-2xl overflow-hidden cursor-move border-2 border-slate-200 border-dashed group"
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                    >
                        {/* Image */}
                        <img
                            ref={imageRef}
                            src={imageSrc}
                            alt="To crop"
                            draggable={false}
                            className="absolute pointer-events-none transition-transform duration-75 ease-out origin-center"
                            style={{
                                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom}) rotate(${rotation}deg)`,
                                top: '50%',
                                left: '50%',
                                marginTop: '-25%', // Half of natural-ish size
                                marginLeft: '-25%',
                                maxWidth: 'none',
                                width: '50%'
                            }}
                        />

                        {/* Aperture Overlay */}
                        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                            <div className="w-[80%] aspect-square rounded-full border-2 border-white shadow-[0_0_0_9999px_rgba(15,23,42,0.6)] z-10 relative">
                                <div className="absolute inset-0 border border-white/20 rounded-full" />
                                <div className="absolute top-1/2 left-0 w-full h-px bg-white/30" />
                                <div className="absolute left-1/2 top-0 h-full w-px bg-white/30" />
                            </div>
                        </div>

                        {/* Helper Hint */}
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900/80 text-white text-[9px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2">
                            <Maximize className="h-3 w-3" />
                            Drag to reposition
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="space-y-6 bg-slate-50 p-6 rounded-2xl border border-slate-200">
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                                    <ZoomIn className="h-3 w-3" /> Zoom Level
                                </Label>
                                <span className="text-[10px] font-bold text-slate-900 bg-white border border-slate-200 px-2 py-0.5 rounded-md">{Math.round(zoom * 100)}%</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <ZoomOut className="h-4 w-4 text-slate-400" />
                                <Slider
                                    value={[zoom]}
                                    min={0.5}
                                    max={3}
                                    step={0.01}
                                    onValueChange={([val]) => setZoom(val)}
                                    className="flex-1"
                                />
                                <ZoomIn className="h-4 w-4 text-slate-400" />
                            </div>
                        </div>

                        <div className="space-y-3 pt-2 border-t border-slate-200/50">
                            <div className="flex items-center justify-between">
                                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                                    <RotateCw className="h-3 w-3" /> Rotation
                                </Label>
                                <span className="text-[10px] font-bold text-slate-900 bg-white border border-slate-200 px-2 py-0.5 rounded-md">{rotation}°</span>
                            </div>
                            <Slider
                                value={[rotation]}
                                min={0}
                                max={360}
                                step={1}
                                onValueChange={([val]) => setRotation(val)}
                                className="w-full"
                            />
                        </div>
                    </div>
                </div>

                <DialogFooter className="p-6 border-t bg-slate-50/50 gap-3">
                    <Button variant="ghost" onClick={onClose} className="text-[10px] font-bold uppercase tracking-widest hover:bg-white">
                        Cancel
                    </Button>
                    <Button 
                        onClick={handleApply}
                        className="bg-slate-900 text-white rounded-xl px-8 text-[10px] font-bold uppercase tracking-widest hover:bg-slate-800 shadow-lg shadow-slate-900/10"
                    >
                        Apply Crop
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
