"use client"

import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import {
    MapPin,
    Globe,
    Hash,
    ExternalLink,
    Star,
    Trash2,
    UserPlus,
    Mail,
    Phone,
    MoreHorizontal
} from "lucide-react"
import {
    IconPhone,
    IconMail
} from "@tabler/icons-react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { Vendor } from "@/components/vendors/vendor-types"
import { PurchaseOrderTable } from "@/components/vendors/PurchaseOrderTable"
import PurchaseOrderPreviewModal from "@/components/purchase-orders/PurchaseOrderPreviewModal"
import {
    type PurchaseOrder,
    DEFAULT_PAYMENT_TERMS,
    DEFAULT_GST_TEXT,
    DEFAULT_NOTES_TEXT
} from "@/components/purchase-orders/purchase-order-types"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { getVendorById } from "@/store/slices/vendorslice"
import { toast } from "sonner"

const VendorDetailPage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const [isViewPOOpen, setIsViewPOOpen] = useState(false)
    const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null)

    // Edit State Modals
    const [isEditMainDetailsOpen, setIsEditMainDetailsOpen] = useState(false)
    const [isEditBankDetailsOpen, setIsEditBankDetailsOpen] = useState(false)
    const [isEditNotesOpen, setIsEditNotesOpen] = useState(false)
    const [isContactModalOpen, setIsContactModalOpen] = useState(false)

    // Form states
    const [newContact, setNewContact] = useState({ name: "", role: "", email: "", phone: "" })
    const [editMainDetails, setEditMainDetails] = useState<Partial<Vendor>>({})
    const [editBankDetails, setEditBankDetails] = useState<Partial<NonNullable<Vendor["bankDetails"]>>>({})
    const [editNotes, setEditNotes] = useState("")
    const vendor = useAppSelector((state) => state.vendor.vendorbyid);
    const dispatch = useAppDispatch();
    const getbyid = async () => {
        try {
            await dispatch(getVendorById({ vendor_id: String(id) })).unwrap();
        } catch (error) {
            toast.error(error as string)
        }
    }
    useEffect(() => {
        getbyid()
    }, [])


    // Mock data fetching based on ID
    // const [vendor, setVendor] = useState<Vendor>({
    //     id: id || "V-0001",
    //     name: "Acme Global Solutions",
    //     region: "International",
    //     status: "Active",
    //     phone: "+1 555-010-9988",
    //     email: "contact@acme.com",
    //     gstNo: "GST123456789",
    //     address: "123 Business Way, New York, NY 10001, United States",
    //     website: "https://acme-global.com",
    //     notes: "Strategic partner for North American infrastructure projects. Consistently high quality deliverables. Preferred partner for BIM LOD 400 modeling.",
    //     bankDetails: {
    //         accountName: "Acme Global Solutions Inc.",
    //         bankName: "JPMorgan Chase",
    //         accountNumber: "88273394410",
    //         ifscCode: "CHASEUS33",
    //         branch: "New York Main"
    //     },
    //     contactPersons: [
    //         { name: "John Doe", phone: "+1 555-010-9988", email: "john@acme.com", avatar: "JD", role: "Technical Director", isPrimary: true },
    //         { name: "Sarah Tech", phone: "+1 555-010-1122", email: "sarah@acme.com", avatar: "ST", role: "Project Coordinator", isPrimary: false },
    //         { name: "Mike Ross", phone: "+1 555-010-3344", email: "mike@acme.com", avatar: "MR", role: "Legal Counsel", isPrimary: false },
    //         { name: "Rachel Zane", phone: "+1 555-010-5566", email: "rachel@acme.com", avatar: "RZ", role: "Senior Partner", isPrimary: false }
    //     ],
    //     purchaseOrders: [
    //         { id: "RDS LPO 169_11", date: "Jan 12, 2024", amount: "₹45,000", status: "Paid" },
    //         { id: "RDS LPO 169_12", date: "Feb 05, 2024", amount: "₹12,500", status: "Pending" },
    //         { id: "RDS LPO 169_13", date: "Dec 20, 2023", amount: "₹8,200", status: "Archived" },
    //         { id: "RDS LPO 169_14", date: "Nov 15, 2023", amount: "₹15,000", status: "Paid" },
    //         { id: "RDS LPO 169_15", date: "Oct 22, 2023", amount: "₹2,400", status: "Paid" },
    //         { id: "RDS LPO 169_16", date: "Sep 10, 2023", amount: "₹1,800", status: "Archived" }
    //     ]
    // })

    const handleViewPO = (po: Partial<PurchaseOrder> & { amount?: string | number }) => {
        // Map vendor PO to full PO type if needed, or assume it's compatible enough for preview
        const fullPO: PurchaseOrder = {
            id: po.id || "",
            date: po.date || "",
            ventureId: vendor.id || "",
            clientDetails: {
                name: vendor.name,
                address: vendor.address || "",
                attn: vendor.contactPersons.find(c => c.isPrimary)?.name || "",
                email: vendor.email || "",
                phone: vendor.phone || ""
            },
            items: [], // Vendor PO might not have items, we'll show empty or mock
            totalAmount: typeof po.amount === 'string' ? parseFloat(po.amount.replace(/[^0-9.]/g, '')) : (po.amount || 0),
            description: po.description || "",
            paymentTerms: po.paymentTerms && po.paymentTerms.length > 20 ? po.paymentTerms : DEFAULT_PAYMENT_TERMS,
            gst: po.gst && po.gst.length > 20 ? po.gst : DEFAULT_GST_TEXT,
            notes: po.notes && po.notes.length > 20 ? po.notes : DEFAULT_NOTES_TEXT,
            status: (po.status as PurchaseOrder["status"]) || "Pending"
        }
        setSelectedPO(fullPO)
        setIsViewPOOpen(true)
    }

    const handleAddContact = () => {
        if (!newContact.name || !newContact.email) return
        const contactToAdd = { ...newContact, avatar: newContact.name.charAt(0).toUpperCase(), isPrimary: vendor.contactPersons.length === 0 }
        setVendor({ ...vendor, contactPersons: [...vendor.contactPersons, contactToAdd] })
        setNewContact({ name: "", role: "", email: "", phone: "" })
        setIsContactModalOpen(false)
    }

    const openMainDetailsEdit = () => {
        setEditMainDetails({
            name: vendor.name,
            region: vendor.region,
            address: vendor.address,
            phone: vendor.phone,
            email: vendor.email,
            gstNo: vendor.gstNo
        })
        setIsEditMainDetailsOpen(true)
    }

    const saveMainDetails = () => {
        setVendor({ ...vendor, ...editMainDetails })
        setIsEditMainDetailsOpen(false)
    }

    const openNotesEdit = () => {
        setEditNotes(vendor.notes || "")
        setIsEditNotesOpen(true)
    }

    const saveNotes = () => {
        setVendor({ ...vendor, notes: editNotes })
        setIsEditNotesOpen(false)
    }

    const openBankDetailsEdit = () => {
        setEditBankDetails({
            accountName: vendor.bankDetails?.accountName || "",
            bankName: vendor.bankDetails?.bankName || "",
            accountNumber: vendor.bankDetails?.accountNumber || "",
            ifscCode: vendor.bankDetails?.ifscCode || "",
            branch: vendor.bankDetails?.branch || ""
        })
        setIsEditBankDetailsOpen(true)
    }

    const saveBankDetails = () => {
        setVendor({ ...vendor, bankDetails: editBankDetails as NonNullable<Vendor["bankDetails"]> })
        setIsEditBankDetailsOpen(false)
    }

    const handleSetPrimary = (index: number) => {
        const updatedContacts = vendor.contactPersons.map((cp, i) => ({
            ...cp,
            isPrimary: i === index
        }));
        setVendor({ ...vendor, contactPersons: updatedContacts });
    }

    const handleRemoveContact = (index: number) => {
        if (confirm("Are you sure you want to remove this contact?")) {
            const updatedContacts = vendor.contactPersons.filter((_, i) => i !== index);
            setVendor({ ...vendor, contactPersons: updatedContacts });
        }
    }

    return (
        <SidebarInset className="bg-white">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/vendors")}>Vendors</span>
                        <Separator orientation="vertical" className="h-3" />
                        <span className="font-semibold text-foreground">{vendor?.name}</span>
                    </div>
                </div>
            </header>

            <div className="flex flex-1 flex-col p-8 lg:p-12  max-w-350 w-full mx-auto">
                <div className="@container/main flex flex-1 flex-col gap-2">
                    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 lg:px-6 px-4 max-w-400 mx-auto w-full">


                        {/* HERO SECTION */}
                        <div className="flex flex-col gap-5 items-start">
                            <div className="flex-1 space-y-4 w-full">
                                <div className="flex items-center justify-between w-full mb-0">
                                    <div>
                                        <div className="flex items-center gap-4 flex-wrap">
                                            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{vendor?.name}</h1>
                                            <div className="flex gap-2">
                                                <Badge className={`shadow-none border-none py-0.5 px-2.5 ${vendor?.status === "active" ? "bg-emerald-50 text-emerald-600" :
                                                    vendor?.status === "inactive" ? "bg-slate-50 text-slate-500" :
                                                        "bg-rose-50 text-rose-500"
                                                    }`}>
                                                    <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${vendor?.status === "active" ? "bg-emerald-400" :
                                                        vendor?.status === "inactive" ? "bg-slate-300" : "bg-rose-400"
                                                        }`} />
                                                    {vendor?.status}
                                                </Badge>
                                                <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-slate-100 bg-slate-50/50 shadow-none">
                                                    {vendor?.region}
                                                </Badge>
                                                <div>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-slate-900">
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end" className="w-48 shadow-xl border-slate-100 rounded-xl">
                                                            <DropdownMenuItem onClick={openMainDetailsEdit} className="cursor-pointer text-xs font-bold text-slate-700">
                                                                Edit Details
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            </div>
                                        </div>
                                        {vendor?.website && (
                                            <a href={vendor?.website} target="_blank" rel="noreferrer" className="flex items-center py-2 gap-2 text-sm font-medium text-indigo-600 hover:underline">
                                                <Globe size={14} />
                                                <span>{vendor?.website.replace("https://", "")}</span>
                                                <ExternalLink className="h-3.5 w-3.5 opacity-40" />
                                            </a>
                                        )}
                                        <div className="flex items-center justify-between gap-4">
                                            {
                                                vendor?.address && (
                                                    <div className="flex items-center gap-2.5 text-sm text-foreground bg-slate-50/50 py-2">
                                                        <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                                                        <span className="font-medium">{vendor?.address}</span>
                                                    </div>
                                                )
                                            }


                                        </div>
                                    </div>


                                    <Dialog open={isEditMainDetailsOpen} onOpenChange={setIsEditMainDetailsOpen}>
                                        <DialogContent className="sm:max-w-md border-none shadow-2xl rounded-3xl">
                                            <DialogHeader><DialogTitle className="text-xl font-bold">Edit Main Details</DialogTitle></DialogHeader>
                                            <div className="grid gap-4 py-4">
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Vendor Name</Label>
                                                    <Input value={editMainDetails.name || ""} onChange={e => setEditMainDetails({ ...editMainDetails, name: e.target.value })} className="h-11 rounded-xl" />
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Region Type</Label>
                                                    <Select value={editMainDetails.region as string} onValueChange={(val) => setEditMainDetails({ ...editMainDetails, region: val as Vendor["region"] })}>
                                                        <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="India">Domestic (India)</SelectItem>
                                                            <SelectItem value="International">International</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Registered Address</Label>
                                                    <Textarea value={editMainDetails.address || ""} onChange={e => setEditMainDetails({ ...editMainDetails, address: e.target.value })} className="min-h-15 rounded-xl resize-none" />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] uppercase font-bold text-slate-500">Primary Phone</Label>
                                                        <Input value={editMainDetails.phone || ""} onChange={e => setEditMainDetails({ ...editMainDetails, phone: e.target.value })} className="h-11 rounded-xl" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] uppercase font-bold text-slate-500">Official Email</Label>
                                                        <Input value={editMainDetails.email || ""} onChange={e => setEditMainDetails({ ...editMainDetails, email: e.target.value })} className="h-11 rounded-xl" />
                                                    </div>
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">GST Number</Label>
                                                    <Input value={editMainDetails.gstNo || ""} onChange={e => setEditMainDetails({ ...editMainDetails, gstNo: e.target.value })} className="h-11 rounded-xl" />
                                                </div>
                                            </div>
                                            <DialogFooter><Button variant="ghost" onClick={() => setIsEditMainDetailsOpen(false)}>Cancel</Button>
                                                <Button onClick={saveMainDetails} className="bg-slate-900 rounded-xl px-8 text-white">Save Changes</Button></DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </div>



                                <div className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-2">


                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Office Number</p>
                                        <div className="flex items-center gap-2">
                                            <IconPhone className="h-3.5 w-3.5 text-slate-400" />
                                            <span className="font-bold text-foreground text-sm">{vendor?.phone ? vendor?.phone : "N/A"}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Office Mail</p>
                                        <div className="flex items-center gap-2">
                                            <IconMail className="h-3.5 w-3.5 text-slate-400" />
                                            <span className="font-bold text-foreground text-sm">{vendor?.email ? vendor?.email : "N/A"}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">GST Number</p>
                                        <div className="flex items-center gap-2">
                                            <Hash className="h-3.5 w-3.5 text-slate-400" />
                                            <span className="font-mono font-bold text-foreground uppercase text-sm">{vendor?.gstNo ? vendor?.gstNo : "N/A"}</span>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-8 ">
                            {/* Top Section: Info and Bank Details */}
                            <div className="">
                                {/* Contact Persons Section */}
                                <section className="space-y-6 my-12">
                                    <div className="flex items-center justify-between border-b pb-3">
                                        <div className="flex items-center gap-3">
                                            {/* <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                                                <User className="h-4 w-4 text-slate-400" />
                                            </div> */}
                                            <div>
                                                <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Contact Persons</h3>
                                                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Primary stakeholders and representatives</p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setIsContactModalOpen(true)}
                                            className="h-9 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 transition-all"
                                        >
                                            <UserPlus className="h-3.5 w-3.5" /> Add Contact
                                        </Button>
                                    </div>
                                    {vendor?.contactPersons.length === 0 ? (
                                        <div className=" flex items-center justify-center p-6 ">
                                            <p className="text-xs text-slate-400 font-medium italic">No contact details added for this vendor.</p>

                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-1">
                                            {vendor?.contactPersons.map((c, i) => ({ ...c, originalIndex: i })).sort((a, b) => a.isPrimary === b.isPrimary ? 0 : a.isPrimary ? -1 : 1).map((contact, idx) => (

                                                <div key={idx} className={`group relative p-6 rounded-2xl border transition-all ${contact.isPrimary ? "border-slate-200 bg-slate-50/50" : "border-slate-200 bg-slate-50/50 hover:border-slate-300"}`}>
                                                    <div className="flex items-start justify-between mb-4">
                                                        <div className="space-y-1">
                                                            <div className="flex items-center gap-2">
                                                                <p className="text-sm font-bold text-slate-900">{contact.name}</p>
                                                                {contact.isPrimary && <Badge className="bg-teal-100 text-teal-700 border-none text-[9px] font-black uppercase h-4 px-1.5">Primary</Badge>}
                                                            </div>
                                                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none">{contact.role}</p>
                                                        </div>
                                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            {!contact.isPrimary && (
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-8 w-8 text-slate-400 hover:text-teal-600 hover:bg-white"
                                                                    onClick={() => handleSetPrimary(contact.originalIndex)}
                                                                >
                                                                    <Star size={14} />
                                                                </Button>
                                                            )}
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-white"
                                                                onClick={() => handleRemoveContact(contact.originalIndex)}
                                                            >
                                                                <Trash2 size={14} />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2.5">
                                                        <div className="flex items-center gap-2.5 text-[13px] text-slate-600">
                                                            <Mail size={14} className="text-slate-300" />
                                                            <span className="truncate">{contact.email}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2.5 text-[13px] text-slate-600">
                                                            <Phone size={14} className="text-slate-300" />
                                                            {contact.phone}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}

                                        </div>
                                    )}


                                </section>

                                {/* Right Column: Bank Details and Notes */}
                                <div className="space-y-8 ">
                                    {/* Bank Details Section */}
                                    <section className="space-y-6 my-14">
                                        <div className="flex items-center gap-3 border-b  pb-3">
                                            {/* <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                                                <Hash className="h-4 w-4 text-slate-400" />
                                            </div> */}
                                            <div className="flex items-center gap-2">
                                                <div>
                                                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Bank Details</h3>
                                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Financial and remittance information</p>
                                                </div>

                                            </div>
                                            <div className="ml-auto">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-slate-900">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-48 shadow-xl border-slate-100 rounded-xl">
                                                        <DropdownMenuItem onClick={openBankDetailsEdit} className="cursor-pointer text-xs font-bold text-slate-700">
                                                            Edit Bank Details
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                                <Dialog open={isEditBankDetailsOpen} onOpenChange={setIsEditBankDetailsOpen}>
                                                    <DialogContent className="sm:max-w-md border-none shadow-2xl rounded-3xl">
                                                        <DialogHeader><DialogTitle className="text-xl font-bold">Edit Bank Details</DialogTitle></DialogHeader>
                                                        <div className="grid gap-4 py-4">
                                                            <div className="space-y-1">
                                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Account Name</Label>
                                                                <Input value={editBankDetails.accountName || ""} onChange={e => setEditBankDetails({ ...editBankDetails, accountName: e.target.value })} className="h-11 rounded-xl" />
                                                            </div>
                                                            <div className="space-y-1">
                                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Bank Name</Label>
                                                                <Input value={editBankDetails.bankName || ""} onChange={e => setEditBankDetails({ ...editBankDetails, bankName: e.target.value })} className="h-11 rounded-xl" />
                                                            </div>
                                                            <div className="space-y-1">
                                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Account Number</Label>
                                                                <Input value={editBankDetails.accountNumber || ""} onChange={e => setEditBankDetails({ ...editBankDetails, accountNumber: e.target.value })} className="h-11 rounded-xl" />
                                                            </div>
                                                            <div className="grid grid-cols-2 gap-4">
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">Branch</Label>
                                                                    <Input value={editBankDetails.branch || ""} onChange={e => setEditBankDetails({ ...editBankDetails, branch: e.target.value })} className="h-11 rounded-xl" />
                                                                </div>
                                                                <div className="space-y-1">
                                                                    <Label className="text-[10px] uppercase font-bold text-slate-500">IFSC / IBAN</Label>
                                                                    <Input value={editBankDetails.ifscCode || ""} onChange={e => setEditBankDetails({ ...editBankDetails, ifscCode: e.target.value })} className="h-11 rounded-xl" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <DialogFooter><Button variant="ghost" onClick={() => setIsEditBankDetailsOpen(false)}>Cancel</Button>
                                                            <Button onClick={saveBankDetails} className="bg-slate-900 rounded-xl px-8 text-white">Save Changes</Button></DialogFooter>
                                                    </DialogContent>
                                                </Dialog>
                                            </div>
                                        </div>

                                        {vendor?.bankDetails ? (
                                            <Card className="border-slate-100 shadow-none bg-slate-50/10">
                                                <CardContent className="p-6">
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-6">
                                                        <div>
                                                            <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Bank Name</Label>
                                                            <p className="text-sm font-bold text-slate-900">{vendor?.bankDetails?.bankName}</p>
                                                        </div>
                                                        <div>
                                                            <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Branch</Label>
                                                            <p className="text-sm font-bold text-slate-900">{vendor?.bankDetails?.branch}</p>
                                                        </div>
                                                        <div>
                                                            <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Account Name</Label>
                                                            <p className="text-sm font-bold text-slate-900">{vendor?.bankDetails.accountName}</p>
                                                        </div>
                                                        <div>
                                                            <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Account Number</Label>
                                                            <p className="text-sm font-mono font-bold text-slate-900 tracking-wider bg-slate-100/50 w-fit px-2 py-0.5 rounded leading-relaxed">{vendor.bankDetails.accountNumber}</p>
                                                        </div>
                                                        <div>
                                                            <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">IFSC / IBAN</Label>
                                                            <p className="text-sm font-mono font-bold text-slate-900 uppercase">{vendor?.bankDetails.ifscCode}</p>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ) : (
                                            <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl flex flex-col items-center justify-center gap-3 text-center">
                                                <div className="h-10 w-10 rounded-full bg-slate-50 flex items-center justify-center">
                                                    <Hash className="h-5 w-5 text-slate-300" />
                                                </div>
                                                <p className="text-xs text-slate-400 font-medium italic">No bank details registered for this vendor.</p>
                                                <Button variant="link" size="sm" onClick={() => setIsEditBankDetailsOpen(true)} className="text-primary font-bold">Add Details</Button>
                                            </div>
                                        )}
                                    </section>

                                    {/* Internal Notes */}
                                    <section className="space-y-4 pt-2 my-12">
                                        <div className="flex items-center gap-3 border-b pb-3">
                                            {/* <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                                                <FileText className="h-4 w-4 text-slate-400" />
                                            </div> */}
                                            <div>
                                                <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Internal Notes</h3>
                                                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Technical feedback and history</p>
                                            </div>
                                            <div className="ml-auto">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-slate-900">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-48 shadow-xl border-slate-100 rounded-xl">
                                                        <DropdownMenuItem onClick={openNotesEdit} className="cursor-pointer text-xs font-bold text-slate-700">
                                                            Edit Notes
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                                <Dialog open={isEditNotesOpen} onOpenChange={setIsEditNotesOpen}>
                                                    <DialogContent className="sm:max-w-md border-none shadow-2xl rounded-3xl">
                                                        <DialogHeader><DialogTitle className="text-xl font-bold">Edit Internal Notes</DialogTitle></DialogHeader>
                                                        <div className="grid gap-4 py-4">
                                                            <div className="space-y-1">
                                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Notes</Label>
                                                                <Textarea value={editNotes} onChange={e => setEditNotes(e.target.value)} className="min-h-30 rounded-xl resize-none" placeholder="Add custom notes here..." />
                                                            </div>
                                                        </div>
                                                        <DialogFooter>
                                                            <Button variant="ghost" onClick={() => setIsEditNotesOpen(false)}>Cancel</Button>
                                                            <Button onClick={saveNotes} className="bg-slate-900 rounded-xl px-8 text-white">Save Changes</Button>
                                                        </DialogFooter>
                                                    </DialogContent>
                                                </Dialog>
                                            </div>
                                        </div>
                                        <Card className="border-border bg-slate-50/20 shadow-none relative transition-colors hover:bg-slate-50/40 border-none group">
                                            <CardContent className="p-6">
                                                <p className="text-sm leading-relaxed text-slate-600 font-medium italic">
                                                    "{vendor?.notes || "No internal notes available yet."}"
                                                </p>
                                            </CardContent>
                                        </Card>
                                    </section>
                                </div>
                            </div>

                            {/* Bottom Section: Purchase History Table */}
                            <section className="space-y-6 mt-4">
                                <div className="flex items-center justify-between border-b pb-3">
                                    <div className="flex items-center gap-3">
                                        {/* <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                                            <ShoppingCart className="h-4 w-4 text-slate-400" />
                                        </div> */}
                                        <div>
                                            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Purchase Register</h3>
                                            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Official purchase orders profiles</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] text-muted-foreground/60 font-black uppercase tracking-widest">
                                            {vendor?.purchaseOrders?.length || 0} Orders Total
                                        </span>
                                    </div>
                                </div>

                                <div className=" overflow-hidden bg-white ">
                                    <PurchaseOrderTable
                                        data={vendor?.purchaseOrders || []}
                                        // @ts-expect-error - PurchaseOrder types from vendor and global differ slightly in mock data
                                        onView={handleViewPO}
                                    />
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </div>

            <PurchaseOrderPreviewModal
                isOpen={isViewPOOpen}
                onOpenChange={setIsViewPOOpen}
                po={selectedPO}
            />

            {/* ADD CONTACT MODAL */}
            <Dialog open={isContactModalOpen} onOpenChange={setIsContactModalOpen}>
                <DialogContent className="sm:max-w-md border-none shadow-2xl rounded-3xl">
                    <DialogHeader><DialogTitle className="text-xl font-bold">Add Representative</DialogTitle></DialogHeader>
                    <div className="grid gap-5 py-4">
                        <div className="grid gap-2"><Label className="text-[10px] font-black uppercase text-slate-400">Full Name</Label>
                            <Input placeholder="Enter name" className="h-11 rounded-xl" value={newContact.name} onChange={(e) => setNewContact({ ...newContact, name: e.target.value })} /></div>
                        <div className="grid gap-2"><Label className="text-[10px] font-black uppercase text-slate-400">Role</Label>
                            <Input placeholder="e.g. Director" className="h-11 rounded-xl" value={newContact.role} onChange={(e) => setNewContact({ ...newContact, role: e.target.value })} /></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2"><Label className="text-[10px] font-black uppercase text-slate-400">Email</Label>
                                <Input placeholder="email@company.com" className="h-11 rounded-xl" value={newContact.email} onChange={(e) => setNewContact({ ...newContact, email: e.target.value })} /></div>
                            <div className="grid gap-2"><Label className="text-[10px] font-black uppercase text-slate-400">Phone</Label>
                                <Input placeholder="+91" className="h-11 rounded-xl" value={newContact.phone} onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })} /></div>
                        </div>
                    </div>
                    <DialogFooter><Button variant="ghost" onClick={() => setIsContactModalOpen(false)}>Cancel</Button>
                        <Button className="bg-slate-900 rounded-xl px-8 text-white" onClick={handleAddContact}>Save Contact</Button></DialogFooter>
                </DialogContent>
            </Dialog>
        </SidebarInset>
    )
}

export default VendorDetailPage
