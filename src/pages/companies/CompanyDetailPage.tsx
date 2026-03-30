"use client"

import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import {
    MapPin,
    Globe,
    Hash,
    ExternalLink,
    Building2,
} from "lucide-react"
import { IconPhone, IconMail } from "@tabler/icons-react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { useAppDispatch } from "@/store/hooks"
import { fetchCompanyDetail } from "@/store/slices/companyslice"

type CustomField = {
    id: number
    company_id: string
    type: string
    field_title: string
    field_value: string
    field_type: string
    created_at: string
    updated_at: string
}

type Address = {
    address: string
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
    bankDetails: BankDetails
    taxDetails?: CustomField
    address: Address
    additional_information?: CustomField[]
}

export default function CompanyDetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const dispatch = useAppDispatch()

    const [company, setCompany] = useState<Company | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        if (!id) {
            setIsLoading(false)
            return
        }

        setIsLoading(true)
        dispatch(fetchCompanyDetail(id))
            .unwrap()
            .then((companyData) => {
                if (!companyData) {
                    console.error("Company not found")
                    navigate("/companies")
                    return
                }
                setCompany(companyData)
            })
            .catch((err) => {
                console.error("Failed to fetch company details:", err)
                navigate("/companies")
            })
            .finally(() => setIsLoading(false))
    }, [id, dispatch, navigate])

    const isActive = company?.status?.toLowerCase() === "active"
    const address = company?.address
    const phone = address?.phone || ""
    const email = address?.email || ""
    const website = address?.website || ""
    const place = address ? `${address.address}, ${address.city}, ${address.state} ${address.pincode}, ${address.country}` : ""

    return (
        <SidebarInset className="bg-white">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/companies")}>Companies</span>
                        <Separator orientation="vertical" className="h-3" />
                        <span className="font-semibold text-foreground">{company?.name || "Loading..."}</span>
                    </div>
                </div>
            </header>

            {isLoading ? (
                <div className="flex flex-1 items-center justify-center">
                    <div className="flex flex-col items-center gap-3">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800" />
                        <p className="text-sm text-slate-500 font-medium">Fetching details...</p>
                    </div>
                </div>
            ) : !company ? (
                <div className="flex flex-1 items-center justify-center">
                    <div className="text-center">
                        <h2 className="text-lg font-semibold text-slate-800">Company not found</h2>
                        <p className="text-sm text-slate-500 mt-1">The company you're looking for doesn't exist.</p>
                        <Button variant="outline" className="mt-4" onClick={() => navigate("/companies")}>
                            ← Back to Companies
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="flex flex-1 flex-col p-8 lg:p-12 max-w-350 w-full mx-auto">
                    <div className="@container/main flex flex-1 flex-col gap-2">
                        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 lg:px-6 px-4 max-w-400 mx-auto w-full">
                            <div className="flex flex-col gap-5 items-start">
                                <div className="flex-1 space-y-4 w-full">
                                    <div className="flex flex-col sm:flex-row items-start gap-6 w-full mb-2">
                                        <div className="h-32 w-32 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center shrink-0 overflow-hidden">
                                            {company.logo ? (
                                                <img src={company.logo} alt={company.name} className="h-full w-full object-contain p-2" />
                                            ) : (
                                                <Building2 className="h-12 w-12 text-slate-300" />
                                            )}
                                        </div>

                                        <div className="flex flex-col flex-1 pt-1">
                                            <div className="flex items-center gap-4 flex-wrap mb-1">
                                                <h1 className="text-3xl font-bold tracking-tight text-slate-900">{company.name}</h1>
                                                <div className="flex gap-2">
                                                    <Badge className={`shadow-none border-none py-0.5 px-2.5 ${isActive ? "bg-emerald-50 text-emerald-600" : "bg-slate-50 text-slate-500"}`}>
                                                        <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${isActive ? "bg-emerald-400" : "bg-slate-300"}`} />
                                                        {company.status}
                                                    </Badge>
                                                    <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-slate-100 bg-slate-50/50 shadow-none">
                                                        {company.taxType || company.taxDetails?.field_title || "N/A"}
                                                    </Badge>
                                                </div>
                                            </div>
                                            <p className="text-sm text-slate-500 font-medium mb-4">{company.legalName}</p>

                                            <div className="flex flex-col gap-2 -m-3 p-3 pt-0">
                                                {website && (
                                                    <a
                                                        href={website.startsWith("http") ? website : `https://${website}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:underline w-fit"
                                                    >
                                                        <Globe size={14} />
                                                        <span>{website}</span>
                                                        <ExternalLink className="h-3.5 w-3.5 opacity-40 ml-0.5" />
                                                    </a>
                                                )}
                                                <div className="flex items-center gap-2.5 text-sm text-slate-600 font-medium bg-slate-50 border border-slate-100 py-1.5 px-3 rounded-lg w-fit">
                                                    <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                                                    <span>{place}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-2">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Office Number</p>
                                            <div className="flex items-center gap-2">
                                                <IconPhone className="h-3.5 w-3.5 text-slate-400" />
                                                <span className="font-bold text-foreground text-sm">{phone}</span>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Office Mail</p>
                                            <div className="flex items-center gap-2">
                                                <IconMail className="h-3.5 w-3.5 text-slate-400" />
                                                <span className="font-bold text-foreground text-sm">{email}</span>
                                            </div>
                                        </div>
                                        {company.taxType && (
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{company.taxType} Number</p>
                                                <div className="flex items-center gap-2">
                                                    <Hash className="h-3.5 w-3.5 text-slate-400" />
                                                    <span className="font-mono font-bold text-foreground uppercase text-sm">{company.taxNumber || "N/A"}</span>
                                                </div>
                                            </div>
                                        )}
                                        {company.taxDetails && (
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{company.taxDetails.field_title} Number</p>
                                                <div className="flex items-center gap-2">
                                                    <Hash className="h-3.5 w-3.5 text-slate-400" />
                                                    <span className="font-mono font-bold text-foreground uppercase text-sm">{company.taxDetails.field_value || "N/A"}</span>
                                                </div>
                                            </div>
                                        )}
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Currency</p>
                                            <span className="font-bold text-foreground text-sm">{company.currencyType}</span>
                                        </div>
                                        {address?.custom_fields && address.custom_fields.length > 0 && (
                                            address.custom_fields.map((field) => (
                                                <div key={field.id} className="space-y-1">
                                                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{field.field_title}</p>
                                                    <span className="font-bold text-foreground text-sm">{field.field_value}</span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-8">
                                <section className="space-y-6 my-12">
                                    <div className="flex items-center justify-between border-b pb-3">
                                        <div className="flex items-center gap-3">
                                            <div>
                                                <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Company Details</h3>
                                                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Registration and incorporation details</p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => navigate(`/companies/${company.id}/edit`)}
                                            className="h-9 text-xs font-bold rounded-lg px-4 gap-2 border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 transition-all"
                                        >
                                            Edit Company
                                        </Button>
                                    </div>
                                    <Card className="border-slate-100 shadow-none bg-slate-50/10">
                                        <CardContent className="p-6">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-6">
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Company Name</Label>
                                                    <p className="text-sm font-bold text-slate-900">{company.name}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Legal Name</Label>
                                                    <p className="text-sm font-bold text-slate-900">{company.legalName}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Registration Number</Label>
                                                    <p className="text-sm font-mono font-bold text-slate-900">{company.registrationNumber}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Industry</Label>
                                                    <p className="text-sm font-bold text-slate-900">{company.industry}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Incorporation Date</Label>
                                                    <p className="text-sm font-bold text-slate-900">{company.incorporationDate}</p>
                                                </div>
                                                {company.additional_information && company.additional_information.map((field) => (
                                                    <div key={field.id}>
                                                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">{field.field_title}</Label>
                                                        <p className="text-sm font-bold text-slate-900">{field.field_value}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </section>

                                <section className="space-y-6 my-12">
                                    <div className="flex items-center gap-3 border-b pb-3">
                                        <div>
                                            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Bank Details</h3>
                                            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Financial and remittance information</p>
                                        </div>
                                    </div>
                                    <Card className="border-slate-100 shadow-none bg-slate-50/10">
                                        <CardContent className="p-6">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-6">
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Bank Name</Label>
                                                    <p className="text-sm font-bold text-slate-900">{company.bankDetails.bankName}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Branch</Label>
                                                    <p className="text-sm font-bold text-slate-900">{company.bankDetails.branch}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Account Name</Label>
                                                    <p className="text-sm font-bold text-slate-900">{company.bankDetails.accountName}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Account Number</Label>
                                                    <p className="text-sm font-mono font-bold text-slate-900 tracking-wider bg-slate-100/50 w-fit px-2 py-0.5 rounded leading-relaxed">{company.bankDetails.accountNumber}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">IFSC / IBAN</Label>
                                                    <p className="text-sm font-mono font-bold text-slate-900 uppercase">{company.bankDetails.ifscOrIban}</p>
                                                </div>
                                                <div>
                                                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">SWIFT Code</Label>
                                                    <p className="text-sm font-mono font-bold text-slate-900 uppercase">{company.bankDetails.swiftCode}</p>
                                                </div>
                                                {company.bankDetails.custom_fields && company.bankDetails.custom_fields.length > 0 && (
                                                    company.bankDetails.custom_fields.map((field) => (
                                                        <div key={field.id}>
                                                            <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">{field.field_title}</Label>
                                                            <p className="text-sm font-bold text-slate-900">{field.field_value}</p>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </section>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </SidebarInset>
    )
}
