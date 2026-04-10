import { Button } from "../ui/button"
import { Hash } from "lucide-react"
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
    const [openType, setOpenType] = useState("")
    const [ifsc, setIfsc] = useState("")
    const [swift, setSwift] = useState("")
    const [bsbOrRoutingCode, setBsbOrRoutingCode] = useState("")
    const openBankDetailsEdit = () => {
        setIsEditBankDetailsOpen(true)
    }
    const saveBankDetails = async () => {
        const payload = {
            "accountHolderName": accountholdername,
            "bankName": bankname,
            "accountNumber": accountnumber,
            "ifscCode": ifsc,
            "branch": branch,
            "swiftCode": swift,
            "bsbOrRoutingCode": bsbOrRoutingCode
        }
        if (openType === "add" && !accountholdername.trim() && !bankname.trim() && !accountnumber.trim() && !ifsc.trim() && !branch.trim()) {
            setIsEditBankDetailsOpen(false)
            return;
        }
        try {
            setLoading(true)
            await dispatch(editVendor({ data: payload, vendor_id: data?.id, type: "bank_details" })).unwrap();
            toast.success("Vendor updated successfully")
            setIsEditBankDetailsOpen(false)
        } catch (error) {
            toast.error(error as string)

        } finally {
            setLoading(false)
        }

    }
    useEffect(() => {
        if (data) {
            setAccountHolderName(data.bankDetails?.accountHolderName || "")
            setBankName(data.bankDetails?.bankName || "");
            setBranch(data.bankDetails?.branch || "")
            setAccountNumber(data.bankDetails?.accountNumber || "")
            setIfsc(data.bankDetails?.ifscCode || "")
            setSwift(data.bankDetails?.swiftCode || "")
            setBsbOrRoutingCode(data.bankDetails?.bsbOrRoutingCode || "")
        }
    }, [isEditBankDetailsOpen, data])
    useEffect(() => {
        if (isEditBankDetailsOpen && openType === "add") {
            setAccountHolderName("")
            setBankName("")
            setBranch("")
            setAccountNumber("")
            setIfsc("")
            setSwift("")
            setBsbOrRoutingCode("")
        }
    }, [isEditBankDetailsOpen, openType])

    return (
        <div>
            {data.bankDetails ? (
                <>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            openBankDetailsEdit()
                            setOpenType("edit")
                        }}
                        className="h-9 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 transition-all"
                    >
                        <Hash className="h-3.5 w-3.5" /> Edit Bank
                    </Button>
                    {/* <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-slate-900">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger >
                        <DropdownMenuContent align="end" className="w-48 shadow-xl border-slate-100 rounded-xl">
                            <DropdownMenuItem onClick={() => {
                                openBankDetailsEdit()
                                setOpenType("edit")
                            }} className="cursor-pointer text-xs font-bold text-slate-700">
                                Edit Bank Details
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu > */}
                </>
            ) : (
                <div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            openBankDetailsEdit()
                            setOpenType("add")
                        }}
                        className="h-9 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 transition-all"
                    >
                        <Hash className="h-3.5 w-3.5" /> Add Bank
                    </Button>
                </div>
            )}
            <Dialog
                open={isEditBankDetailsOpen}
                onOpenChange={setIsEditBankDetailsOpen}>
                <DialogContent className="sm:max-w-md border-none shadow-2xl rounded-3xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">
                            {openType == "edit" ? "Edit" : "Add"} Bank Details
                        </DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Account Holder Name</Label>
                            <Input value={accountholdername || ""}
                                onChange={e => setAccountHolderName(e.target.value)}
                                className="h-11 rounded-xl"
                                placeholder="Enter accountholder name" />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Bank Name</Label>
                            <Input value={bankname || ""}
                                onChange={e => setBankName(e.target.value)}
                                className="h-11 rounded-xl"
                                placeholder="Enter bank name" />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Account Number</Label>
                            <Input
                                value={accountnumber || ""}
                                onChange={e => setAccountNumber(e.target.value)}
                                className="h-11 rounded-xl"
                                placeholder="Enter account number" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">Branch</Label>
                                <Input value={branch || ""}
                                    onChange={e => setBranch(e.target.value)}
                                    className="h-11 rounded-xl"
                                    placeholder="Enter branch name" />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">SWIFT Code</Label>
                                <Input value={swift || ""}
                                    onChange={e => setSwift(e.target.value)}
                                    className="h-11 rounded-xl"
                                    placeholder="Enter swift code" />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">IFSC / IBAN</Label>
                                <Input value={ifsc || ""}
                                    onChange={e => setIfsc(e.target.value)}
                                    className="h-11 rounded-xl"
                                    placeholder="Enter IFSC/IBAN"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">IBS/Routing code</Label>
                                <Input value={bsbOrRoutingCode || ""}
                                    onChange={e => setBsbOrRoutingCode(e.target.value)}
                                    className="h-11 rounded-xl"
                                    placeholder="Enter IBS/Routing code" />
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
        </div >
    )
}

export default VendorEditBank