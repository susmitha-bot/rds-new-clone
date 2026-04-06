import type { Vendor } from "@/components/vendors/vendor-types"

export const initialVendors: Vendor[] = [
    {
        id: "V-0001",
        name: "Acme Global Solutions",
        region: "International",
        status: "active",
        phone: "+1 555-010-9988",
        email: "contact@acme.com",
        gstNo: "GST123456789",
        contactPersons: [
            { name: "John Doe", phone: "+1 555-010-9988", email: "john@acme.com", avatar: "JD", role: "Technical Director", isPrimary: true },
            { name: "Sarah Tech", phone: "+1 555-010-1122", email: "sarah@acme.com", avatar: "ST", role: "Project Coordinator", isPrimary: false }
        ],
        address: "123 Business Way, New York, NY",
        website: "https://acme-global.com",
    },
    {
        id: "V-0002",
        name: "Tech Mahindra",
        region: "India",
        status: "active",
        phone: "+91 98877-66554",
        email: "info@techm.in",
        contactPersons: [
            { name: "Rajesh Kumar", phone: "+91 98877-66554", email: "rajesh.k@techm.in", avatar: "RK", role: "MD", isPrimary: true }
        ],
        address: "Tech Park, Hinjewadi, Pune",
        website: "https://techmahindra.com",
    }
]
