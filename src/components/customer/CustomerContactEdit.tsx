import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useAppDispatch } from "@/store/hooks"
import { editCustomerContact } from "@/store/slices/customerSlice"
import { toast } from "sonner"

interface CustomerContactEditProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    customer_id: number
    data?: {
        id: number;
        name: string;
        role: string;
        email: string;
        phone: string;
    }
}

const CustomerContactEdit = ({ isOpen, onOpenChange, customer_id, data }: CustomerContactEditProps) => {
    const dispatch = useAppDispatch()
    const [name, setName] = useState("")
    const [role, setRole] = useState("")
    const [email, setEmail] = useState("")
    const [phone, setPhone] = useState("")
    const [phoneError, setPhoneError] = useState("")
    const [emailError, setEmailError] = useState("")
    const [loading, setLoading] = useState(false)

    const isValidPhone = (v: string) => /^\+[1-9]\d{1,14}$/.test(v)
    const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

    useEffect(() => {
        if (isOpen && data) {
            setName(data.name || "")
            setRole(data.role || "")
            setEmail(data.email || "")
            setPhone(data.phone || "")
            setPhoneError("")
            setEmailError("")
        }
    }, [isOpen, data])

    const handleSave = async () => {
        // Backend handles specific field validation
        const currentlyEmpty = !name.trim() && !role.trim() && !email.trim() && !phone.trim()
        if (currentlyEmpty) {
            toast.error("Form is empty", {
                description: "Please fill in the contact details before saving.",
            })
            return
        }

        if (phone && !isValidPhone(phone)) {
            setPhoneError("Invalid phone number (e.g. +911234567890)")
            return
        }
        if (email && !isValidEmail(email)) {
            setEmailError("Invalid email format")
            return
        }

        try {
            setLoading(true)
            await dispatch(
                editCustomerContact({
                    customerId: customer_id,
                    contactId: data!.id,
                    data: { name, role, email, phone },
                })
            ).unwrap()
            onOpenChange(false)
            toast.success("Contact updated successfully")
        } catch (error) {
            toast.error(error as string)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md border-none shadow-2xl rounded-3xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold">Edit Representative</DialogTitle>
                </DialogHeader>

                <div className="grid gap-5 py-4">
                    <div className="grid gap-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Full Name</Label>
                        <Input
                            placeholder="Enter name"
                            className="h-11 rounded-xl"
                            value={name}
                            onChange={e => setName(e.target.value)}
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Role</Label>
                        <Input
                            placeholder="e.g. Director, CEO"
                            className="h-11 rounded-xl"
                            value={role}
                            onChange={e => setRole(e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label className="text-[10px] font-black uppercase text-slate-400">Email</Label>
                            <Input
                                placeholder="email@example.com"
                                className="h-11 rounded-xl"
                                value={email}
                                onChange={e => {
                                    setEmail(e.target.value)
                                    setEmailError("")
                                }}
                            />
                            {emailError && <p className="text-xs text-red-500">*{emailError}</p>}
                        </div>
                        <div className="grid gap-2">
                            <Label className="text-[10px] font-black uppercase text-slate-400">Phone</Label>
                            <Input
                                placeholder="+91..."
                                className="h-11 rounded-xl"
                                value={phone}
                                onChange={e => {
                                    setPhone(e.target.value)
                                    setPhoneError("")
                                }}
                            />
                            {phoneError && <p className="text-xs text-red-500">*{phoneError}</p>}
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="ghost" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        className="bg-slate-900 rounded-xl px-8 text-white min-w-[120px]"
                        disabled={loading}
                        onClick={handleSave}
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
    )
}

export default CustomerContactEdit
