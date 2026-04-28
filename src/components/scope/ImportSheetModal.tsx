import { useState, useRef } from "react"
import { useAppDispatch } from "@/store/hooks"
import { importSheets, fetchSheets } from "@/store/slices/scopeSlice"
import { importSubscopeSheets, fetchSubscopeSheets } from "@/store/slices/subscopeSlice"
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

interface ImportSheetModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId?: string | number
  scopeId: string
  scopeType: string
  context?: "scope" | "subscope"
}

export default function ImportSheetModal({ open, onOpenChange, projectId, scopeId, scopeType, context = "scope" }: ImportSheetModalProps) {
  const dispatch = useAppDispatch()
  const [file, setFile] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleClose = () => {
    setFile(null)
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
      const formData = new FormData()
      formData.append("file", file)
      if (context === "subscope") {
        await dispatch(importSubscopeSheets({ subtaskId: scopeId, scopeType: scopeType, formData })).unwrap()
        await dispatch(fetchSubscopeSheets({ subtaskId: scopeId, scopeType: scopeType }))
      } else {
        await dispatch(importSheets({ projectId: projectId as string | number, scopeId, scopeType, file })).unwrap()
        await dispatch(fetchSheets({ projectId: projectId as string | number, scopeId, scopeType }))
      }
      toast.success("Sheets imported successfully.")
      handleClose()
    } catch (err: any) {
      toast.error(err || "Failed to import sheets.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose() }}>
      <DialogContent className="sm:max-w-md gap-0 p-0 overflow-hidden">
        <DialogHeader className="bg-slate-50 px-6 py-4 border-b border-slate-100">
          <DialogTitle className="text-lg font-bold text-slate-800">Import Sheets</DialogTitle>
          <p className="text-xs text-slate-500 font-medium">Upload a Excel file to bulk import sheets.</p>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col min-w-0 w-full">
          <div className="px-6 py-5">
            {!file ? (
              <div
                className="border-2 border-dashed border-slate-200 rounded-lg p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-slate-400 hover:bg-slate-50 transition-colors"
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
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>
          <DialogFooter className="py-4 px-6 border-t border-slate-100 flex items-center justify-end gap-2 bg-slate-50 mt-0">
            <Button type="button" variant="ghost" className="h-9 text-xs font-bold text-slate-600 hover:text-slate-900" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!file || isSubmitting} className="h-9 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 px-6">
              {isSubmitting ? "Importing..." : "Import Sheets"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
