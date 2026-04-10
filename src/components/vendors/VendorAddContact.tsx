
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "../ui/label"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import { PhoneInput } from "../common/PhoneInput"
import { useEffect, useState } from "react"
import { useAppDispatch } from "@/store/hooks"
import { addContact } from "@/store/slices/vendorslice"
import { toast } from "sonner"

interface ContactProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    vendor_id: string

}
const VendorAddContact = ({ isOpen, onOpenChange, vendor_id }: ContactProps) => {
    const dispatch = useAppDispatch();
    const [name, setName] = useState("")
    const [role, setRole] = useState("")
    const [phone, setPhone] = useState("")
    const [email, setEmail] = useState("")
    const [phoneError, setPhoneError] = useState("")
    const [emailError, setEmailError] = useState("")
    const [loading, setLoading] = useState(false);

    const isValidPhoneNumber = (phone: string) => {
        const regex = /^\+[1-9]\d{1,14}$/;
        return regex.test(phone);
    }

    const isValidEmail = (email: string) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }
    const handleClearFields = () => {
        setPhone("")
        setPhoneError("")
        setEmail("")
        setEmailError("")
        setName("")
        setRole("")
    }

    useEffect(() => {
        if (isOpen) {
            handleClearFields();
        }
    }, [isOpen]);

    const handleAddContact = async () => {
        if (!phone.trim() && !name.trim() && !role.trim() && !email.trim()) {
            onOpenChange(false)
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
            "name": name,
            "phone": phone,
            "email": email,
            "role": role
        }
        try {
            setLoading(true)
            await dispatch(addContact({ data: payload, vendor_id: vendor_id })).unwrap();
            onOpenChange(false)
            toast.success("Successfully created contact person")
        } catch (error) {
            toast.error(error as string)
        } finally {
            setLoading(false)
        }

    }
    return (
        <div>
            <Dialog open={isOpen} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-md border-none shadow-2xl rounded-3xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">Add Representative</DialogTitle></DialogHeader>
                    <div className="grid gap-5 py-4">
                        <div className="grid gap-2"><Label className="text-[10px] font-black uppercase text-slate-400">Full Name</Label>
                            <Input placeholder="Enter name"
                                className="h-11 rounded-xl"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        <div className="grid gap-2"><Label className="text-[10px] font-black uppercase text-slate-400">Role</Label>
                            <Input
                                placeholder="Enter role e.g. Director"
                                className="h-11 rounded-xl"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                            />
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                            <div className="grid gap-2"><Label className="text-[10px] font-black uppercase text-slate-400">Email</Label>
                                <Input
                                    placeholder="Enter email"
                                    className="h-11 rounded-xl"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value)
                                        setEmailError("")
                                    }}
                                />
                                {emailError && (
                                    <p className="text-xs text-red-500">*{emailError}</p>
                                )}
                            </div>
                            <div className="grid gap-2"><Label className="text-[10px] font-black uppercase text-slate-400">Phone</Label>
                                <PhoneInput
                                    placeholder="Enter phone number"
                                    className="h-11 rounded-xl"
                                    value={phone}
                                    onChange={(val) => {
                                        setPhone(val)
                                        setPhoneError("")
                                    }}
                                />
                                {phoneError && (
                                    <p className="text-xs text-red-500">*{phoneError}</p>
                                )}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            className="bg-slate-900 rounded-xl px-8 text-white"
                            disabled={loading}
                            onClick={handleAddContact}
                        >
                            Save Contact
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default VendorAddContact