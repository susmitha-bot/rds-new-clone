import { Button } from "@/components/ui/button"
import { Loader2, Plus, Hash } from "lucide-react"
import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { useAppDispatch } from "@/store/hooks"
import { updateCustomerBank, type Customer } from "@/store/slices/customerSlice"

interface CustomerEditBankProps {
    data: Customer
}

const CustomerEditBank = ({ data }: CustomerEditBankProps) => {
    const [isOpen, setIsOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [openType, setOpenType] = useState<"add" | "edit">("edit")

    const [accountName, setAccountName] = useState("")
    const [bankName, setBankName] = useState("")
    const [accountNumber, setAccountNumber] = useState("")
    const [ibsRoutingCode, setibsRoutingCode] = useState("")
    const [ifscCode, setIfscCode] = useState("")
    const [swiftCode, setSwiftCode] = useState("")
    const [taxId, setTaxId] = useState("")

    const populate = () => {
        setAccountName(data.bankDetails?.accountName || "")
        setBankName(data.bankDetails?.bankName || "")
        setAccountNumber(data.bankDetails?.accountNumber || "")
        setibsRoutingCode(data.bankDetails?.ibsRoutingCode || "")
        setIfscCode(data.bankDetails?.swiftOrIfscCode || "")
        setSwiftCode(data.bankDetails?.swiftCode || "")
        setTaxId(data.bankDetails?.taxId || "")
    }

    useEffect(() => {
        if (data && isOpen) {
            if (openType === "edit") {
                populate()
            } else {
                setAccountName("")
                setBankName("")
                setAccountNumber("")
                setibsRoutingCode("")
                setIfscCode("")
                setSwiftCode("")
                setTaxId("")
            }
        }
    }, [isOpen, data, openType])

    const handleSave = async () => {
        const payload = {
            accountName,
            bankName,
            accountNumber,
            ibsRoutingCode: ibsRoutingCode,
            ifscCode,
            swiftCode: swiftCode, // Currently no need to include in payload
            taxId
        }

        // Validation for empy fields
        if (!accountName.trim() && !bankName.trim() && !accountNumber.trim()) {
            toast.error("Form is empty", {
                description: "Bank name and account details are required to save.",
            })
            return
        }

        try {
            setLoading(true)
            await dispatch(updateCustomerBank({
                id: data.id,
                data: payload
            })).unwrap()
            toast.success("Bank details updated successfully")
            setIsOpen(false)
        } catch (error) {
            toast.error(error as string)
        } finally {
            setLoading(false)
        }
    }

    const dispatch = useAppDispatch()

    return (
        <div>
            {data.bankDetails ? (
                <>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            setOpenType("edit")
                            setIsOpen(true)
                        }}
                        className="h-9 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 transition-all"
                    >
                        <Hash className="h-3.5 w-3.5" /> Edit Bank
                    </Button>
                </>
                // <DropdownMenu>
                //     <DropdownMenuTrigger asChild>
                //         <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-slate-900">
                //             <MoreHorizontal className="h-4 w-4" />
                //         </Button>
                //     </DropdownMenuTrigger>
                //     <DropdownMenuContent align="end" className="w-48 shadow-xl border-slate-100 rounded-xl">
                //         <DropdownMenuItem
                //             onClick={() => {
                //                 setOpenType("edit")
                //                 setIsOpen(true)
                //             }}
                //             className="cursor-pointer text-xs font-bold text-slate-700"
                //         >
                //             Edit Bank Details
                //         </DropdownMenuItem>
                //     </DropdownMenuContent>
                // </DropdownMenu>
            ) : (
                <Button
                    variant="outline"
                    onClick={() => {
                        setOpenType("add")
                        setIsOpen(true)
                    }}
                    className="h-9 text-xs font-bold uppercase tracking-wider border-slate-200"
                >
                    <Plus size={14} className="mr-2" /> Add Bank
                </Button>
            )}

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="sm:max-w-md border-none shadow-2xl rounded-3xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">
                            {openType === "add" ? "Add Bank Details" : "Edit Bank Details"}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="grid gap-4 py-4">
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Account Name</Label>
                            <Input
                                value={accountName}
                                onChange={e => setAccountName(e.target.value)}
                                className="h-11 rounded-xl"
                                placeholder="Enter account name"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Bank Name</Label>
                            <Input
                                value={bankName}
                                onChange={e => setBankName(e.target.value)}
                                className="h-11 rounded-xl"
                                placeholder="Enter bank name"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Account Number</Label>
                            <Input
                                value={accountNumber}
                                onChange={e => setAccountNumber(e.target.value)}
                                className="h-11 rounded-xl"
                                placeholder="Enter account number"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">IBS / Routing Code</Label>
                                <Input
                                    value={ibsRoutingCode}
                                    onChange={e => setibsRoutingCode(e.target.value)}
                                    className="h-11 rounded-xl"
                                    placeholder="Enter IBS/Routing"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">IFSC Code</Label>
                                <Input
                                    value={ifscCode}
                                    onChange={e => setIfscCode(e.target.value)}
                                    className="h-11 rounded-xl"
                                    placeholder="Enter IFSC"
                                />
                            </div>
                        </div>

                        <div className=" gap-4">
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">SWIFT Code</Label>
                                <Input
                                    value={swiftCode}
                                    onChange={e => setSwiftCode(e.target.value)}
                                    className="h-11 rounded-xl"
                                    placeholder="Enter SWIFT"
                                />
                            </div>
                            {/* <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">Tax ID</Label>
                                <Input
                                    value={taxId}
                                    onChange={e => setTaxId(e.target.value)}
                                    className="h-11 rounded-xl"
                                    placeholder="Enter Tax ID (optional)"
                                />
                            </div> */}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={loading}
                            className="bg-slate-900 rounded-xl px-8 text-white min-w-[120px]"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Saving...
                                </span>
                            ) : (
                                "Save Changes"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default CustomerEditBank
