import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAppDispatch } from "@/store/hooks"
import { getVendors } from "@/store/slices/vendorslice"
import { fetchEmployeeList } from "@/store/slices/employeeslice"
import { getPurchaseOrders } from "@/store/slices/purchaseOrderSlice"
import { getSpecifications } from "@/store/slices/specificationSlice"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { type Asset, type AssetType, AssetTypePrefixes, type SoftwareAsset } from "@/components/assets/asset-types"
import { AssetForm, type AssetFormValues, initialAssetFormValues } from "@/components/assets/AssetForm"

export default function AddAssetPage() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const [formValues, setFormValues] = useState<AssetFormValues>(initialAssetFormValues)
    const [existingAssets, setExistingAssets] = useState<(Asset | SoftwareAsset)[]>([])

    useEffect(() => {
        // Hydrate backend data for suggestions
        dispatch(getVendors({ page: 1, limit: 1000 }));
        dispatch(fetchEmployeeList({ page: 1, limit: 1000 }));
        dispatch(getPurchaseOrders({}));
        dispatch(getSpecifications());

        // Load existing assets from localStorage to compute IDs
        const systems = JSON.parse(localStorage.getItem("assets_systems") || "[]")
        const software = JSON.parse(localStorage.getItem("assets_software") || "[]")
        const hr = JSON.parse(localStorage.getItem("assets_hr") || "[]")
        const custom = JSON.parse(localStorage.getItem("assets_custom") || "[]")
        setExistingAssets([...systems, ...software, ...hr, ...custom])
    }, [dispatch])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        let activeType: AssetType | "Software" = "Workstation Desktop"
        if (formValues.purchaseType === "software") activeType = "Software"
        else if (formValues.purchaseType === "hr") activeType = "HR"
        else if (formValues.purchaseType === "custom") activeType = "Custom"
        else activeType = (formValues.purchaseType as AssetType) || formValues.type

        const prefix =
            AssetTypePrefixes[activeType as AssetType] ||
            (typeof activeType === "string"
                ? (activeType as string).substring(0, 3).toUpperCase()
                : "UNK")
        const count = existingAssets.filter((a: any) => a.type === activeType).length
        const generatedId = `RDS/${prefix}/${String(count + 1).padStart(4, "0")}`

        if (formValues.purchaseType === "software") {
            const newSoftware: SoftwareAsset = {
                id: generatedId,
                name: formValues.swName,
                version: formValues.swVersion,
                licenseKey: formValues.swLicenseKey,
                manufacturer: formValues.swManufacturer,
                expiryDate: formValues.swExpiryDate,
                status: formValues.status as any,
                assignedTo:
                    formValues.assignedTo === "unassigned"
                        ? undefined
                        : formValues.assignedTo,
                vendorId: formValues.vendorId || undefined,
            }
            // Save to localStorage
            const current = JSON.parse(localStorage.getItem("assets_software") || "[]")
            localStorage.setItem("assets_software", JSON.stringify([...current, newSoftware]))
        } else {
            const isCustom =
                formValues.purchaseType === "custom" ||
                !["system", "hr"].includes(formValues.purchaseType)
            const assetType =
                formValues.purchaseType === "hr"
                    ? "HR"
                    : formValues.purchaseType === "system"
                        ? formValues.type
                        : formValues.purchaseType

            const newAsset: Asset = {
                id: generatedId,
                type: assetType as AssetType,
                brand: formValues.brand,
                model: formValues.model,
                serialNumber: formValues.serialNumber,
                processor:
                    formValues.purchaseType === "hr" || isCustom
                        ? undefined
                        : formValues.processor,
                ram:
                    formValues.purchaseType === "hr" || isCustom
                        ? undefined
                        : formValues.ram,
                gfx:
                    formValues.purchaseType === "hr" || isCustom
                        ? undefined
                        : formValues.gfx,
                storage:
                    formValues.purchaseType === "hr" || isCustom
                        ? undefined
                        : formValues.storage,
                warranty: formValues.warranty,
                status: formValues.status as any,
                assignedTo:
                    formValues.assignedTo === "unassigned"
                        ? undefined
                        : formValues.assignedTo,
                quantity:
                    formValues.purchaseType === "hr" || isCustom
                        ? parseInt(formValues.quantity) || 1
                        : undefined,
                remainingQuantity:
                    formValues.purchaseType === "hr" || isCustom
                        ? parseInt(formValues.quantity) || 0
                        : undefined,
                cost: isCustom ? Number(formValues.cost) || 0 : undefined,
                customFields: isCustom ? formValues.customFields : undefined,
                vendorId: formValues.vendorId || undefined,
            }

            // Determine which storage key to save to
            if (formValues.purchaseType === "hr") {
                const current = JSON.parse(localStorage.getItem("assets_hr") || "[]")
                localStorage.setItem("assets_hr", JSON.stringify([...current, newAsset]))
            } else if (isCustom) {
                const current = JSON.parse(localStorage.getItem("assets_custom") || "[]")
                localStorage.setItem("assets_custom", JSON.stringify([...current, newAsset]))
            } else {
                const current = JSON.parse(localStorage.getItem("assets_systems") || "[]")
                localStorage.setItem("assets_systems", JSON.stringify([...current, newAsset]))
            }
        }

        navigate("/asset-registry")
    }

    return (
        <SidebarInset>
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <h1 className="text-base font-semibold">Assets</h1>
                    <span className="text-muted-foreground text-sm">/</span>
                    <span className="text-sm text-muted-foreground">Add New</span>
                </div>
            </header>

            <main className="flex-1 bg-white p-6">
                <div className="max-w-7xl mx-auto">
                    {/* Page Header */}
                    <div className="flex items-center gap-4 mb-8">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            onClick={() => navigate("/asset-registry")}
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-slate-900">Add New Asset</h1>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Register a new hardware device or software license to the inventory.
                            </p>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        <AssetForm
                            values={formValues}
                            onChange={setFormValues}
                            existingAssets={existingAssets}
                        />

                        <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => navigate("/asset-registry")}
                                className="text-xs font-semibold"
                            >
                                Cancel
                            </Button>
                            <Button type="submit" className="text-xs font-semibold">
                                Add Asset
                            </Button>
                        </div>
                    </form>
                </div>
            </main>
        </SidebarInset>
    )
}
