
import { Button } from "@/components/ui/button"
import { Camera, Loader2, Edit, Trash2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { toast } from "sonner"
import { useAppDispatch } from "@/store/hooks"
import { editCustomer, deleteCustomerLogo, type Customer } from "@/store/slices/customerSlice"

interface CustomerEditMainProps {
    data: Customer
    isOpen?: boolean
    onOpenChange?: (open: boolean) => void
}

const CustomerEditMain = ({ data, isOpen: controlledOpen, onOpenChange: controlledOnOpenChange }: CustomerEditMainProps) => {
    const [internalOpen, setInternalOpen] = useState(false)
    const isControlled = controlledOpen !== undefined
    const isOpen = isControlled ? controlledOpen! : internalOpen
    const setIsOpen = (val: boolean) => isControlled ? controlledOnOpenChange?.(val) : setInternalOpen(val)
    const dispatch = useAppDispatch()
    const [loading, setLoading] = useState(false)

    // Logo state
    const [logoFile, setLogoFile] = useState<File | null>(null)
    const [logoPreview, setLogoPreview] = useState<string>("")
    const logoInputRef = useRef<HTMLInputElement>(null)

    // Field state
    const [orgName, setOrgName] = useState("")
    const [type, setType] = useState("")
    const [shortWord, setShortWord] = useState("")
    const [website, setWebsite] = useState("")
    const [addressLine1, setAddressLine1] = useState("")
    const [addressLine2, setAddressLine2] = useState("")
    const [city, setCity] = useState("")
    const [state, setState] = useState("")
    const [pincode, setPincode] = useState("")

    // Error state
    const [orgNameError, setOrgNameError] = useState("")
    const [typeError, setTypeError] = useState("")

    const populate = () => {
        setOrgName(data.orgName || "")
        setType(data.type || "")
        setShortWord(data.shortWord || "")
        setWebsite(data.website || "")
        setAddressLine1(data.addressLine1 || "")
        setAddressLine2(data.addressLine2 || "")
        setCity(data.city || "")
        setState(data.state || "")
        setPincode(data.pincode || "")
        setLogoFile(null)
        setLogoPreview(data.logo || "")
        setOrgNameError("")
        setTypeError("")
    }

    useEffect(() => {
        if (data) populate()
    }, [isOpen, data])

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        setLogoFile(file)
        setLogoPreview(URL.createObjectURL(file))
    }

    const [logoDeleting, setLogoDeleting] = useState(false)

    const handleRemoveLogo = async (e: React.MouseEvent) => {
        e.stopPropagation()
        if (!data.logo && !logoFile) return

        try {
            setLogoDeleting(true)
            if (data.logo) {
                await dispatch(deleteCustomerLogo(data.id)).unwrap()
            }
            // Clear local states regardless of API call
            setLogoFile(null)
            setLogoPreview("")
            toast.success("Logo removed successfully")
        } catch (error) {
            toast.error(error as string)
        } finally {
            setLogoDeleting(false)
        }
    }

  const handleSave = async () => {
  if (!orgName.trim()) {
    setOrgNameError("Organisation name cannot be empty")
    return
  }
  if (!type.trim()) {
    setTypeError("Customer type cannot be empty")
    return
  }

  const payloadData = {
    orgName,
    type,
    shortWord,
    website,
    addressLine1,
    addressLine2,
    city,
    state,
    pincode,
  }

  const fd = new FormData()
  fd.append("data", JSON.stringify(payloadData))
  if (logoFile) {
    fd.append("logo", logoFile)
  }

  try {
    setLoading(true)
    await dispatch(editCustomer({ id: data.id, data: fd })).unwrap()
    setIsOpen(false)
    toast.success("Customer updated successfully")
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
                <DropdownMenuContent side="right" align="end" className="w-36 shadow-xl border-slate-100 rounded-xl">
                    <DropdownMenuItem
                        onClick={() => {
                            populate()
                            setIsOpen(true)
                        }}
                        className="cursor-pointer text-xs font-bold text-slate-700"
                    >
                        Edit Details
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu> */}
            <Button
                variant="outline"
                size="sm"
                onClick={() => {
                    populate()
                    setIsOpen(true)
                }}
                className="h-9 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 transition-all"
            >
                <Edit className="h-3.5 w-3.5" /> Edit Details
            </Button>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="sm:max-w-lg border-none shadow-2xl rounded-3xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">Edit Customer Details</DialogTitle>
                    </DialogHeader>

                    <div className="grid gap-4 py-2">

                        {/* ── Logo + Org Name row ─────────────────────────── */}
                        <div className="flex items-center gap-5">
                            {/* Logo upload */}
                            <div className="relative shrink-0 group">
                                <Avatar className="h-20 w-20 rounded-2xl border border-slate-200 shadow-sm cursor-pointer" onClick={() => logoInputRef.current?.click()}>
                                    <AvatarImage src={logoPreview} className="object-cover" />
                                    <AvatarFallback className="bg-slate-100 text-slate-400 text-2xl font-semibold rounded-2xl">
                                        {orgName?.charAt(0) || "?"}
                                    </AvatarFallback>
                                </Avatar>
                                {/* camera overlay */}
                                <div
                                    onClick={() => logoInputRef.current?.click()}
                                    className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                >
                                    <Camera className="h-5 w-5 text-white" />
                                </div>
                                <input
                                    ref={logoInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleLogoChange}
                                />
                                {/* Remove Logo Trash Icon */}
                                {logoPreview && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveLogo}
                                        disabled={logoDeleting}
                                        className="absolute -top-2 -right-2 bg-white border border-slate-200 text-slate-400 hover:text-red-500 hover:bg-slate-50 p-1.5 rounded-full shadow-md z-10 transition-colors disabled:opacity-50"
                                    >
                                        {logoDeleting ? <Loader2 className="h-3 w-3 animate-spin"/> : <Trash2 className="h-3 w-3" />}
                                    </button>
                                )}
                            </div>

                            {/* Org Name + Short Word */}
                            <div className="flex-1 grid grid-cols-2 gap-3">
                                <div className="space-y-1 col-span-2">
                                    <Label className="text-[10px] uppercase font-bold text-slate-500">
                                        Organisation Name *
                                    </Label>
                                    <Input
                                        value={orgName}
                                        onChange={e => {
                                            setOrgName(e.target.value)
                                            setOrgNameError("")
                                        }}
                                        className="h-10 rounded-xl"
                                        placeholder="Enter organisation name"
                                    />
                                    {orgNameError && <p className="text-xs text-red-500">*{orgNameError}</p>}
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Short Word</Label>
                                    <Input
                                        value={shortWord}
                                        onChange={e => setShortWord(e.target.value)}
                                        className="h-10 rounded-xl"
                                        placeholder="e.g. TSL"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Company Type *</Label>
                                    <Input
                                        value={type}
                                        onChange={e => {
                                            setType(e.target.value)
                                            setTypeError("")
                                        }}
                                        className="h-10 rounded-xl"
                                        placeholder="e.g. Private Limited"
                                    />
                                    {typeError && <p className="text-xs text-red-500">*{typeError}</p>}
                                </div>
                            </div>
                        </div>

                        {/* ── Website ─────────────────────────────────────── */}
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Website</Label>
                            <Input
                                value={website}
                                onChange={e => setWebsite(e.target.value)}
                                className="h-10 rounded-xl"
                                placeholder="https://example.com"
                            />
                        </div>

                        {/* ── Address Line 1 ──────────────────────────────── */}
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Address Line 1</Label>
                            <Input
                                value={addressLine1}
                                onChange={e => setAddressLine1(e.target.value)}
                                className="h-10 rounded-xl"
                                placeholder="Street / Building"
                            />
                        </div>

                        {/* ── Address Line 2 ──────────────────────────────── */}
                        <div className="space-y-1">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Address Line 2</Label>
                            <Input
                                value={addressLine2}
                                onChange={e => setAddressLine2(e.target.value)}
                                className="h-10 rounded-xl"
                                placeholder="Suburb / Area (optional)"
                            />
                        </div>

                        {/* ── City + State + Pincode ──────────────────────── */}
                        <div className="grid grid-cols-3 gap-3">
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">City</Label>
                                <Input
                                    value={city}
                                    onChange={e => setCity(e.target.value)}
                                    className="h-10 rounded-xl"
                                    placeholder="City"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">State</Label>
                                <Input
                                    value={state}
                                    onChange={e => setState(e.target.value)}
                                    className="h-10 rounded-xl"
                                    placeholder="State"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-[10px] uppercase font-bold text-slate-500">Pincode</Label>
                                <Input
                                    value={pincode}
                                    onChange={e => setPincode(e.target.value)}
                                    className="h-10 rounded-xl"
                                    placeholder="000000"
                                />
                            </div>
                        </div>

                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={loading}
                            className="bg-slate-900 rounded-xl px-8 text-white min-w-30"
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

export default CustomerEditMain
