import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Mail, Phone, User, Globe, Building2, FileText, Camera, MapPin, Hash } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import type { ContactPerson, Vendor, VendorRegion, VendorStatus } from "./vendor-types";

interface VendorDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (vendor: Vendor) => void;
    editingVendor: Vendor | null;
}

export function VendorDialog({ open, onOpenChange, onSave, editingVendor }: VendorDialogProps) {
    const [name, setName] = useState("");
    const [region, setRegion] = useState<VendorRegion>("India");
    const [status, setStatus] = useState<VendorStatus>("active");
    const [address, setAddress] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [gstNo, setGstNo] = useState("");
    const [website, setWebsite] = useState("");
    const [notes, setNotes] = useState("");
    const [contactPersons, setContactPersons] = useState<ContactPerson[]>([]);

    // Bank Details State
    const [accountHolderName, setAccountHolderName] = useState("");
    const [bankName, setBankName] = useState("");
    const [accountNumber, setAccountNumber] = useState("");
    const [ifscCode, setIfscCode] = useState("");
    const [branch, setBranch] = useState("");
    const [swiftCode, setSwiftCode] = useState("");
    const [ibsRoutingCode, setIbsRoutingCode] = useState("");

    useEffect(() => {
        if (editingVendor) {
            setName(editingVendor.name);
            setRegion(editingVendor.region);
            setStatus(editingVendor.status);
            setAddress(editingVendor.address || "");
            setPhone(editingVendor.phone || "");
            setEmail(editingVendor.email || "");
            setGstNo(editingVendor.gstNo || "");
            setWebsite(editingVendor.website || "");
            setNotes(editingVendor.notes || "");
            setContactPersons(editingVendor.contactPersons || []);

            // Set Bank Details
            setAccountHolderName(editingVendor.bankDetails?.accountHolderName || "");
            setBankName(editingVendor.bankDetails?.bankName || "");
            setAccountNumber(editingVendor.bankDetails?.accountNumber || "");
            setIfscCode(editingVendor.bankDetails?.ifscCode || "");
            setBranch(editingVendor.bankDetails?.branch || "");
            setSwiftCode(editingVendor.bankDetails?.swiftCode || "");
            setIbsRoutingCode(editingVendor.bankDetails?.ibsRoutingCode || "");
        } else {
            setName("");
            setRegion("India");
            setStatus("active");
            setAddress("");
            setPhone("");
            setEmail("");
            setGstNo("");
            setWebsite("");
            setNotes("");
            setContactPersons([{ name: "", phone: "", email: "", role: "", isPrimary: true }]);
            setAccountHolderName("");
            setBankName("");
            setAccountNumber("");
            setIfscCode("");
            setBranch("");
            setSwiftCode("");
            setIbsRoutingCode("");
        }
    }, [editingVendor, open]);

    const handleAddContact = () => {
        setContactPersons([...contactPersons, { name: "", phone: "", email: "", role: "", isPrimary: false }]);
    };

    const handleRemoveContact = (index: number) => {
        setContactPersons(contactPersons.filter((_, i) => i !== index));
    };

    const handleUpdateContact = (index: number, field: keyof ContactPerson, value: any) => {
        const updated = [...contactPersons];
        if (field === "isPrimary" && value === true) {
            // Unset other primary contacts
            updated.forEach((cp, i) => {
                if (i !== index) cp.isPrimary = false;
            });
        }
        updated[index] = { ...updated[index], [field]: value };
        setContactPersons(updated);
    };

    // Simulated image upload - just sets a random avatar URL
    const handleImageUpload = (index: number) => {
        const updated = [...contactPersons];
        updated[index] = {
            ...updated[index],
            avatar: `https://i.pravatar.cc/150?u=${Math.random()}`
        };
        setContactPersons(updated);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const vendor: Vendor = {
            id: editingVendor?.id || `V-${Math.floor(1000 + Math.random() * 9000)}`,
            name,
            region,
            status,
            address,
            phone,
            email,
            gstNo,
            website,
            notes,
            contactPersons: contactPersons.filter(cp => cp.name),
            bankDetails: {
                accountHolderName,
                bankName,
                accountNumber,
                ifscCode,
                branch,
                swiftCode,
                ibsRoutingCode
            }
        };
        onSave(vendor);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[850px] max-h-[95vh] overflow-hidden p-0 flex flex-col shadow-2xl border-none">
                <DialogHeader className="px-8 pt-8 pb-6 border-b bg-muted/30">
                    <DialogTitle className="text-2xl font-bold tracking-tight text-foreground/90">
                        {editingVendor ? "Edit Vendor Profile" : "Create New Vendor"}
                    </DialogTitle>
                    <DialogDescription className="text-muted-foreground text-sm mt-1">
                        Professional partner organization management with detailed contact profiling.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto bg-background/50">
                    <div className="p-8 space-y-12">
                        {/* 1. ORGANIZATION PROFILE */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                                    <Building2 className="h-5 w-5 text-slate-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-base text-slate-900">Organization Profile</h3>
                                    <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Basic identity and locations</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-12 gap-6">
                                <div className="col-span-8 space-y-2">
                                    <Label htmlFor="name" className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wide">Vendor Name</Label>
                                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Acme International Solutions" className="h-11 shadow-sm border-muted-foreground/20" />
                                </div>

                                <div className="col-span-4 space-y-2">
                                    <Label className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wide">Region Type</Label>
                                    <Select value={region} onValueChange={(val: VendorRegion) => setRegion(val)}>
                                        <SelectTrigger className="h-11 w-full shadow-sm border-muted-foreground/20">
                                            <div className="flex items-center gap-2">
                                                <Globe className="h-4 w-4 text-muted-foreground/60" />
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
                                    <Label htmlFor="address" className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wide">Registered Office Address</Label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground/40" />
                                        <Textarea id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full street address, city, and state..." className="min-h-[90px] pl-10 pt-2.5 shadow-sm border-muted-foreground/20" />
                                    </div>
                                </div>

                                <div className="col-span-4 space-y-2">
                                    <Label htmlFor="phone" className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wide">Primary Phone</Label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
                                        <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 00000 00000" className="h-11 pl-10 shadow-sm border-muted-foreground/20" />
                                    </div>
                                </div>

                                <div className="col-span-4 space-y-2">
                                    <Label htmlFor="email" className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wide">Official Email</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
                                        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="office@vendor.com" className="h-11 pl-10 shadow-sm border-muted-foreground/20" />
                                    </div>
                                </div>

                                <div className="col-span-4 space-y-2">
                                    <Label htmlFor="gstNo" className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wide">GST Number (Optional)</Label>
                                    <div className="relative">
                                        <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
                                        <Input id="gstNo" value={gstNo} onChange={(e) => setGstNo(e.target.value)} placeholder="22AAAAA0000A1Z5" className="h-11 pl-10 shadow-sm border-muted-foreground/20" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 2. CONTACT PERSONS */}
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                                        <User className="h-5 w-5 text-slate-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-base text-slate-900">Contact Persons</h3>
                                        <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Individual stakeholder profiles</p>
                                    </div>
                                </div>
                                <Button type="button" variant="outline" size="sm" onClick={handleAddContact} className="h-9 font-bold px-4 gap-2 border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 transition-colors">
                                    <Plus className="h-4 w-4" />
                                    Add Contact
                                </Button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {contactPersons.map((cp, index) => (
                                    <Card key={index} className="relative group overflow-hidden border-muted-foreground/10 hover:border-primary/30 transition-all hover:shadow-md bg-white">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7 absolute top-2 right-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full z-10 opacity-60 group-hover:opacity-100"
                                            onClick={() => handleRemoveContact(index)}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>

                                        <CardContent className="p-5">
                                            <div className="flex gap-4">
                                                <div className="flex flex-col items-center gap-2">
                                                    <div className="relative group/avatar cursor-pointer" onClick={() => handleImageUpload(index)}>
                                                        <Avatar className="h-14 w-14 border-2 border-muted/50 shadow-sm">
                                                            <AvatarImage src={cp.avatar} />
                                                            <AvatarFallback className="bg-muted text-muted-foreground font-bold text-lg">
                                                                {cp.name ? cp.name.charAt(0).toUpperCase() : <User className="h-6 w-6" />}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity">
                                                            <Camera className="h-4 w-4 text-white" />
                                                        </div>
                                                    </div>
                                                    <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-tight">Photo</span>
                                                </div>

                                                <div className="flex-1 space-y-3 pt-1">
                                                    <div className="space-y-1">
                                                        <Input
                                                            value={cp.name}
                                                            onChange={(e) => handleUpdateContact(index, "name", e.target.value)}
                                                            className="h-8 border-none bg-transparent p-0 text-sm font-bold focus-visible:ring-0 placeholder:text-muted-foreground/40"
                                                            placeholder="Contact Name"
                                                        />
                                                        <div className="h-0.5 w-full bg-muted/30 group-focus-within:bg-primary/30 transition-colors rounded-full" />
                                                    </div>

                                                    <div className="grid grid-cols-1 gap-2">
                                                        <div className="flex items-center gap-2">
                                                            <User className="h-3 w-3 text-muted-foreground/60" />
                                                            <Input
                                                                value={cp.role}
                                                                onChange={(e) => handleUpdateContact(index, "role", e.target.value)}
                                                                className="h-7 border-none bg-transparent p-0 text-xs focus-visible:ring-0"
                                                                placeholder="Position (e.g. Director)"
                                                            />
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Phone className="h-3 w-3 text-muted-foreground/60" />
                                                            <Input
                                                                value={cp.phone}
                                                                onChange={(e) => handleUpdateContact(index, "phone", e.target.value)}
                                                                className="h-7 border-none bg-transparent p-0 text-xs focus-visible:ring-0"
                                                                placeholder="Mobile number"
                                                            />
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Mail className="h-3 w-3 text-muted-foreground/60" />
                                                            <Input
                                                                value={cp.email}
                                                                onChange={(e) => handleUpdateContact(index, "email", e.target.value)}
                                                                className="h-7 border-none bg-transparent p-0 text-xs focus-visible:ring-0"
                                                                placeholder="Email address"
                                                            />
                                                        </div>
                                                        <div className="flex items-center justify-between pt-2 border-t border-slate-50 mt-1">
                                                            <Label className="text-[10px] uppercase font-bold text-slate-400">Primary Contact</Label>
                                                            <Switch
                                                                checked={cp.isPrimary}
                                                                onCheckedChange={(val) => handleUpdateContact(index, "isPrimary", val)}
                                                                className="scale-75 origin-right"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>

                        {/* 3. BANK DETAILS */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                                    <Hash className="h-5 w-5 text-slate-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-base text-slate-900">Bank Details</h3>
                                    <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Financial and remittance information</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-12 gap-6">
                                <div className="col-span-12 space-y-2">
                                    <Label htmlFor="accountName" className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wide">Account Holder Name</Label>
                                    <Input id="accountName" value={accountHolderName} onChange={(e) => setAccountHolderName(e.target.value)} placeholder="Full name as per bank records" className="h-11 shadow-sm border-muted-foreground/20" />
                                </div>

                                <div className="col-span-6 space-y-2">
                                    <Label htmlFor="bankName" className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wide">Bank Name</Label>
                                    <Input id="bankName" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="e.g. HDFC Bank, HSBC" className="h-11 shadow-sm border-muted-foreground/20" />
                                </div>

                                <div className="col-span-6 space-y-2">
                                    <Label htmlFor="branch" className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wide">Branch / SWIFT</Label>
                                    <Input id="branch" value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="Branch name or SWIFT code" className="h-11 shadow-sm border-muted-foreground/20" />
                                </div>

                                <div className="col-span-6 space-y-2">
                                    <Label htmlFor="accountNumber" className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wide">Account Number</Label>
                                    <Input id="accountNumber" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} placeholder="Enter account number" className="h-11 shadow-sm border-muted-foreground/20" />
                                </div>

                                <div className="col-span-6 space-y-2">
                                    <Label htmlFor="ifscCode" className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wide">IFSC / IBAN Code</Label>
                                    <Input id="ifscCode" value={ifscCode} onChange={(e) => setIfscCode(e.target.value)} placeholder="IFSC or IBAN Code" className="h-11 shadow-sm border-muted-foreground/20" />
                                </div>

                                <div className="col-span-6 space-y-2">
                                    <Label htmlFor="swiftCode" className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wide">SWIFT Code</Label>
                                    <Input id="swiftCode" value={swiftCode} onChange={(e) => setSwiftCode(e.target.value)} placeholder="Enter SWIFT code" className="h-11 shadow-sm border-muted-foreground/20" />
                                </div>

                                <div className="col-span-6 space-y-2">
                                    <Label htmlFor="ibsRoutingCode" className="text-xs font-semibold text-muted-foreground/80 uppercase tracking-wide">IBS / Routing Code</Label>
                                    <Input id="ibsRoutingCode" value={ibsRoutingCode} onChange={(e) => setIbsRoutingCode(e.target.value)} placeholder="Enter IBS or Routing code" className="h-11 shadow-sm border-muted-foreground/20" />
                                </div>
                            </div>
                        </div>

                        {/* 4. INTERNAL NOTES */}
                        <div className="space-y-6 pt-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                                    <FileText className="h-5 w-5 text-slate-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-base text-slate-900">Strategic Notes</h3>
                                    <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">Internal history and context</p>
                                </div>
                            </div>
                            <Textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Add context about partnership history, project preferences, or risk assessments..."
                                className="min-h-[120px] shadow-sm border-muted-foreground/20 p-4 leading-relaxed"
                            />
                        </div>
                    </div>

                    <DialogFooter className="px-8 py-6 border-t bg-muted/30">
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="font-bold text-muted-foreground hover:text-foreground">
                            Discard Changes
                        </Button>
                        <Button type="submit" className="h-11 px-8 font-bold shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 transition-all">
                            {editingVendor ? "Update Profile" : "Register Vendor"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
