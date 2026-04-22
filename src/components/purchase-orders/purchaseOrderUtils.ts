import { type AssetFormValues, initialAssetFormValues } from "@/components/assets/AssetForm";
import { type PurchaseOrderItem } from "./purchase-order-types";

/**
 * Generates a one-line description string consisting only of custom field values
 * separated by slashes. Labels/keys are excluded as per user requirement.
 */
export function generateDescriptionFromAssetDetails(val: Partial<AssetFormValues> | any): string {
    if (!val) return "";
    let values: string[] = [];

    // Prioritize custom fields values only
    if (val.customFields && Array.isArray(val.customFields) && val.customFields.length > 0) {
        val.customFields.forEach((field: any) => {
            if (field.value !== undefined && field.value !== "" && field.value !== null) {
                let displayValue = field.value;
                if (field.fieldType === 'boolean') displayValue = field.value ? 'Yes' : 'No';
                values.push(String(displayValue));
            }
        });
    } else {
        // Fallback for objects that might still have legacy flat properties
        if (val.brand && val.brand !== 'N/A') values.push(val.brand);
        if (val.model && val.model !== 'N/A') values.push(val.model);
        
        if (val.purchaseType === "system") {
            const specs = [val.processor, val.ram, val.storage, val.gfx]
                .filter(v => v && v !== 'N/A');
            values.push(...specs);
        }
    }
    
    return values.join(' / ').trim();
}

/**
 * Maps backend Purchase Order Item data back into AssetFormValues structure
 * so the frontend AssetForm can be correctly pre-filled during editing.
 */
export function reconstructAssetFormValues(
    item: PurchaseOrderItem, 
    specifications: any[], 
    assetTypes: any[]
): AssetFormValues {
    const spec = specifications.find(s => s.id == item.specification_id);
    const assetType = assetTypes.find(t => t.id == item.asset_type_id);

    const customFields = (spec?.custom_properties || []).map((prop: any) => {
        const valEntry = item.specification_values?.find(sv => sv.custom_specification_id == prop.id);
        
        let value: any = valEntry?.field_value ?? "";
        if (prop.field_type === 'number') value = Number(value) || 0;
        if (prop.field_type === 'boolean') value = (value === 'Yes' || value === true);

        return {
            id: prop.id.toString(),
            name: prop.field_title,
            fieldType: prop.field_type,
            value: value,
            options: prop.field_select?.map((opt: any) => ({
                id: opt.id.toString(),
                name: opt.name,
                options: opt.options
            }))
        };
    });

    return {
        ...initialAssetFormValues,
        purchaseType: spec?.specification || "",
        type: assetType?.name || "",
        poQty: item.no_of_items,
        poRate: item.price_per_quantity,
        customFields,
        // Carry over non-custom fields if they exist in legacy/extended data
        brand: item.assetDetails?.brand || "",
        model: item.assetDetails?.model || "",
    };
}
