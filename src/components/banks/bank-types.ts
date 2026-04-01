export interface Bank {
    id?: string
    name: string
    branch: string
    accountName: string
    accountNumber: string
    ibsRoutingCode?: string
    swiftCode?: string
    ifscCode?: string
    companyId?: string
    customFields?: { id?: string; name: string; type: string; value: string }[]
}
