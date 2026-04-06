import type { Vendor } from "./vendor-types";

export const vendors: Vendor[] = [
    {
        id: "V-0001",
        name: "Acme Global Solutions",
        region: "International",
        status: "active",
        email: "contact@acme.com",
        address: "123 Business Way, New York, NY 10001, United States",
        contactPersons: [
            { name: "John Doe", phone: "+1 555-0101", email: "john@acme.com", isPrimary: true }
        ]
    },
    {
        id: "V-0002",
        name: "Build-IT Corp",
        region: "India",
        status: "active",
        email: "info@buildit.com",
        address: "456 Construction Rd, CA",
        contactPersons: [
            { name: "Sarah Tech", phone: "+1 555-0102", email: "sarah@buildit.com", isPrimary: true }
        ]
    },
    {
        id: "V-0003",
        name: "CLOUD HOUSE TECHNOLOGIES PVT LTD",
        region: "International",
        status: "active",
        email: "info@cloudhousetechnologies.com",
        address: "INFOPARK, KORATTY, KERALA - 680308",
        contactPersons: [
            { name: "Mr Aswin", phone: "+91 9876543210", email: "aswin@cloudhouse.com", isPrimary: true }
        ]
    }
];

export const getVendorById = (id: string) => vendors.find(v => v.id === id);
