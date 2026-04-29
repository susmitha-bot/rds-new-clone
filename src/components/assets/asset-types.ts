export type AssetType =
    | "Workstation Desktop"
    | "Workstation Laptop"
    | "Admin Laptop"
    | "Monitor"
    | "Network Equipment"
    | "UPS"
    | "Misc IT equipment's"
    | "Software"
    | "HR"
    | "Custom"
    | string;

export const AssetTypePrefixes: Record<string, string> = {
    "Workstation Desktop": "WS",
    "Workstation Laptop": "LT",
    "Admin Laptop": "LTA",
    "Monitor": "MTR",
    "Network Equipment": "NTE",
    "UPS": "UPS",
    "Misc IT equipment's": "MSC",
    "Software": "SW",
    "HR": "HR",
    "Custom": "CST",
};

export interface CustomField {
    id: string;
    name: string;
    fieldType: "text" | "number" | "date" | "boolean" | "select";
    value: string | number | boolean;
    options?: { id?: string; name?: string; options?: string }[];
    svId?: number; // specification_value record ID from backend
}

export interface Asset {
    id: string;
    type: AssetType;
    brand?: string;
    model?: string;
    serialNumber?: string;
    processor?: string;
    ram?: string;
    gfx?: string;
    storage?: string; // HDD/SSD
    warranty?: string;
    status: "In Use" | "Available" | "Maintenance" | "Retired";
    assignedTo?: string;
    quantity?: number;
    remainingQuantity?: number;
    cost?: number; // Price
    customFields?: CustomField[];
    vendorId?: string;
    vendorName?: string;
    assignments?: { employeeId: string, employeeName: string, quantity: number }[];
    damagedQuantity?: number;
}

export interface SoftwareAsset {
    id: string;
    name: string;
    version: string;
    licenseKey?: string;
    manufacturer: string;
    expiryDate: string; // ISO format or YYYY-MM-DD
    status: "Active" | "Expired" | "Expiring Soon";
    assignedTo?: string;
    cost?: string;
    vendorId?: string;
    vendorName?: string;
}
