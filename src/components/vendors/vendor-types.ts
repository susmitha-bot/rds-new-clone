export type VendorStatus = "active" | "inactive" | "blacklist";
export type VendorRegion = "India" | "International";

export interface ContactPerson {
    id: number;
    vendorId: string;
    name: string;
    phone: string;
    email: string;
    avatar?: string;
    role?: string;
    isPrimary?: boolean;
}
export interface contactpersons {
    
    name: string;
    phone: string;
    email: string;
    avatar?: string;
    role?: string;
    isPrimary?: boolean;
}

export interface PurchaseOrder {
    id: string;
    date: string;
    amount: string;
    status: string;
    description?: string;
}

export interface Vendor {
    id: string;
    name: string;
    region: VendorRegion;
    status: VendorStatus;
    contactPersons: ContactPerson[];
    address?: string;
    phone?: string;
    email?: string;
    gstNo?: string;
    website?: string;
    notes?: string;
    vendorType?: string;
    bankDetails?: {
        id: number;
        vendorId: string;
        accountHolderName: string;
        bankName: string;
        accountNumber: string;
        ifscCode: string;
        branch: string;
    };
    purchaseOrders?: PurchaseOrder[];
}
