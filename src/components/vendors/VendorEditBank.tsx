import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "../ui/button"
import { MoreHorizontal } from "lucide-react"
import { useEffect, useState } from "react"

import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import type { Vendor } from "./vendor-types"
import { toast } from "sonner"
import { useAppDispatch } from "@/store/hooks"
import { editVendor } from "@/store/slices/vendorslice"
interface vendorEditBankProps {
    data: Vendor
}
const VendorEditBank = ({ data }: vendorEditBankProps) => {
    const [isEditBankDetailsOpen, setIsEditBankDetailsOpen] = useState(false)
    const [accountholdername, setAccountHolderName] = useState("")
    const [bankname, setBankName] = useState("")
    const dispatch = useAppDispatch()
    const [loading, setLoading] = useState(false)
    const [branch, setBranch] = useState("")
    const [accountnumber, setAccountNumber] = useState("")
    const [ifsc, setIfsc] = useState("")
    const openBankDetailsEdit = () => {

        setIsEditBankDetailsOpen(true)
    }
    const saveBankDetails = async () => {
        try {
            setLoading(true)
            await dispatch(editVendor({ data: {}, vendor_id: data?.id, type: "bank_details" })).unwrap();
            toast.success("Vendor updated successfully")
            setIsEditBankDetailsOpen(false)
        } catch (error) {
            toast.error(error as string)

        }

    }
    useEffect(() => {
        if (data) {
            setAccountHolderName(data.bankDetails?.accountName || "")
            setBankName(data.bankDetails?.bankName || "");
            setBranch(data.bankDetails?.branch || "")
            setAccountNumber(data.bankDetails?.accountNumber || "")
            setIfsc(data.bankDetails?.ifscCode || "")
        }
    }, [data])
    return (
        <div>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-slate-900">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 shadow-xl border-slate-100 rounded-xl">
                    <DropdownMenuItem onClick={openBankDetailsEdit} className="cursor-pointer text-xs font-bold text-slate-700">
                        Edit Bank Details
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <Dialog
                open={isEditBankDetailsOpen}
                onOpenChange={setIsEditBankDetailsOpen}>
                <DialogContent className="sm:max-w-md border-none shadow-2xl rounded-3xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">
                            Edit Bank Details
                        </DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Account Holder Name</Label>
                            <Input value={accountholdername || ""}
                                onChange={e => setAccountHolderName(e.target.value)}
                                className="h-11 rounded-xl" />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Bank Name</Label>
                            <Input value={bankname || ""}
                                onChange={e => setBankName(e.target.value)}
                                className="h-11 rounded-xl" />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Account Number</Label>
                            <Input
                                value={accountnumber || ""}
                                onChange={e => setAccountNumber(e.target.value)}
                                className="h-11 rounded-xl" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">Branch</Label>
                                <Input value={branch || ""}
                                    onChange={e => setBranch(e.target.value)}
                                    className="h-11 rounded-xl" />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">IFSC / IBAN</Label>
                                <Input value={ifsc || ""}
                                    onChange={e => setIfsc(e.target.value)}
                                    className="h-11 rounded-xl" />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost"
                            onClick={() => setIsEditBankDetailsOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={saveBankDetails}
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

export default VendorEditBank