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

    Store,
    Loader2,
    Edit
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
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
// import { Input } from "@/components/ui/input"
// import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
// import type { Vendor } from "@/components/vendors/vendor-types"
// import { PurchaseOrderTable } from "@/components/vendors/PurchaseOrderTable"
// import PurchaseOrderPreviewModal from "@/components/purchase-orders/PurchaseOrderPreviewModal"
// import {
//     type PurchaseOrder,
//     DEFAULT_PAYMENT_TERMS,
//     DEFAULT_GST_TEXT,
//     DEFAULT_NOTES_TEXT
// } from "@/components/purchase-orders/purchase-order-types"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { getVendorById, removeContactPerson, setPrimaryContact, updateStatus } from "@/store/slices/vendorslice"
import { toast } from "sonner"
import VendorEditMain from "@/components/vendors/VendorEditMain"
import VendorEditBank from "@/components/vendors/VendorEditBank"
import VedndorEditNotes from "@/components/vendors/VedndorEditNotes"
import VendorAddContact from "@/components/vendors/VendorAddContact"
import VendorContactEdit from "@/components/vendors/VendorContactEdit"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
const statusConfig = {
    active: {
        container: "bg-emerald-50 text-emerald-600",
        dot: "bg-emerald-400",
        label: "Active"
    },
    inactive: {
        container: "bg-slate-50 text-slate-500",
        dot: "bg-slate-300",
        label: "Inactive"
    },
    // Changed key from 'blacklisted' to 'blacklist' to match your data
    blacklist: {
        container: "bg-rose-50 text-rose-500",
        dot: "bg-rose-400",
        label: "Blacklist" // The label can still be "Blacklisted" for the UI
    }
} as const; // 'as const' helps TypeScript with strict literal types
const VendorDetailPage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    // const [isViewPOOpen, setIsViewPOOpen] = useState(false)
    // const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null)
    const [isContactModalOpen, setIsContactModalOpen] = useState(false)
    const [isContactEditModalOpen, setIsContactEditModalOpen] = useState(false)
    const [DeleteopenId, setDeleteOpenId] = useState(0)
    const loading = useAppSelector((state) => state.vendor.loadingvendor)
    const primaryLoading = useAppSelector((state) => state.vendor.loadingprimary)
    const [selectedPerson, setSelectedPerson] = useState(0)
    const [deleteLoading, setDeleteLoading] = useState(false)
    const vendor = useAppSelector((state) => state.vendor.vendorbyid);
    const [previous, setPrevious] = useState(0)
    const dispatch = useAppDispatch();
    // Define the type based on your config keys
    type StatusType = keyof typeof statusConfig;

    // Cast the vendor status, defaulting to 'inactive' or 'blacklist' if it's null
    const currentStatus = (vendor?.status as StatusType) || "inactive";
    const config = statusConfig[currentStatus];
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

    useEffect(() => {
        const primaryContact = vendor?.contactPersons?.find(
            (item) => item.isPrimary === true
        );
        setPrevious(primaryContact?.id || 0);
    }, [vendor?.contactPersons]);

    // const handleViewPO = (po: Partial<PurchaseOrder> & { amount?: string | number }) => {
    //     // Map vendor PO to full PO type if needed, or assume it's compatible enough for preview
    //     // const fullPO: PurchaseOrder = {
    //     //     id: po.id || "",
    //     //     date: po.date || "",
    //     //     ventureId: vendor.id || "",
    //     //     clientDetails: {
    //     //         name: vendor.name,
    //     //         address: vendor.address || "",
    //     //         attn: vendor.contactPersons.find(c => c.isPrimary)?.name || "",
    //     //         email: vendor.email || "",
    //     //         phone: vendor.phone || ""
    //     //     },
    //     //     items: [], // Vendor PO might not have items, we'll show empty or mock
    //     //     totalAmount: typeof po.amount === 'string' ? parseFloat(po.amount.replace(/[^0-9.]/g, '')) : (po.amount || 0),
    //     //     description: po.description || "",
    //     //     paymentTerms: po.paymentTerms && po.paymentTerms.length > 20 ? po.paymentTerms : DEFAULT_PAYMENT_TERMS,
    //     //     gst: po.gst && po.gst.length > 20 ? po.gst : DEFAULT_GST_TEXT,
    //     //     notes: po.notes && po.notes.length > 20 ? po.notes : DEFAULT_NOTES_TEXT,
    //     //     status: (po.status as PurchaseOrder["status"]) || "Pending"
    //     // }
    //     // setSelectedPO(fullPO)
    //     setIsViewPOOpen(true)
    // }




    // const handleSetPrimary = () => {
    // }

    const handleRemoveContact = async (id: string) => {
        try {
            setDeleteLoading(true)
            await dispatch(removeContactPerson({ vendor_id: String(vendor?.id), contact_id: id })).unwrap();
            toast.success("Successfully deleted contact person")
            setDeleteOpenId(0)
        } catch (error) {
            toast.error(error as string)
        } finally {
            setDeleteLoading(false)
        }
    }
    const handleSetPrimary = async (id: number) => {
        try {
            await dispatch(setPrimaryContact({ vendor_id: String(vendor?.id), contact_id: String(id), previous: previous })).unwrap()
        } catch (error) {
            toast.error(error as string)
        }
    }
    const handleUpdateStatus = async (status: string) => {
        try {
            await dispatch(updateStatus({ vendor_id: String(vendor?.id), data: { "status": status } })).unwrap();
            toast.success("Status updated successfully")
        } catch (error) {
            toast.error(error as string)
        }
    }

    return (
        <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
            <header className=" flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <nav className="flex items-center gap-2 text-sm">
                        <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/vendors")}>Vendors</span>
                        <Separator orientation="vertical" className="h-3">/</Separator>

                        <span className="font-semibold text-foreground">{vendor?.name || "Loading..."}</span>

                    </nav>
                </div>
            </header>
            <div className=" overflow-y-auto">


                <div className=" flex flex-1 flex-col p-8 lg:p-12  max-w-350 w-full mx-auto">
                    <div className="@container/main flex flex-1 flex-col gap-2 ">
                        {loading && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-[2px]">
                                <div className="flex flex-col items-center gap-2">
                                    <Loader2 className="h-8 w-8 animate-spin text-slate-800" />
                                    <p className="text-sm font-medium text-slate-600">Syncing ...</p>
                                </div>
                            </div>
                        )}
                        <div className=" flex flex-col gap-4 py-4 md:gap-6 md:py-6 lg:px-6 px-4 max-w-400 mx-auto w-full">
                            <div className="flex flex-col gap-5 items-start">
                                <div className="flex-1 space-y-4 w-full">
                                    <div className="w-full mb-0">
                                        <div className="flex items-center gap-4 w-full">
                                            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{vendor?.name}</h1>
                                            <div className="flex justify-between flex-1">
                                                <div className=" flex items-center gap-2">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger className="cursor-pointer outline-none">
                                                            <Badge
                                                                className={`shadow-none border-none py-0.5 px-2.5 flex items-center transition-colors ${config.container}`}
                                                            >
                                                                <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${config.dot}`} />
                                                                {config.label}
                                                            </Badge>
                                                        </DropdownMenuTrigger>

                                                        <DropdownMenuContent align="start" className="w-40">
                                                            {Object.entries(statusConfig).map(([key, value]) => (
                                                                <DropdownMenuItem
                                                                    key={key}
                                                                    className="capitalize cursor-pointer"
                                                                    onClick={() => handleUpdateStatus(key)}
                                                                >

                                                                    {value.label}
                                                                </DropdownMenuItem>
                                                            ))}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                    <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-slate-100 bg-slate-50/50 shadow-none">
                                                        {vendor?.region}
                                                    </Badge>
                                                </div>
                                                <div>
                                                    {vendor &&
                                                        <VendorEditMain data={vendor} />}
                                                </div>
                                            </div>
                                        </div>
                                        {vendor?.website && (
                                            <a href={
                                                vendor?.website?.startsWith("http")
                                                    ? vendor.website
                                                    : `https://${vendor.website}`
                                            } target="_blank" rel="noreferrer" className="flex w-fit items-center py-2 gap-2 text-sm font-medium text-indigo-600 hover:underline">
                                                <Globe size={14} />
                                                <span>{vendor?.website.replace("https://", "")}</span>
                                                <ExternalLink className="h-3.5 w-3.5 opacity-40" />
                                            </a>
                                        )}
                                        <div className={`flex items-center justify-between gap-4 ${vendor?.website ? "" : "mt-4"}`}>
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
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-2">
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
                                                <span className=" font-bold text-foreground uppercase text-sm">{vendor?.gstNo ? vendor?.gstNo : "N/A"}</span>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">VENDOR TYPE</p>
                                            <div className="flex items-center gap-2">
                                                <Store className="h-3.5 w-3.5 text-slate-400" />
                                                <span className=" font-bold text-foreground uppercase text-sm">{vendor?.vendorType ? vendor?.vendorType : "N/A"}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col gap-8 ">
                                <div className="">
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
                                            <div className=" flex p-8 rounded-2xl gap-3 flex-col items-center justify-center  ">
                                                {/* <div className="h-10 w-10 rounded-full bg-slate-50 flex items-center justify-center">
                                                <User className="h-5 w-5 text-slate-300" />
                                            </div> */}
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
                                                                {!contact.isPrimary && !primaryLoading && (
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="h-8 w-8 text-slate-400 hover:text-teal-600 hover:bg-white"
                                                                        onClick={() => handleSetPrimary(contact?.id ?? 0)}
                                                                    >
                                                                        <Star size={14} />
                                                                    </Button>
                                                                )}
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-8 w-8 text-slate-400 hover:text-teal-600 hover:bg-white"
                                                                    onClick={() => {
                                                                        setIsContactEditModalOpen(true)
                                                                        setSelectedPerson(contact?.id ?? 0)

                                                                    }}
                                                                >
                                                                    <Edit size={14} />
                                                                </Button>

                                                                <Popover
                                                                    open={DeleteopenId === contact?.id}
                                                                    onOpenChange={(open) => setDeleteOpenId(open ? (contact.id ?? 0) : 0)}
                                                                >
                                                                    <PopoverTrigger asChild>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-white"
                                                                        >
                                                                            <Trash2 size={14} />
                                                                        </Button>
                                                                    </PopoverTrigger>
                                                                    <PopoverContent className="w-56 p-4 shadow-xl border-muted-foreground/10" align="end">
                                                                        <div className="space-y-3">
                                                                            <div className="space-y-1">
                                                                                <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Delete Contact Person</h4>
                                                                                <p className="text-[11px] text-muted-foreground leading-normal font-medium">Are you sure you want to delete this person? This action cannot be undone.</p>
                                                                            </div>
                                                                            <div className="flex items-center gap-2 pt-1">
                                                                                <Button
                                                                                    variant="outline"
                                                                                    size="sm"
                                                                                    className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                                                                    onClick={() => setDeleteOpenId(0)}
                                                                                >
                                                                                    Cancel
                                                                                </Button>
                                                                                <Button
                                                                                    variant="destructive"
                                                                                    disabled={deleteLoading}
                                                                                    size="sm"
                                                                                    className="h-7 text-[10px] bg-[#EA9697]! font-bold px-3 shadow-sm"
                                                                                    onClick={() => {
                                                                                        handleRemoveContact(String(contact.id))

                                                                                    }}
                                                                                >
                                                                                    Delete
                                                                                </Button>
                                                                            </div>
                                                                        </div>
                                                                    </PopoverContent>
                                                                </Popover>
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
                                    <div className="space-y-8 ">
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
                                                    {vendor &&
                                                        <VendorEditBank data={vendor} />
                                                    }
                                                </div>
                                            </div>
                                            {vendor?.bankDetails ? (
                                                <Card className="border-slate-100 shadow-sm bg-slate-50/10">
                                                    <CardContent className="p-6">
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-6">
                                                            <div>
                                                                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Bank Name</Label>
                                                                <p className="text-sm font-bold text-slate-900">{vendor?.bankDetails?.bankName ? vendor?.bankDetails?.bankName : "N/A"}</p>
                                                            </div>
                                                            <div>
                                                                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Branch</Label>
                                                                <p className="text-sm font-bold text-slate-900">{vendor?.bankDetails?.branch ? vendor?.bankDetails?.branch : "N/A"}</p>
                                                            </div>
                                                            <div>
                                                                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Account Holder Name</Label>
                                                                <p className="text-sm font-bold text-slate-900">{vendor?.bankDetails.accountHolderName ? vendor?.bankDetails.accountHolderName : "N/A"}</p>
                                                            </div>
                                                            <div>
                                                                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Account Number</Label>
                                                                <p className="text-sm  font-bold text-slate-900 tracking-wider bg-slate-100/50 w-fit px-2 py-0.5 rounded leading-relaxed">{vendor?.bankDetails?.accountNumber ? vendor?.bankDetails?.accountNumber : "N/A"}</p>
                                                            </div>
                                                            <div>
                                                                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">IFSC / IBAN</Label>
                                                                <p className="text-sm  font-bold text-slate-900 uppercase">{vendor?.bankDetails?.ifscCode ? vendor?.bankDetails?.ifscCode : "N/A"}</p>
                                                            </div>
                                                            <div>
                                                                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">SWIFT </Label>
                                                                <p className="text-sm  font-bold text-slate-900 uppercase">{vendor?.bankDetails?.swiftCode ? vendor?.bankDetails?.swiftCode : "N/A"}</p>
                                                            </div>
                                                            <div>
                                                                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">IBS/ROUTING CODE </Label>
                                                                <p className="text-sm  font-bold text-slate-900 uppercase">{vendor?.bankDetails?.ibsRoutingCode ? vendor?.bankDetails?.ibsRoutingCode : "N/A"}</p>
                                                            </div>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            ) : (
                                                <div className="p-8 border-2 border-dashed border-slate-100 rounded-2xl flex flex-col items-center justify-center gap-3 text-center">
                                                    {/* <div className="h-10 w-10 rounded-full bg-slate-50 flex items-center justify-center">
                                                    <Hash className="h-5 w-5 text-slate-300" />
                                                </div> */}
                                                    <p className="text-xs text-slate-400 font-medium italic flex justify-center items-center">No bank details registered for this vendor.</p>
                                                    {/* <Button variant="link" size="sm" onClick={() => setIsEditBankDetailsOpen(true)} className="text-primary font-bold">Add Details</Button> */}
                                                </div>
                                            )}
                                        </section>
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
                                                    {vendor &&
                                                        <VedndorEditNotes data={vendor} />
                                                    }
                                                </div>
                                            </div>
                                            <Card className="border-border bg-slate-50/20 shadow-sm relative transition-colors hover:bg-slate-50/40 border-none group">
                                                <CardContent className="p-6">
                                                    <div className="text-sm leading-relaxed text-slate-600 font-medium italic">
                                                        {vendor?.notes?.trim() ? vendor?.notes : <p className="text-xs text-slate-400 flex items-center justify-center font-medium italic">No internal notes available yet.</p>
                                                        }

                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </section>
                                    </div>
                                </div>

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
                                        {/* <PurchaseOrderTable
                                        data={vendor?.purchaseOrders || []}
                                        // @ts-expect-error - PurchaseOrder types from vendor and global differ slightly in mock data
                                        onView={handleViewPO}
                                    /> */}
                                    </div>
                                </section>
                            </div>
                        </div>
                    </div>
                </div>
                {/* <PurchaseOrderPreviewModal
                isOpen={isViewPOOpen}
                onOpenChange={setIsViewPOOpen}
                po={selectedPO}
            /> */}
                {vendor &&
                    <VendorAddContact isOpen={isContactModalOpen} onOpenChange={setIsContactModalOpen} vendor_id={vendor.id} />
                }
                {
                    vendor &&
                    <VendorContactEdit isOpen={isContactEditModalOpen} onOpenChange={setIsContactEditModalOpen} vendor_id={vendor.id} data={vendor?.contactPersons.find(item => item.id === selectedPerson)} />
                }
            </div>
        </SidebarInset>
    )
}

export default VendorDetailPage
