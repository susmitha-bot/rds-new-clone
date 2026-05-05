type CustomField = {
    id: number | string
    company_id?: string
    type: string
    field_title: string
    field_value: string
    field_type: string
    created_at?: string
    updated_at?: string
}

type Address = {
    addressline1: string
    addressline2?: string
    city: string
    country: string
    email: string
    phone: string
    pincode: string
    state: string
    website?: string
    custom_fields?: CustomField[]
}

type BankDetails = {
    accountName: string
    accountNumber: string
    bankName: string
    branch: string
    company_id?: string
    custom_fields?: CustomField[]
    id?: number
    ifscOrIban: string
    swiftCode: string
}

type Company = {
    id: string
    name: string
    legalName: string
    registrationNumber: string
    taxType: string
    taxNumber: string
    currencyType: string
    logo?: string
    industry: string
    incorporationDate: string
    status: string
    bankDetails?: BankDetails
    taxDetails?: CustomField
    address?: Address
    addressline1?: string
    addressline2?: string
    city?: string
    state?: string
    country?: string
    pincode?: string
    additional_information?: CustomField[]
    banks?: any[]
    phone?: string
    email?: string
}

export type CompanyFormValues = Omit<Partial<Company>, 'address' | 'bankDetails'> & {
    addressline1: string
    addressline2: string
    city: string
    state: string
    country: string
    pincode: string
    phone: string
    email: string
    website: string
    bankDetails?: Partial<BankDetails>
}

export type { Company, Address, BankDetails, CustomField }