
export const defaultSystems = [
    {
        id: "RDS/WS/0001",
        type: "Workstation Desktop",
        brand: "Lenovo",
        model: "ThinkStation P330",
        serialNumber: "PC1EBDLL",
        processor: "Intel Xeon E-2276G",
        ram: "32 GB",
        gfx: "Quadro P2200",
        storage: "500GB SSD",
        warranty: "3 years",
        status: "In Use"
    },
    {
        id: "RDS/LT/0002",
        type: "Laptop",
        brand: "Dell",
        model: "Latitude 5420",
        serialNumber: "DL5420X9",
        processor: "Intel Core i7-1185G7",
        ram: "16 GB",
        gfx: "Integrated",
        storage: "512GB NVMe",
        warranty: "Expires Dec 2025",
        status: "Available"
    },
    {
        id: "RDS/LT/0003",
        type: "Laptop",
        brand: "Apple",
        model: "MacBook Pro 16",
        serialNumber: "C02XXXXX",
        processor: "M1 Pro",
        ram: "16 GB",
        gfx: "M1 Pro GPU",
        storage: "1TB SSD",
        warranty: "Expires Jan 2026",
        status: "In Use"
    },
    {
        id: "RDS/MN/0004",
        type: "Monitor",
        brand: "Dell",
        model: "UltraSharp U2720Q",
        serialNumber: "CN-0XXXXX",
        processor: "N/A",
        ram: "N/A",
        gfx: "N/A",
        storage: "N/A",
        warranty: "Expires Mar 2025",
        status: "In Use"
    },
    {
        id: "RDS/WS/0005",
        type: "Workstation Desktop",
        brand: "HP",
        model: "Z4 G4",
        serialNumber: "HPZ4G4XX",
        processor: "Intel Xeon W-2223",
        ram: "64 GB",
        gfx: "Quadro RTX 4000",
        storage: "1TB SSD + 4TB HDD",
        warranty: "Expired",
        status: "Maintenance"
    },
    {
        id: "RDS/TAB/0006",
        type: "Tablet",
        brand: "Apple",
        model: "iPad Pro 12.9",
        serialNumber: "DMPXXXXX",
        processor: "M1",
        ram: "8 GB",
        gfx: "Integrated",
        storage: "256GB",
        warranty: "Expires Jun 2025",
        status: "Available"
    }
];

export const defaultHrAssets = [
    {
        id: "RDS/HR/0001",
        type: "HR",
        brand: "RDS Custom",
        model: "Glass Water Bottle",
        serialNumber: "N/A",
        quantity: 50,
        remainingQuantity: 42,
        warranty: "N/A",
        status: "Available"
    },
    {
        id: "RDS/HR/0002",
        type: "HR",
        brand: "Premium Apparel",
        model: "RDS Branded T-Shirt (M)",
        serialNumber: "N/A",
        quantity: 25,
        remainingQuantity: 8,
        warranty: "N/A",
        status: "Available"
    },
    {
        id: "RDS/HR/0003",
        type: "HR",
        brand: "Ikea",
        model: "Coffee Glasses",
        serialNumber: "N/A",
        quantity: 12,
        remainingQuantity: 12,
        warranty: "N/A",
        status: "In Use"
    }
];

export const defaultSoftwareAssets = [
    {
        id: "RDS/SW/0001",
        name: "Adobe Creative Cloud",
        version: "2024",
        licenseKey: "XXXX-XXXX-XXXX-XXXX",
        manufacturer: "Adobe",
        expiryDate: "2026-02-15",
        status: "Active"
    },
    {
        id: "RDS/SW/0002",
        name: "Microsoft 365 Business Standard",
        version: "N/A",
        licenseKey: "Sub-XXXX-XXXX",
        manufacturer: "Microsoft",
        expiryDate: "2025-11-30",
        status: "Expired"
    },
    {
        id: "RDS/SW/0003",
        name: "JetBrains All Products Pack",
        version: "2024.1",
        licenseKey: "JB-XXXX-XXXX",
        manufacturer: "JetBrains",
        expiryDate: "2024-05-20",
        status: "Expired"
    },
    {
        id: "RDS/SW/0004",
        name: "Slack Pro",
        version: "N/A",
        licenseKey: "Sub-Slack-XX",
        manufacturer: "Salesforce",
        expiryDate: "2025-01-01",
        status: "Expired"
    },
    {
        id: "RDS/SW/0005",
        name: "Autodesk Maya",
        version: "2024",
        licenseKey: "ADSK-XXXX",
        manufacturer: "Autodesk",
        expiryDate: "2024-02-10",
        status: "Expired"
    },
    {
        id: "RDS/SW/0006",
        name: "Visual Studio Enterprise",
        version: "2022",
        licenseKey: "VS-XXXX-XXXX",
        manufacturer: "Microsoft",
        expiryDate: "2023-12-31",
        status: "Expired"
    }
];
