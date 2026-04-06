import type { Company } from "../../pages/companies/company-types"

export interface Bank {
    id?: string | number
    name: string
    branch: string
    accountName: string
    accountNumber: string
    ibsRoutingCode?: string
    swiftCode?: string
    ifscCode?: string
    companyId?: string
    company?: Partial<Company>
    created_at?: string
    customFields?: { id?: string; name: string; type: string; value: string }[]
}

