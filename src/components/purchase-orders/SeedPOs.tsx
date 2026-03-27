import { useEffect } from "react";
import {
    type PurchaseOrder,
    DEFAULT_PAYMENT_TERMS,
    DEFAULT_GST_TEXT,
    DEFAULT_NOTES_TEXT
} from "@/components/purchase-orders/purchase-order-types";

export const SeedPOs = () => {
    useEffect(() => {
        const stored = localStorage.getItem("purchaseOrders");
        let pos: PurchaseOrder[] = stored ? JSON.parse(stored) : [];

        const demoPOs: PurchaseOrder[] = [
            // --- BATCH 1: WAITING FOR APPROVAL ---
            {
                id: "RDS LPO 169_01",
                date: new Date().toISOString().split('T')[0],
                ventureId: "V-0001",
                clientDetails: {
                    name: "Acme Global Solutions",
                    address: "123 Business Way, New York, NY 10001",
                    attn: "John Doe",
                    email: "contact@acme.com",
                    phone: "123-456-7890"
                },
                items: [
                    { id: 1, description: "Consulting Services - Phase 1", qty: 1, rate: 50000, total: 50000 }
                ],
                totalAmount: 50000,
                description: "Corporate Strategy Consulting for Q1 Expansion",
                paymentTerms: DEFAULT_PAYMENT_TERMS,
                gst: DEFAULT_GST_TEXT,
                notes: DEFAULT_NOTES_TEXT,
                status: "Waiting for Approval"
            },
            {
                id: "RDS LPO 169_04",
                date: new Date().toISOString().split('T')[0],
                ventureId: "V-0002",
                clientDetails: {
                    name: "Build-IT Corp",
                    address: "456 Construction Rd, CA",
                    attn: "Sarah Tech",
                    email: "info@buildit.com",
                    phone: "987-654-3210"
                },
                items: [
                    { id: 1, description: "Server Rack Installation", qty: 5, rate: 2000, total: 10000 }
                ],
                totalAmount: 10000,
                description: "Data Center Maintenance and Rack Setup",
                paymentTerms: DEFAULT_PAYMENT_TERMS,
                gst: DEFAULT_GST_TEXT,
                notes: DEFAULT_NOTES_TEXT,
                status: "Waiting for Approval"
            },
            {
                id: "RDS LPO 169_07",
                date: new Date().toISOString().split('T')[0],
                ventureId: "V-0003",
                clientDetails: {
                    name: "Cloud House Technologies",
                    address: "789 Tech Park, TX",
                    attn: "Mr Aswin",
                    email: "support@cloudhouse.com",
                    phone: "555-123-4567"
                },
                items: [
                    { id: 1, description: "Cloud Storage Subscription", qty: 12, rate: 500, total: 6000 }
                ],
                totalAmount: 6000,
                description: "Monthly AWS Backup and Storage Services",
                paymentTerms: DEFAULT_PAYMENT_TERMS,
                gst: DEFAULT_GST_TEXT,
                notes: DEFAULT_NOTES_TEXT,
                status: "Waiting for Approval"
            },

            // --- BATCH 2: APPROVED ---
            {
                id: "RDS LPO 169_02",
                date: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
                ventureId: "V-0002",
                clientDetails: {
                    name: "Build-IT Corp",
                    address: "456 Construction Rd, CA",
                    attn: "Sarah Tech",
                    email: "info@buildit.com",
                    phone: "987-654-3210"
                },
                items: [
                    { id: 1, description: "Hardware Supply", qty: 10, rate: 2500, total: 25000 }
                ],
                totalAmount: 25000,
                description: "Hardware Upgrade - Workstation SSDs",
                paymentTerms: DEFAULT_PAYMENT_TERMS,
                gst: DEFAULT_GST_TEXT,
                notes: DEFAULT_NOTES_TEXT,
                status: "Approved"
            },
            {
                id: "RDS LPO 169_05",
                date: new Date(Date.now() - 172800000).toISOString().split('T')[0], // 2 days ago
                ventureId: "V-0001",
                clientDetails: {
                    name: "Acme Global Solutions",
                    address: "123 Business Way, New York, NY 10001",
                    attn: "Jane Doe",
                    email: "billing@acme.com",
                    phone: "123-456-7890"
                },
                items: [
                    { id: 1, description: "Software License - Enterprise", qty: 1, rate: 150000, total: 150000 }
                ],
                totalAmount: 150000,
                description: "Software License - Enterprise",
                paymentTerms: DEFAULT_PAYMENT_TERMS,
                gst: DEFAULT_GST_TEXT,
                notes: DEFAULT_NOTES_TEXT,
                status: "Approved"
            },
            {
                id: "RDS LPO 169_08",
                date: new Date(Date.now() - 259200000).toISOString().split('T')[0], // 3 days ago
                ventureId: "V-0003",
                clientDetails: {
                    name: "Cloud House Technologies",
                    address: "789 Tech Park, TX",
                    attn: "Mr Aswin",
                    email: "support@cloudhouse.com",
                    phone: "555-123-4567"
                },
                items: [
                    { id: 1, description: "DevOps Consultation", qty: 20, rate: 150, total: 3000 }
                ],
                totalAmount: 3000,
                paymentTerms: DEFAULT_PAYMENT_TERMS,
                gst: DEFAULT_GST_TEXT,
                notes: DEFAULT_NOTES_TEXT,
                status: "Approved"
            },

            // --- BATCH 3: REJECTED ---
            {
                id: "RDS LPO 169_03",
                date: new Date().toISOString().split('T')[0],
                ventureId: "V-0003",
                clientDetails: {
                    name: "Cloud House Technologies",
                    address: "789 Tech Park, TX",
                    attn: "Mr Aswin",
                    email: "support@cloudhouse.com",
                    phone: "555-123-4567"
                },
                items: [
                    { id: 1, description: "License Renewal", qty: 1, rate: 12000, total: 12000 }
                ],
                totalAmount: 12000,
                description: "License Renewal",
                paymentTerms: DEFAULT_PAYMENT_TERMS,
                gst: DEFAULT_GST_TEXT,
                notes: DEFAULT_NOTES_TEXT,
                status: "Rejected"
            },
            {
                id: "RDS LPO 169_06",
                date: new Date().toISOString().split('T')[0],
                ventureId: "V-0002",
                clientDetails: {
                    name: "Build-IT Corp",
                    address: "456 Construction Rd, CA",
                    attn: "Manager",
                    email: "manager@buildit.com",
                    phone: "987-654-3210"
                },
                items: [
                    { id: 1, description: "Extra Monitors", qty: 5, rate: 400, total: 2000 }
                ],
                totalAmount: 2000,
                paymentTerms: DEFAULT_PAYMENT_TERMS,
                gst: DEFAULT_GST_TEXT,
                notes: DEFAULT_NOTES_TEXT,
                status: "Rejected"
            },
            {
                id: "RDS LPO 169_09",
                date: new Date().toISOString().split('T')[0],
                ventureId: "V-0001",
                clientDetails: {
                    name: "Acme Global Solutions",
                    address: "N/A",
                    attn: "N/A",
                    email: "N/A",
                    phone: "N/A"
                },
                items: [
                    { id: 1, description: "Unknown Item", qty: 1, rate: 0, total: 0 }
                ],
                totalAmount: 0,
                paymentTerms: DEFAULT_PAYMENT_TERMS,
                gst: DEFAULT_GST_TEXT,
                notes: DEFAULT_NOTES_TEXT,
                status: "Rejected"
            },

        ];

        // Filter and Find missing POs
        const existingIDs = new Set(pos.map(p => p.id));
        const missingPOs = demoPOs.filter(d => !existingIDs.has(d.id));

        if (missingPOs.length > 0) {
            const updatedPOs = [...pos, ...missingPOs];
            localStorage.setItem("purchaseOrders", JSON.stringify(updatedPOs));
            console.log(`Seeded ${missingPOs.length} new Demo POs`);
            window.dispatchEvent(new Event("storage"));
        }
    }, []);

    return null;
};
