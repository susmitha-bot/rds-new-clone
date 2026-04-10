import { Button } from "../ui/button"
import { Edit } from "lucide-react"
import { useEffect, useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { PhoneInput } from "../common/PhoneInput"
import type { Vendor, VendorRegion } from "./vendor-types"
import { toast } from "sonner"
import { useAppDispatch } from "@/store/hooks"
import { editVendor } from "@/store/slices/vendorslice"
interface vendorEditMainProps {
    data: Vendor
}


const VendorEditMain = ({ data }: vendorEditMainProps) => {
    const [isEditMainDetailsOpen, setIsEditMainDetailsOpen] = useState(false)
    const dispatch = useAppDispatch();
    const [loading, setLoading] = useState(false)
    const [vendorname, setVendorname] = useState("");
    const [vendornameError, setVendorNameError] = useState("")
    const [regionError, setRegionError] = useState("")
    const [phoneError, setPhoneError] = useState("")
    const [emailError, setEmailError] = useState("")
    const [regiontype, setRegionType] = useState("");
    const [address, setAdress] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [gst, setGst] = useState("");
    const [website, setwebsite] = useState("");
    const [vendortype, setVendorType] = useState("")
    useEffect(() => {
        if (data) {
            setVendorname(data.name || "")
            setRegionType(
                data.region
                    ? data.region.charAt(0).toUpperCase() + data.region.slice(1).toLowerCase()
                    : ""
            );
            setAdress(data.address || "")
            setPhone(data.phone || "")
            setEmail(data.email || "")
            setGst(data.gstNo || "")
            setwebsite(data.website || "")
            setVendorType(data.vendorType || "")
        }
    }, [isEditMainDetailsOpen, data])

    const openMainDetailsEdit = () => {
        setIsEditMainDetailsOpen(true)
    }
    const handleClear = () => {
        setVendorname(data.name || "")
        setRegionType(
            data.region
                ? data.region.charAt(0).toUpperCase() + data.region.slice(1).toLowerCase()
                : ""
        );
        setAdress(data.address || "")
        setPhone(data.phone || "")
        setEmail(data.email || "")
        setGst(data.gstNo || "")
        setwebsite(data.website || "")
        setVendorType(data.vendorType || "")
        setVendorNameError("")
        setRegionError("")
        setPhoneError("")
        setEmailError("")
    }

    const isValidPhoneNumber = (phone: string) => {
        const regex = /^\+[1-9]\d{1,14}$/;
        return regex.test(phone);
    }
    const isValidEmail = (email: string) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    const saveMainDetails = async () => {
        if (!vendorname.trim()) {
            setVendorNameError("Vendor name cannot be empty");
            return;
        }
        if (!regiontype.trim()) {
            setRegionError("Region cannot be empty")
            return;
        }
        if (phone && !isValidPhoneNumber(phone)) {
            setPhoneError("Enter a valid phone number with country code (e.g., +91 9876543210)");
            return;
        }
        if (email && !isValidEmail(email)) {
            setEmailError("Invalid email format")
            return;
        }
        const payload = {
            "name": vendorname,
            "region": regiontype,
            "address": address,
            "phone": phone,
            "email": email,
            "gstNo": gst,
            "website": website,
            "vendorType": vendortype

        }
        try {
            setLoading(true)
            await dispatch(editVendor({ data: payload, vendor_id: data?.id, type: "basic_info" })).unwrap();
            setIsEditMainDetailsOpen(false)
            toast.success("Vendor updated successfully")
        } catch (error) {
            toast.error(error as string)

        } finally {
            setLoading(false)
        }

    }
    return (
        <div>
            {/* <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-slate-900">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 shadow-xl border-slate-100 rounded-xl">
                    <DropdownMenuItem onClick={() => {
                        openMainDetailsEdit()
                        handleClear()
                    }} className="cursor-pointer text-xs font-bold text-slate-700">
                        Edit Details
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu> */}
            <Button
                variant="outline"
                size="sm"
                onClick={() => {
                    openMainDetailsEdit()
                    handleClear()
                }}
                className="h-9 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 transition-all"
            >
                <Edit className="h-3.5 w-3.5" /> Edit Details
            </Button>
            <Dialog open={isEditMainDetailsOpen} onOpenChange={setIsEditMainDetailsOpen}>
                <DialogContent className="sm:max-w-xl border-none shadow-2xl rounded-3xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">Edit Main Details
                        </DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">Vendor Name *</Label>
                                <Input value={vendorname || ""}
                                    onChange={e => {
                                        setVendorname(e.target.value)
                                        setVendorNameError("")
                                    }}
                                    className="h-11 rounded-xl"
                                    required
                                    placeholder="Enter vendor name"
                                />
                                {vendornameError && (
                                    <p className="text-xs text-red-500">*{vendornameError}</p>
                                )}
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">Vendor Type </Label>
                                <Input value={vendortype || ""}
                                    placeholder="Enter vendor type"
                                    onChange={e => setVendorType(e.target.value)}
                                    className="h-11 rounded-xl"
                                    required
                                />

                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Region Type *</Label>
                            <Select
                                value={regiontype}
                                onValueChange={(val: VendorRegion) => {
                                    setRegionType(val)
                                    setRegionError("")
                                }}
                            >
                                <SelectTrigger className="h-11 w-full shadow-sm border-slate-200">

                                    <SelectValue placeholder="Select Region" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="India">Domestic (India)</SelectItem>
                                    <SelectItem value="International">International</SelectItem>
                                </SelectContent>
                            </Select>
                            {regionError && (
                                <p className="text-xs text-red-500">*{regionError}</p>
                            )}

                        </div>
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Registered Address</Label>
                            <Textarea value={address || ""} onChange={e => setAdress(e.target.value)}
                                placeholder="Enter address"
                                className="min-h-15 rounded-xl resize-none" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">Primary Phone</Label>
                                <PhoneInput
                                    value={phone || ""}
                                    placeholder="Enter phone number"
                                    onChange={val => {
                                        setPhone(val)
                                        setPhoneError("")
                                    }}
                                    className="h-11 rounded-xl" />
                                {phoneError && (
                                    <p className="text-xs text-red-500">*{phoneError}</p>
                                )}
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">Official Email</Label>
                                <Input type="email"
                                    value={email || ""}
                                    placeholder="Enter email"
                                    onChange={e => {
                                        setEmail(e.target.value)
                                        setEmailError("")
                                    }}
                                    className="h-11 rounded-xl" />

                                {emailError && (
                                    <p className="text-xs text-red-500">*{emailError}</p>
                                )}
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">GST Number</Label>
                                <Input value={gst || ""}
                                    placeholder="Enter GST number" onChange={e => setGst(e.target.value)} className="h-11 rounded-xl" />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">Website Name</Label>
                                <Input value={website || ""}
                                    placeholder="Ener website name" onChange={e => setwebsite(e.target.value)} className="h-11 rounded-xl" />
                            </div>
                        </div>
                    </div>
                    <DialogFooter><Button variant="ghost" onClick={() => setIsEditMainDetailsOpen(false)}>Cancel</Button>
                        <Button
                            onClick={saveMainDetails}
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

export default VendorEditMain