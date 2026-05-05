import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PhoneInput } from "@/components/common/PhoneInput"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Mail, Globe, MapPin, Hash, X, Loader2 } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import type { ContactPerson, VendorRegion } from "@/components/vendors/vendor-types"
import { useAppDispatch } from "@/store/hooks"
import { createVendor } from "@/store/slices/vendorslice"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { CreationSuccessDialog } from "@/components/common/CreationSuccessDialog"


const isValidPhoneNumber = (phone: string) => {
    const regex = /^\+[1-9]\d{1,14}$/;
    return regex.test(phone);
}

export default function VendorCreatePage() {
    const navigate = useNavigate()
    const [name, setName] = useState("")
    const dispatch = useAppDispatch();
    const [region, setRegion] = useState<VendorRegion>("India")
    // const [status] = useState<VendorStatus>("Active")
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
    const [vendorLoading, setVendorLoading] = useState(false);
    const [showSuccessDialog, setShowSuccessDialog] = useState(false)
    const [createdVendor, setCreatedVendor] = useState<any>(null)

    const handleAddContact = () => {
        setContactPersons([...contactPersons, { name: "", phone: "", email: "", role: "" }])
    }

    const handleRemoveContact = (index: number) => {
        setContactPersons(contactPersons.filter((_, i) => i !== index))
    }

    const handleUpdateContact = (index: number, field: keyof ContactPerson, value: any) => {
        const updated = [...contactPersons]
        if (field === "isPrimary" && value === true) {
            updated.forEach((cp, i) => {
                if (i !== index) cp.isPrimary = false
            })
        }
        updated[index] = { ...updated[index], [field]: value }
        setContactPersons(updated)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (phone && !isValidPhoneNumber(phone)) {
            setPhoneError("Enter a valid phone number with country code (e.g., +91 9876543210)");
            return;
        }
        const data = {
            "name": name,
            "region": region,
            "address": address,
            "phone": phone,
            "email": email,
            "gstNo": gstNo,
            "website": website,
            "notes": notes,
            "vendorType": vendorType,
            "contactPersons": contactPersons[0].name === "" &&
                contactPersons[0].phone === "" &&
                contactPersons[0].email === "" &&
                contactPersons[0].role === "" ? [] : contactPersons,
            "bankDetails": bankName === "" && accountNumber === "" && accountName === "" && ifscCode === "" && branch === "" ? {} : {
                "bankName": bankName,
                "accountNumber": accountNumber,
                "accountHolderName": accountName,
                "ifscCode": ifscCode,
                "branch": branch,
                "swiftCode": swiftCode,
                "ibsRoutingCode": ibsRoutingCode
            }
        }
        try {
            setVendorLoading(true)
            const result = await dispatch(createVendor({ data: data })).unwrap();
            const vendor = result.response?.data || result.data || result;
            if (vendor && (vendor.id || vendor.vendorId)) {
                setCreatedVendor(vendor)
                setShowSuccessDialog(true)
            } else {
                navigate("/vendors")
            }
        } catch (error) {
            toast.error(error as string);
        } finally {
            setVendorLoading(false)
        }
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
        setCreatedVendor(null)
        setShowSuccessDialog(false)
    }

    return (
        <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <nav className="flex items-center gap-2 text-sm">
                        <button onClick={() => navigate("/vendors")} className="text-sm text-slate-500 hover:text-slate-900 font-medium cursor-pointer">
                            Vendors
                        </button>
                        <span className="text-300">/</span>
                        <h1 className="text-sm font-semibold text-slate-900">Create New Vendor</h1>
                    </nav>
                </div>
            </header>
            <div className=" overflow-y-auto">

                <div className=" flex-1  max-w-350 mx-auto w-full p-8 lg:p-12 pb-32">
                    <main className=" flex flex-col gap-4 py-4 md:gap-6 md:py-6 lg:px-6 px-4 max-w-400 mx-auto w-full">
                        <div className="mb-8 border-b pb-6">
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Create Vendor Profile</h1>
                            <p className="text-slate-500 mt-2">Register a new partner organization with complete contact and financial profiling.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-12">
                            {/* 1. ORGANIZATION PROFILE */}
                            <Card className="border-none shadow-none rounded-none border-b border-slate-100 pb-12">
                                <div className="flex items-center gap-3 mb-6">
                                    {/* <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                                <Building2 className="h-5 w-5 text-slate-400" />
                            </div> */}
                                    <div>
                                        <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Organization Profile</h3>
                                        <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Basic identity and locations</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-12 gap-6 ">
                                    <div className="col-span-8 space-y-2">
                                        <Label htmlFor="name"
                                            className="text-[10px] font-bold text-slate-500 uppercase tracking-widest"
                                        >
                                            Vendor Name *
                                        </Label>
                                        <Input id="name"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                            placeholder="Enter vendor name" className="h-11 rounded-xl shadow-sm border-slate-200"
                                        />
                                    </div>

                                    <div className="col-span-4 space-y-2">
                                        <Label
                                            className="text-[10px] font-bold text-slate-500 uppercase tracking-widest"
                                        >
                                            Region Type *
                                        </Label>
                                        <Select
                                            value={region}
                                            onValueChange={(val: VendorRegion) => setRegion(val)}
                                        >
                                            <SelectTrigger
                                                className="h-11 w-full rounded-xl shadow-sm border-slate-200">
                                                <div className="flex items-center gap-2">
                                                    <Globe
                                                        className="h-4 w-4 text-slate-400" />
                                                    <SelectValue />
                                                </div>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem
                                                    value="India">Domestic (India)</SelectItem>
                                                <SelectItem
                                                    value="International">
                                                    International</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="col-span-12 space-y-2">
                                        <Label htmlFor="address"
                                            className="text-[10px] font-bold text-slate-500 uppercase tracking-widest"
                                        >
                                            Registered Office Address
                                        </Label>
                                        <div className="relative">
                                            <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                            <Textarea id="address"
                                                value={address}
                                                onChange={(e) => setAddress(e.target.value)}
                                                placeholder="Full street address, city, and state..."
                                                className="min-h-22.5 rounded-xl pl-10 pt-2.5 shadow-sm border-slate-200"
                                            />
                                        </div>
                                    </div>

                                    <div className="col-span-4 space-y-2">
                                        <Label
                                            htmlFor="phone"
                                            className="text-[10px] font-bold text-slate-500 uppercase tracking-widest"
                                        >
                                            Primary Phone
                                        </Label>

                                        <div className="">
                                            <PhoneInput
                                                value={phone}
                                                onChange={(value) => {
                                                    setPhone(value)
                                                    setPhoneError("")
                                                }}
                                                placeholder="Enter phone number"
                                                className={cn("h-11 rounded-xl", phoneError && "ring-2 ring-red-500")}
                                            />
                                        </div>


                                        {phoneError && (
                                            <p className="text-sm text-red-500">{phoneError}</p>
                                        )}
                                    </div>

                                    <div className="col-span-4 space-y-2">
                                        <Label
                                            htmlFor="email"
                                            className="text-[10px] font-bold text-slate-500 uppercase tracking-widest"
                                        >
                                            Official Email
                                        </Label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            <Input
                                                id="email"
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="Enter email"
                                                className="h-11 rounded-xl pl-10 shadow-sm border-slate-200" />
                                        </div>
                                    </div>

                                    <div className="col-span-4 space-y-2">
                                        <Label htmlFor="gstNo" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">GST Number (Optional)</Label>
                                        <div className="relative">
                                            <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                            <Input
                                                id="gstNo"
                                                value={gstNo}
                                                onChange={(e) => setGstNo(e.target.value)}
                                                placeholder="22AAAAA0000A1Z5"
                                                className="h-11 rounded-xl pl-10 shadow-sm border-slate-200" />
                                        </div>
                                    </div>
                                    <div className="col-span-8 space-y-2">
                                        <Label htmlFor="name"
                                            className="text-[10px] font-bold text-slate-500 uppercase tracking-widest"
                                        >
                                            Website Name
                                        </Label>
                                        <Input id="name"
                                            value={website}
                                            onChange={(e) => setWebsite(e.target.value)}
                                            placeholder="Enter your website (e.g., www.example.com)"
                                            className="h-11 rounded-xl shadow-sm border-slate-200"
                                        />
                                    </div>

                                    <div className="col-span-4 space-y-2">
                                        <Label
                                            className="text-[10px] font-bold text-slate-500 uppercase tracking-widest"
                                        >
                                            Vendor Type
                                        </Label>
                                        <Input id="vendortype"
                                            value={vendorType}
                                            onChange={(e) => setVendorType(e.target.value)}

                                            placeholder="Enter vendor type" className="h-11 rounded-xl shadow-sm border-slate-200"
                                        />
                                    </div>
                                </div>
                            </Card>

                            {/* 2. CONTACT PERSONS */}
                            <Card className="border-none shadow-none rounded-none border-b border-slate-100 pb-12">
                                <section className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <h2 className="font-bold text-sm uppercase tracking-wider text-slate-900">Contact Persons</h2>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleAddContact}
                                            className="rounded-lg gap-2 bg-black text-white "
                                        >
                                            Add Contact
                                        </Button>
                                    </div>

                                    <div className="space-y-4">
                                        {contactPersons.map((cp, index) => (
                                            <div key={index} className="relative p-5 rounded-2xl border border-slate-200 bg-white grid grid-cols-1 md:grid-cols-4 gap-4">
                                                {index > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveContact(index)}
                                                        className="absolute -top-2 -right-2 bg-white border border-slate-200 p-1 rounded-full text-slate-400 hover:text-red-500 shadow-sm cursor-pointer"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                )}
                                                <div className="space-y-2">
                                                    <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                                        Full Name {cp.isPrimary && <span className="ml-2 text-[10px] bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">Primary</span>}
                                                    </Label>
                                                    <Input value={cp.name}
                                                        onChange={(e) => handleUpdateContact(index, "name", e.target.value)}
                                                        placeholder="Enter name" className="h-11 rounded-xl" />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Role</Label>
                                                    <Input value={cp.role}
                                                        onChange={(e) => handleUpdateContact(index, "role", e.target.value)}
                                                        placeholder="Enter role" className="h-11 rounded-xl" />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email</Label>
                                                    <Input type="email" value={cp.email}
                                                        onChange={(e) => handleUpdateContact(index, "email", e.target.value)}
                                                        placeholder="Enter email" className="h-11 rounded-xl" />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Phone</Label>
                                                    <PhoneInput value={cp.phone} onChange={(val) => handleUpdateContact(index, "phone", val)}
                                                        placeholder="Enter phone number" className="h-11 rounded-xl" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            </Card>

                            {/* 3. BANK DETAILS */}
                            <Card className="border-none shadow-none rounded-none border-b border-slate-100 pb-12">
                                <div className="flex items-center gap-3 mb-6">
                                    {/* <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                                <Hash className="h-5 w-5 text-slate-400" />
                            </div> */}
                                    <div>
                                        <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Bank Details</h3>
                                        <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Financial and remittance information</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-12 gap-6 ">
                                    <div className="col-span-12 space-y-2">
                                        <Label htmlFor="accountName" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Account Holder Name</Label>
                                        <Input id="accountName" value={accountName} onChange={(e) => setAccountName(e.target.value)} placeholder="Full name as per bank records" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                    </div>

                                    <div className="col-span-6 space-y-2">
                                        <Label htmlFor="bankName" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Bank Name</Label>
                                        <Input id="bankName" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="e.g. HDFC Bank, HSBC" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                    </div>

                                    <div className="col-span-6 space-y-2">
                                        <Label htmlFor="branch" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Branch </Label>
                                        <Input id="branch" value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="Enter branch name " className="h-11 rounded-xl shadow-sm border-slate-200" />
                                    </div>

                                    <div className="col-span-6 space-y-2">
                                        <Label htmlFor="accountNumber" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Account Number</Label>
                                        <Input id="accountNumber" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} placeholder="Enter account number" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                    </div>

                                    <div className="col-span-6 space-y-2">
                                        <Label htmlFor="ifscCode" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">IFSC / IBAN Code</Label>
                                        <Input id="ifscCode" value={ifscCode} onChange={(e) => setIfscCode(e.target.value)} placeholder="IFSC or IBAN Code" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                    </div>
                                    <div className="col-span-6 space-y-2">
                                        <Label htmlFor="swiftCode" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest"> SWIFT Code</Label>
                                        <Input id="swiftCode" value={swiftCode} onChange={(e) => setSwiftCode(e.target.value)} placeholder="Enter swift code" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                    </div>
                                    <div className="col-span-6 space-y-2">
                                        <Label htmlFor="ibsRoutingCode" className="text-[10px] font-bold text-slate-500 uppercase tracking-widest"> IBS / Routing code</Label>
                                        <Input id="ibsRoutingCode" value={ibsRoutingCode} onChange={(e) => setIbsCode(e.target.value)} placeholder="Enter IBS / Routing code" className="h-11 rounded-xl shadow-sm border-slate-200" />
                                    </div>

                                </div>
                            </Card>

                            {/* 4. INTERNAL NOTES */}
                            <Card className="border-none shadow-none rounded-none">
                                <div className="flex items-center gap-3 mb-6">
                                    {/* <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                                <FileText className="h-5 w-5 text-slate-400" />
                            </div> */}
                                    <div>
                                        <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Strategic Notes</h3>
                                        <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Internal history and context</p>
                                    </div>
                                </div>
                                <div className="">
                                    <Textarea
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        placeholder="Add context about partnership history, project preferences, or risk assessments..."
                                        className="min-h-30 rounded-xl shadow-sm border-slate-200 p-4 leading-relaxed"
                                    />
                                </div>
                            </Card>

                            <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
                                <Button
                                    type="button"
                                    variant="outline"
                                    // disabled={vendorLoading}
                                    onClick={() => navigate("/vendors")} className="h-11 rounded-xl font-bold">
                                    Cancel Setup
                                </Button>
                                <Button
                                    type="submit"
                                    className="h-11 px-8 rounded-xl font-bold shadow-lg shadow-slate-900/20 bg-slate-900 text-white hover:bg-slate-800 transition-all"
                                    disabled={vendorLoading}
                                >
                                    {vendorLoading ?

                                        <>
                                            <Loader2 />Registering...
                                        </> : "Register Vendor"
                                    }
                                </Button>
                            </div>
                        </form>
                    </main>
                </div>
            </div>
            {createdVendor && (
                <CreationSuccessDialog
                    open={showSuccessDialog}
                    onOpenChange={setShowSuccessDialog}
                    title="Vendor Registered!"
                    message={`"${createdVendor.name}" has been successfully added to your network.`}
                    details={[
                        { label: "Vendor Name", value: createdVendor.name },
                        { label: "Region", value: createdVendor.region },
                        { label: "Vendor ID", value: createdVendor.vendorId || createdVendor.id, isMono: true },
                        { label: "Email", value: createdVendor.email || "N/A" }
                    ]}
                    onViewDetails={() => {
                        setShowSuccessDialog(false)
                        navigate(`/vendors/${createdVendor.id}`)
                    }}
                    onBackToList={() => {
                        setShowSuccessDialog(false)
                        navigate("/vendors")
                    }}
                    onClose={resetForm}
                />
            )}
        </SidebarInset>
    )
}
