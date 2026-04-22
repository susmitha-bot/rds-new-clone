"use client"

import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { getPurchaseOrders, updatePurchaseOrder } from "@/store/slices/purchaseOrderSlice"
import { getSpecifications } from "@/store/slices/specificationSlice"
import {
    Plus,
} from "lucide-react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    type PurchaseOrder,
    DEFAULT_PO_ID,
    DEFAULT_PAYMENT_TERMS,
    DEFAULT_GST_TEXT,
    DEFAULT_NOTES_TEXT
} from "@/components/purchase-orders/purchase-order-types"
import { PurchaseOrderTable } from "@/components/purchase-orders/PurchaseOrderTable"
import { SeedPOs } from "@/components/purchase-orders/SeedPOs"
import PurchaseOrderPreviewModal from "@/components/purchase-orders/PurchaseOrderPreviewModal"
import { vendors } from "@/components/vendors/vendors"
import { MultiAssetSelectionDialog } from "@/components/purchase-orders/MultiAssetSelectionDialog"
import { type AssetFormValues } from "@/components/assets/AssetForm"
import { type Asset, type SoftwareAsset } from "@/components/assets/asset-types"
import { injectAssetsFromPO } from "@/lib/purchaseOrderAssetInjections"
import { defaultSystems, defaultHrAssets, defaultSoftwareAssets } from "@/components/assets/seed-data"

const PurchaseOrderPage = () => {
    const navigate = useNavigate()
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
    const [isAssetSelectionOpen, setIsAssetSelectionOpen] = useState(false)
    const [selectedVendorId, setSelectedVendorId] = useState<string>("")
    const [isViewPOOpen, setIsViewPOOpen] = useState(false)
    const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null)
    const [pendingAssets, setPendingAssets] = useState<AssetFormValues[]>([])
    const [editAssetsSeed, setEditAssetsSeed] = useState<AssetFormValues[] | undefined>(undefined)

    // If user came back from PO form via "Edit Items", reopen the asset-selection dialog pre-filled
    useEffect(() => {
        if (localStorage.getItem('editingPOAssets') === '1') {
            const pending = localStorage.getItem('pendingPOAssets')
            if (pending) {
                try {
                    const parsed = JSON.parse(pending) as AssetFormValues[]
                    setEditAssetsSeed(parsed)
                    setIsAssetSelectionOpen(true)
                } catch (e) {
                    console.error("Failed to parse pending assets for edit:", e)
                }
            }
            localStorage.removeItem('editingPOAssets')
        }
    }, [])

    // Trigger re-render on storage change (simple way for now)
    const [version, setVersion] = useState(0);
    useEffect(() => {
        const handleStorage = () => setVersion(v => v + 1);
        window.addEventListener("storage", handleStorage);
        return () => window.removeEventListener("storage", handleStorage);
    }, []);

    // Load assets for ID generation inside dialog
    const [allAssets, setAllAssets] = useState<(Asset | SoftwareAsset)[]>([])
    useEffect(() => {
        const systems = JSON.parse(localStorage.getItem('assets_systems') || 'null') || defaultSystems;
        const software = JSON.parse(localStorage.getItem('assets_software') || 'null') || defaultSoftwareAssets;
        const hr = JSON.parse(localStorage.getItem('assets_hr') || 'null') || defaultHrAssets;
        setAllAssets([...systems, ...software, ...hr]);
    }, [version])

    const dispatch = useAppDispatch()
    const { purchaseOrders, loadingList } = useAppSelector((state) => state.purchaseOrder) || { purchaseOrders: [], loadingList: false }

    useEffect(() => {
        dispatch(getPurchaseOrders());
        dispatch(getSpecifications());
    }, [dispatch])

    // Preload the lazy-loaded PurchaseOrderCreatePage chunk so the transition after "Proceed"
    // is instant instead of briefly falling back to the PO list while the chunk downloads.
    useEffect(() => {
        if (isAssetSelectionOpen || isCreateDialogOpen) {
            import("./PurchaseOrderCreatePage")
        }
    }, [isAssetSelectionOpen, isCreateDialogOpen])

    const handleAssetsProceed = async (selectedItems: AssetFormValues[]) => {
        localStorage.setItem('pendingPOAssets', JSON.stringify(selectedItems))
        await import("./PurchaseOrderCreatePage")
        navigate('/purchase-orders/create')
    }

    const handleCreatePO = async () => {
        if (selectedVendorId) {
            localStorage.setItem('pendingPOAssets', JSON.stringify(pendingAssets))
            await import("./PurchaseOrderCreatePage")
            setIsCreateDialogOpen(false)
            navigate(`/purchase-orders/create/${selectedVendorId}`)
            setPendingAssets([])
            setSelectedVendorId("")
        }
    }

    const handleStatusChange = async (id: string, newStatus: PurchaseOrder['status']) => {
        const po = purchaseOrders.find(p => p.id === id);
        if (!po) return;

        // Map status to backed expected format if needed
        let backendStatus = newStatus === 'Waiting for Approval' ? 'waiting_for_approval' : newStatus.toLowerCase();

        await dispatch(updatePurchaseOrder({ poId: id, payload: { status: backendStatus } }));

        if (newStatus === 'Purchased') {
            injectAssetsFromPO(po);
            alert("Assets from this PO have been automatically added to the inventory!");
        }
    };

    const handleDeletePO = (id: string) => {
        if (confirm(`Are you sure you want to cancel/delete PO: ${id}?`)) {
           // Wait, backend has NO delete API in user examples, but I can dispatch a cancel payload
           dispatch(updatePurchaseOrder({ poId: id, payload: { status: 'cancelled' } }));
        }
    }

    const handleViewPO = (po: PurchaseOrder) => {
        // Ensure preview always shows standard terms/gst/notes if they are short or missing
        const fullPO: PurchaseOrder = {
            ...po,
            paymentTerms: po.paymentTerms && po.paymentTerms.length > 20 ? po.paymentTerms : DEFAULT_PAYMENT_TERMS,
            gst: po.gst && po.gst.length > 20 ? po.gst : DEFAULT_GST_TEXT,
            notes: po.notes && po.notes.length > 20 ? po.notes : DEFAULT_NOTES_TEXT,
        }
        setSelectedPO(fullPO)
        setIsViewPOOpen(true)
    }

    return (
        <SidebarInset className="bg-white max-h-[95vh]">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <div className="flex items-center gap-2 text-sm">
                        <span className="font-semibold text-foreground">Purchase Orders</span>
                    </div>
                </div>
            </header>

            <div className="flex flex-col gap-4 p-6 pb-0 max-w-400 mx-auto w-full h-[calc(100vh-3rem)] overflow-y-auto">
                {/* Header Section */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4 shrink-0">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-primary">Purchase Register</h1>
                            <p className="text-muted-foreground text-sm hidden sm:block">Manage and track your official purchase orders.</p>
                        </div>
                    </div>
                    <Button size={'sm'} onClick={() => {
                        localStorage.removeItem('temp_po_vendor_details')
                        setIsAssetSelectionOpen(true)
                    }} className="gap-2 font-bold shadow-sm">
                        <Plus className="h-5 w-5" />
                        Create Purchase Order
                    </Button>
                </div>

                {/* Main Table Content */}
                <main className="flex-1 min-h-0 overflow-hidden">
                    <PurchaseOrderTable
                        data={purchaseOrders}
                        onDelete={handleDeletePO}
                        onView={handleViewPO}
                        onStatusChange={handleStatusChange}
                    />
                </main>
            </div>

            {/* Select Assets Step */}
            <MultiAssetSelectionDialog
                isOpen={isAssetSelectionOpen}
                onOpenChange={(open) => {
                    setIsAssetSelectionOpen(open)
                    if (!open) setEditAssetsSeed(undefined)
                }}
                onProceed={handleAssetsProceed}
                existingAssets={allAssets}
                initialItems={editAssetsSeed}
            />

            {/* Select Vendor Step */}
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogContent className="sm:max-w-106.25">
                    <DialogHeader>
                        <DialogTitle>Select Vendor</DialogTitle>
                        <DialogDescription>
                            Select the vendor you want to create a purchase order for. The address details will be automatically pre-filled.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Select onValueChange={setSelectedVendorId} value={selectedVendorId}>
                            <SelectTrigger className="w-full h-12">
                                <SelectValue placeholder="Search and select a vendor..." />
                            </SelectTrigger>
                            <SelectContent>
                                {vendors.map((vendor) => (
                                    <SelectItem key={vendor.id} value={vendor.id}>
                                        <div className="flex flex-col items-start py-0.5">
                                            <span className="font-bold text-sm">{vendor.name}</span>
                                            <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">{vendor.id} • {vendor.region}</span>
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Cancel</Button>
                        <Button
                            onClick={handleCreatePO}
                            disabled={!selectedVendorId}
                            className="bg-primary hover:bg-primary/90 font-bold"
                        >
                            Proceed to Editor
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* SEED DATA COMPONENT */}
            <SeedPOs />

            <PurchaseOrderPreviewModal
                isOpen={isViewPOOpen}
                onOpenChange={setIsViewPOOpen}
                po={selectedPO}
                onStatusChange={handleStatusChange}
            />
        </SidebarInset>
    )
}

export default PurchaseOrderPage
