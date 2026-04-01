export interface ContactPerson {
    name: string
    phone: string
    email: string
    role: string
    isPrimary: boolean
}

export interface BankDetails {
  id?: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  ifscOrIban: string;
  branch: string;
  swiftCode: string;
  custom_fields?: any[];
}

export interface CustomField {
    id?: string
    type: "basic_info" | "tax" | "bank_account" | "address"
    field_title: string
    field_value: string
    field_type: "text" | "number" | "date" | "boolean" 
}

export interface Company {
    id: string
    name: string
    legalName: string
    registrationNumber: string
    taxType: string
    taxNumber: string
    currencyType: string
    logo: string
    original_logo?: string
    industry: string
    incorporationDate: string
    status: string // API returns lowercase "active"
    address?: string
    city?: string
    state?: string
    country?: string
    pincode?: string
    phone?: string
    email?: string
    website?: string
    bankDetails: BankDetails
    contactPersons?: ContactPerson[] // Made optional as it's not in the provide JSON
    additional_information?: CustomField[] // Renamed from customFields
}
