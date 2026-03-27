import type { Bank } from "@/components/banks/bank-types"

export const initialBanks: Bank[] = [
    {
        id: "bank-1",
        name: "Commonwealth Bank",
        branch: "Sydney CBD",
        accountName: "RDS Design Pty Ltd",
        ifscCode: "COMB0001234",
        accountNumber: "06200012345678",
        ibsRoutingCode: "062-000",
        swiftCode: "CTBAAU2S",
        companyId: "C-0003"
    },
    {
        id: "bank-2",
        name: "Emirates NBD",
        branch: "Dubai Mall Branch",
        accountName: "RDS Design UAE",
        ifscCode: "ENBD0001234",
        accountNumber: "10123456789001",
        ibsRoutingCode: "",
        swiftCode: "EBIUAEAD",
        companyId: "C-0002"
    },
    {
        id: "bank-3",
        name: "HDFC Bank",
        branch: "Kochi, Kerala",
        accountName: "RDS Design India Pvt Ltd",
        accountNumber: "50100234567890",
        ifscCode: "HDFC0001234",
        ibsRoutingCode: "",
        swiftCode: "HDFCINBBDEL",
        companyId: "C-0001"
    },
]
