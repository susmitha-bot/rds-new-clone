import { useState, useEffect } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import type { Company, CompanyFormValues } from "@/pages/companies/company-types"

interface CompanyEditDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSave: (company: Company) => void
    editingCompany: Company | null
}

export function CompanyEditDialog({ open, onOpenChange, onSave, editingCompany }: CompanyEditDialogProps) {
    const [form, setForm] = useState<Partial<CompanyFormValues>>({})

    useEffect(() => {
        if (editingCompany) {
            const flatForm: any = { ...editingCompany };
            if (typeof editingCompany.address === 'object' && editingCompany.address !== null) {
                flatForm.addressline1 = editingCompany.address.addressline1 || (editingCompany.address as any).address || "";
                flatForm.addressline2 = editingCompany.address.addressline2 || "";
                flatForm.city = editingCompany.address.city || "";
                flatForm.state = editingCompany.address.state || "";
                flatForm.country = editingCompany.address.country || "";
                flatForm.pincode = editingCompany.address.pincode || "";
                flatForm.phone = editingCompany.address.phone || "";
                flatForm.email = editingCompany.address.email || "";
                flatForm.website = editingCompany.address.website || "";
            } else if (typeof editingCompany.address === 'string') {
                flatForm.addressline1 = editingCompany.address;
            }
            setForm(flatForm)
        }
    }, [editingCompany])

    const handleChange = (field: keyof CompanyFormValues, value: string) => {
        setForm(prev => ({ ...prev, [field]: value }))
    }

    const handleBankChange = (field: string, value: string) => {
        setForm(prev => ({
            ...prev,
            bankDetails: {
                ...prev.bankDetails!,
                [field]: value,
            },
        }))
    }

    const handleSave = () => {
        if (form.name && form.id) {
            const payload: any = {
                ...form,
                address: {
                    addressline1: form.addressline1 || "",
                    addressline2: form.addressline2 || "",
                    city: form.city || "",
                    state: form.state || "",
                    country: form.country || "",
                    pincode: form.pincode || "",
                    phone: form.phone || "",
                    email: form.email || "",
                    website: form.website || "",
                }
            }
            onSave(payload as Company)
            onOpenChange(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[680px] max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-lg font-bold">Edit Company</DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Company Info */}
                    <div>
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Company Information</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Company Name</Label>
                                <Input value={form.name || ""} onChange={(e) => handleChange("name", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Legal Name</Label>
                                <Input value={form.legalName || ""} onChange={(e) => handleChange("legalName", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Registration Number</Label>
                                <Input value={form.registrationNumber || ""} onChange={(e) => handleChange("registrationNumber", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Industry</Label>
                                <Input value={form.industry || ""} onChange={(e) => handleChange("industry", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Incorporation Date</Label>
                                <Input type="date" value={form.incorporationDate || ""} onChange={(e) => handleChange("incorporationDate", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Status</Label>
                                <Select value={form.status} onValueChange={(v) => handleChange("status", v)}>
                                    <SelectTrigger className="h-9 text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Active">Active</SelectItem>
                                        <SelectItem value="Inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>

                    <Separator />

                    {/* Tax Details */}
                    <div>
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Tax Details</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Tax Type</Label>
                                <div className="flex items-center gap-4 h-9">
                                    <label className="flex items-center gap-2 cursor-pointer" onClick={() => handleChange("taxType", "VAT")}>
                                        <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center transition-colors ${form.taxType === "VAT" ? "border-blue-500" : "border-slate-300"}`}>
                                            {form.taxType === "VAT" && <div className="h-2 w-2 rounded-full bg-blue-500" />}
                                        </div>
                                        <span className={`text-sm ${form.taxType === "VAT" ? "text-slate-800 font-medium" : "text-slate-400"}`}>VAT</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer" onClick={() => handleChange("taxType", "GST")}>
                                        <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center transition-colors ${form.taxType === "GST" ? "border-blue-500" : "border-slate-300"}`}>
                                            {form.taxType === "GST" && <div className="h-2 w-2 rounded-full bg-blue-500" />}
                                        </div>
                                        <span className={`text-sm ${form.taxType === "GST" ? "text-slate-800 font-medium" : "text-slate-400"}`}>GST</span>
                                    </label>
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">{form.taxType || "Tax"} Number</Label>
                                <Input value={form.taxNumber || ""} onChange={(e) => handleChange("taxNumber", e.target.value)} className="h-9 text-sm" />
                            </div>
                        </div>
                    </div>

                    <Separator />

                    {/* Currency & Banking */}
                    <div>
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Currency & Banking</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Currency Type</Label>
                                <Select value={form.currencyType} onValueChange={(v) => handleChange("currencyType", v)}>
                                    <SelectTrigger className="h-9 text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="INR">INR</SelectItem>
                                        <SelectItem value="USD">USD</SelectItem>
                                        <SelectItem value="AED">AED</SelectItem>
                                        <SelectItem value="EUR">EUR</SelectItem>
                                        <SelectItem value="GBP">GBP</SelectItem>
                                        <SelectItem value="AUD">AUD</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">SWIFT Code</Label>
                                <Input value={form.bankDetails?.swiftCode || ""} onChange={(e) => handleBankChange("swiftCode", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Bank Name</Label>
                                <Input value={form.bankDetails?.bankName || ""} onChange={(e) => handleBankChange("bankName", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Account Name</Label>
                                <Input value={form.bankDetails?.accountName || ""} onChange={(e) => handleBankChange("accountName", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Account Number</Label>
                                <Input value={form.bankDetails?.accountNumber || ""} onChange={(e) => handleBankChange("accountNumber", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">IFSC / IBAN</Label>
                                <Input value={form.bankDetails?.ifscOrIban || ""} onChange={(e) => handleBankChange("ifscOrIban", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Branch</Label>
                                <Input value={form.bankDetails?.branch || ""} onChange={(e) => handleBankChange("branch", e.target.value)} className="h-9 text-sm" />
                            </div>
                        </div>
                    </div>

                    <Separator />

                    {/* Address & Contact */}
                    <div>
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Address & Contact</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5 col-span-2">
                                <Label className="text-xs font-medium">Address</Label>
                                <Input value={form.addressline1 || ""} onChange={(e) => handleChange("addressline1", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">City</Label>
                                <Input value={form.city || ""} onChange={(e) => handleChange("city", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">State</Label>
                                <Input value={form.state || ""} onChange={(e) => handleChange("state", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Country</Label>
                                <Input value={form.country || ""} onChange={(e) => handleChange("country", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Pincode</Label>
                                <Input value={form.pincode || ""} onChange={(e) => handleChange("pincode", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Phone</Label>
                                <Input value={form.phone || ""} onChange={(e) => handleChange("phone", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Email</Label>
                                <Input value={form.email || ""} onChange={(e) => handleChange("email", e.target.value)} className="h-9 text-sm" />
                            </div>
                            <div className="space-y-1.5 col-span-2">
                                <Label className="text-xs font-medium">Website</Label>
                                <Input value={form.website || ""} onChange={(e) => handleChange("website", e.target.value)} className="h-9 text-sm" />
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
