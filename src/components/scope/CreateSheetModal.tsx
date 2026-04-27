import { useState } from "react"
import { useAppDispatch } from "@/store/hooks"
import { createSheet, fetchSheets } from "@/store/slices/scopeSlice"
import { createSubscopeSheet, fetchSubscopeSheets } from "@/store/slices/subscopeSlice"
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

interface CreateSheetModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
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
}

export default function CreateSheetModal({ open, onOpenChange, projectId, scopeId, scopeType, context = "scope" }: CreateSheetModalProps) {
  const dispatch = useAppDispatch()
  const [form, setForm] = useState(emptyForm)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const set = (field: keyof typeof emptyForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      if (context === "subscope") {
        await dispatch(createSubscopeSheet({
          subtaskId: scopeId,
          scopeType: scopeType,
          payload: {
            sheet_name: form.sheet_name,
            drawing_number: form.drawing_number,
            drawing_category: form.drawing_category,
            drawing_description: form.drawing_description,
            price: parseFloat(form.price) || 0,
          },
        })).unwrap()
        await dispatch(fetchSubscopeSheets({ subtaskId: scopeId, scopeType: scopeType }))
      } else {
        await dispatch(createSheet({
          projectId,
          scopeId,
          scopeType,
          payload: {
              sheet_name: form.sheet_name,
              drawing_number: form.drawing_number,
              drawing_category: form.drawing_category,
              drawing_description: form.drawing_description,
              price: parseFloat(form.price) || 0,
            },
        })).unwrap()
        await dispatch(fetchSheets({ projectId, scopeId, scopeType }))
      }
      toast.success("Sheet created successfully.")
      setForm(emptyForm)
      onOpenChange(false)
    } catch (err: any) {
      toast.error(err || "Failed to create sheet.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) setForm(emptyForm); onOpenChange(o) }}>
      <DialogContent className="sm:max-w-150 gap-0 p-0 overflow-hidden">
        <DialogHeader className="bg-slate-50 px-6 py-4 border-b border-slate-100">
          <DialogTitle className="text-lg font-bold text-slate-800">Create New Sheet</DialogTitle>
          <p className="text-xs text-slate-500 font-medium">Fill in the sheet details below.</p>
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
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs font-bold text-slate-500">Drawing Description</Label>
              <Textarea value={form.drawing_description} onChange={set("drawing_description")} placeholder="Brief description of the drawing..." className="resize-none h-20" />
            </div>
          </div>
          <DialogFooter className="py-4 px-6 border-t border-slate-100 flex items-center justify-end gap-2 bg-slate-50 mt-0">
            <Button type="button" variant="ghost" className="h-9 text-xs font-bold text-slate-600 hover:text-slate-900" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="h-9 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 px-6">
              {isSubmitting ? "Creating..." : "Create Sheet"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
