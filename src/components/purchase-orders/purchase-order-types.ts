export interface SpecificationValue {
    custom_specification_id: number;
    field_value: string;
}

export interface PurchaseOrderItem {
    id: number;
    specification_id?: number;
    asset_type_id?: number;
    no_of_items: number;
    price_per_quantity: number;
    specification_values?: SpecificationValue[];
    total: number;
    description?: string;
    assetDetails?: any; // Stores raw asset form values for inventory injection
}

export const DEFAULT_PO_ID = "RDS LPO 169_00";

export interface PurchaseOrder {
    id: string; // PO Number: RDS LPO 169_00
    issue_date: string;
    vendor_id: string;
    created_by?: number;
    next_approver?: number | null;
    client_details: {
        id?: string;
        name: string;
        address: string;
        attn?: string;
        email: string;
        phone: string;
        contactPersons?: any[];
    };
    items: PurchaseOrderItem[];
    total_amount?: number;
    company_id?: string;
    company_details?: {
        name: string;
        addressline1?: string;
        addressline2?: string;
        city?: string;
        state?: string;
        pincode?: string;
        taxType?: string;
        taxNumber?: string;
        registrationNumber?: string;
        email?: string;
        phone?: string;
    };
    description?: string;
    payment_terms: string;
    gst: string;
    notes: string;
    status: 'waiting_for_approval' | 'approved' | 'rejected' | 'purchased' | 'Waiting for Approval' | 'Approved' | 'Rejected' | 'Purchased';
    quoteFile?: { name: string; url: string; base64?: string };
}

export const calculateNextPONumber = (lastNumber: string): string => {
    // Format: RDS LPO 169_00
    const regex = /RDS LPO (\d+)_(\d+)/;
    const match = lastNumber.match(regex);

    if (!match) return "RDS LPO 169_00"; // Default start

    let major = parseInt(match[1]);
    let minor = parseInt(match[2]);

    minor++;
    if (minor > 99) {
        major++;
        minor = 0;
    }

    const majorStr = major.toString();
    const minorStr = minor.toString().padStart(2, '0');

    return `RDS LPO ${majorStr}_${minorStr}`;
}

export const DEFAULT_PAYMENT_TERMS = `Invoice shall be submitted after delivery to rdsaccounts@rdsind.co
Completion of UI Works- 40%, Final Delivery & Deployment- 50%, Retention Amount - 10% asper submission
AMC starts after 1 year from the release of PO with payment term of INR 45,500.00 per 6 months.`;

export const DEFAULT_GST_TEXT = `NIL (Being SEZ unit ,we are GST exempted). Necessary documents will be furnished during invoicing.`;

export const DEFAULT_NOTES_TEXT = `1.CLIENT will furnish the necessary declarations under Notification No. 21/2012 dated June 13, 2012 with regard to deduction of TDS on software, in the absence of which, the Company will proceed to deduct TDS at applicable rates" Order Number must be quoted on Delivery Dockets and invoices.
2.All enquiries and correspondence must be addressed to the email address noted above.
3.Delay to nominated delivery date is to notified no later than 7 days prior to the nominated Delivery date.
4. All deliveries must be signed by an authorized Roberts Design Services Representative.
5. All deliveries must be signed by an authorized Roberts Design Services Representative.
6.Refer to the additional service contract if the purchase order is related to consultancy services.`;
