import { useState, useEffect } from "react"
import { useAppDispatch } from "@/store/hooks"
import { updateSheet, fetchSheets } from "@/store/slices/scopeSlice"
import { updateSubscopeSheet, fetchSubscopeSheets } from "@/store/slices/subscopeSlice"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

interface EditSheetModalProps {
  sheet: any | null
  onClose: () => void
  projectId: string
  scopeId: string
  scopeType: string
  context?: "scope" | "subscope"
}

const emptyForm = {
  sheet_name: "",
  price: "",
  drawing_number: "",
  drawing_category: "",
  drawing_description: "",
  target_submission_date: "",
  actual_submission_date: "",
  transmital_ref: "",
}

export default function EditSheetModal({ sheet, onClose, projectId, scopeId, scopeType, context = "scope" }: EditSheetModalProps) {
  const dispatch = useAppDispatch()
  const [form, setForm] = useState(emptyForm)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (sheet) {
      setForm({
        sheet_name: sheet.sheet_name ?? sheet.name ?? "",
        price: String(sheet.price ?? ""),
        drawing_number: sheet.drawing_number ?? "",
        drawing_category: sheet.drawing_category ?? "",
        drawing_description: sheet.drawing_description ?? "",
        target_submission_date: sheet.target_submission_date && !sheet.target_submission_date.startsWith("0001-01-01")
          ? sheet.target_submission_date.split("T")[0]
          : "",
        actual_submission_date: sheet.actual_submission_date && !sheet.actual_submission_date.startsWith("0001-01-01")
          ? sheet.actual_submission_date.split("T")[0]
          : "",
        transmital_ref: sheet.transmital_ref ?? "",
      })
    }
  }, [sheet])

  const set = (field: keyof typeof emptyForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sheet) return
    setIsSubmitting(true)
    try {
      if (context === "subscope") {
        await dispatch(updateSubscopeSheet({
          subtaskId: scopeId,
          sheetId: sheet.id,
          scopeType: scopeType,
          payload: {
            sheet_name: form.sheet_name,
            drawing_number: form.drawing_number,
            drawing_category: form.drawing_category,
            drawing_description: form.drawing_description,
            ...(form.target_submission_date && { target_submission_date: `${form.target_submission_date}T00:00:00Z` }),
            ...(form.actual_submission_date && { actual_submission_date: `${form.actual_submission_date}T00:00:00Z` }),
            transmital_ref: form.transmital_ref,
            price: parseFloat(form.price) || 0,
          },
        })).unwrap()
        await dispatch(fetchSubscopeSheets({ subtaskId: scopeId, scopeType: scopeType }))
      } else {
        await dispatch(updateSheet({
          projectId,
          scopeId,
          sheetId: sheet.id,
          scopeType,
          payload: {
            sheet_name: form.sheet_name,
            drawing_number: form.drawing_number,
            drawing_category: form.drawing_category,
            drawing_description: form.drawing_description,
            ...(form.target_submission_date && { target_submission_date: `${form.target_submission_date}T00:00:00Z` }),
            ...(form.actual_submission_date && { actual_submission_date: `${form.actual_submission_date}T00:00:00Z` }),
            transmital_ref: form.transmital_ref,
            price: parseFloat(form.price) || 0,
          },
        })).unwrap()
        await dispatch(fetchSheets({ projectId, scopeId, scopeType }))
      }
      toast.success("Sheet updated successfully.")
      onClose()
    } catch (err: any) {
      toast.error(err || "Failed to update sheet.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={!!sheet} onOpenChange={(o) => { if (!o) onClose() }}>
      <DialogContent className="sm:max-w-150 gap-0 p-0 overflow-hidden">
        <DialogHeader className="bg-slate-50 px-6 py-4 border-b border-slate-100">
          <DialogTitle className="text-lg font-bold text-slate-800">Edit Sheet</DialogTitle>
          <p className="text-xs text-slate-500 font-medium">Update the sheet details below.</p>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="px-6 py-5 grid grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500">Sheet Name</Label>
              <Input value={form.sheet_name} onChange={set("sheet_name")} placeholder="e.g. S-001 Foundation Plan" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500">Price</Label>
              <Input type="number" value={form.price} onChange={set("price")} placeholder="0.00" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500">Drawing Number</Label>
              <Input value={form.drawing_number} onChange={set("drawing_number")} placeholder="e.g. DWG-001" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500">Drawing Category</Label>
              <Input value={form.drawing_category} onChange={set("drawing_category")} placeholder="e.g. Structural" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500">Target Submission Date</Label>
              <Input type="date" value={form.target_submission_date} onChange={set("target_submission_date")} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500">Actual Submission Date</Label>
              <Input type="date" value={form.actual_submission_date} onChange={set("actual_submission_date")} />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs font-bold text-slate-500">Transmittal Ref</Label>
              <Input value={form.transmital_ref} onChange={set("transmital_ref")} placeholder="e.g. TR-2025-001" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs font-bold text-slate-500">Drawing Description</Label>
              <Textarea value={form.drawing_description} onChange={set("drawing_description")} placeholder="Brief description of the drawing..." className="resize-none h-20" />
            </div>
          </div>
          <DialogFooter className="py-4 px-6 border-t border-slate-100 flex items-center justify-end gap-2 bg-slate-50 mt-0">
            <Button type="button" variant="ghost" className="h-9 text-xs font-bold text-slate-600 hover:text-slate-900" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="h-9 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 px-6">
              {isSubmitting ? "Updating..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
