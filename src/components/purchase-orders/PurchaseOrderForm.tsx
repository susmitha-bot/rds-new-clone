"use client"

import { useRef, useEffect } from "react"
import { Trash2, Check, ChevronsUpDown, Phone as IconPhone, User as IconUser, Plus } from "lucide-react"
import Logo from "@/assets/images/RDSLogo.png"
import { cn } from "@/lib/utils"
import {
    type PurchaseOrder,
    type PurchaseOrderItem,
} from "./purchase-order-types"
import { numberToWords } from "@/lib/numberToWords"
import { vendors } from "@/components/vendors/vendors"
import { useState } from "react"
import { VendorDialog } from "@/components/vendors/VendorDialog"
// Command imports removed as they are replaced by custom implementation
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { useAppSelector } from "@/store/hooks"

/**
 * A specialized TextArea component that auto-adjusts its height based on content.
 */
const AutoResizeTextArea = ({
    value,
    onChange,
    className,
    placeholder,
    rows = 1,
    readOnly = false
}: {
    value: string,
    onChange: (val: string) => void,
    className?: string,
    placeholder?: string,
    rows?: number,
    readOnly?: boolean
}) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const adjustHeight = () => {
        const textarea = textareaRef.current
        if (textarea) {
            textarea.style.height = "auto"
            textarea.style.height = `${textarea.scrollHeight}px`
        }
    }

    useEffect(() => {
        adjustHeight()
    }, [value])

    if (readOnly) {
        return (
            <div className={cn("whitespace-pre-wrap", className)}>
                {value || placeholder}
            </div>
        )
    }

    return (
        <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onInput={adjustHeight}
            className={cn("overflow-hidden resize-none", className)}
            placeholder={placeholder}
            rows={rows}
        />
    )
}

interface PurchaseOrderFormProps {
    po: PurchaseOrder
    onPoChange?: (po: PurchaseOrder) => void
    readOnly?: boolean
}

const PurchaseOrderForm: React.FC<PurchaseOrderFormProps> = ({ po, onPoChange, readOnly = false }) => {
    const [open, setOpen] = useState(false)
    const [isNewVendorDialogOpen, setIsNewVendorDialogOpen] = useState(false)
    const { specifications } = useAppSelector((state) => state.specification) || { specifications: [] };
    const [vendorSearchQuery, setVendorSearchQuery] = useState("")

    const filteredVendors = vendors.filter(vendor =>
        vendor.name.toLowerCase().includes(vendorSearchQuery.toLowerCase()) ||
        vendor.id.toLowerCase().includes(vendorSearchQuery.toLowerCase())
    )

    // Persistence for vendor details
    useEffect(() => {
        if (!readOnly && po.clientDetails.name && po.clientDetails.address) {
            localStorage.setItem("temp_po_vendor_details", JSON.stringify(po.clientDetails));
        }
    }, [po.clientDetails, readOnly]);

    // Load from localStorage on mount if empty
    useEffect(() => {
        if (!readOnly && !po.clientDetails.name) {
            const saved = localStorage.getItem("temp_po_vendor_details");
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    onPoChange?.({ ...po, clientDetails: parsed });
                } catch (e) {
                    console.error("Failed to parse saved vendor details", e);
                }
            }
        }
    }, []);


    const handleItemChange = (id: number, field: keyof PurchaseOrderItem, value: string | number | undefined) => {
        if (readOnly || !onPoChange) return

        const newItems = po.items.map((item: PurchaseOrderItem) => {
            if (item.id === id) {
                const updated: any = { ...item, [field]: value }
                
                // If spec changed, clear values
                if (field === 'specification_id') {
                    updated.specification_values = [];
                }

                if (field === 'no_of_items' || field === 'price_per_quantity') {
                    updated.total = (Number(updated.no_of_items) || 0) * (Number(updated.price_per_quantity) || 0)
                }
                return updated
            }
            return item
        })
        const total = newItems.reduce((sum: number, item: PurchaseOrderItem) => sum + item.total, 0)
        onPoChange({ ...po, items: newItems, totalAmount: total })
    }

    const handleSpecValueChange = (itemId: number, customSpecId: number, value: string) => {
        if (readOnly || !onPoChange) return

        const newItems = po.items.map(item => {
            if (item.id === itemId) {
                const specValues = [...(item.specification_values || [])];
                const existingIdx = specValues.findIndex(sv => sv.custom_specification_id === customSpecId);
                if (existingIdx >= 0) {
                    specValues[existingIdx].field_value = value;
                } else {
                    specValues.push({ custom_specification_id: customSpecId, field_value: value });
                }
                return { ...item, specification_values: specValues };
            }
            return item;
        });
        onPoChange({ ...po, items: newItems });
    };

    const addItem = () => {
        if (readOnly || !onPoChange) return
        const newId = po.items.length > 0 ? Math.max(...po.items.map((i: PurchaseOrderItem) => i.id)) + 1 : 1
        onPoChange({
            ...po,
            items: [...po.items, { id: newId, no_of_items: 1, price_per_quantity: 0, total: 0, specification_values: [] }]
        })
    }

    const removeItem = (id: number) => {
        if (readOnly || !onPoChange) return
        const newItems = po.items.filter((item: PurchaseOrderItem) => item.id !== id)
        const total = newItems.reduce((sum: number, item: PurchaseOrderItem) => sum + item.total, 0)
        onPoChange({ ...po, items: newItems, totalAmount: total })
    }

    const inputBase = readOnly
        ? "bg-transparent border-none outline-none w-full"
        : "bg-transparent border-none outline-none focus:bg-slate-50 transition-colors w-full"

    // Multi-page logic
    const ITEMS_PER_FIRST_PAGE = 4;
    const ITEMS_PER_SUBSEQUENT_PAGE = 8;

    const p1Items = po.items.slice(0, ITEMS_PER_FIRST_PAGE);
    const remainingItems = po.items.slice(ITEMS_PER_FIRST_PAGE);

    const subsequentPages: PurchaseOrderItem[][] = [];
    for (let i = 0; i < remainingItems.length; i += ITEMS_PER_SUBSEQUENT_PAGE) {
        subsequentPages.push(remainingItems.slice(i, i + ITEMS_PER_SUBSEQUENT_PAGE));
    }

    const totalPages = 1 + subsequentPages.length;

    const renderHeader = () => (
        <div className="flex justify-between items-start mb-8">

            <div className="w-2/3">
                <h2 className="text-base font-bold text-primary mb-1">Roberts Design Services Pvt. Ltd.</h2>
                <div className="text-[11px] leading-relaxed text-slate-600 font-medium">
                    <p>Office No 12, Level 4, Wing B, Indeevaram</p>
                    <p>KSITIL IT/ITES SEZ</p>
                    <p>Koratty , Thrissur</p>
                    <p>GSTIN: 32AAJCR9465Q1ZH   CIN: U72900KL2019PTC060624</p>
                    <p>State Name : Kerala, Code : 680308</p>
                    <p>E-Mail : contact@rdsind.co</p>
                    <div className="mt-4 space-y-0.5">
                        <div className="flex gap-2 font-bold uppercase text-black">
                            <span>P.O. NUMBER:</span>
                            {readOnly ? (
                                <span>{po.id}</span>
                            ) : (
                                <input
                                    value={po.id}
                                    onChange={(e) => onPoChange?.({ ...po, id: e.target.value })}
                                    className="bg-transparent border-none p-0 focus:outline-none w-40"
                                />
                            )}
                        </div>
                        <div className="flex gap-2 font-bold uppercase text-black">
                            <span>P.O. DATE:</span>
                            {readOnly ? (
                                <span>{po.date}</span>
                            ) : (
                                <input
                                    type="date"
                                    value={po.date}
                                    onChange={(e) => onPoChange?.({ ...po, date: e.target.value })}
                                    className="bg-transparent border-none p-0 focus:outline-none w-32"
                                />
                            )}
                        </div>
                    </div>
                </div>
                {/* Subject/Description Line */}
                {/* <div className="mt-6 pt-4 border-t border-slate-100 flex gap-2 text-[11px]">
                    <span className="font-bold underline uppercase shrink-0">Sub:</span>
                    {readOnly ? (
                        <div className="font-medium text-slate-700">{po.description || "N/A"}</div>
                    ) : (
                        <input
                            className="bg-transparent border-none p-0 focus:outline-none w-full font-medium"
                            placeholder="Type project or subject description here..."
                            value={po.description || ""}
                            onChange={(e) => onPoChange?.({ ...po, description: e.target.value })}
                        />
                    )}
                </div> */}
            </div>
            <div className="flex flex-col items-end gap-4">
                <img src={Logo} alt="RDS Logo" className="w-24 object-contain" />
                <div className="text-[11px] font-bold text-slate-500">
                    Ref: {po.id.split('_')[1] || '00'} dated {po.date}
                </div>
            </div>
        </div>
    );

    const renderSecondaryHeader = (page: number) => (
        <div className="flex justify-between items-center mb-8 border-b pb-4 border-slate-100">
            <div className="flex items-center gap-3">
                <img src={Logo} alt="RDS Logo" className="h-8 object-contain grayscale" />
                <div className="h-4 w-px bg-slate-200" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Page {page} of {totalPages}</span>
            </div>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                PO: {po.id} • Date: {po.date}
            </div>
        </div>
    );

    const renderFooter = (page: number) => (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-300 uppercase tracking-widest">
            Page {page} of {totalPages}
        </div>
    );

    const renderItemsTable = (items: PurchaseOrderItem[], startIndex: number, showTotals: boolean) => (
        <div className="border-[0.5px] border-black flex flex-col">
            <div className="flex bg-slate-50/50 border-b-[0.5px] border-black font-bold text-[11px] uppercase tracking-wider text-center">
                <div className="w-[10%] border-r-[0.5px] border-black py-2">S. No.</div>
                <div className="w-[50%] border-r-[0.5px] border-black py-2">Description</div>
                <div className="w-[10%] border-r-[0.5px] border-black py-2">Qty</div>
                <div className="w-[15%] border-r-[0.5px] border-black py-2">Rate</div>
                <div className="w-[15%] py-2">Total</div>
            </div>

            <div className="flex flex-col">
                {(items.length > 0 ? items : [{ id: -1, description: "", qty: 0, rate: 0, total: 0 } as PurchaseOrderItem]).map((item, index) => (
                    <div key={item.id} className="flex border-b-[0.5px] border-black/20 text-[11px] group relative h-fit min-h-[60px]">
                        <div className="w-[10%] border-r-[0.5px] border-black text-center py-4 px-1">{startIndex + index + 1}</div>
                        <div className="w-[50%] relative border-r-[0.5px] border-black py-4 px-3 flex flex-col gap-3">
                            {readOnly ? (
                                <div className="font-bold text-sm">
                                    {specifications.find((s: any) => s.id === item.specification_id)?.specification || "Unknown Specification"}
                                </div>
                            ) : (
                                <Select value={String(item.specification_id || "")} onValueChange={(val) => handleItemChange(item.id, 'specification_id', Number(val))}>
                                    <SelectTrigger className="w-full h-8 text-xs font-bold border-none bg-slate-50 shadow-none">
                                        <SelectValue placeholder="Select Specification..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {specifications.map((s: any) => (
                                            <SelectItem key={s.id} value={String(s.id)}>{s.specification}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                            
                            {/* Render custom properties dynamically */}
                            {item.specification_id && specifications.find((s: any) => s.id === item.specification_id)?.custom_properties?.length > 0 && (
                                <div className="mt-2 pl-2 border-l-2 border-slate-200 space-y-2 flex flex-col">
                                    {specifications.find((s: any) => s.id === item.specification_id)?.custom_properties.map((prop: any) => {
                                        const currentValue = item.specification_values?.find(sv => sv.custom_specification_id === prop.id)?.field_value || "";
                                        
                                        if (readOnly) {
                                            return currentValue ? (
                                                <div key={prop.id} className="flex gap-2 text-[10px]">
                                                    <span className="font-bold text-slate-500 w-24">{prop.field_title}:</span>
                                                    <span className="font-medium text-slate-900">{currentValue}</span>
                                                </div>
                                            ) : null;
                                        }

                                        return (
                                            <div key={prop.id} className="flex flex-col gap-1">
                                                <label className="text-[9px] font-bold uppercase text-slate-400">{prop.field_title}</label>
                                                {prop.field_type === 'select' && prop.field_select ? (
                                                    <Select value={currentValue} onValueChange={(val) => handleSpecValueChange(item.id, prop.id, val)}>
                                                        <SelectTrigger className="w-full h-7 text-xs border-slate-200">
                                                            <SelectValue placeholder={`Select ${prop.field_title}`} />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {prop.field_select.map((opt: any) => (
                                                                <SelectItem key={opt.id || opt.options} value={opt.options}>{opt.options}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                ) : prop.field_type === 'number' ? (
                                                    <Input 
                                                        type="number"
                                                        value={currentValue}
                                                        onChange={(e) => handleSpecValueChange(item.id, prop.id, e.target.value)}
                                                        className="h-7 text-xs"
                                                        placeholder={`Enter ${prop.field_title}`}
                                                    />
                                                ) : (
                                                    <Input 
                                                        type="text"
                                                        value={currentValue}
                                                        onChange={(e) => handleSpecValueChange(item.id, prop.id, e.target.value)}
                                                        className="h-7 text-xs"
                                                        placeholder={`Enter ${prop.field_title}`}
                                                    />
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {!readOnly && item.id !== -1 && (
                                <button
                                    onClick={() => removeItem(item.id)}
                                    className="absolute cursor-pointer right-2 top-2 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-500 transition-opacity p-1 no-print bg-white rounded-full shadow-sm"
                                >
                                    <Trash2 className="h-3 w-3" />
                                </button>
                            )}
                        </div>
                        <div className="w-[10%] border-r-[0.5px] border-black py-4 px-1">
                            {readOnly ? (
                                <div className="text-center font-bold py-2">{item.id === -1 ? "" : item.no_of_items}</div>
                            ) : (
                                <input
                                    type="number"
                                    className={`${inputBase} text-center font-bold`}
                                    value={item.no_of_items || ""}
                                    onChange={(e) => handleItemChange(item.id, 'no_of_items', parseInt(e.target.value) || 0)}
                                />
                            )}
                        </div>
                        <div className="w-[15%] border-r-[0.5px] border-black py-4 px-1 flex items-center justify-center gap-1">
                            <span className="text-[9px] text-slate-400">INR</span>
                            {readOnly ? (
                                <div className="text-center font-bold py-2">{item.id === -1 ? "" : item.price_per_quantity?.toLocaleString()}</div>
                            ) : (
                                <input
                                    type="number"
                                    className={`${inputBase} text-center font-bold`}
                                    value={item.price_per_quantity || ""}
                                    onChange={(e) => handleItemChange(item.id, 'price_per_quantity', parseInt(e.target.value) || 0)}
                                />
                            )}
                        </div>
                        <div className="w-[15%] py-4 px-1 text-center font-bold relative">
                            {item.id === -1 ? "" : `₹${item.total.toLocaleString()}`}

                        </div>
                    </div>
                ))}
            </div>

            {showTotals && (
                <>
                    {!readOnly && (
                        <div className="border-t-[0.5px] border-black/10 py-2 px-3 no-print">
                            <button onClick={addItem} className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-colors">
                                <Plus className="h-3 w-3" /> Add Description Line
                            </button>
                        </div>
                    )}

                    <div className="flex border-t-[0.5px] border-black font-bold text-[11px]">
                        <div className="w-[10%] border-r-[0.5px] border-black py-2"></div>
                        <div className="w-[50%] border-r-[0.5px] border-black py-2 px-3 text-lg tracking-wider">Total</div>
                        <div className="w-[10%] border-r-[0.5px] border-black py-2"></div>
                        <div className="w-[15%] border-r-[0.5px] border-black py-2"></div>
                        <div className="w-[15%] py-2 text-center text-sm">₹{po.totalAmount.toLocaleString()}</div>
                    </div>
                    <div className=" border-t-[0.5px] border-black py-1.5 px-3 flex justify-end">
                        <span className="text-[10px] font-bold"><span className="text-slate-400 italic font-medium lowercase">In Words:</span> {numberToWords(po.totalAmount)}</span>
                    </div>
                </>
            )}
        </div>
    );

    const renderTermsAndGST = () => (
        <div className="mt-6 space-y-4">
            <div className="space-y-1">
                <h3 className="text-[11px] font-bold underline uppercase text-slate-900">Payment Terms</h3>
                <AutoResizeTextArea
                    className={cn(
                        "w-full text-xs leading-relaxed font-medium bg-slate-50/20 p-2 rounded-lg border border-transparent focus:border-slate-200 transition-all min-h-[40px]",
                        readOnly && "bg-slate-50/10 p-4 border-slate-100 min-h-[60px]"
                    )}
                    value={po.paymentTerms}
                    onChange={(val) => onPoChange?.({ ...po, paymentTerms: val })}
                    readOnly={readOnly}
                />
            </div>

            <div className="space-y-1">
                <h3 className="text-[11px] font-bold underline uppercase text-slate-900">GST</h3>
                <AutoResizeTextArea
                    className={cn(
                        "w-full text-xs leading-relaxed font-medium bg-slate-50/20 p-2 rounded-lg border border-transparent focus:border-slate-200 transition-all min-h-[30px]",
                        readOnly && "bg-slate-50/10 p-4 border-slate-100 min-h-[40px]"
                    )}
                    value={po.gst}
                    onChange={(val) => onPoChange?.({ ...po, gst: val })}
                    readOnly={readOnly}
                />
            </div>
        </div>
    );

    const renderNotes = () => (
        <div className="mt-4 space-y-1">
            <h3 className="text-[11px] font-bold underline uppercase text-slate-900">Notes</h3>
            <AutoResizeTextArea
                className={cn(
                    "w-full text-xs leading-relaxed font-medium bg-slate-50/20 p-2 rounded-lg border border-transparent focus:border-slate-200 transition-all min-h-[60px]",
                    readOnly && "bg-slate-50/10 p-4 border-slate-100 min-h-[100px]"
                )}
                value={po.notes}
                onChange={(val) => onPoChange?.({ ...po, notes: val })}
                readOnly={readOnly}
            />
        </div>
    );

    const renderAuthorization = () => (
        <div className="mt-auto pt-12">
            <div className="flex justify-between items-end px-12 pb-12">
                <div className="flex flex-col items-center">
                    <div className="w-32 h-16 border-b border-black mb-2 flex items-center justify-center italic text-xs text-slate-300">AUTHORIZATION</div>
                    <div className="text-center">
                        <p className="font-bold text-xs uppercase">Pavithran K V</p>
                        <p className="text-[10px] font-medium text-slate-500 uppercase">Chairman</p>
                        <p className="text-[11px] font-bold mt-1">Date : {po.date}</p>
                    </div>
                </div>
                <div className="h-24 w-24 rounded-full border-2 border-slate-100 flex items-center justify-center flex-col opacity-50 relative rotate-12">
                    <div className="text-[8px] font-black uppercase tracking-tighter text-slate-200">Official Stamp</div>
                    <div className="absolute inset-2 border border-slate-100 rounded-full border-dashed" />
                </div>
            </div>
        </div>
    );

    return (
        <div className="flex flex-col items-center gap-12 print:p-0 print:gap-0">
            {/* PAGE 1 */}
            <div className="bg-white w-[210mm] min-h-[297mm] shadow-lg p-12 text-black font-sans relative flex flex-col overflow-hidden print:shadow-none print:w-full print:min-h-screen">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold tracking-[0.2em] uppercase">Purchase Order</h1>
                </div>
                {renderHeader()}



                <div className="mb-8 grid grid-cols-2 gap-8">
                    <div className="space-y-1">
                        <span className="text-xs font-bold block mb-2 underline uppercase">To:</span>
                        {readOnly ? (
                            <div className="font-bold text-sm block mb-1">{po.clientDetails.name}</div>
                        ) : (
                            <Popover open={open} onOpenChange={setOpen}>
                                <PopoverTrigger asChild>
                                    <button
                                        type="button"
                                        className="flex items-center justify-between w-full font-bold text-sm bg-transparent outline-none mb-1 cursor-pointer hover:bg-slate-50 transition-colors py-1 text-left rounded"
                                    >
                                        <span className={po.clientDetails.name ? "text-black" : "text-slate-400"}>
                                            {po.clientDetails.name || "Select Vendor..."}
                                        </span>
                                        <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                                    </button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[350px] p-0" align="start">
                                    <div className="p-2 flex flex-col gap-2">
                                        <div className="px-2 pb-2 border-b border-slate-100">
                                            <input
                                                className="flex h-9 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                                                placeholder="Search vendor..."
                                                value={vendorSearchQuery}
                                                onChange={(e) => setVendorSearchQuery(e.target.value)}
                                            />
                                        </div>

                                        <div className="max-h-[300px] overflow-y-auto overflow-x-hidden flex flex-col">
                                            <div
                                                className="p-2 border-b border-slate-100 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors rounded-sm"
                                                onClick={() => {
                                                    setIsNewVendorDialogOpen(true)
                                                    setOpen(false)
                                                }}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <div className="p-1.5 bg-primary/10 rounded-full">
                                                        <Plus className="h-3 w-3 text-primary" />
                                                    </div>
                                                    <span className="text-xs font-bold text-primary">Create New Vendor</span>
                                                </div>
                                            </div>

                                            {filteredVendors.length === 0 ? (
                                                <div className="py-6 text-center text-sm">No vendor found.</div>
                                            ) : (
                                                <>
                                                    <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Existing Vendors</div>
                                                    {filteredVendors.map((vendor) => (
                                                        <div
                                                            key={vendor.id}
                                                            className="relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-slate-100 transition-colors cursor-pointer"
                                                            onClick={() => {
                                                                onPoChange?.({
                                                                    ...po,
                                                                    ventureId: vendor.id,
                                                                    clientDetails: {
                                                                        name: vendor.name,
                                                                        address: vendor.address || "",
                                                                        attn: vendor.contactPersons?.find(p => p.isPrimary)?.name || "",
                                                                        email: vendor.email || "",
                                                                        phone: vendor.contactPersons?.find(p => p.isPrimary)?.phone || ""
                                                                    }
                                                                })
                                                                setOpen(false)
                                                            }}
                                                        >
                                                            <div className="flex items-center gap-3 w-full">
                                                                <div className="flex-1 flex flex-col gap-0.5">
                                                                    <div className="flex items-center justify-between">
                                                                        <span className="font-bold text-xs">{vendor.name}</span>
                                                                        <span className="text-[9px] text-slate-400 font-medium">{vendor.id}</span>
                                                                    </div>
                                                                    <div className="flex items-center gap-2 text-[10px] text-slate-500">
                                                                        <IconUser className="h-2.5 w-2.5" />
                                                                        <span className="truncate max-w-[120px]">{vendor.contactPersons?.find(p => p.isPrimary)?.name || 'No Contact'}</span>
                                                                        <span className="text-slate-200">|</span>
                                                                        <IconPhone className="h-2.5 w-2.5" />
                                                                        <span>{vendor.contactPersons?.find(p => p.isPrimary)?.phone || 'No Phone'}</span>
                                                                    </div>
                                                                </div>
                                                                <Check
                                                                    className={cn(
                                                                        "h-4 w-4 text-primary",
                                                                        po.clientDetails.name === vendor.name ? "opacity-100" : "opacity-0"
                                                                    )}
                                                                />
                                                            </div>
                                                        </div>
                                                    ))}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        )}
                        {po.clientDetails.name && (
                            <div className="mt-2 space-y-3">
                                {/* <div className="font-bold text-sm block text-black">{po.clientDetails.name}</div> */}
                                {readOnly ? (
                                    <div className="text-xs font-medium whitespace-pre-wrap text-slate-600">{po.clientDetails.address}</div>
                                ) : (
                                    <AutoResizeTextArea
                                        className={cn(inputBase, "text-xs font-medium text-slate-600")}
                                        value={po.clientDetails.address}
                                        onChange={(val) => onPoChange?.({ ...po, clientDetails: { ...po.clientDetails, address: val } })}
                                        placeholder="Add address..."
                                        readOnly={readOnly}
                                    />
                                )}
                                <div className=" border-slate-50 space-y-1.5">

                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest w-12">Email:</span>
                                        {readOnly ? (
                                            <span className="text-xs font-medium text-slate-600">{po.clientDetails.email || "N/A"}</span>
                                        ) : (
                                            <input
                                                className="text-xs font-medium text-slate-600 bg-transparent border-none p-0 focus:outline-none w-full"
                                                value={po.clientDetails.email || ""}
                                                onChange={(e) => onPoChange?.({ ...po, clientDetails: { ...po.clientDetails, email: e.target.value } })}
                                                placeholder="Add email..."
                                            />
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest w-12">Attn:</span>
                                        {readOnly ? (
                                            <span className="text-xs font-bold text-slate-700">{po.clientDetails.attn || "N/A"}</span>
                                        ) : (
                                            <input
                                                className="text-xs font-bold text-slate-700 bg-transparent border-none p-0 focus:outline-none w-full"
                                                value={po.clientDetails.attn || ""}
                                                onChange={(e) => onPoChange?.({ ...po, clientDetails: { ...po.clientDetails, attn: e.target.value } })}
                                                placeholder="Add contact name..."
                                            />
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest w-12">Phone:</span>
                                        {readOnly ? (
                                            <span className="text-xs font-medium text-slate-600">{po.clientDetails.phone || "N/A"}</span>
                                        ) : (
                                            <input
                                                className="text-xs font-medium text-slate-600 bg-transparent border-none p-0 focus:outline-none w-full"
                                                value={po.clientDetails.phone || ""}
                                                onChange={(e) => onPoChange?.({ ...po, clientDetails: { ...po.clientDetails, phone: e.target.value } })}
                                                placeholder="Add phone..."
                                            />
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {renderItemsTable(p1Items, 0, totalPages === 1)}

                <VendorDialog
                    open={isNewVendorDialogOpen}
                    onOpenChange={setIsNewVendorDialogOpen}
                    onSave={(vendor) => {
                        onPoChange?.({
                            ...po,
                            ventureId: vendor.id,
                            clientDetails: {
                                name: vendor.name,
                                address: vendor.address || "",
                                attn: vendor.contactPersons?.find(p => p.isPrimary)?.name || "",
                                email: vendor.email || "",
                                phone: vendor.contactPersons?.find(p => p.isPrimary)?.phone || vendor.phone || ""
                            }
                        })
                        setOpen(false)
                    }}
                    editingVendor={null}
                />

                {totalPages === 1 && (
                    <>
                        {renderTermsAndGST()}
                        {renderNotes()}
                        {renderAuthorization()}
                    </>
                )}

                {renderFooter(1)}
            </div>

            {/* SUBSEQUENT PAGES */}
            {subsequentPages.map((pageItems, pageIdx) => {
                const pageNumber = pageIdx + 2;
                const isLastPage = pageNumber === totalPages;

                return (
                    <div key={pageIdx} className="bg-white w-[210mm] min-h-[297mm] shadow-2xl p-12 text-black font-sans relative flex flex-col overflow-hidden print:shadow-none print:w-full print:min-h-screen break-before-page">
                        {renderSecondaryHeader(pageNumber)}

                        {renderItemsTable(pageItems, ITEMS_PER_FIRST_PAGE + pageIdx * ITEMS_PER_SUBSEQUENT_PAGE, isLastPage)}

                        {isLastPage && (
                            <>
                                {renderTermsAndGST()}
                                {renderNotes()}
                                {renderAuthorization()}
                            </>
                        )}

                        {renderFooter(pageNumber)}
                    </div>
                );
            })}
        </div>
    )
}

export default PurchaseOrderForm
