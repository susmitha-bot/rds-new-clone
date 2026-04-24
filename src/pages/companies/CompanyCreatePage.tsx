"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { PhoneInput } from "@/components/common/PhoneInput"
import { Upload, X, Plus } from "lucide-react"
import type { Company, CustomField, CompanyFormValues } from "./company-types"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { createCompany } from "@/store/slices/companyslice"
import { fetchCurrencyList } from "@/store/slices/currencyslice"
import { LogoCropperModal } from "@/components/companies/LogoCropperModal"
import { toast } from "sonner"
import { CreationSuccessDialog } from "@/components/common/CreationSuccessDialog"

const CustomFieldsDisplay = ({ 
    fields, 
    onUpdate, 
    onRemove, 
    onAdd,
    allowMultiple = true,
    showRemoveButton = true,
    showTypeSelector = true
}: { 
    fields: CustomField[]
    onUpdate: (id: string | number, field: keyof CustomField, value: string) => void
    onRemove: (id: string | number) => void
    onAdd: () => void
    allowMultiple?: boolean
    showRemoveButton?: boolean
    showTypeSelector?: boolean
}) => {
    if (fields.length === 0) return null

    return (
        <div className="space-y-4">
            {fields.map((field) => (
                <div key={field.id} className={`grid ${showTypeSelector ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'} gap-x-6 gap-y-5`}>
                    <div className="space-y-1.5">
                        <Label className="text-[10px] uppercase font-bold text-slate-500">Field Name</Label>
                        <Input 
                            placeholder="Enter field name" 
                            value={field.field_title || ""} 
                            onChange={(e) => onUpdate(field.id!, "field_title", e.target.value)}
                            className="h-11 rounded-xl"
                        />
                    </div>
                   
                    {showTypeSelector && (
                        <div className="space-y-1.5 flex flex-col justify-end pb-0">
                            <Label className="text-[10px] uppercase font-bold text-slate-500">Type</Label>
                            <div className="flex gap-2">
                                <Select 
                                    value={field.field_type}
                                    onValueChange={(value: any) => onUpdate(field.id!, "field_type", value)}
                                >
                                    <SelectTrigger className="h-11! rounded-xl flex-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="text">Text</SelectItem>
                                        <SelectItem value="number">Number</SelectItem>
                                        <SelectItem value="date">Date</SelectItem>
                                        <SelectItem value="boolean">Boolean</SelectItem>
                                    </SelectContent>
                                </Select>
                               
                            </div>
                        </div>
                    )}
                    <div className="flex gap-2 w-full">
 <div className="space-y-1.5 w-full">
                        <Label className="text-[10px] uppercase font-bold text-slate-500">Value</Label>
                        {field.field_type === "text" && (
                            <Input 
                                placeholder="Enter value" 
                                value={field.field_value || ""} 
                                onChange={(e) => onUpdate(field.id!, "field_value", e.target.value)}
                                className="h-11 rounded-xl"
                            />
                        )}
                        {field.field_type === "number" && (
                            <Input 
                                placeholder="Enter number" 
                                type="number"
                                value={field.field_value || ""} 
                                onChange={(e) => onUpdate(field.id!, "field_value", e.target.value)}
                                className="h-11 rounded-xl"
                            />
                        )}
                        {field.field_type === "date" && (
                            <Input 
                                type="date"
                                value={field.field_value || ""} 
                                onChange={(e) => onUpdate(field.id!, "field_value", e.target.value)}
                                className="h-11 rounded-xl"
                            />
                        )}
                        {field.field_type === "boolean" && (
                            <div className="h-11 rounded-xl bg-slate-50 border border-slate-200 flex items-center px-4 gap-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input 
                                        type="radio"
                                        name={String(field.id)}
                                        value="true"
                                        checked={field.field_value === "true"}
                                        onChange={(e) => onUpdate(field.id!, "field_value", e.target.value)}
                                        className="w-4 h-4"
                                    />
                                    <span className="text-sm text-slate-600">Yes</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input 
                                        type="radio"
                                        name={String(field.id)}
                                        value="false"
                                        checked={field.field_value === "false"}
                                        onChange={(e) => onUpdate(field.id!, "field_value", e.target.value)}
                                        className="w-4 h-4"
                                    />
                                    <span className="text-sm text-slate-600">No</span>
                                </label>
                            </div>
                        )}
                    </div>
                    <div className="flex justify-end items-end">
                        {showRemoveButton && (
                                    <button
                                        onClick={() => onRemove(field.id!)}
                                        className="h-11 px-3 bg-slate-100 hover:bg-red-100 text-slate-400 hover:text-red-600 rounded-xl transition-colors flex items-center justify-center"
                                        title="Remove"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                )} 
                    </div>
                    
                    </div>
                    
                    {!showTypeSelector && showRemoveButton && (
                        <div className="flex gap-2 items-end pb-0">
                            <button
                                onClick={() => onRemove(field.id!)}
                                className="h-11 px-3 bg-slate-100 hover:bg-red-100 text-slate-400 hover:text-red-600 rounded-xl transition-colors flex items-center justify-center flex-1"
                                title="Remove"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    )}
                </div>
            ))}
            {allowMultiple && (
                <div className="flex justify-end pt-2">
                    <Button 
                        onClick={onAdd}
                        variant="outline"
                        size="sm"
                        className="gap-2 text-xs"
                    >
                        <Plus className="h-3 w-3" /> Add Field
                    </Button>
                </div>
            )}
        </div>
    )
}

export default function CompanyNewPage() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const { currencies } = useAppSelector((state) => state.currency)

    useEffect(() => {
        dispatch(fetchCurrencyList())
    }, [dispatch])

    const [form, setForm] = useState<CompanyFormValues>({
        status: "Active",
        currencyType: "",
        taxType: "GST",
        addressline1: "",
        addressline2: "",
        city: "",
        state: "",
        country: "",
        pincode: "",
        phone: "",
        email: "",
        website: "",
        additional_information: []
    })
    const [logoPreview, setLogoPreview] = useState<string | null>(null)
    const [logoFile, setLogoFile] = useState<File | null>(null)
    const [isCropperOpen, setIsCropperOpen] = useState(false)
    const [tempLogoSrc, setTempLogoSrc] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [showSuccessDialog, setShowSuccessDialog] = useState(false)
    const [createdCompany, setCreatedCompany] = useState<any>(null)

    const handleChange = (field: keyof CompanyFormValues, value: string) => {
        setForm(prev => ({ ...prev, [field]: value }))
        // Clear error when user changes the value
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev }
                delete newErrors[field]
                return newErrors
            })
        }
    }

    // const handleBankChange = (field: string, value: string) => {
    //     setForm(prev => ({
    //         ...prev,
    //         bankDetails: {
    //             ...prev.bankDetails!,
    //             [field]: value,
    //         },
    //     }))
    // }

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setTempLogoSrc(URL.createObjectURL(file))
            setIsCropperOpen(true)
        }
        
        // Clear the input value so the same file can be selected again
        if (e.target) {
            e.target.value = ""
        }
    }

    const handleCropComplete = (croppedBlob: Blob) => {
        const croppedFile = new File([croppedBlob], "logo.png", { type: "image/png" })
        setLogoFile(croppedFile)
        setLogoPreview(URL.createObjectURL(croppedBlob))
        setIsCropperOpen(false)
    }

    const removeLogo = () => {
        setLogoPreview(null)
        setLogoFile(null)
        setTempLogoSrc(null)
    }

    const addCustomField = (type: CustomField["type"]) => {
        const newCustomField: CustomField = {
            id: Date.now().toString(),
            type,
            field_title: "",
            field_value: "",
            field_type: "text"
        }
        setForm(prev => ({
            ...prev,
            additional_information: [...(prev.additional_information || []), newCustomField]
        }))
    }

    const updateCustomField = (id: string | number, field: keyof CustomField, value: string) => {
        setForm(prev => ({
            ...prev,
            additional_information: prev.additional_information?.map(cf => 
                cf.id === id ? { ...cf, [field]: value } : cf
            )
        }))
    }

    const removeCustomField = (id: string | number) => {
        setForm(prev => ({
            ...prev,
            additional_information: prev.additional_information?.filter(cf => cf.id !== id)
        }))
    }

    const getCustomFieldsByType = (type: CustomField["type"]) => {
        return form.additional_information?.filter(cf => cf.type === type) || []
    }

    const handleSave = async () => {
        const newErrors: Record<string, string> = {}
        if (!form.name?.trim()) {
            newErrors.name = "Company name is required"
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            toast.error("Please fill all the required fields")
            return
        }

        // Filter out custom fields with empty field_title or field_value
        const validCustomFields = form.additional_information?.filter(cf => cf.field_title && cf.field_value) || []
        
        // Prepare payload
        // const payload = {
        //     name: form.name || "",
        //     legalName: form.legalName || "",
        //     registrationNumber: form.registrationNumber || "",
        //     taxType: form.taxType || "GST",
        //     taxNumber: form.taxType !== "Custom" ? (form.taxNumber || "") : "",
        //     currencyType: form.currencyType || "INR",
        //     // logo: logoFile?.name || "",
        //     industry: form.industry || "",
        //     incorporationDate: form.incorporationDate || "",
        //     status: form.status?.toLocaleLowerCase() || "",
        //     address: form.address || "",
        //     city: form.city || "",
        //     state: form.state || "",
        //     country: form.country || "",
        //     pincode: form.pincode || "",
        //     phone: form.phone || "",
        //     email: form.email || "",
        //     website: form.website || "",
        //     bankDetails: {
        //         bankName: form.bankDetails?.bankName || "",
        //         accountName: form.bankDetails?.accountName || "",
        //         accountNumber: form.bankDetails?.accountNumber || "",
        //         ifscOrIban: form.bankDetails?.ifscOrIban || "",
        //         branch: form.bankDetails?.branch || "",
        //         swiftCode: form.bankDetails?.swiftCode || ""
        //     },
        //     additional_information: validCustomFields.map(cf => ({
        //         type: cf.type,
        //         field_title: cf.field_title,
        //         field_value: cf.field_value,
        //         field_type: cf.field_type
        //     }))
        // }
        const payload = {
            name: form.name || "",
            legalName: form.legalName || "",
            registrationNumber: form.registrationNumber || "",
            taxType: form.taxType || "GST",
            taxNumber: form.taxType !== "Custom" ? (form.taxNumber || "") : "",
            currencyType: form.currencyType || "",
            // logo: logoFile?.name || "",
            industry: form.industry || "",
            incorporationDate: form.incorporationDate || "",
            status: form.status?.toLocaleLowerCase() || "",
            addressline1: form.addressline1 || "",
            addressline2: form.addressline2 || "",
            city: form.city || "",
            state: form.state || "",
            country: form.country || "",
            pincode: form.pincode || "",
            phone: form.phone || "",
            email: form.email || "",
            website: form.website || "",
            // bankDetails: {
            //     bankName: form.bankDetails?.bankName || "",
            //     accountName: form.bankDetails?.accountName || "",
            //     accountNumber: form.bankDetails?.accountNumber || "",
            //     ifscOrIban: form.bankDetails?.ifscOrIban || "",
            //     branch: form.bankDetails?.branch || "",
            //     swiftCode: form.bankDetails?.swiftCode || ""
            // },
            additional_information: validCustomFields.map(cf => ({
                type: cf.type,
                field_title: cf.field_title,
                field_value: cf.field_value,
                field_type: cf.field_type
            }))
        }

        // Create FormData
        const formData = new FormData()
        console.log("payload",payload);
        
        formData.append("data", JSON.stringify(payload))

        // Append logo file if exists
        if (logoFile) {
            formData.append("logo", logoFile)
        }
        
        setIsSubmitting(true)
        try {
            // Dispatch the create company action
            const result = await dispatch(createCompany(formData)).unwrap()
            const company = result.company || result.data || result
            if (company && company.id) {
                // Success - show success dialog
                setCreatedCompany(company)
                setShowSuccessDialog(true)
            } else {
                // Fallback if id is not directly in payload
                navigate("/companies")
            }
        } catch (error) {
            console.error("Error creating company:", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    const resetForm = () => {
        setForm({
            name: "",
            legalName: "",
            registrationNumber: "",
            industry: "",
            incorporationDate: "",
            status: "Active",
            currencyType: "",
            taxType: "GST",
            taxNumber: "",
            addressline1: "",
            addressline2: "",
            city: "",
            state: "",
            country: "",
            pincode: "",
            phone: "",
            email: "",
            website: "",
            additional_information: []
        })
        setLogoPreview(null)
        setLogoFile(null)
        setCreatedCompany(null)
        setShowSuccessDialog(false)
        setErrors({})
    }

    return (
        <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/companies")}>Companies</span>
                        <span className="text-slate-400">/</span>
                        <Separator orientation="vertical" className="h-3" />
                        <span className="font-semibold text-foreground">Add New Company</span>
                    </div>
                </div>
            </header>
            <div className="overflow-y-auto">
                 <div className="flex flex-1 flex-col p-8 lg:p-12 max-w-350 w-full mx-auto overflow-y-auto">
                <div className="@container/main flex flex-1 flex-col gap-2">
                    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 lg:px-6 px-4 max-w-400 mx-auto w-full">


                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-primary">Add New Company</h1>
                                <p className="text-muted-foreground text-sm mt-1">Register a new company and its details in the system.</p>
                            </div>
                        </div>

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
                                            <div className="space-y-1.5 flex-1">
                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Company Name <span className={` ${errors.name ? "text-red-500" : "text-slate-500"}`}>*</span></Label>
                                                <Input 
                                                    placeholder="Acme Corp" 
                                                    value={form.name || ""} 
                                                    onChange={(e) => handleChange("name", e.target.value)} 
                                                    className="h-11 rounded-xl" 
                                                    required 
                                                    aria-invalid={!!errors.name}
                                                />
                                                {errors.name && (
                                                    <p className="text-[11px] font-medium text-destructive mt-1 animate-in fade-in slide-in-from-top-1 duration-200">
                                                        {errors.name}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Legal Name</Label>
                                                <Input placeholder="Acme Corporation Ltd." value={form.legalName || ""} onChange={(e) => handleChange("legalName", e.target.value)} className="h-11 rounded-xl" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Registration Number</Label>
                                                <Input placeholder="REG-123456" value={form.registrationNumber || ""} onChange={(e) => handleChange("registrationNumber", e.target.value)} className="h-11 rounded-xl" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Industry</Label>
                                                <Input placeholder="Technology" value={form.industry || ""} onChange={(e) => handleChange("industry", e.target.value)} className="h-11 rounded-xl" />
                                            </div>
                                           
                                            <div className="space-y-1.5 flex col-span-2 items-center gap-4 w-full!">
                                                 <div className="space-y-1.5 w-full">
                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Incorporation Date</Label>
                                                <Input type="date" value={form.incorporationDate || ""} onChange={(e) => handleChange("incorporationDate", e.target.value)} className="h-11 rounded-xl" />
                                            </div>
                                                 <div className="space-y-1.5 w-full">
                                                <Label className="text-[10px] uppercase font-bold text-slate-500">Status</Label>
                                                <Select value={form.status} onValueChange={(v) => handleChange("status", v as Company["status"])}>
                                                    <SelectTrigger className="h-11! w-full rounded-xl">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Active">Active</SelectItem>
                                                        <SelectItem value="Inactive">Inactive</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-1.5 pb-0.5 w-full">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Currency Type</Label>
                                            <Select value={form.currencyType ? String(form.currencyType) : undefined} onValueChange={(v) => handleChange("currencyType", v)}>
                                                <SelectTrigger className="h-11! w-full rounded-xl">
                                                    <SelectValue placeholder="Select Currency" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {currencies && currencies.map((c: any) => (
                                                        <SelectItem key={c.id} value={c.currencyCode}>
                                                            {c.currencyName} ({c.currencyCode})
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                            </div>
                                           
                                        </div>
                                    </div>
                                    {getCustomFieldsByType("basic_info").length > 0 && (
                                        <div className="mt-6 pt-6 border-t border-slate-200">
                                            <CustomFieldsDisplay 
                                                fields={getCustomFieldsByType("basic_info")}
                                                onUpdate={updateCustomField}
                                                onRemove={removeCustomField}
                                                onAdd={() => addCustomField("basic_info")}
                                            />
                                        </div>
                                    )}
                                    {getCustomFieldsByType("basic_info").length === 0 && (
                                        <div className="flex justify-end mt-6">
                                            <Button 
                                                onClick={() => addCustomField("basic_info")}
                                                variant="outline"
                                                size="sm"
                                                className="gap-2 text-xs"
                                            >
                                                <Plus className="h-3 w-3" /> Add Custom Field
                                            </Button>
                                        </div>
                                    )}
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
                                                <label className="flex items-center gap-2 cursor-pointer" onClick={() => {
                                                    handleChange("taxType", "VAT")
                                                    // Remove tax custom fields when switching away from custom
                                                    if (form.taxType === "Custom") {
                                                        setForm(prev => ({
                                                            ...prev,
                                                            additional_information: prev.additional_information?.filter(cf => cf.type !== "tax")
                                                        }))
                                                    }
                                                }}>
                                                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center transition-colors ${form.taxType === "VAT" ? "border-blue-500" : "border-slate-300"}`}>
                                                        {form.taxType === "VAT" && <div className="h-2 w-2 rounded-full bg-blue-500" />}
                                                    </div>
                                                    <span className={`text-sm font-bold ${form.taxType === "VAT" ? "text-slate-800" : "text-slate-400"}`}>VAT</span>
                                                </label>
                                                <label className="flex items-center gap-2 cursor-pointer" onClick={() => {
                                                    handleChange("taxType", "GST")
                                                    // Remove tax custom fields when switching away from custom
                                                    if (form.taxType === "Custom") {
                                                        setForm(prev => ({
                                                            ...prev,
                                                            additional_information: prev.additional_information?.filter(cf => cf.type !== "tax")
                                                        }))
                                                    }
                                                }}>
                                                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center transition-colors ${form.taxType === "GST" ? "border-blue-500" : "border-slate-300"}`}>
                                                        {form.taxType === "GST" && <div className="h-2 w-2 rounded-full bg-blue-500" />}
                                                    </div>
                                                    <span className={`text-sm font-bold ${form.taxType === "GST" ? "text-slate-800" : "text-slate-400"}`}>GST</span>
                                                </label>
                                                <label className="flex items-center gap-2 cursor-pointer" onClick={() => {
                                                    handleChange("taxType", "Custom" as any)
                                                    // Auto-add first custom field when selecting Custom
                                                    if (form.taxType !== "Custom" && getCustomFieldsByType("tax").length === 0) {
                                                        setTimeout(() => {
                                                            setForm(prev => ({
                                                                ...prev,
                                                                additional_information: [...(prev.additional_information || []), {
                                                                    id: Date.now().toString(),
                                                                    type: "tax",
                                                                    field_title: "",
                                                                    field_value: "",
                                                                    field_type: "text"
                                                                }]
                                                            }))
                                                        }, 0)
                                                    }
                                                }}>
                                                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center transition-colors ${form.taxType === "Custom" ? "border-blue-500" : "border-slate-300"}`}>
                                                        {form.taxType === "Custom" && <div className="h-2 w-2 rounded-full bg-blue-500" />}
                                                    </div>
                                                    <span className={`text-sm font-bold ${form.taxType === "Custom" ? "text-slate-800" : "text-slate-400"}`}>Custom</span>
                                                </label>
                                            </div>
                                        </div>
                                        {form.taxType !== "Custom" && (
                                            <div className="space-y-1.5">
                                                <Label className="text-[10px] uppercase font-bold text-slate-500">{form.taxType || "Tax"} Number</Label>
                                                <Input placeholder="Enter tax number" value={form.taxNumber || ""} onChange={(e) => handleChange("taxNumber", e.target.value)} className="h-11 rounded-xl" />
                                            </div>
                                        )}
                                    </div>
                                    {form.taxType === "Custom" && (
                                        <div className="mt-6 pt-6 border-t border-slate-200">
                                            <CustomFieldsDisplay 
                                                fields={getCustomFieldsByType("tax")}
                                                onUpdate={updateCustomField}
                                                onRemove={removeCustomField}
                                                onAdd={() => addCustomField("tax")}
                                                allowMultiple={false}
                                                showRemoveButton={false}
                                                showTypeSelector={false}
                                            />
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </section>

                        {/* Currency & Banking */}
                        {/* <section className="space-y-6 mt-8">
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
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">SWIFT Code</Label>
                                            <Input placeholder="SWIFT123" value={form.bankDetails?.swiftCode || ""} onChange={(e) => handleBankChange("swiftCode", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Bank Name</Label>
                                            <Input placeholder="Bank Name" value={form.bankDetails?.bankName || ""} onChange={(e) => handleBankChange("bankName", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Account Name</Label>
                                            <Input placeholder="Account Holder Name" value={form.bankDetails?.accountName || ""} onChange={(e) => handleBankChange("accountName", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Account Number</Label>
                                            <Input placeholder="1234567890" value={form.bankDetails?.accountNumber || ""} onChange={(e) => handleBankChange("accountNumber", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">IFSC / IBAN</Label>
                                            <Input placeholder="IFSC/IBAN Code" value={form.bankDetails?.ifscOrIban || ""} onChange={(e) => handleBankChange("ifscOrIban", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Branch</Label>
                                            <Input placeholder="Branch Name" value={form.bankDetails?.branch || ""} onChange={(e) => handleBankChange("branch", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                    </div>
                                    {getCustomFieldsByType("bank_account").length > 0 && (
                                        <div className="mt-6 pt-6 border-t border-slate-200">
                                            <CustomFieldsDisplay 
                                                fields={getCustomFieldsByType("bank_account")}
                                                onUpdate={updateCustomField}
                                                onRemove={removeCustomField}
                                                onAdd={() => addCustomField("bank_account")}
                                            />
                                        </div>
                                    )}
                                    {getCustomFieldsByType("bank_account").length === 0 && (
                                        <div className="flex justify-end mt-6">
                                            <Button 
                                                onClick={() => addCustomField("bank_account")}
                                                variant="outline"
                                                size="sm"
                                                className="gap-2 text-xs"
                                            >
                                                <Plus className="h-3 w-3" /> Add Custom Field
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </section> */}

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
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Address Line 1</Label>
                                            <Input placeholder="123 Business Street" value={form.addressline1 || ""} onChange={(e) => handleChange("addressline1", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5 sm:col-span-2 md:col-span-3">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Address Line 2</Label>
                                            <Input placeholder="Suite, Floor, etc. (Optional)" value={form.addressline2 || ""} onChange={(e) => handleChange("addressline2", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">City</Label>
                                            <Input placeholder="City" value={form.city || ""} onChange={(e) => handleChange("city", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">State</Label>
                                            <Input placeholder="State" value={form.state || ""} onChange={(e) => handleChange("state", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Country</Label>
                                            <Input placeholder="Country" value={form.country || ""} onChange={(e) => handleChange("country", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Pincode</Label>
                                            <Input placeholder="10001" value={form.pincode || ""} onChange={(e) => handleChange("pincode", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Phone</Label>
                                            <PhoneInput value={form.phone || ""} onChange={(val) => handleChange("phone", val)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Email</Label>
                                            <Input placeholder="contact@company.com" type="email" value={form.email || ""} onChange={(e) => handleChange("email", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5 sm:col-span-2 md:col-span-3">
                                            <Label className="text-[10px] uppercase font-bold text-slate-500">Website</Label>
                                            <Input placeholder="www.company.com" value={form.website || ""} onChange={(e) => handleChange("website", e.target.value)} className="h-11 rounded-xl" />
                                        </div>
                                    </div>
                                    {getCustomFieldsByType("address").length > 0 && (
                                        <div className="mt-6 pt-6 border-t border-slate-200">
                                            <CustomFieldsDisplay 
                                                fields={getCustomFieldsByType("address")}
                                                onUpdate={updateCustomField}
                                                onRemove={removeCustomField}
                                                onAdd={() => addCustomField("address")}
                                            />
                                        </div>
                                    )}
                                    {getCustomFieldsByType("address").length === 0 && (
                                        <div className="flex justify-end mt-6">
                                            <Button 
                                                onClick={() => addCustomField("address")}
                                                variant="outline"
                                                size="sm"
                                                className="gap-2 text-xs"
                                            >
                                                <Plus className="h-3 w-3" /> Add Custom Field
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </section>

                        {/* Bottom Save Buttons */}
                        <div className="flex items-center justify-end gap-3 mt-8 pb-12">
                            <Button variant="ghost" onClick={() => navigate("/companies")} className="text-xs font-bold text-slate-500">
                                Cancel
                            </Button>
                            <Button 
                                onClick={handleSave} 
                                disabled={isSubmitting}
                                className="bg-slate-900 text-white rounded-lg px-8 text-xs font-bold hover:bg-slate-800"
                            >
                                {isSubmitting ? "Creating..." : "Create Company"}
                            </Button>
                        </div>

                    </div>
                </div>
            </div>
            </div>
           

            <LogoCropperModal 
                isOpen={isCropperOpen}
                onClose={() => setIsCropperOpen(false)}
                imageSrc={tempLogoSrc}
                onCrop={handleCropComplete}
            />

            {createdCompany && (
                <CreationSuccessDialog
                    open={showSuccessDialog}
                    onOpenChange={setShowSuccessDialog}
                    title="Company Created!"
                    message={`"${createdCompany.name}" has been successfully registered.`}
                    details={[
                        { label: "Name", value: createdCompany.name },
                        { label: "Legal Name", value: createdCompany.legalName || "N/A" },
                        { label: "Registration", value: createdCompany.registrationNumber || "N/A", isMono: true },
                        { label: "Industry", value: createdCompany.industry || "N/A" }
                    ]}
                    onViewDetails={() => {
                        setShowSuccessDialog(false)
                        navigate(`/companies/${createdCompany.id}`)
                    }}
                    onBackToList={() => {
                        setShowSuccessDialog(false)
                        navigate("/companies")
                    }}
                    onClose={resetForm}
                />
            )}
        </SidebarInset>
    )
}
