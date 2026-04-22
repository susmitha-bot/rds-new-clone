import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PhoneInput } from "@/components/common/PhoneInput"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Mail, Globe, MapPin, Hash, X, Loader2 } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import type { ContactPerson, Vendor, VendorRegion } from "./vendor-types"
import { useAppDispatch } from "@/store/hooks"
import { createVendor, getVendors } from "@/store/slices/vendorslice"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const isValidPhoneNumber = (phone: string) => {
    const regex = /^\+[1-9]\d{1,14}$/
    return regex.test(phone)
}

interface VendorCreateDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSave: (vendor: Vendor) => void
}

export function VendorCreateDialog({ open, onOpenChange, onSave }: VendorCreateDialogProps) {
    const dispatch = useAppDispatch()
    const [name, setName] = useState("")
    const [region, setRegion] = useState<VendorRegion>("India")
    const [address, setAddress] = useState("")
    const [phone, setPhone] = useState("")
    const [phoneError, setPhoneError] = useState("")
    const [email, setEmail] = useState("")
    const [gstNo, setGstNo] = useState("")
    const [website, setWebsite] = useState("")
    const [notes, setNotes] = useState("")
    const [contactPersons, setContactPersons] = useState<ContactPerson[]>([
        { name: "", phone: "", email: "", role: "" }
    ])
    const [vendorType, setVendorType] = useState("")
    const [accountName, setAccountName] = useState("")
    const [bankName, setBankName] = useState("")
    const [accountNumber, setAccountNumber] = useState("")
    const [ifscCode, setIfscCode] = useState("")
    const [swiftCode, setSwiftCode] = useState("")
    const [ibsRoutingCode, setIbsCode] = useState("")
    const [branch, setBranch] = useState("")
    const [vendorLoading, setVendorLoading] = useState(false)

    const handleAddContact = () => {
        setContactPersons([...contactPersons, { name: "", phone: "", email: "", role: "" }])
    }

    const handleRemoveContact = (index: number) => {
        setContactPersons(contactPersons.filter((_, i) => i !== index))
    }

    const handleUpdateContact = (index: number, field: keyof ContactPerson, value: any) => {
        const updated = [...contactPersons]
        if (field === "isPrimary" && value === true) {
            updated.forEach((cp, i) => { if (i !== index) cp.isPrimary = false })
        }
        updated[index] = { ...updated[index], [field]: value }
        setContactPersons(updated)
    }

    const resetForm = () => {
        setName("")
        setRegion("India")
        setAddress("")
        setPhone("")
        setPhoneError("")
        setEmail("")
        setGstNo("")
        setWebsite("")
        setNotes("")
        setContactPersons([{ name: "", phone: "", email: "", role: "" }])
        setVendorType("")
        setAccountName("")
        setBankName("")
        setAccountNumber("")
        setIfscCode("")
        setSwiftCode("")
        setIbsCode("")
        setBranch("")
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (phone && !isValidPhoneNumber(phone)) {
            setPhoneError("Enter a valid phone number with country code (e.g., +91 9876543210)")
            return
        }
        const data = {
            name,
            region,
            address,
            phone,
            email,
            gstNo,
            website,
            notes,
            vendorType,
            contactPersons: contactPersons[0].name === "" &&
                contactPersons[0].phone === "" &&
                contactPersons[0].email === "" &&
                contactPersons[0].role === "" ? [] : contactPersons,
            bankDetails: bankName === "" && accountNumber === "" && accountName === "" && ifscCode === "" && branch === "" ? {} : {
                bankName,
                accountNumber,
                accountHolderName: accountName,
                ifscCode,
                branch,
                swiftCode,
                ibsRoutingCode,
            },
        }

        try {
            setVendorLoading(true)
            const result = await dispatch(createVendor({ data })).unwrap()
            const vendor = result.response?.data || result.data || result
            toast.success("Vendor created successfully")
            // Refresh the vendor list so any consumer sees the new entry
            dispatch(getVendors({ page: 1, limit: 100 }))
            onSave(vendor as Vendor)
            resetForm()
            onOpenChange(false)
        } catch (error) {
            toast.error(error as string)
        } finally {
            setVendorLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={(o) => { if (!o) resetForm(); onOpenChange(o) }}>
            <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-hidden p-0 gap-0">
                <DialogHeader className="px-8 pt-6 pb-4 border-b">
                    <DialogTitle className="text-2xl font-bold tracking-tight text-slate-900">Create Vendor Profile</DialogTitle>
                    <DialogDescription className="text-slate-500">
                        Register a new partner organization with complete contact and financial profiling.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
                    <div className="overflow-y-auto px-8 py-6 space-y-10 max-h-[calc(90vh-180px)]">
                        {/* 1. ORGANIZATION PROFILE */}
                        <Card className="border-none shadow-none rounded-none border-b border-slate-100 pb-8">
                            <div className="flex items-center gap-3 mb-6">
                                <div>
                                    <h3 className="font-bold text-base text-slate-900">Organization Profile</h3>
                                    <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Basic identity and locations</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-12 gap-6">
                                <div className="col-span-8 space-y-2">
                                    <Label htmlFor="vd-name" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Vendor Name *</Label>
                                    <Input id="vd-name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Enter vendor name" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                </div>

                                <div className="col-span-4 space-y-2">
                                    <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Region Type *</Label>
                                    <Select value={region} onValueChange={(val: VendorRegion) => setRegion(val)}>
                                        <SelectTrigger className="h-11 w-full rounded-xl shadow-sm border-slate-200">
                                            <div className="flex items-center gap-2">
                                                <Globe className="h-4 w-4 text-slate-400" />
                                                <SelectValue />
                                            </div>
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="India">Domestic (India)</SelectItem>
                                            <SelectItem value="International">International</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="col-span-12 space-y-2">
                                    <Label htmlFor="vd-address" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Registered Office Address</Label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                        <Textarea id="vd-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full street address, city, and state..." className="min-h-22.5 rounded-xl pl-10 pt-2.5 shadow-sm border-slate-200" />
                                    </div>
                                </div>

                                <div className="col-span-4 space-y-2">
                                    <Label htmlFor="vd-phone" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Primary Phone</Label>
                                    <PhoneInput
                                        value={phone}
                                        onChange={(value) => { setPhone(value); setPhoneError("") }}
                                        placeholder="Enter phone number"
                                        className={cn("h-11 rounded-xl", phoneError && "ring-2 ring-red-500")}
                                    />
                                    {phoneError && <p className="text-sm text-red-500">{phoneError}</p>}
                                </div>

                                <div className="col-span-4 space-y-2">
                                    <Label htmlFor="vd-email" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Official Email</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <Input id="vd-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter email" className="h-11 rounded-xl pl-10 shadow-sm border-slate-200" />
                                    </div>
                                </div>

                                <div className="col-span-4 space-y-2">
                                    <Label htmlFor="vd-gstNo" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">GST Number (Optional)</Label>
                                    <div className="relative">
                                        <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <Input id="vd-gstNo" value={gstNo} onChange={(e) => setGstNo(e.target.value)} placeholder="22AAAAA0000A1Z5" className="h-11 rounded-xl pl-10 shadow-sm border-slate-200" />
                                    </div>
                                </div>
                                <div className="col-span-8 space-y-2">
                                    <Label htmlFor="vd-website" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Website Name</Label>
                                    <Input id="vd-website" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Enter your website (e.g., www.example.com)" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                </div>

                                <div className="col-span-4 space-y-2">
                                    <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Vendor Type</Label>
                                    <Input id="vd-vendortype" value={vendorType} onChange={(e) => setVendorType(e.target.value)} placeholder="Enter vendor type" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                </div>
                            </div>
                        </Card>

                        {/* 2. CONTACT PERSONS */}
                        <Card className="border-none shadow-none rounded-none border-b border-slate-100 pb-8">
                            <section className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-bold text-slate-800">Contact Persons</h2>
                                    <Button type="button" variant="outline" size="sm" onClick={handleAddContact} className="rounded-lg gap-2 bg-black text-white">
                                        Add Contact
                                    </Button>
                                </div>

                                <div className="space-y-4">
                                    {contactPersons.map((cp, index) => (
                                        <div key={index} className="relative p-5 rounded-2xl border border-slate-200 bg-white grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {index > 0 && (
                                                <button type="button" onClick={() => handleRemoveContact(index)} className="absolute -top-2 -right-2 bg-white border border-slate-200 p-1 rounded-full text-slate-400 hover:text-red-500 shadow-sm">
                                                    <X size={14} />
                                                </button>
                                            )}
                                            <div className="space-y-2">
                                                <Label className="text-xs font-semibold text-slate-600">
                                                    Full Name {cp.isPrimary && <span className="ml-2 text-[10px] bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">Primary</span>}
                                                </Label>
                                                <Input value={cp.name} onChange={(e) => handleUpdateContact(index, "name", e.target.value)} placeholder="Enter name" className="h-11 rounded-xl" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs font-semibold text-slate-600">Role</Label>
                                                <Input value={cp.role} onChange={(e) => handleUpdateContact(index, "role", e.target.value)} placeholder="Enter role" className="h-11 rounded-xl" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs font-semibold text-slate-600">Email</Label>
                                                <Input type="email" value={cp.email} onChange={(e) => handleUpdateContact(index, "email", e.target.value)} placeholder="Enter email" className="h-11 rounded-xl" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs font-semibold text-slate-600">Phone</Label>
                                                <PhoneInput value={cp.phone} onChange={(val) => handleUpdateContact(index, "phone", val)} placeholder="Enter phone number" className="h-11 rounded-xl" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </Card>

                        {/* 3. BANK DETAILS */}
                        <Card className="border-none shadow-none rounded-none border-b border-slate-100 pb-8">
                            <div className="flex items-center gap-3 mb-6">
                                <div>
                                    <h3 className="font-bold text-base text-slate-900">Bank Details</h3>
                                    <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Financial and remittance information</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-12 gap-6">
                                <div className="col-span-12 space-y-2">
                                    <Label htmlFor="vd-accountName" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Account Holder Name</Label>
                                    <Input id="vd-accountName" value={accountName} onChange={(e) => setAccountName(e.target.value)} placeholder="Full name as per bank records" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                </div>

                                <div className="col-span-6 space-y-2">
                                    <Label htmlFor="vd-bankName" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Bank Name</Label>
                                    <Input id="vd-bankName" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="e.g. HDFC Bank, HSBC" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                </div>

                                <div className="col-span-6 space-y-2">
                                    <Label htmlFor="vd-branch" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Branch</Label>
                                    <Input id="vd-branch" value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="Enter branch name" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                </div>

                                <div className="col-span-6 space-y-2">
                                    <Label htmlFor="vd-accountNumber" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Account Number</Label>
                                    <Input id="vd-accountNumber" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} placeholder="Enter account number" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                </div>

                                <div className="col-span-6 space-y-2">
                                    <Label htmlFor="vd-ifscCode" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">IFSC / IBAN Code</Label>
                                    <Input id="vd-ifscCode" value={ifscCode} onChange={(e) => setIfscCode(e.target.value)} placeholder="IFSC or IBAN Code" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                </div>
                                <div className="col-span-6 space-y-2">
                                    <Label htmlFor="vd-swiftCode" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">SWIFT Code</Label>
                                    <Input id="vd-swiftCode" value={swiftCode} onChange={(e) => setSwiftCode(e.target.value)} placeholder="Enter swift code" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                </div>
                                <div className="col-span-6 space-y-2">
                                    <Label htmlFor="vd-ibsRoutingCode" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">IBS / Routing code</Label>
                                    <Input id="vd-ibsRoutingCode" value={ibsRoutingCode} onChange={(e) => setIbsCode(e.target.value)} placeholder="Enter IBS / Routing code" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                </div>
                            </div>
                        </Card>

                        {/* 4. INTERNAL NOTES */}
                        <Card className="border-none shadow-none rounded-none">
                            <div className="flex items-center gap-3 mb-6">
                                <div>
                                    <h3 className="font-bold text-base text-slate-900">Strategic Notes</h3>
                                    <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Internal history and context</p>
                                </div>
                            </div>
                            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add context about partnership history, project preferences, or risk assessments..." className="min-h-30 rounded-xl shadow-sm border-slate-200 p-4 leading-relaxed" />
                        </Card>
                    </div>

                    <DialogFooter className="px-8 py-4 border-t bg-white">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-11 rounded-xl font-bold">
                            Cancel
                        </Button>
                        <Button type="submit" disabled={vendorLoading} className="h-11 px-8 rounded-xl font-bold shadow-lg shadow-slate-900/20 bg-slate-900 text-white hover:bg-slate-800 transition-all">
                            {vendorLoading ? (<><Loader2 className="animate-spin mr-2 h-4 w-4" />Registering...</>) : "Register Vendor"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
