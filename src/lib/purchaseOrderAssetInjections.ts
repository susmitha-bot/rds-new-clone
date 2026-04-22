import { type PurchaseOrder } from "@/components/purchase-orders/purchase-order-types";
import { type Asset, type SoftwareAsset, AssetTypePrefixes } from "@/components/assets/asset-types";

/**
 * Injects assets from a "Purchased" Purchase Order into the inventory.
 */
export function injectAssetsFromPO(po: PurchaseOrder) {
    const assets_systems = JSON.parse(localStorage.getItem('assets_systems') || '[]');
    const assets_software = JSON.parse(localStorage.getItem('assets_software') || '[]');
    const assets_hr = JSON.parse(localStorage.getItem('assets_hr') || '[]');

    const newSystems: Asset[] = [];
    const newSoftware: SoftwareAsset[] = [];
    const newHR: Asset[] = [];

    po.items.forEach(item => {
        if (!item.assetDetails) return;

        const details = item.assetDetails;
        const qty = item.no_of_items || 1;

        // For each item in PO, create 'qty' number of assets in inventory
        // (Except for HR which is quantity-based)

        if (details.purchaseType === "hr") {
            const asset: Asset = {
                id: generateId(details.type || "HR", assets_hr.length + newHR.length),
                type: "HR",
                brand: details.brand,
                model: details.model,
                serialNumber: "N/A",
                quantity: qty,
                remainingQuantity: qty,
                warranty: details.warranty,
                status: "Available"
            };
            newHR.push(asset);
        } else if (details.purchaseType === "software") {
            // Software is usually one entry with a license key, but if qty > 1, maybe they are separate licenses?
            // For now, let's create separate entries for each license
            for (let i = 0; i < qty; i++) {
                const asset: SoftwareAsset = {
                    id: generateId("Software", assets_software.length + newSoftware.length),
                    name: details.swName,
                    version: details.swVersion,
                    licenseKey: details.swLicenseKey,
                    manufacturer: details.swManufacturer,
                    expiryDate: details.swExpiryDate,
                    status: "Active"
                };
                newSoftware.push(asset);
            }
        } else {
            // System/Hardware
            for (let i = 0; i < qty; i++) {
                const asset: Asset = {
                    id: generateId(details.type, assets_systems.length + newSystems.length),
                    type: details.type,
                    brand: details.brand,
                    model: details.model,
                    serialNumber: i === 0 ? details.serialNumber : "", // Only first one gets the serial if provided
                    processor: details.processor,
                    ram: details.ram,
                    gfx: details.gfx,
                    storage: details.storage,
                    warranty: details.warranty,
                    status: "Available"
                };
                newSystems.push(asset);
            }
        }
    });

    if (newSystems.length > 0) {
        localStorage.setItem('assets_systems', JSON.stringify([...assets_systems, ...newSystems]));
    }
    if (newSoftware.length > 0) {
        localStorage.setItem('assets_software', JSON.stringify([...assets_software, ...newSoftware]));
    }
    if (newHR.length > 0) {
        localStorage.setItem('assets_hr', JSON.stringify([...assets_hr, ...newHR]));
    }

    // Dispatch storage event so other tabs/components update
    window.dispatchEvent(new Event('storage'));
}

function generateId(type: string, count: number): string {
    const prefix = (AssetTypePrefixes as any)[type] || "MSC";
    return `RDS/${prefix}/${String(count + 1).padStart(4, '0')}`;
}
