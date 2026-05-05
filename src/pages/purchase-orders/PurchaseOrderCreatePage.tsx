"use client"

import { useState, useEffect, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { createPurchaseOrder, getPurchaseOrders, updatePurchaseOrder, fetchNextPOId } from "@/store/slices/purchaseOrderSlice"
import { getSpecifications } from "@/store/slices/specificationSlice"
import { toast } from "sonner"
import {
    ChevronLeft,
    X,
    Save,
    Upload,
    ArrowLeft,
    Loader2
} from "lucide-react"
import { QuotePreview } from "@/components/purchase-orders/QuotePreview"
import { Button } from "@/components/ui/button"
import { SidebarInset } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
    type PurchaseOrder,
    DEFAULT_PO_ID,
    DEFAULT_PAYMENT_TERMS,
    DEFAULT_GST_TEXT,
    DEFAULT_NOTES_TEXT
} from "@/components/purchase-orders/purchase-order-types"
import PurchaseOrderForm from "@/components/purchase-orders/PurchaseOrderForm"
import { generateDescriptionFromAssetDetails, reconstructAssetFormValues } from "@/components/purchase-orders/purchaseOrderUtils"


// import { getVendorById } from "@/components/vendors/vendors"

const CreatePurchaseOrder = () => {
    const { ventureId, id: POId } = useParams()
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const { purchaseOrders, nextPOId } = useAppSelector((state) => state.purchaseOrder) || { purchaseOrders: [], nextPOId: null }
    console.log("purchaseOrders", purchaseOrders);

    const { specifications, assetTypes } = useAppSelector((state) => state.specification) || { specifications: [], assetTypes: [] }

    const isEditing = !!POId;
    // Guard: only sync po from the store once (initial load). Prevents background API
    // responses from overwriting local edits the user has made after the page loaded.
    const poSyncedRef = useRef(false);
    const nextIdAppliedRef = useRef(false);
    const [isSaving, setIsSaving] = useState(false)

    // const selectedventure = ventureId ? getVendorById(ventureId) : null
    // console.log("selectedventure", selectedventure);
    const [selectedventure, setSelectedventure] = useState<any>(null);
    console.log("selectedventure",selectedventure);
    

    const CREATE_DRAFT_KEY = "po_draft_new"

    useEffect(() => {
        dispatch(getSpecifications());
            dispatch(getPurchaseOrders({}));
    }, [dispatch, isEditing, purchaseOrders.length]);

    // Clear the create draft when navigating away (not on refresh).
    // beforeunload fires on refresh but NOT on SPA navigation, so we use it as a signal.
    useEffect(() => {
        if (isEditing) return;
        let isRefresh = false;
        const markRefresh = () => { isRefresh = true; };
        window.addEventListener('beforeunload', markRefresh);
        return () => {
            window.removeEventListener('beforeunload', markRefresh);
            if (!isRefresh) localStorage.removeItem(CREATE_DRAFT_KEY);
        };
    }, [isEditing]);

    useEffect(() => {
        if (!isEditing) {
            dispatch(fetchNextPOId());
        }
    }, [dispatch, isEditing]);

    useEffect(() => {
        if (!isEditing && nextPOId && !nextIdAppliedRef.current) {
            nextIdAppliedRef.current = true;
            setPo(prev => ({ ...prev, id: nextPOId }));
        }
    }, [nextPOId, isEditing]);

    const [po, setPo] = useState<PurchaseOrder>(() => {
        if (isEditing && POId && purchaseOrders.length > 0) {
            const existingPO = purchaseOrders.find((p: any) => p.id === POId)
            if(existingPO) setSelectedventure(existingPO?.client_details)
            if (existingPO) return existingPO;
        }

        // Restore create draft from localStorage on refresh
        if (!isEditing) {
            try {
                const saved = localStorage.getItem(CREATE_DRAFT_KEY)
                if (saved) return JSON.parse(saved)
            } catch {}
        }

        return {
            id: DEFAULT_PO_ID,
            issue_date: new Date().toISOString().split('T')[0],
            vendor_id: ventureId || "",
            client_details: {
                name: selectedventure?.name || "",
                address: selectedventure?.address || "",
                attn: (selectedventure?.contactPersons as any[])?.find(p => p.isPrimary || p.is_primary)?.name || "",
                email: (selectedventure?.contactPersons as any[])?.find(p => p.isPrimary || p.is_primary)?.email || selectedventure?.email || "",
                phone: (selectedventure?.contactPersons as any[])?.find(p => p.isPrimary || p.is_primary)?.phone || selectedventure?.phone || ""
            },
            items: [],
            total_amount: 0,
            payment_terms: DEFAULT_PAYMENT_TERMS,
            gst: DEFAULT_GST_TEXT,
            notes: DEFAULT_NOTES_TEXT,
            status: 'waiting_for_approval'
        }
    })

    // Update PO from the store exactly once — when the store first has the data.
    // Using a ref prevents subsequent store updates (from background API calls or
    // unrelated dispatches) from overwriting any local edits the user has made.
    useEffect(() => {
        if (poSyncedRef.current) return;
        if (isEditing && POId && purchaseOrders.length > 0) {
            const existingPO = purchaseOrders.find((p: any) => p.id === POId)
            if (existingPO) {
                const augmentedItems = existingPO.items.map((item: any) => {
                    if (!item.assetDetails && specifications.length > 0 && assetTypes.length > 0) {
                        return {
                            ...item,
                            assetDetails: reconstructAssetFormValues(item, specifications, assetTypes)
                        };
                    }
                    return item;
                });
                setPo({ ...existingPO, items: augmentedItems });
                poSyncedRef.current = true;
            }
        }
    }, [isEditing, POId, purchaseOrders, specifications, assetTypes])

    // Load Pending Assets from Local Storage
    useEffect(() => {
        const pending = localStorage.getItem('pendingPOAssets')
        if (pending) {
            try {
                const assetFormValues = JSON.parse(pending)
                const items = assetFormValues.map((val: any, idx: number) => {
                    const specDef = val.purchaseType
                        ? specifications.find((s: any) => s.specification?.toLowerCase() === String(val.purchaseType).toLowerCase())
                        : null;

                    const assetTypeDef = val.type
                        ? assetTypes.find((t: any) => t.name?.toLowerCase() === String(val.type).toLowerCase())
                        : null;

                    return {
                        id: idx + 1,
                        description: generateDescriptionFromAssetDetails(val),
                        no_of_items: val.poQty ?? 1,
                        price_per_quantity: val.poRate ?? 0,
                        total: (val.poQty ?? 1) * (val.poRate ?? 0),
                        assetDetails: val,
                        specification_id: specDef?.id ?? null,
                        asset_type_id: assetTypeDef?.id ?? null,
                    };
                })

                setPo(prev => ({
                    ...prev,
                    items,
                    total_amount: items.reduce((sum: number, item: any) => sum + item.total, 0)
                }))
                // Clear pending assets after processing
                localStorage.removeItem('pendingPOAssets')
            } catch (e) {
                console.error("Failed to parse pending assets:", e)
            }
        }
    }, [])

    // Persist entire draft on every change (create mode only)
    useEffect(() => {
        if (!isEditing) {
            localStorage.setItem(CREATE_DRAFT_KEY, JSON.stringify(po))
        }
    }, [po, isEditing])

    // Sync PO details when vendor is loaded AND no draft exists
    useEffect(() => {
        const storedDraft = localStorage.getItem(`po_draft_${ventureId}`)
        if (selectedventure && !storedDraft) {
            setPo(prev => ({
                ...prev,
                vendor_id: selectedventure.id,
                client_details: {
                    name: selectedventure.name,
                    address: selectedventure.address || "",
                    attn: (selectedventure.contactPersons as any[])?.find(p => p.isPrimary || p.is_primary)?.name || "",
                    email: (selectedventure.contactPersons as any[])?.find(p => p.isPrimary || p.is_primary)?.email || selectedventure.email || "",
                    phone: (selectedventure.contactPersons as any[])?.find(p => p.isPrimary || p.is_primary)?.phone || selectedventure.phone || ""
                }
            }))
        }
    }, [selectedventure, ventureId])

    // Auto-Increment Logic for PO Number removed per user request (relying on backend/default)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            setPo(prev => ({
                ...prev,
                quoteFile: {
                    name: file.name,
                    url: URL.createObjectURL(file),
                    base64: reader.result as string
                }
            }));
        };
        reader.readAsDataURL(file);
    };

    const savePO = async () => {
        const missingCompany = !po.company_id
        const missingVendor = !po.vendor_id || !po.client_details?.name

        if (missingCompany && missingVendor) {
            toast.error("Please select a company and vendor before saving.")
            return
        }
        if (missingCompany) {
            toast.error("Please select a company before saving.")
            return
        }
        if (missingVendor) {
            toast.error("Please select a vendor before saving.")
            return
        }

        // Build each item's backend payload by deriving spec_id, asset_type_id, and specification_values
        // from the asset form values (assetDetails) captured during the asset-selection step.
        const items = po.items.map((item: any) => {
            const details = item.assetDetails || {};

            const specDef = details.purchaseType
                ? specifications.find((s: any) => s.specification?.toLowerCase() === String(details.purchaseType).toLowerCase())
                : null;
            const specification_id = item.specification_id ?? specDef?.id ?? null;

            const assetTypeDef = details.type
                ? assetTypes.find((t: any) => t.name?.toLowerCase() === String(details.type).toLowerCase())
                : null;
            const asset_type_id = assetTypeDef?.id ?? null;

            // Prefer already-set specification_values; otherwise derive from customFields.
            let specification_values = item.specification_values && item.specification_values.length > 0
                ? item.specification_values
                : (Array.isArray(details.customFields) ? details.customFields : [])
                    .filter((f: any) => f.id && !isNaN(Number(f.id)) && f.value !== undefined && f.value !== "" && f.value !== null)
                    .map((f: any) => ({
                        custom_specification_id: Number(f.id),
                        field_value: f.fieldType === 'boolean' ? (f.value ? 'Yes' : 'No') : String(f.value)
                    }));

            return {
                specification_id,
                asset_type_id,
                no_of_items: item.no_of_items,
                price_per_quantity: item.price_per_quantity,
                description: item.description || "",
                specification_values,
            };
        });

        // Newlines in strings are preserved as-is by JSON.stringify — the backend receives
        // the same `\n` characters typed into the textareas (notes, gst, payment_terms, description).
        const payloadJson = {
            vendor_id: po.vendor_id,
            company_id: po.company_id,
            gst: po.gst,
            notes: po.notes,
            payment_terms: po.payment_terms,
            items,
        };

        // Send as multipart/form-data with the JSON payload under the "data" key.
        // The EventService interceptor auto-sets Content-Type to multipart/form-data for FormData.
        const payload = new FormData();
        payload.append("data", JSON.stringify(payloadJson));

        // Attach the uploaded quote file (if any) under the "file" key.
        // The stored base64 data URL is converted back to a Blob so the backend receives the raw bytes.
        if (po.quoteFile?.base64) {
            try {
                const blob = await fetch(po.quoteFile.base64).then(r => r.blob());
                payload.append("file", blob, po.quoteFile.name);
            } catch (e) {
                console.error("Failed to attach quote file:", e);
            }
        }

        try {
            setIsSaving(true)
            let resultAction;
            if (isEditing && POId) {
                resultAction = await dispatch(updatePurchaseOrder({ poId: POId, payload }));
                if (updatePurchaseOrder.fulfilled.match(resultAction)) {
                    toast.success("Purchase Order Updated Successfully!");
                    navigate("/purchase-orders")
                } else {
                    toast.error(resultAction.payload as string || "Failed to update PO");
                }
            } else {
                resultAction = await dispatch(createPurchaseOrder(payload));
                if (createPurchaseOrder.fulfilled.match(resultAction)) {
                    toast.success("Purchase Order Created Successfully!");
                    localStorage.removeItem('pendingPOAssets')
                    localStorage.removeItem(`po_draft_${ventureId}`)
                    localStorage.removeItem(CREATE_DRAFT_KEY)
                    localStorage.removeItem('temp_po_vendor_details')
                    navigate("/purchase-orders")
                } else {
                    toast.error(resultAction.payload as string || "Failed to create PO");
                }
            }
        } catch (error) {
            toast.error("Internal Server Error");
            console.error(error);
        } finally {
            setIsSaving(false)
        }
    }


    return (
        <SidebarInset className="bg-slate-100 min-h-screen">
            <header className="flex h-12 shrink-0 items-center justify-between border-b bg-white px-4 sticky top-0 z-10 no-print">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => navigate("/purchase-orders")} className="h-8 w-8">
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Separator orientation="vertical" className="h-4 mx-1" />
                    <h1 className="text-sm font-bold">{isEditing ? `Edit Purchase Order #${POId}` : "New Purchase Order"}</h1>
                </div>
                <div className="hidden md:flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        {isEditing ? "Editing Mode" : "Drafting mode"}
                    </span>
                </div>
            </header>

            <main className="p-8 pb-48 flex flex-col items-center gap-12 print:p-0 print:gap-0">

                {/* PAGE 1 & SUBSEQUENT PAGES */}
                <PurchaseOrderForm
                    po={po}
                    onPoChange={setPo}
                    isEditing={isEditing}
                />

                {/* --- QUOTE ATTACHMENT (BELOW PAGE) --- */}
                {po.quoteFile ? (
                    <QuotePreview
                        file={po.quoteFile}
                        onRemove={() => setPo(prev => ({ ...prev, quoteFile: undefined }))}
                    />
                ) : (
                    <div className=" w-[210mm]  p-2  border border-slate-100 no-print animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150">
                        {/* <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-primary/10 rounded-lg">
                                <FileText className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-900">Quote Attachment</h3>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Optional supporting document</p>
                            </div>
                        </div> */}
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-400/80 rounded-2xl  hover:border-slate-400 transition-all cursor-pointer group bg-slate-50/30">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <div className="p-3  rounded-full  border border-slate-100 mb-3 group-hover:scale-110 transition-transform">
                                    <Upload className="w-5 h-5 text-slate-400 group-hover:text-slate-500 transition-colors" />
                                </div>
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-slate-600">Click to upload quote file</p>
                                <p className="text-[8px] text-slate-300 uppercase tracking-widest mt-1">PDF, JPG, or PNG (Max 5MB)</p>
                            </div>
                            <input type="file" className="hidden" accept=".pdf,image/*" onChange={handleFileChange} />
                        </label>
                    </div>
                )}

            </main>

            {/* --- FLOATING ACTION BUTTONS (OUTSIDE SHEET) --- */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex gap-4 z-50 no-print animate-in fade-in slide-in-from-bottom-8 duration-500">


                <button
                    onClick={() => {
                        // Seed the asset-selection dialog with the current items (including any qty/rate edits)
                        const assetValues = po.items
                            .map((item: any) => item.assetDetails ? ({
                                ...item.assetDetails,
                                poQty: item.no_of_items,
                                poRate: item.price_per_quantity,
                            }) : null)
                            .filter(Boolean);
                        if (assetValues.length > 0) {
                            localStorage.setItem('pendingPOAssets', JSON.stringify(assetValues));
                        }
                        localStorage.setItem('editingPOAssets', '1');
                        navigate('/purchase-orders');
                    }}
                    className="flex items-center gap-2 px-6 py-3 bg-white text-slate-700 border border-slate-200 rounded-full shadow-2xl hover:bg-slate-50 transition-all font-bold text-sm cursor-pointer"
                >
                    <ArrowLeft size={18} /> Edit Items
                </button>

                <button
                    onClick={savePO}
                    disabled={isSaving}
                    className="flex items-center gap-2 px-8 py-3 bg-black text-white rounded-full shadow-2xl hover:bg-slate-900 transition-all transform hover:-translate-y-1 font-bold text-sm disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                >
                    {isSaving ? (
                        <>
                            <Loader2 size={18} className="animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save size={18} />
                            Save Purchase Order
                        </>
                    )}
                </button>
                <button
                    onClick={() => {
                        localStorage.removeItem('pendingPOAssets')
                        localStorage.removeItem(`po_draft_${ventureId}`)
                        localStorage.removeItem(CREATE_DRAFT_KEY)
                        localStorage.removeItem('temp_po_vendor_details')
                        navigate("/purchase-orders")
                    }}
                    className="flex items-center gap-2 px-6 py-3 bg-white text-slate-700 border border-slate-200 rounded-full shadow-2xl hover:bg-slate-50 transition-all font-bold text-sm cursor-pointer"
                >
                    <X size={18} /> Cancel
                </button>
            </div>

        </SidebarInset>
    )
}

export default CreatePurchaseOrder
