"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Upload, X } from "lucide-react"
import { initialCompanies } from "./data"
import type { Company } from "./company-types"

export default function CompanyEditPage() {
    const { id } = useParams()
    const navigate = useNavigate()

    const company = initialCompanies.find((c) => c.id === id)

    const [form, setForm] = useState<Partial<Company>>({})
    const [logoPreview, setLogoPreview] = useState<string | null>(null)

    useEffect(() => {
        if (company) {
            setForm({ ...company })
            setLogoPreview(company.logo || null)
        }
    }, [company])

    if (!company) {
        return (
            <SidebarInset className="bg-white">
                <div className="flex items-center justify-center min-h-screen">
                    <div className="text-center">
                        <h2 className="text-lg font-semibold text-slate-800">Company not found</h2>
                        <Button variant="outline" className="mt-4" onClick={() => navigate("/companies")}>
                            ← Back to Companies
                        </Button>
                    </div>
                </div>
            </SidebarInset>
        )
    }

    const handleChange = (field: keyof Company, value: string) => {
        setForm(prev => ({ ...prev, [field]: value }))
    }

    const handleBankChange = (field: string, value: string) => {
        setForm(prev => ({
            ...prev,
            bankDetails: {
                ...prev.bankDetails!,
                [field]: value,
            },
        }))
    }

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setLogoPreview(URL.createObjectURL(file))
        }
    }

    const removeLogo = () => {
        setLogoPreview(null)
    }

    const handleSave = () => {
        // In a real app, this would save to backend
        navigate(`/companies/${id}`)
    }

    return (
        <SidebarInset className="bg-white">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/companies")}>Companies</span>
                        <span className="text-slate-400">/</span>
                        <Separator orientation="vertical" className="h-3" />
                        <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => navigate(`/companies/${id}`)}>{company.name}</span>
                        {/* <Separator orientation="vertical" className="h-3" />
                        <span className="font-semibold text-foreground">Edit</span> */}
                    </div>
                </div>
            </header>

            <div className="flex flex-1 flex-col p-8 lg:p-12 max-w-350 w-full mx-auto">
                <div className="@container/main flex flex-1 flex-col gap-2">
                    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 lg:px-6 px-4 max-w-400 mx-auto w-full">



                        {/* Company Information */}
                        <section className="space-y-6 mt-8">
                            <div className="flex items-center gap-3 border-b pb-3">
                                <div>
                                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Company Information</h3>
                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Basic company details and registration</p>
                                </div>
                            </div>
                            <Card className="border-slate-100 shadow-none bg-slate-50/10">
                                <CardContent className="p-6">
                                    <div className="flex flex-col sm:flex-row items-start gap-8">
                                        <div className="flex flex-col gap-2 shrink-0">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500 block">Company Logo</Label>
                                            <div className="relative h-32 w-32 rounded-2xl bg-white border border-slate-200 border-dashed flex flex-col items-center justify-center shrink-0 overflow-hidden group hover:border-indigo-400 transition-colors cursor-pointer">
                                                {logoPreview ? (
                                                    <>
                                                        <img src={logoPreview} alt="Logo preview" className="h-full w-full object-contain p-2" />
                                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                                            <div className="flex flex-col items-center justify-center text-white text-xs font-semibold">
                                                                <Upload className="h-5 w-5 mb-1" /> Change
                                                            </div>
                                                            <button 
                                                                onClick={(e) => {
                                                                    e.preventDefault()
                                                                    e.stopPropagation()
                                                                    removeLogo()
                                                                }}
                                                                className="absolute top-2 right-2 h-6 w-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors z-10 shadow-sm"
                                                                title="Remove Logo"
                                                            >
                                                                <X className="h-3.5 w-3.5" />
                                                            </button>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center text-slate-400 group-hover:text-indigo-500 transition-colors">
                                                        <Upload className="h-6 w-6 mb-1" />
                                                        <span className="text-[9px] font-bold uppercase tracking-wider">Upload</span>
                                                    </div>
                                                )}
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleLogoChange}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-0"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-5 flex-1 w-full pt-1">
                                            <div className="space-y-1.5">
                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Company Name</Label>
                                                <Input value={form.name || ""} onChange={(e) => handleChange("name", e.target.value)} className="h-11 rounded-xl" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Legal Name</Label>
                                                <Input value={form.legalName || ""} onChange={(e) => handleChange("legalName", e.target.value)} className="h-11 rounded-xl" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Registration Number</Label>
                                                <Input value={form.registrationNumber || ""} onChange={(e) => handleChange("registrationNumber", e.target.value)} className="h-11 rounded-xl" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Industry</Label>
                                                <Input value={form.industry || ""} onChange={(e) => handleChange("industry", e.target.value)} className="h-11 rounded-xl" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Incorporation Date</Label>
                                                <Input type="date" value={form.incorporationDate || ""} onChange={(e) => handleChange("incorporationDate", e.target.value)} className="h-11 rounded-xl" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Status</Label>
                                                <Select value={form.status} onValueChange={(v) => handleChange("status", v)}>
                                                    <SelectTrigger className="h-11 rounded-xl">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Active">Active</SelectItem>
                                                        <SelectItem value="Inactive">Inactive</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </section>

                        {/* Tax Details */}
                        <section className="space-y-6 mt-8">
                            <div className="flex items-center gap-3 border-b pb-3">
                                <div>
                                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Tax Details</h3>
                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Tax registration type and number</p>
                                </div>
                            </div>
                            <Card className="border-slate-100 shadow-none bg-slate-50/10">
                                <CardContent className="p-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-5">
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Tax Type</Label>
                                            <div className="flex items-center gap-4 h-11">
                                                <label className="flex items-center gap-2 cursor-pointer" onClick={() => handleChange("taxType", "VAT")}>
                                                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center transition-colors ${form.taxType === "VAT" ? "border-blue-500" : "border-slate-300"}`}>
                                                        {form.taxType === "VAT" && <div className="h-2 w-2 rounded-full bg-blue-500" />}
                                                    </div>
                                                    <span className={`text-sm font-bold ${form.taxType === "VAT" ? "text-slate-800" : "text-slate-400"}`}>VAT</span>
                                                </label>
                                                <label className="flex items-center gap-2 cursor-pointer" onClick={() => handleChange("taxType", "GST")}>
                                                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center transition-colors ${form.taxType === "GST" ? "border-blue-500" : "border-slate-300"}`}>
                                                        {form.taxType === "GST" && <div className="h-2 w-2 rounded-full bg-blue-500" />}
                                                    </div>
                                                    <span className={`text-sm font-bold ${form.taxType === "GST" ? "text-slate-800" : "text-slate-400"}`}>GST</span>
                                                </label>
                                            </div>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">{form.taxType || "Tax"} Number</Label>
                                            <Input value={form.taxNumber || ""} onChange={(e) => handleChange("taxNumber", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </section>

                        {/* Currency & Banking */}
                        <section className="space-y-6 mt-8">
                            <div className="flex items-center gap-3 border-b pb-3">
                                <div>
                                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Currency & Banking</h3>
                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Financial and remittance information</p>
                                </div>
                            </div>
                            <Card className="border-slate-100 shadow-none bg-slate-50/10">
                                <CardContent className="p-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-5">
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Currency Type</Label>
                                            <Select value={form.currencyType} onValueChange={(v) => handleChange("currencyType", v)}>
                                                <SelectTrigger className="h-11 rounded-xl">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="INR">INR</SelectItem>
                                                    <SelectItem value="USD">USD</SelectItem>
                                                    <SelectItem value="AED">AED</SelectItem>
                                                    <SelectItem value="EUR">EUR</SelectItem>
                                                    <SelectItem value="GBP">GBP</SelectItem>
                                                    <SelectItem value="AUD">AUD</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">SWIFT Code</Label>
                                            <Input value={form.bankDetails?.swiftCode || ""} onChange={(e) => handleBankChange("swiftCode", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Bank Name</Label>
                                            <Input value={form.bankDetails?.bankName || ""} onChange={(e) => handleBankChange("bankName", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Account Name</Label>
                                            <Input value={form.bankDetails?.accountName || ""} onChange={(e) => handleBankChange("accountName", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Account Number</Label>
                                            <Input value={form.bankDetails?.accountNumber || ""} onChange={(e) => handleBankChange("accountNumber", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">IFSC / IBAN</Label>
                                            <Input value={form.bankDetails?.ifscOrIban || ""} onChange={(e) => handleBankChange("ifscOrIban", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Branch</Label>
                                            <Input value={form.bankDetails?.branch || ""} onChange={(e) => handleBankChange("branch", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </section>

                        {/* Address & Contact */}
                        <section className="space-y-6 mt-8">
                            <div className="flex items-center gap-3 border-b pb-3">
                                <div>
                                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Address & Contact</h3>
                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Location and communication details</p>
                                </div>
                            </div>
                            <Card className="border-slate-100 shadow-none bg-slate-50/10">
                                <CardContent className="p-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-5">
                                        <div className="space-y-1.5 sm:col-span-2 md:col-span-3">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Address</Label>
                                            <Input value={form.address || ""} onChange={(e) => handleChange("address", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">City</Label>
                                            <Input value={form.city || ""} onChange={(e) => handleChange("city", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">State</Label>
                                            <Input value={form.state || ""} onChange={(e) => handleChange("state", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Country</Label>
                                            <Input value={form.country || ""} onChange={(e) => handleChange("country", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Pincode</Label>
                                            <Input value={form.pincode || ""} onChange={(e) => handleChange("pincode", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Phone</Label>
                                            <Input value={form.phone || ""} onChange={(e) => handleChange("phone", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Email</Label>
                                            <Input value={form.email || ""} onChange={(e) => handleChange("email", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5 sm:col-span-2 md:col-span-3">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Website</Label>
                                            <Input value={form.website || ""} onChange={(e) => handleChange("website", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </section>

                        {/* Bottom Save Buttons */}
                        <div className="flex items-center justify-end gap-3 mt-8 pb-12">
                            <Button variant="ghost" onClick={() => navigate(`/companies/${id}`)} className="text-xs font-bold text-slate-500">
                                Cancel
                            </Button>
                            <Button onClick={handleSave} className="bg-slate-900 text-white rounded-lg px-8 text-xs font-bold hover:bg-slate-800">
                                Save Changes
                            </Button>
                        </div>

                    </div>
                </div>
            </div>
        </SidebarInset>
    )
}
