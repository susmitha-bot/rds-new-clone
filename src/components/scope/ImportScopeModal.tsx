import { useState, useRef } from "react"
import { useDispatch } from "react-redux"
import type { AppDispatch } from "@/store/store"
import { importScopes, fetchScopes } from "@/store/slices/scopeSlice"
import { toast } from "sonner"
import { Upload, FileText, X } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"

interface ImportScopeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string | number
}

export default function ImportScopeModal({ open, onOpenChange, projectId }: ImportScopeModalProps) {
  const dispatch = useDispatch<AppDispatch>()
  const [file, setFile] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [scopeType, setScopeType] = useState("3d_model")
  const [customTypeName, setCustomTypeName] = useState("")
  const [pmVisibility, setPmVisibility] = useState(100)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleClose = () => {
    setFile(null)
    setScopeType("3d_model")
    setCustomTypeName("")
    setPmVisibility(100)
    if (inputRef.current) inputRef.current.value = ""
    onOpenChange(false)
  }

  const handleRemoveFile = (e: React.MouseEvent) => {
    e.stopPropagation()
    setFile(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return
    setIsSubmitting(true)
    try {
      await dispatch(importScopes({
        projectId,
        file,
        scopeType,
        customTypeName: scopeType === "custom" ? (customTypeName.trim() || "Imported") : undefined,
        pmVisibility,
      })).unwrap()
      await dispatch(fetchScopes({ projectId }))
      toast.success("Scopes imported successfully.")
      handleClose()
    } catch (err: any) {
      toast.error(err || "Failed to import scopes.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose() }}>
      <DialogContent className="sm:max-w-md gap-0 p-0 overflow-hidden">
        <DialogHeader className="bg-slate-50 px-6 py-4 border-b border-slate-100">
          <DialogTitle className="text-lg font-bold text-slate-800">Import Scopes</DialogTitle>
          <p className="text-xs text-slate-500 font-medium">Upload an Excel file to bulk import scopes from an estimate.</p>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col min-w-0 w-full">
          <div className="px-6 py-5 space-y-5">
            {/* Scope Type */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Scope Type</Label>
              <Select value={scopeType} onValueChange={setScopeType}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3d_model">3D Model</SelectItem>
                  <SelectItem value="2d_model">2D Model</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
              {scopeType === "custom" && (
                <Input
                  placeholder="Custom type name (e.g. Animation)"
                  value={customTypeName}
                  onChange={(e) => setCustomTypeName(e.target.value)}
                  className="h-9 mt-2 text-sm"
                />
              )}
            </div>

            {/* PM Visibility */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">PM Visibility</Label>
                <span className="text-sm font-bold text-slate-800">{pmVisibility}%</span>
              </div>
              <Slider
                value={[pmVisibility]}
                onValueChange={([v]) => setPmVisibility(v)}
                min={0}
                max={100}
                step={5}
                className="mt-1"
              />
              <p className="text-[11px] text-slate-400">
                PM sees {pmVisibility}% of each scope's imported amount.
                {pmVisibility < 100 && ` (${100 - pmVisibility}% margin hidden)`}
              </p>
            </div>

            {/* File Upload */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Excel File</Label>
              {!file ? (
                <div
                  className="border-2 border-dashed border-slate-200 rounded-lg p-6 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-slate-400 hover:bg-slate-50 transition-colors"
                  onClick={() => inputRef.current?.click()}
                >
                  <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center">
                    <Upload className="h-5 w-5 text-slate-500" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-600">Click to upload</p>
                    <p className="text-xs text-slate-400 mt-0.5">.xlsx supported</p>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-slate-200 rounded-lg px-4 py-3 flex items-center gap-3 bg-slate-50 min-w-0 overflow-hidden">
                  <div className="h-9 w-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 shadow-sm">
                    <FileText className="h-4 w-4 text-slate-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-700 truncate">{file.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="h-7 w-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
          </div>

          <DialogFooter className="py-4 px-6 border-t border-slate-100 flex items-center justify-end gap-2 bg-slate-50 mt-0">
            <Button type="button" variant="ghost" className="h-9 text-xs font-bold text-slate-600 hover:text-slate-900" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!file || isSubmitting} className="h-9 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 px-6">
              {isSubmitting ? "Importing..." : "Import Scopes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
