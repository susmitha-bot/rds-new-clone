"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { createPurchaseOrder, getPurchaseOrders, updatePurchaseOrder } from "@/store/slices/purchaseOrderSlice"
import { getSpecifications } from "@/store/slices/specificationSlice"
import { toast } from "sonner"
import {
    ChevronLeft,
    X,
    Save,
    Upload
} from "lucide-react"
import { QuotePreview } from "@/components/purchase-orders/QuotePreview"
import { Button } from "@/components/ui/button"
import { SidebarInset } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
    type PurchaseOrder,
    calculateNextPONumber,
    DEFAULT_PO_ID,
    DEFAULT_PAYMENT_TERMS,
    DEFAULT_GST_TEXT,
    DEFAULT_NOTES_TEXT
} from "@/components/purchase-orders/purchase-order-types"
import PurchaseOrderForm from "@/components/purchase-orders/PurchaseOrderForm"


import { getVendorById } from "@/components/vendors/vendors"

const CreatePurchaseOrder = () => {
    const { ventureId, id: POId } = useParams()
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const { purchaseOrders } = useAppSelector((state) => state.purchaseOrder) || { purchaseOrders: [] }

    const isEditing = !!POId;

    const selectedventure = ventureId ? getVendorById(ventureId) : null

    useEffect(() => {
        dispatch(getSpecifications());
        if (isEditing && purchaseOrders.length === 0) {
            dispatch(getPurchaseOrders());
        }
    }, [dispatch, isEditing, purchaseOrders.length]);

    const [po, setPo] = useState<PurchaseOrder>(() => {
        if (isEditing && POId && purchaseOrders.length > 0) {
            const existingPO = purchaseOrders.find((p: any) => p.id === POId)
            if (existingPO) return existingPO;
        }

        return {
            id: DEFAULT_PO_ID,
            date: new Date().toISOString().split('T')[0],
            ventureId: ventureId || "",
            clientDetails: {
                name: selectedventure?.name || "",
                address: selectedventure?.address || "",
                attn: selectedventure?.contactPersons?.find(p => p.isPrimary)?.name || "",
                email: selectedventure?.email || "",
                phone: selectedventure?.contactPersons?.find(p => p.isPrimary)?.phone || ""
            },
            items: [],
            totalAmount: 0,
            paymentTerms: DEFAULT_PAYMENT_TERMS,
            gst: DEFAULT_GST_TEXT,
            notes: DEFAULT_NOTES_TEXT,
            status: "Waiting for Approval"
        }
    })

    // Update PO when store list completes loading if we are editing and hit refresh directly
    useEffect(() => {
        if (isEditing && POId && purchaseOrders.length > 0) {
            const existingPO = purchaseOrders.find((p: any) => p.id === POId)
            if (existingPO) setPo(existingPO);
        }
    }, [isEditing, POId, purchaseOrders])

    // Load Pending Assets from Local Storage
    useEffect(() => {
        const pending = localStorage.getItem('pendingPOAssets')
        if (pending) {
            try {
                const assetFormValues = JSON.parse(pending)
                const items = assetFormValues.map((val: any, idx: number) => {
                    let descriptionLines: string[] = [];

                    // Unified Description Generation via Custom Fields
                    if (val.purchaseType === "system" && val.type) {
                        const type = val.type.replace("Workstation ", "").replace("Admin ", "");
                        if (type && type !== 'N/A') descriptionLines.push(type);
                    } else if (val.purchaseType === "hr") {
                        descriptionLines.push("Supplies");
                    }

                    // Always prioritize custom fields if present
                    if (val.customFields && Array.isArray(val.customFields)) {
                        val.customFields.forEach((field: any) => {
                            if (field.value !== undefined && field.value !== "" && field.value !== null) {
                                let displayValue = field.value;
                                if (field.fieldType === 'boolean') displayValue = field.value ? 'Yes' : 'No';
                                descriptionLines.push(`${field.name}: ${displayValue}`);
                            }
                        });
                    } else {
                        // Fallback for objects that might still have legacy flat properties
                        const brandModel = `${val.brand && val.brand !== 'N/A' ? val.brand : ''} ${val.model && val.model !== 'N/A' ? val.model : ''}`.trim();
                        if (brandModel) descriptionLines.push(brandModel);
                        
                        if (val.purchaseType === "system") {
                            const specs = [val.processor, val.ram, val.storage, val.gfx]
                                .filter(v => v && v !== 'N/A')
                                .join(" / ");
                            if (specs) descriptionLines.push(specs);
                        }
                    }

                    return {
                        id: idx + 1,
                        description: descriptionLines.join('\n').trim(),
                        no_of_items: val.poQty,
                        price_per_quantity: val.poRate,
                        total: val.poQty * val.poRate,
                        assetDetails: val
                    };
                })

                setPo(prev => ({
                    ...prev,
                    items,
                    totalAmount: items.reduce((sum: number, item: any) => sum + item.total, 0)
                }))
                // Clear pending assets after processing
                localStorage.removeItem('pendingPOAssets')
            } catch (e) {
                console.error("Failed to parse pending assets:", e)
            }
        }
    }, [])

    // Persistence of the whole PO draft
    useEffect(() => {
        if (po.ventureId === ventureId && po.items.length > 0) {
            localStorage.setItem(`po_draft_${ventureId}`, JSON.stringify(po))
        }
    }, [po, ventureId])

    // Sync PO details when vendor is loaded AND no draft exists
    useEffect(() => {
        const storedDraft = localStorage.getItem(`po_draft_${ventureId}`)
        if (selectedventure && !storedDraft) {
            setPo(prev => ({
                ...prev,
                clientDetails: {
                    name: selectedventure.name,
                    address: selectedventure.address || "",
                    attn: selectedventure.contactPersons?.find(p => p.isPrimary)?.name || "",
                    email: selectedventure.email || "",
                    phone: selectedventure.contactPersons?.find(p => p.isPrimary)?.phone || ""
                }
            }))
        }
    }, [selectedventure, ventureId])

    // Persistence & Auto-Increment Logic
    useEffect(() => {
        const pendingAssets = localStorage.getItem('pendingPOAssets')
        const storedDraft = localStorage.getItem(`po_draft_${ventureId}`)

        // Only load draft if there are no pending assets waiting to be loaded
        if (storedDraft && !pendingAssets) {
            try {
                const parsed = JSON.parse(storedDraft)
                setPo(parsed)
            } catch (e) {
                console.error("Failed to parse draft", e)
            }
        }

        const storedPOs = localStorage.getItem('purchaseOrders')
        if (storedPOs) {
            try {
                const pos: PurchaseOrder[] = JSON.parse(storedPOs)
                if (pos.length > 0) {
                    // Extract numbers for robust sorting
                    const getPONumber = (id: string) => {
                        const match = id.match(/RDS LPO (\d+)_(\d+)/)
                        if (!match) return 0
                        return parseInt(match[1]) * 1000 + parseInt(match[2])
                    }

                    const sortedPOs = [...pos].sort((a, b) => getPONumber(b.id) - getPONumber(a.id))
                    const lastPO = sortedPOs[0]
                    const nextId = calculateNextPONumber(lastPO.id)
                    setPo((prev: PurchaseOrder) => ({ ...prev, id: nextId }))
                }
            } catch (e) {
                console.error("Failed to parse stored POs:", e)
            }
        }
    }, [])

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
        const payload = {
            vendor_id: po.ventureId, // Ensure mapped to backend spec
            company_id: "C-0001",
            gst: po.gst,
            notes: po.notes,
            payment_terms: po.paymentTerms,
            items: po.items.map(item => ({
                specification_id: item.specification_id,
                no_of_items: item.no_of_items,
                price_per_quantity: item.price_per_quantity,
                specification_values: item.specification_values || []
            }))
        };

        try {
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
                    localStorage.removeItem('temp_po_vendor_details')
                    navigate("/purchase-orders")
                } else {
                    toast.error(resultAction.payload as string || "Failed to create PO");
                }
            }
        } catch (error) {
            toast.error("Internal Server Error");
            console.error(error);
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
                        localStorage.removeItem('pendingPOAssets')
                        localStorage.removeItem(`po_draft_${ventureId}`)
                        localStorage.removeItem('temp_po_vendor_details')
                        navigate("/purchase-orders")
                    }}
                    className="flex items-center gap-2 px-6 py-3 bg-white text-slate-700 border border-slate-200 rounded-full shadow-2xl hover:bg-slate-50 transition-all font-bold text-sm"
                >
                    <X size={18} /> Cancel
                </button>

                <button
                    onClick={savePO}
                    className="flex items-center gap-2 px-8 py-3 bg-black text-white rounded-full shadow-2xl hover:bg-slate-900 transition-all transform hover:-translate-y-1 font-bold text-sm"
                >
                    <Save size={18} /> Save Purchase Order
                </button>
            </div>

        </SidebarInset>
    )
}

export default CreatePurchaseOrder
