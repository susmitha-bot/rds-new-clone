import { Button } from "../ui/button"
import { Notebook } from "lucide-react"
import { useEffect, useState } from "react"

import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

import type { Vendor } from "./vendor-types"
import { toast } from "sonner"
import { Textarea } from "../ui/textarea"
import { useAppDispatch } from "@/store/hooks"
import { editVendor } from "@/store/slices/vendorslice"
interface vendorEditNoteProps {
    data: Vendor
}
const VedndorEditNotes = ({ data }: vendorEditNoteProps) => {
    const [isEditNotesOpen, setIsEditNotesOpen] = useState(false)
    const [note, setNote] = useState("")
    const dispatch = useAppDispatch()
    const [openType, setOpenType] = useState("")
    const [loading, setLoading] = useState(false)
    const openNotesEdit = () => {

        setIsEditNotesOpen(true)
    }
    const saveNotes = async () => {
        if (!note.trim() && !data?.notes?.trim()) {
            setIsEditNotesOpen(false)
            return;
        }
        const payload = {
            notes: note
        }
        try {
            setLoading(true)
            await dispatch(editVendor({ data: payload, vendor_id: data?.id, type: "notes" })).unwrap();
            toast.success("Vendor updated successfully")
            setIsEditNotesOpen(false)
        } catch (error) {
            toast.error(error as string)

        } finally {
            setLoading(false)
        }

    }
    useEffect(() => {
        if (data) {
            setNote(data.notes || "")
        }
    }, [data, isEditNotesOpen])
    return (
        <div>
            {data.notes ? (
                <>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            openNotesEdit()
                            setNote(data?.notes || "")
                            setOpenType("edit")
                        }}
                        className="h-9 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 transition-all"
                    >
                        <Notebook className="h-3.5 w-3.5" />
                        Edit Note
                    </Button>
                </>
            ) : (
                <div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            openNotesEdit()
                            setOpenType("add")
                        }}
                        className="h-9 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 transition-all"
                    >
                        <Notebook className="h-3.5 w-3.5" />
                        Add Note
                    </Button>
                </div>
            )}
            <Dialog open={isEditNotesOpen} onOpenChange={setIsEditNotesOpen}>
                <DialogContent className="sm:max-w-md border-none shadow-2xl rounded-3xl">
                    <DialogHeader><DialogTitle className="text-xl font-bold">{openType === "edit" ? "Edit" : "Add"} Internal Notes</DialogTitle></DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Notes</Label>
                            <Textarea value={note}
                                onChange={e => setNote(e.target.value)}
                                className="min-h-30 rounded-xl resize-none" placeholder="Add custom notes here..." />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsEditNotesOpen(false)}>Cancel</Button>
                        <Button
                            onClick={saveNotes}
                            disabled={loading}
                            className="bg-slate-900 rounded-xl px-8 text-white"
                        >
                            Save Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default VedndorEditNotes