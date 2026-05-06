"use client"

import { useRef, useEffect, useLayoutEffect, useState } from "react"
import { Trash2, Check, ChevronsUpDown, Phone as IconPhone, User as IconUser, Plus, Info } from "lucide-react"
import Logo from "@/assets/images/RDSLogo.png"
import { cn } from "@/lib/utils"
import {
    type PurchaseOrder,
    type PurchaseOrderItem,
} from "./purchase-order-types"
import { numberToWords } from "@/lib/numberToWords"

import { VendorCreateDialog } from "@/components/vendors/VendorCreateDialog"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { getVendors } from "@/store/slices/vendorslice"
import { fetchCompanyList } from "@/store/slices/companyslice"
import { getSpecifications, fetchAssetTypes } from "@/store/slices/specificationSlice"
import { AssetForm, type AssetFormValues, initialAssetFormValues } from "@/components/assets/AssetForm"
import { generateDescriptionFromAssetDetails } from "@/components/purchase-orders/purchaseOrderUtils"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { formatCurrency } from "@/utils/currencyUtils"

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

interface DescriptionCellProps {
    item: PurchaseOrderItem;
    assetTypes: any[];
    inputBase: string;
    onAssetDetailsChange: (newValues: AssetFormValues) => void;
    onDetailsChange: (details: string) => void;
}

const DescriptionCell: React.FC<DescriptionCellProps> = ({
    item,
    assetTypes,
    inputBase,
    onAssetDetailsChange,
    onDetailsChange,
}) => {
    const [open, setOpen] = useState(false)

    const defaultValues: AssetFormValues = item.assetDetails || {
        ...initialAssetFormValues,
        poQty: item.no_of_items || 1,
        poRate: item.price_per_quantity || 0,
    };

    // Lookup Asset Type name for the Title
    const assetTypeName = item.assetDetails?.type || assetTypes.find(t => t.id == item.asset_type_id)?.name;

    return (
        <div className="flex flex-col gap-1 w-full relative group/desc">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        className={cn(
                            inputBase,
                            "flex flex-col items-center justify-center w-full min-h-[32px] rounded cursor-pointer hover:bg-slate-50 transition-colors py-1 px-2 border border-transparent hover:border-slate-200"
                        )}
                    >
                        {assetTypeName ? (
                            <span className="font-bold text-sm text-center">{assetTypeName}</span>
                        ) : (
                            <span className="text-sm font-bold text-slate-400 italic hover:text-primary transition-colors flex items-center gap-1 justify-center">
                                <Plus className="h-3.5 w-3.5" /> Add Item
                            </span>
                        )}
                    </button>
                </PopoverTrigger>
                <PopoverContent
                    className="w-[500px] max-h-[85vh] overflow-y-auto p-5 shadow-2xl border-slate-200"
                    align="center"
                    side="right"
                    sideOffset={10}
                >
                    <AssetForm
                        values={defaultValues}
                        onChange={(newValues) => onAssetDetailsChange(newValues)}
                        existingAssets={[]}
                        isPO={true}
                    />
                </PopoverContent>
            </Popover>

            {/* Description / Details textarea */}
            <AutoResizeTextArea
                value={item.description || ""}
                onChange={onDetailsChange}
                placeholder="Specifications & Details..."
                className={cn(inputBase, "text-[11px] text-center leading-snug")}
            />
        </div>
    )
}

interface PurchaseOrderFormProps {
    po: PurchaseOrder
    onPoChange?: (po: PurchaseOrder) => void
    readOnly?: boolean
    isEditing?: boolean
}

const PurchaseOrderForm: React.FC<PurchaseOrderFormProps> = ({ po, onPoChange, readOnly = false, isEditing = false }) => {
    const [open, setOpen] = useState(false)
    const [companyOpen, setCompanyOpen] = useState(false)
    const [companySearchQuery, setCompanySearchQuery] = useState("")
    const [isNewVendorDialogOpen, setIsNewVendorDialogOpen] = useState(false)
    const [vendorSearchQuery, setVendorSearchQuery] = useState("")

    const dispatch = useAppDispatch()
    const backendVendors = useAppSelector((state) => state.vendor?.vendor) || []
    const companies = useAppSelector((state) => state.company?.companies) || []
    const specifications = useAppSelector((state) => state.specification?.specifications) || []
    const assetTypes = useAppSelector((state) => state.specification?.assetTypes) || []

    // Fetch vendors, companies, specifications, and asset types from backend on mount
    useEffect(() => {
        dispatch(getVendors({ page: 1, limit: 100 }))
        dispatch(fetchCompanyList({ limit: 100 }))
        dispatch(getSpecifications())
        dispatch(fetchAssetTypes())
    }, [dispatch])



    const filteredVendors = backendVendors.filter((vendor: any) =>
        vendor.name?.toLowerCase().includes(vendorSearchQuery.toLowerCase()) ||
        String(vendor.id).toLowerCase().includes(vendorSearchQuery.toLowerCase())
    )

    const filteredCompanies = companies.filter((c: any) =>
        c.name?.toLowerCase().includes(companySearchQuery.toLowerCase()) ||
        String(c.id).toLowerCase().includes(companySearchQuery.toLowerCase())
    )

    // Persistence for vendor details removed per user request


    const handleAssetDetailsChange = (itemId: number, newValues: AssetFormValues) => {
        if (readOnly || !onPoChange) return;

        const specDef = newValues.purchaseType
            ? specifications.find((s: any) => s.specification?.toLowerCase() === String(newValues.purchaseType).toLowerCase())
            : null;

        const assetTypeDef = newValues.type
            ? assetTypes.find((t: any) => t.name?.toLowerCase() === String(newValues.type).toLowerCase())
            : null;

        const newItems = po.items.map((item: PurchaseOrderItem) => {
            if (item.id === itemId) {
                const autoDesc = generateDescriptionFromAssetDetails(newValues);
                const allLines = (item.description || "").split('\n');
                const restLines = allLines.slice(1).join('\n');

                return {
                    ...item,
                    assetDetails: newValues,
                    specification_id: specDef?.id ?? undefined,
                    asset_type_id: assetTypeDef?.id ?? undefined,
                    description: restLines ? `${autoDesc}\n${restLines}` : autoDesc,
                    no_of_items: newValues.poQty ?? item.no_of_items,
                    price_per_quantity: newValues.poRate ?? item.price_per_quantity,
                    total: (newValues.poQty ?? item.no_of_items) * (newValues.poRate ?? item.price_per_quantity)
                };
            }
            return item;
        });

        const total = newItems.reduce<number>((sum, item: any) => sum + (item.total || 0), 0);
        onPoChange({ ...po, items: newItems as PurchaseOrderItem[], total_amount: total });
    };

    // const handleSpecChange = (itemId: number, specId: number) => {
    //     if (readOnly || !onPoChange) return
    //     const newItems = po.items.map((item: PurchaseOrderItem) => {
    //         if (item.id === itemId) {
    //             const allLines = (item.description || "").split('\n')
    //             const restLines = allLines.slice(1).join('\n')
    //             return {
    //                 ...item,
    //                 specification_id: specId,
    //                 asset_type_id: undefined,
    //                 specification_values: [],
    //                 description: restLines ? `\n${restLines}` : "",
    //             }
    //         }
    //         return item
    //     })
    //     onPoChange({ ...po, items: newItems, totalAmount: newItems.reduce((s, i) => s + i.total, 0) })
    // }

    // const handleAssetTypeChange = (itemId: number, assetTypeId: number, assetTypeName: string) => {
    //     if (readOnly || !onPoChange) return
    //     const newItems = po.items.map((item: PurchaseOrderItem) => {
    //         if (item.id === itemId) {
    //             const allLines = (item.description || "").split('\n')
    //             const restLines = allLines.slice(1).join('\n')
    //             return {
    //                 ...item,
    //                 asset_type_id: assetTypeId,
    //                 description: restLines ? `${assetTypeName}\n${restLines}` : assetTypeName,
    //             }
    //         }
    //         return item
    //     })
    //     onPoChange({ ...po, items: newItems, totalAmount: newItems.reduce((s, i) => s + i.total, 0) })
    // }

    const handleItemChange = (id: number, field: keyof PurchaseOrderItem, value: string | number | undefined) => {
        if (readOnly || !onPoChange) return

        const newItems = po.items.map((item: PurchaseOrderItem) => {
            if (item.id === id) {
                const updated: any = { ...item, [field]: value }

                if (field === 'specification_id') {
                    updated.specification_values = [];
                }

                if (field === 'no_of_items' || field === 'price_per_quantity') {
                    updated.total = (Number(updated.no_of_items) || 0) * (Number(updated.price_per_quantity) || 0)
                    // Keep the underlying asset form values in sync so the asset-edit step reflects these changes
                    if (updated.assetDetails) {
                        updated.assetDetails = {
                            ...updated.assetDetails,
                            poQty: field === 'no_of_items' ? (Number(value) || 0) : updated.assetDetails.poQty,
                            poRate: field === 'price_per_quantity' ? (Number(value) || 0) : updated.assetDetails.poRate,
                        }
                    }
                }
                return updated
            }
            return item
        })
        const total = newItems.reduce((sum: number, item: PurchaseOrderItem) => sum + item.total, 0)
        onPoChange({ ...po, items: newItems, total_amount: total })
    }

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
        onPoChange({ ...po, items: newItems, total_amount: total })
    }

    const inputBase = readOnly
        ? "bg-transparent border-none outline-none w-full"
        : "bg-transparent border-none outline-none focus:bg-slate-50 transition-colors w-full"


    // --- Multi-page logic using progressive DOM measurement ---
    // Strategy: try fitting all sections on the last items page, then progressively
    // remove sections one by one until it fits. Removed sections go to the next page.
    // Sections are NEVER split across pages — each section stays intact.
    //
    // splitLevel controls what stays on the last items page:
    //   0 = all sections (terms + GST + notes + auth)
    //   1 = terms + GST + notes (auth moves to next page)
    //   2 = terms + GST (notes + auth move to next page)
    //   3 = terms only (GST + notes + auth move to next page)
    //   4 = nothing (all sections move to next page)
    const ITEMS_PER_FIRST_PAGE = 4;
    const ITEMS_PER_SUBSEQUENT_PAGE = 8;

    const p1Items = po.items.slice(0, ITEMS_PER_FIRST_PAGE);
    const remainingAfterP1 = po.items.slice(ITEMS_PER_FIRST_PAGE);

    const subsequentPages: PurchaseOrderItem[][] = [];
    for (let i = 0; i < remainingAfterP1.length; i += ITEMS_PER_SUBSEQUENT_PAGE) {
        subsequentPages.push(remainingAfterP1.slice(i, i + ITEMS_PER_SUBSEQUENT_PAGE));
    }

    const [splitLevel, setSplitLevel] = useState(0);
    const lastItemsPageRef = useRef<HTMLDivElement>(null);

    // Reset split level when data changes so we re-measure fresh
    useLayoutEffect(() => {
        setSplitLevel(0);
    }, [po.items.length, po.payment_terms, po.gst, po.notes]);

    // After render, measure the last items page. If it overflows, increment
    // splitLevel to remove one more section until it fits (max level = 5).
    useLayoutEffect(() => {
        if (splitLevel >= 5) return;
        const el = lastItemsPageRef.current;
        if (!el) return;
        if (el.scrollHeight > el.clientHeight + 2) {
            setSplitLevel(prev => Math.min(prev + 1, 5));
        }
    });

    const hasOverflow = splitLevel > 0;
    const totalPages = 1 + subsequentPages.length + (hasOverflow ? 1 : 0);

    // splitLevel controls what stays on the last items page:
    //   0 = all sections (terms + GST + notes + auth)
    //   1 = terms + GST + notes (auth moves to overflow)
    //   2 = terms + GST (notes + auth move to overflow)
    //   3 = terms (GST + notes + auth move to overflow)
    //   4 = nothing, only items (all sections move to overflow)
    //   5 = fallback, same as 4
    const showTermsOnItemsPage = splitLevel < 4;
    const showGSTOnItemsPage = splitLevel < 3;
    const showNotesOnItemsPage = splitLevel < 2;
    const showAuthOnItemsPage = splitLevel < 1;

    const showTermsOnOverflow = splitLevel >= 4;
    const showGSTOnOverflow = splitLevel >= 3;
    const showNotesOnOverflow = splitLevel >= 2;
    const showAuthOnOverflow = splitLevel >= 1;

    const renderHeader = () => (
        <div className="flex justify-between items-start mb-8 shrink-0">

            <div className="w-2/3">
                {/* Company: selector in create, locked display in edit/readOnly */}
                {!readOnly && !isEditing ? (
                    <div className="mb-1">
                        <Popover open={companyOpen} onOpenChange={setCompanyOpen}>
                            <PopoverTrigger asChild>
                                <button
                                    type="button"
                                    className="flex items-center justify-between w-full font-bold text-base text-primary bg-transparent outline-none cursor-pointer hover:bg-slate-50 transition-colors py-1 text-left rounded"
                                >
                                    <span className={po.company_details?.name ? "text-primary" : "text-slate-400"}>
                                        {po.company_details?.name || "Select Company..."}
                                    </span>
                                    <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                                </button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[380px] p-0" align="start">
                                <div className="p-2 flex flex-col gap-2">
                                    <div className="px-2 pb-2 border-b border-slate-100">
                                        <input
                                            className="flex h-9 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
                                            placeholder="Search company..."
                                            value={companySearchQuery}
                                            onChange={(e) => setCompanySearchQuery(e.target.value)}
                                        />
                                    </div>
                                    <div className="max-h-[300px] overflow-y-auto flex flex-col">
                                        {filteredCompanies.length === 0 ? (
                                            <div className="py-6 text-center text-sm text-slate-500">No company found.</div>
                                        ) : (
                                            filteredCompanies.map((company: any) => (
                                                <div
                                                    key={company.id}
                                                    className="relative flex select-none items-center rounded-sm px-2 py-2 text-sm hover:bg-slate-100 transition-colors cursor-pointer"
                                                    onClick={() => {
                                                        onPoChange?.({
                                                            ...po,
                                                            company_id: company.id,
                                                            company_details: {
                                                                name: company.name,
                                                                addressline1: company.addressline1 || company.address?.addressline1,
                                                                addressline2: company.addressline2 || company.address?.addressline2,
                                                                city: company.city || company.address?.city,
                                                                state: company.state || company.address?.state,
                                                                pincode: company.pincode || company.address?.pincode,
                                                                taxType: company.taxType,
                                                                taxNumber: company.taxNumber,
                                                                registrationNumber: company.registrationNumber,
                                                                email: company.email || company.address?.email,
                                                                phone: company.phone || company.address?.phone,
                                                            }
                                                        })
                                                        setCompanyOpen(false)
                                                        setCompanySearchQuery("")
                                                    }}
                                                >
                                                    <div className="flex items-center gap-3 w-full">
                                                        <div className="flex-1 flex flex-col gap-0.5">
                                                            <div className="flex items-center justify-between">
                                                                <span className="font-bold text-xs">{company.name}</span>
                                                                <span className="text-[9px] text-slate-400 font-medium">{company.id}</span>
                                                            </div>
                                                            {company.taxNumber && (
                                                                <span className="text-[10px] text-slate-500 truncate">Tax: {company.taxNumber}</span>
                                                            )}
                                                        </div>
                                                        <Check
                                                            className={cn(
                                                                "h-4 w-4 text-primary shrink-0",
                                                                po.company_id === company.id ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </PopoverContent>
                        </Popover>
                        <div className="flex items-center gap-1 mt-1 no-print rounded py-1 w-fit">
                            <Info className="h-3 w-3 text-amber-500/50 shrink-0" />
                            <p className="text-[9px] text-amber-600/50 font-semibold">Company cannot be changed after saving.</p>
                        </div>
                    </div>
                ) : (
                    <h2 className="text-base font-bold text-primary mb-1">
                        {po.company_details?.name || "—"}
                    </h2>
                )}
                <div className="text-[11px] leading-relaxed text-slate-600 font-medium">
                    {po.company_details?.addressline1 && <p>{po.company_details.addressline1}</p>}
                    {po.company_details?.addressline2 && <p>{po.company_details.addressline2}</p>}
                    {(po.company_details?.city || po.company_details?.state) && (
                        <p>{[po.company_details.city, po.company_details.state].filter(Boolean).join(" , ")}</p>
                    )}
                    {(po.company_details?.taxNumber || po.company_details?.registrationNumber) && (
                        <p>
                            {po.company_details.taxNumber && <>{po.company_details.taxType || "GSTIN"}: {po.company_details.taxNumber}</>}
                            {po.company_details.taxNumber && po.company_details.registrationNumber && "   "}
                            {po.company_details.registrationNumber && <>CIN: {po.company_details.registrationNumber}</>}
                        </p>
                    )}
                    {(po.company_details?.state || po.company_details?.pincode) && (
                        <p>State Name : {po.company_details.state}{po.company_details.pincode && `, Code : ${po.company_details.pincode}`}</p>
                    )}
                    {po.company_details?.email && <p>E-Mail : {po.company_details.email}</p>}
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
                                <span>{po.issue_date}</span>
                            ) : (
                                <input
                                    type="date"
                                    value={po.issue_date}
                                    onChange={(e) => onPoChange?.({ ...po, issue_date: e.target.value })}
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
                    Ref: {po.id.split('_')[1] || '00'} dated {po.issue_date}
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
                PO: {po.id} • Date: {po.issue_date}
            </div>
        </div>
    );

    const renderFooter = (page: number) => (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-300 uppercase tracking-widest">
            Page {page} of {totalPages}
        </div>
    );

    const renderItemsTable = (items: PurchaseOrderItem[], startIndex: number, showTotals: boolean) => (
        <div className="border-[0.5px] border-black flex flex-col shrink-0">
            <div className="flex bg-slate-50/50 border-b-[0.5px] border-black font-bold text-[11px] uppercase tracking-wider text-center">
                <div className="w-[10%] border-r-[0.5px] border-black py-2">S. No.</div>
                <div className="w-[50%] border-r-[0.5px] border-black py-2">Description</div>
                <div className="w-[10%] border-r-[0.5px] border-black py-2">Qty</div>
                <div className="w-[15%] border-r-[0.5px] border-black py-2">Rate</div>
                <div className="w-[15%] py-2">Total</div>
            </div>

            <div className="flex flex-col">
                {(items.length > 0 ? items : [{ id: -1, no_of_items: 0, price_per_quantity: 0, total: 0 } as PurchaseOrderItem]).map((item, index) => (
                    <div key={item.id} className="flex border-b-[0.5px] border-black/20 text-[11px] group relative h-fit min-h-[60px]">
                        <div className="w-[10%] border-r-[0.5px] border-black text-center py-4 px-1">{startIndex + index + 1}</div>
                        <div className="w-[50%] relative border-r-[0.5px] border-black py-4 px-3 flex flex-col gap-1">
                            {item.id === -1 ? null : readOnly ? (() => {
                                const assetTypeName = item.assetDetails?.type || assetTypes.find(t => t.id == item.asset_type_id)?.name;

                                return (
                                    <>
                                        {assetTypeName && <div className="font-bold text-sm text-center">{assetTypeName}</div>}
                                        {item.description ? (
                                            <div className="text-[11px] text-center whitespace-pre-wrap break-words leading-snug">
                                                {item.description}
                                            </div>
                                        ) : !assetTypeName ? (
                                            <div className="text-xs text-slate-400 italic">No description</div>
                                        ) : null}
                                    </>
                                );
                            })() : (
                                <DescriptionCell
                                    item={item}
                                    assetTypes={assetTypes}
                                    inputBase={inputBase}
                                    onAssetDetailsChange={(newValues) => handleAssetDetailsChange(item.id, newValues)}
                                    onDetailsChange={(val) => handleItemChange(item.id, 'description', val)}
                                />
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
                        <div className="w-[10%] border-r-[0.5px] flex items-center justify-center border-black py-4 px-1">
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
                        <div className="w-[15%] py-4 px-1 text-center flex items-center justify-center font-bold relative">
                            {item.id === -1 ? "" : formatCurrency(item.total, 'INR')}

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
                        <div className="w-[15%] py-2 text-center text-sm">{formatCurrency(po.total_amount ?? 0, 'INR')}</div>
                    </div>
                    <div className=" border-t-[0.5px] border-black py-1.5 px-3 flex justify-end">
                        <span className="text-[10px] font-bold"><span className="text-slate-400 italic font-medium lowercase">In Words:</span> {numberToWords(po.total_amount ?? 0)}</span>
                    </div>
                </>
            )}
        </div>
    );

    const renderPaymentTerms = () => (
        <div className="mt-6 space-y-1 shrink-0">
            <h3 className="text-[11px] font-bold underline uppercase text-slate-900">Payment Terms</h3>
            <AutoResizeTextArea
                className={cn(
                    "w-full text-xs leading-relaxed font-medium bg-slate-50/20 p-2 rounded-lg border border-transparent focus:border-slate-200 transition-all min-h-[40px]",
                    readOnly && "bg-slate-50/10 p-4 border-slate-100 min-h-[60px]"
                )}
                value={po.payment_terms}
                onChange={(val) => onPoChange?.({ ...po, payment_terms: val })}
                readOnly={readOnly}
            />
        </div>
    );

    const renderGST = () => (
        <div className="mt-4 space-y-1 shrink-0">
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
    );

    const renderNotes = () => (
        <div className="mt-4 space-y-1 shrink-0">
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
                        <p className="text-[11px] font-bold mt-1">Date : {po.issue_date}</p>
                    </div>
                </div>
                <div className="h-24 w-24 rounded-full border-2 border-slate-100 flex items-center justify-center flex-col opacity-50 relative rotate-12">
                    <div className="text-[8px] font-black uppercase tracking-tighter text-slate-200">Official Stamp</div>
                    <div className="absolute inset-2 border border-slate-100 rounded-full border-dashed" />
                </div>
            </div>
        </div>
    );

    const isSinglePageItems = subsequentPages.length === 0;

    return (
        <div className="flex flex-col items-center print:p-0 print:gap-0" style={{ gap: '12px' }}>
            {/* PAGE 1 — fixed A4 size */}
            <div
                ref={isSinglePageItems ? lastItemsPageRef : undefined}
                className="bg-white w-[210mm] h-[297mm] shadow-lg p-12 text-black font-sans relative flex flex-col overflow-hidden print:shadow-none print:w-full po-print-page"
            >
                <div className="text-center mb-8 shrink-0">
                    <h1 className="text-2xl font-bold tracking-[0.2em] uppercase">Purchase Order</h1>
                </div>
                {renderHeader()}



                <div className="mb-8 grid grid-cols-2 gap-8 shrink-0">
                    <div className="space-y-1">
                        <span className="text-xs font-bold block mb-2 underline uppercase">To:</span>
                        {readOnly ? (
                            <div className="font-bold text-sm block mb-1">{po.client_details.name}</div>
                        ) : (
                            <Popover open={open} onOpenChange={setOpen}>
                                <PopoverTrigger asChild>
                                    <button
                                        type="button"
                                        className="flex items-center justify-between w-full font-bold text-sm bg-transparent outline-none mb-1 cursor-pointer hover:bg-slate-50 transition-colors py-1 text-left rounded"
                                    >
                                        <span className={po.client_details.name ? "text-black" : "text-slate-400"}>
                                            {po.client_details.name || "Select Vendor..."}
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
                                                                const primaryContact = (vendor.contactPersons as any[])?.find(p => p.isPrimary || p.is_primary);
                                                                onPoChange?.({
                                                                    ...po,
                                                                    vendor_id: vendor.id,
                                                                    client_details: {
                                                                        name: vendor.name,
                                                                        address: vendor.address || "",
                                                                        attn: primaryContact?.name || "",
                                                                        email: (primaryContact?.email && primaryContact.email.trim() !== "") ? primaryContact.email : (vendor.email || ""),
                                                                        phone: (primaryContact?.phone && primaryContact.phone.trim() !== "") ? primaryContact.phone : (vendor.phone || "")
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
                                                                        <span className="truncate max-w-[120px]">{(vendor.contactPersons as any[])?.find(p => p.isPrimary || p.is_primary)?.name || 'No Contact'}</span>
                                                                        <span className="text-slate-200">|</span>
                                                                        <IconPhone className="h-2.5 w-2.5" />
                                                                        <span>{(vendor.contactPersons as any[])?.find(p => p.isPrimary || p.is_primary)?.phone || 'No Phone'}</span>
                                                                    </div>
                                                                </div>
                                                                <Check
                                                                    className={cn(
                                                                        "h-4 w-4 text-primary",
                                                                        po.client_details.name === vendor.name ? "opacity-100" : "opacity-0"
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

                        {po.client_details.name && (
                            <div className="mt-2 space-y-2">
                                <div className="text-xs font-medium whitespace-pre-wrap text-slate-600 leading-relaxed">
                                    {po.client_details.address}
                                </div>
                                <div className="space-y-1">
                                    {po.client_details.attn && (
                                        <div className="flex items-start gap-3">
                                            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest w-12 mt-0.5">Attn:</span>
                                            <span className="text-xs font-bold text-slate-700">{po.client_details.attn}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest w-12">Email:</span>
                                        <span className="text-xs font-medium text-slate-600">
                                            {(po.client_details.email && po.client_details.email.toLowerCase() !== "n/a") ? po.client_details.email : ""}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest w-12">Phone:</span>
                                        <span className="text-xs font-medium text-slate-600">
                                            {(po.client_details.phone && po.client_details.phone.toLowerCase() !== "n/a") ? po.client_details.phone : ""}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {renderItemsTable(p1Items, 0, isSinglePageItems)}

                {/* Trailing sections — progressively show what fits */}
                {isSinglePageItems && (
                    <>
                        {showTermsOnItemsPage && renderPaymentTerms()}
                        {showGSTOnItemsPage && renderGST()}
                        {showNotesOnItemsPage && renderNotes()}
                        {showAuthOnItemsPage && renderAuthorization()}
                    </>
                )}

                <VendorCreateDialog
                    open={isNewVendorDialogOpen}
                    onOpenChange={setIsNewVendorDialogOpen}
                    onSave={(vendor: any) => {
                        onPoChange?.({
                            ...po,
                            vendor_id: vendor.id,
                            client_details: {
                                name: vendor.name,
                                address: vendor.address || "",
                                attn: vendor.contactPersons?.find((p: any) => p.isPrimary)?.name || "",
                                email: (vendor.contactPersons?.find((p: any) => p.isPrimary)?.email && vendor.contactPersons.find((p: any) => p.isPrimary).email.trim() !== "") ? vendor.contactPersons.find((p: any) => p.isPrimary).email : (vendor.email || ""),
                                phone: (vendor.contactPersons?.find((p: any) => p.isPrimary)?.phone && vendor.contactPersons.find((p: any) => p.isPrimary).phone.trim() !== "") ? vendor.contactPersons.find((p: any) => p.isPrimary).phone : (vendor.phone || "")
                            }
                        })
                        setOpen(false)
                    }}
                />

                {renderFooter(1)}
            </div>

            {/* ADDITIONAL ITEM PAGES — fixed A4 size, sections never split */}
            {subsequentPages.map((pageItems, pageIdx) => {
                const pageNumber = pageIdx + 2;
                const isLastItemsPage = pageIdx === subsequentPages.length - 1;

                return (
                    <div
                        key={pageIdx}
                        ref={isLastItemsPage ? lastItemsPageRef : undefined}
                        className="bg-white w-[210mm] h-[297mm] shadow-2xl p-12 text-black font-sans relative flex flex-col overflow-hidden print:shadow-none print:w-full break-before-page po-print-page"
                    >
                        {renderSecondaryHeader(pageNumber)}
                        {renderItemsTable(pageItems, ITEMS_PER_FIRST_PAGE + pageIdx * ITEMS_PER_SUBSEQUENT_PAGE, isLastItemsPage)}
                        {isLastItemsPage && (
                            <>
                                {showTermsOnItemsPage && renderPaymentTerms()}
                                {showGSTOnItemsPage && renderGST()}
                                {showNotesOnItemsPage && renderNotes()}
                                {showAuthOnItemsPage && renderAuthorization()}
                            </>
                        )}
                        {renderFooter(pageNumber)}
                    </div>
                );
            })}

            {/* OVERFLOW PAGE: shows only the sections that didn't fit */}
            {hasOverflow && (
                <div className="bg-white w-[210mm] h-[297mm] shadow-2xl p-12 text-black font-sans relative flex flex-col overflow-hidden print:shadow-none print:w-full break-before-page po-print-page">
                    {renderSecondaryHeader(totalPages)}
                    {showTermsOnOverflow && renderPaymentTerms()}
                    {showGSTOnOverflow && renderGST()}
                    {showNotesOnOverflow && renderNotes()}
                    {showAuthOnOverflow && renderAuthorization()}
                    {renderFooter(totalPages)}
                </div>
            )}
        </div>
    )
}

export default PurchaseOrderForm
