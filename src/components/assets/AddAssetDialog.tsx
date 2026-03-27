import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { type Asset, type AssetType, AssetTypePrefixes, type SoftwareAsset } from "./asset-types";
import { Plus } from "lucide-react";
import { AssetForm, type AssetFormValues, initialAssetFormValues } from "./AssetForm";

interface AddAssetDialogProps {
    onAdd: (asset: Asset | SoftwareAsset) => void;
    existingAssets: (Asset | SoftwareAsset)[];
}

export function AddAssetDialog({ onAdd, existingAssets }: AddAssetDialogProps) {
    const [open, setOpen] = useState(false);
    const [formValues, setFormValues] = useState<AssetFormValues>(initialAssetFormValues);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Generate ID (Logic mirrored from form but needed for final submission)
        let activeType: AssetType | "Software" = "Workstation Desktop";
        if (formValues.purchaseType === "software") activeType = "Software";
        else if (formValues.purchaseType === "hr") activeType = "HR";
        else if (formValues.purchaseType === "custom") activeType = "Custom";
        else activeType = formValues.purchaseType as AssetType || formValues.type; // Use purchaseType if it's a dynamic one

        const prefix = AssetTypePrefixes[activeType as AssetType] || (typeof activeType === 'string' ? (activeType as string).substring(0, 3).toUpperCase() : "UNK");
        const count = existingAssets.filter(a => (a as any).type === activeType).length;
        const generatedId = `RDS/${prefix}/${String(count + 1).padStart(4, '0')}`;

        if (formValues.purchaseType === "software") {
            const newSoftware: SoftwareAsset = {
                id: generatedId,
                name: formValues.swName,
                version: formValues.swVersion,
                licenseKey: formValues.swLicenseKey,
                manufacturer: formValues.swManufacturer,
                expiryDate: formValues.swExpiryDate,
                status: formValues.status as any,
                assignedTo: formValues.assignedTo === "unassigned" ? undefined : formValues.assignedTo,
                vendorId: formValues.vendorId || undefined
            };
            onAdd(newSoftware);
        } else {
            const isCustom = formValues.purchaseType === "custom" || !["system", "hr"].includes(formValues.purchaseType);

            // For system types, use formValues.type. For HR, Fixed "HR". For Custom/Dynamic, use the purchaseType string.
            const assetType = formValues.purchaseType === "hr" ? "HR" : (formValues.purchaseType === "system" ? formValues.type : formValues.purchaseType);

            const newAsset: Asset = {
                id: generatedId,
                type: assetType as AssetType,
                brand: formValues.brand,
                model: formValues.model,
                serialNumber: formValues.serialNumber,
                processor: (formValues.purchaseType === "hr" || isCustom) ? undefined : formValues.processor,
                ram: (formValues.purchaseType === "hr" || isCustom) ? undefined : formValues.ram,
                gfx: (formValues.purchaseType === "hr" || isCustom) ? undefined : formValues.gfx,
                storage: (formValues.purchaseType === "hr" || isCustom) ? undefined : formValues.storage,
                warranty: formValues.warranty,
                status: formValues.status as any,
                assignedTo: formValues.assignedTo === "unassigned" ? undefined : formValues.assignedTo,
                quantity: (formValues.purchaseType === "hr" || isCustom) ? (parseInt(formValues.quantity) || 1) : undefined,
                remainingQuantity: (formValues.purchaseType === "hr" || isCustom) ? (parseInt(formValues.quantity) || 0) : undefined,
                cost: isCustom ? (Number(formValues.cost) || 0) : undefined,
                customFields: isCustom ? formValues.customFields : undefined,
                vendorId: formValues.vendorId || undefined
            };
            onAdd(newAsset);
        }

        setOpen(false);
        setFormValues(initialAssetFormValues);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
                    <Plus className="h-4 w-4" />
                    Add New Asset
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[750px] overflow-hidden p-0 gap-0">
                <DialogHeader className="px-6 pt-6 pb-4 border-b bg-muted/40">
                    <DialogTitle className="text-xl font-semibold tracking-tight">Add New Asset</DialogTitle>
                    <DialogDescription className="text-muted-foreground text-sm">
                        Register a new hardware device or software license to the inventory.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="flex flex-col h-full max-h-[85vh]">
                    <div className="flex-1 overflow-y-auto p-6">
                        <AssetForm
                            values={formValues}
                            onChange={setFormValues}
                            existingAssets={existingAssets}
                        />
                    </div>

                    <DialogFooter className="px-6 py-4 border-t bg-muted/40">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                        <Button type="submit">Add Asset</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
