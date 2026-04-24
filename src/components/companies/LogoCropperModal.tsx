import React, { useState, useRef, useEffect } from "react"
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle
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
    shape?: 'circle' | 'square'
    title?: string
    description?: string
}

export function LogoCropperModal({ isOpen, onClose, imageSrc, onCrop, shape = 'circle', title = "Crop and Adjust Logo", description = "Please select the visible area of the logo to use as your company avatar." }: LogoCropperModalProps) {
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

    const handleWheel = (e: React.WheelEvent) => {
        // We do not prevent default here to avoid React warnings for passive listeners, 
        // but since it's a dialog the background Usually doesn't scroll anyway.
        const zoomSensitivity = 0.002
        setZoom(prev => Math.min(Math.max(0.2, prev - e.deltaY * zoomSensitivity), 5))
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
        const container = containerRef.current
        const apertureSize = shape === 'square' ? container.offsetWidth : container.offsetWidth * 0.8
        const viewportToCanvasScale = size / apertureSize

        const imgDomWidth = img.width * zoom
        const imgDomHeight = img.height * zoom

        const drawWidth = imgDomWidth * viewportToCanvasScale
        const drawHeight = imgDomHeight * viewportToCanvasScale

        const canvasOffsetX = offset.x * viewportToCanvasScale
        const canvasOffsetY = offset.y * viewportToCanvasScale
        
        const cx = (size / 2) + canvasOffsetX
        const cy = (size / 2) + canvasOffsetY

        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate((rotation * Math.PI) / 180)
        
        ctx.drawImage(
            img,
            -drawWidth / 2,
            -drawHeight / 2,
            drawWidth,
            drawHeight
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
            <DialogContent className="sm:max-w-3xl p-0 overflow-hidden bg-white border-none shadow-2xl">
                <DialogHeader className="p-6 border-b bg-slate-50/50">
                    <DialogTitle className="text-xl font-bold text-slate-900">{title}</DialogTitle>
                    <p className="text-sm text-slate-500 mt-1">{description}</p>
                </DialogHeader>

                <div className="flex flex-col md:flex-row p-8 gap-8">
                    {/* LEFT SIDE: Cropping Area */}
                    <div className="flex-1">
                        <div 
                            ref={containerRef}
                            className="relative w-full aspect-square bg-slate-100 rounded-2xl overflow-hidden cursor-move border-2 border-slate-200 border-dashed group"
                            onMouseDown={handleMouseDown}
                            onMouseMove={handleMouseMove}
                            onMouseUp={handleMouseUp}
                            onMouseLeave={handleMouseUp}
                            onWheel={handleWheel}
                        >
                            {/* Image */}
                            <img
                                ref={imageRef}
                                src={imageSrc}
                                alt="To crop"
                                draggable={false}
                                className="absolute pointer-events-none transition-transform duration-75 ease-out origin-center"
                                style={{
                                    transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${zoom}) rotate(${rotation}deg)`,
                                    top: '50%',
                                    left: '50%',
                                    maxWidth: 'none',
                                    width: '50%'
                                }}
                            />

                            {/* Aperture Overlay */}
                            {shape === 'circle' ? (
                                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                                    <div className="w-[80%] aspect-square rounded-full border-2 border-white shadow-[0_0_0_9999px_rgba(15,23,42,0.6)] z-10 relative">
                                        <div className="absolute inset-0 border border-white/20 rounded-full" />
                                        <div className="absolute top-1/2 left-0 w-full h-px bg-white/30" />
                                        <div className="absolute left-1/2 top-0 h-full w-px bg-white/30" />
                                    </div>
                                </div>
                            ) : (
                                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                                    <div className="w-full h-full border-2 border-white/40 z-10 relative">
                                        <div className="absolute top-1/2 left-0 w-full h-px bg-white/30" />
                                        <div className="absolute left-1/2 top-0 h-full w-px bg-white/30" />
                                    </div>
                                </div>
                            )}

                            {/* Helper Hint */}
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900/80 text-white text-[10px] font-medium px-4 py-2 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 pointer-events-none">
                                <Maximize className="h-3.5 w-3.5" />
                                Drag to reposition • Scroll to zoom
                            </div>
                        </div>
                    </div>

                    {/* RIGHT SIDE: Controls and Actions */}
                    <div className="w-full md:w-72 shrink-0 flex flex-col justify-between pt-1">
                        <div className="space-y-6">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <Label className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                                        <ZoomIn className="h-4 w-4 text-slate-400" /> Zoom Level
                                    </Label>
                                    <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">{Math.round(zoom * 100)}%</span>
                                </div>
                                <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <ZoomOut className="h-4 w-4 text-slate-400" />
                                    <Slider
                                        value={[zoom]}
                                        min={0.2}
                                        max={5}
                                        step={0.01}
                                        onValueChange={([val]) => setZoom(val)}
                                        className="flex-1"
                                    />
                                    <ZoomIn className="h-4 w-4 text-slate-400" />
                                </div>
                            </div>

                            <div className="space-y-4 pt-2">
                                <div className="flex items-center justify-between">
                                    <Label className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                                        <RotateCw className="h-4 w-4 text-slate-400" /> Rotation
                                    </Label>
                                    <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">{rotation}°</span>
                                </div>
                                <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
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

                        <div className="flex flex-col gap-3 mt-8 pb-1">
                            <Button 
                                onClick={handleApply}
                                className="w-full h-12 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-slate-800 transition-colors"
                            >
                                Apply Changes
                            </Button>
                            <Button 
                                variant="outline" 
                                onClick={onClose} 
                                className="w-full h-12 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
