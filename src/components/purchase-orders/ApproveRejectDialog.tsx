import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"

interface ApproveRejectDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    action: 'approved' | 'rejected'
    onConfirm: (description: string) => void
    isSubmitting: boolean
}

export function ApproveRejectDialog({ open, onOpenChange, action, onConfirm, isSubmitting }: ApproveRejectDialogProps) {
    const [description, setDescription] = useState("")

    const isApprove = action === 'approved'
    const isConfirmDisabled = isSubmitting || (!isApprove && description.trim() === '')

    const handleConfirm = () => {
        onConfirm(description)
    }

    const handleOpenChange = (open: boolean) => {
        if (!open) setDescription("")
        onOpenChange(open)
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-[440px] gap-0 p-0 overflow-hidden">
                <DialogHeader className={`px-6 py-4 border-b ${isApprove ? 'bg-teal-50 border-teal-100' : 'bg-rose-50 border-rose-100'}`}>
                    <DialogTitle className={`text-base font-bold ${isApprove ? 'text-teal-800' : 'text-[#e05757]'}`}>
                        {isApprove ? 'Approve Purchase Order' : 'Reject Purchase Order'}
                    </DialogTitle>
                    <p className={`text-xs font-medium mt-0.5 ${isApprove ? 'text-teal-600' : 'text-[#e05757]/70'}`}>
                        {isApprove
                            ? 'You are about to approve this purchase order.'
                            : 'You are about to reject this purchase order. Please provide a reason.'}
                    </p>
                </DialogHeader>

                <div className="p-6 space-y-3">
                    <div className="space-y-1.5">
                        <Label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            Reason {isApprove ? '(Optional)' : '*'}
                        </Label>
                        <Textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder={isApprove ? 'Add a note...' : 'Please provide a reason for rejection...'}
                            className="resize-none text-xs min-h-[100px] bg-slate-50 border-slate-200 focus-visible:ring-1 focus-visible:ring-slate-400"
                            autoFocus
                        />
                        {!isApprove && description.trim() === '' && (
                            <p className="text-[10px] text-[#db7678] font-semibold">A reason is required for rejection.</p>
                        )}
                    </div>
                </div>

                <DialogFooter className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
                    <Button
                        type="button"
                        variant="ghost"
                        className="h-9 text-xs font-bold text-slate-600 hover:text-slate-900"
                        onClick={() => handleOpenChange(false)}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        onClick={handleConfirm}
                        disabled={isConfirmDisabled}
                        className={`h-9 text-xs font-bold px-6 ${isApprove
                            ? 'bg-teal-600 hover:bg-teal-700 text-white'
                            : 'bg-[#F06569] hover:bg-[#e05757] text-white'
                        }`}
                    >
                        {isSubmitting && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                        {isApprove ? 'Approve' : 'Reject'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
