import { useState, useEffect } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { getVendors } from "@/store/slices/vendorslice"
import { fetchEmployeeList } from "@/store/slices/employeeslice"
import { fetchCompanyList } from "@/store/slices/companyslice"
import { getPurchaseOrders } from "@/store/slices/purchaseOrderSlice"
import { getSpecifications } from "@/store/slices/specificationSlice"
import { createAsset, fetchAssetById, updateAsset } from "@/store/slices/assetSlice"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2 } from "lucide-react"
import { type Asset, type SoftwareAsset } from "@/components/assets/asset-types"
import { AssetForm, type AssetFormValues, initialAssetFormValues } from "@/components/assets/AssetForm"
import { toast } from "sonner"

export default function AddAssetPage() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const { id: editId } = useParams<{ id: string }>()
    const [searchParams] = useSearchParams()
    const isEditMode = Boolean(editId)
    const tabParam = searchParams.get("tab")
    const backUrl = tabParam ? `/asset-registry?tab=${encodeURIComponent(tabParam)}` : "/asset-registry"

    const [formValues, setFormValues] = useState<AssetFormValues>(initialAssetFormValues)
    const [existingAssets, setExistingAssets] = useState<(Asset | SoftwareAsset)[]>([])
    const [isSubmitting, setIsSubmitting] = useState(false)

    const { specifications, assetTypes } = useAppSelector((state) => state.specification)
    const { currentAsset, currentAssetLoading } = useAppSelector((state) => state.asset)

    useEffect(() => {
        dispatch(getVendors({ page: 1, limit: 1000 }));
        dispatch(fetchEmployeeList({ page: 1, limit: 1000 }));
        dispatch(fetchCompanyList({ limit: 100 }));
        dispatch(getPurchaseOrders({}));
        dispatch(getSpecifications());

        const systems = JSON.parse(localStorage.getItem("assets_systems") || "[]")
        const software = JSON.parse(localStorage.getItem("assets_software") || "[]")
        const hr = JSON.parse(localStorage.getItem("assets_hr") || "[]")
        const custom = JSON.parse(localStorage.getItem("assets_custom") || "[]")
        setExistingAssets([...systems, ...software, ...hr, ...custom])
    }, [dispatch])

    useEffect(() => {
        if (isEditMode && editId) {
            dispatch(fetchAssetById(editId));
        }
    }, [isEditMode, editId, dispatch])

    // Hydrate form values once asset and specs are loaded
    useEffect(() => {
        if (!isEditMode || !currentAsset || !specifications || specifications.length === 0) return;

        const specName = currentAsset.Specification?.specification || "";
        const specDef = specifications.find((s: any) => s.id === currentAsset.specification_id);

        const customFields = (specDef?.custom_properties || []).map((prop: any) => {
            const sv = (currentAsset.specification_values || []).find(
                (v: any) => (v.custom_specification_id ?? v.CustomSpecificationId) === prop.id
            );
            let value: any = sv?.field_value ?? sv?.FieldValue ?? "";
            if (prop.field_type === "number") value = value ? Number(value) : 0;
            if (prop.field_type === "boolean") value = value === "true" || value === true;
            return {
                id: prop.id?.toString(),
                name: prop.field_title,
                fieldType: prop.field_type,
                value,
                svId: sv?.id ?? sv?.ID ?? sv?.Id,
                options: prop.field_select?.map((opt: any) => ({
                    id: opt.id?.toString(),
                    name: opt.name,
                    options: opt.options
                })),
            };
        });

        const assetTypeName = currentAsset.AssetType?.name || "";

        setFormValues({
            ...initialAssetFormValues,
            purchaseType: specName,
            type: assetTypeName,
            assignedTo: currentAsset.assigned_to ?? null,
            companyId: currentAsset.company_id || "",
            vendorId: currentAsset.vendor_id || "",
            quantity: String(currentAsset.no_of_items ?? 1),
            remainingQuantity: String(currentAsset.no_of_items ?? 1),
            cost: currentAsset.price_per_quantity ?? 0,
            customFields,
        });
    }, [isEditMode, currentAsset, specifications])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formValues.vendorId) {
            toast.error("Please select a vendor before saving.");
            return;
        }
        if (!formValues.companyId) {
            toast.error("Please select a company before saving.");
            return;
        }

        const specDef = specifications.find((s: any) => s.specification === formValues.purchaseType);
        const assetTypeDef = assetTypes.find((t: any) => t.name === formValues.type);

        if (!specDef) {
            toast.error("Please select a specification type.");
            return;
        }
        if (!assetTypeDef) {
            toast.error("Please select an asset type.");
            return;
        }

        if (isEditMode && editId) {
            const specification_values = formValues.customFields
                .filter(f => f.value !== "" && f.value !== null && f.value !== undefined)
                .map(f => {
                    const csId = Number(f.id);
                    const entry: { id?: number; custom_specification_id: number; field_value: string } = {
                        custom_specification_id: csId,
                        field_value: String(f.value),
                    };
                    if (f.svId !== undefined && f.svId !== null) {
                        entry.id = Number(f.svId);
                    }
                    return entry;
                });

            console.log("[update] specification_values to send:", specification_values);

            const payload = {
                assigned_to: formValues.assignedTo,
                vendor_id: formValues.vendorId,
                company_id: formValues.companyId,
                description: "",
                specification_values,
            };

            try {
                setIsSubmitting(true);
                await dispatch(updateAsset({ assetId: editId, payload })).unwrap();
                toast.success("Asset updated successfully");
                navigate(backUrl);
            } catch (err: any) {
                toast.error(err || "Failed to update asset");
            } finally {
                setIsSubmitting(false);
            }
            return;
        }

        const specification_values = formValues.customFields
            .filter(f => f.value !== "" && f.value !== null && f.value !== undefined)
            .map(f => ({
                custom_specification_id: Number(f.id),
                field_value: String(f.value)
            }));

        const payload = {
            specification_id: specDef.id,
            asset_type_id: assetTypeDef.id,
            company_id: formValues.companyId,
            no_of_items: parseInt(formValues.quantity) || 1,
            assigned_to: formValues.assignedTo,
            price_per_quantity: Number(formValues.cost) || 0,
            vendor_id: formValues.vendorId,
            specification_values,
        };

        try {
            setIsSubmitting(true);
            await dispatch(createAsset(payload)).unwrap();
            toast.success("Asset created successfully");
            navigate(backUrl);
        } catch (err: any) {
            toast.error(err || "Failed to create asset");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <SidebarInset>
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <h1 className="text-base font-semibold">Assets</h1>
                    <span className="text-muted-foreground text-sm">/</span>
                    <span className="text-sm text-muted-foreground">{isEditMode ? "Edit" : "Add New"}</span>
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
                            onClick={() => navigate(backUrl)}
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-slate-900">
                                {isEditMode ? `Edit Asset ${editId || ""}` : "Add New Asset"}
                            </h1>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                {isEditMode
                                    ? "Update asset details, assignment, and specification values."
                                    : "Register a new hardware device or software license to the inventory."}
                            </p>
                        </div>
                    </div>

                    {isEditMode && currentAssetLoading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="h-6 w-6 animate-spin text-slate-500" />
                        </div>
                    ) : (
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
                                    onClick={() => navigate(backUrl)}
                                    className="text-xs font-semibold"
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" className="text-xs font-semibold gap-2" disabled={isSubmitting}>
                                    {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                                    {isSubmitting
                                        ? (isEditMode ? "Saving..." : "Saving...")
                                        : (isEditMode ? "Save Changes" : "Add Asset")}
                                </Button>
                            </div>
                        </form>
                    )}
                </div>
            </main>
        </SidebarInset>
    )
}