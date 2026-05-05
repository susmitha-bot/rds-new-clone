"use client"

import React, { useState, useRef } from "react"
import { Loader2, Upload, X, Plus } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useNavigate } from "react-router-dom"
import { createCustomer } from "@/store/slices/customerSlice"
import { useAppDispatch } from "@/store/hooks"
import { PhoneInput } from "@/components/common/PhoneInput"
import { toast } from "sonner"
import { LogoCropperModal } from "@/components/companies/LogoCropperModal"

const CustomerCreationForm = ({
  onSuccess,
  onCancel,
  hideHeader: _hideHeader = false
}: {
  onSuccess?: (customerData: any) => void
  onCancel?: () => void
  hideHeader?: boolean
}) => {
  const navigate = useNavigate()
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [cropperOpen, setCropperOpen] = useState(false)
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null)
  const logoInputRef = useRef<HTMLInputElement>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [contacts, setContacts] = useState([
    { id: 1, name: "", role: "", email: "", phone: "", isPrimary: true }
  ])

  const dispatch = useAppDispatch()

  const [form, setForm] = useState({
    orgName: "",
    type: "",
    shortWord: "",
    website: "",
    description: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
    bankName: "",
    accountName: "",
    accountNumber: "",
    ibsRoutingCode: "",
    swiftCode: "",
    ifscCode: "",
    taxId: ""
  })

  const [orgNameError, setOrgNameError] = useState("")
  const [typeError, setTypeError] = useState("")
  const [shortWordError, setShortWordError] = useState("")

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setRawImageSrc(URL.createObjectURL(file))
      setCropperOpen(true)
      if (logoInputRef.current) logoInputRef.current.value = ""
    }
  }

  const handleCropDone = (blob: Blob) => {
    const croppedFile = new File([blob], "logo.png", { type: "image/png" })
    setLogoFile(croppedFile)
    setLogoPreview(URL.createObjectURL(blob))
    setCropperOpen(false)
    setRawImageSrc(null)
  }

  const addContact = () => {
    setContacts([...contacts, { id: Date.now(), name: "", role: "", email: "", phone: "", isPrimary: false }])
  }

  const removeContact = (id: number) => {
    if (contacts.length > 1) {
      setContacts(contacts.filter(c => c.id !== id))
    }
  }

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
    if (field === "orgName") setOrgNameError("")
    if (field === "type") setTypeError("")
    if (field === "shortWord") setShortWordError("")
  }

  const handleContactChange = (id: number, field: string, value: string) => {
    setContacts(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c))
  }

  const handleSubmit = async () => {
    if (!form.orgName.trim()) {
      setOrgNameError("Organisation name is required")
      return
    }
    if (!form.type.trim()) {
      setTypeError("Company type is required")
      return
    }
    if (!form.shortWord.trim()) {
      setShortWordError("Short word is required")
      return
    }

    const bankFields = [
      form.bankName, form.accountName, form.accountNumber,
      form.ibsRoutingCode, form.ifscCode, form.swiftCode, form.taxId,
    ]
    const hasBankData = bankFields.some(v => v?.trim())

    const payload = {
      orgName: form.orgName,
      type: form.type,
      logo: logoFile ? logoFile.name : "",
      shortWord: form.shortWord,
      website: form.website,
      description: form.description,
      addressLine1: form.addressLine1,
      addressLine2: form.addressLine2,
      city: form.city,
      state: form.state,
      pincode: form.pincode,
      isActive: true,
      bankDetails: hasBankData
        ? {
            bankName: form.bankName,
            accountName: form.accountName,
            accountNumber: form.accountNumber,
            ibsRoutingCode: form.ibsRoutingCode,
            swiftOrIfscCode: form.ifscCode,
            swiftCode: form.swiftCode,
            taxId: form.taxId,
          }
        : {},
      contacts: contacts
        ? contacts
            .map(({ id, ...rest }) => rest)
            .filter(c => {
              const { isPrimary, ...stringFields } = c
              return Object.values(stringFields).some(v => String(v ?? "").trim() !== "")
            })
        : [],
    }

    console.log("Submitting customer data:", payload)

    const formData = new FormData()
    formData.append("data", JSON.stringify(payload))
    if (logoFile) {
      formData.append("logo", logoFile)
    }
    setIsSubmitting(true)

    try {
      const response = await dispatch(createCustomer(formData)).unwrap()
      toast.success("Customer created successfully!")
      if (onSuccess) {
        onSuccess(response)
      } else {
        navigate("/customers")
      }
    } catch (err: any) {
      console.error("Failed:", err)
      toast.error(err || "Failed to create customer.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full">

      {/* Organisation Information */}
      <section className="space-y-6 mt-8">
        <div className="flex items-center gap-3 border-b pb-3">
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Organisation Information</h3>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Basic details and identification</p>
          </div>
        </div>
        <Card className="border-slate-100 shadow-none bg-slate-50/10">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start gap-8">
              {/* Logo */}
              <div className="flex flex-col gap-2 shrink-0">
                <Label className="text-[10px] uppercase font-bold text-slate-500 block">Company Logo</Label>
                <div className="relative h-32 w-32 rounded-2xl bg-white border border-slate-200 border-dashed flex flex-col items-center justify-center shrink-0 overflow-hidden group hover:border-indigo-400 transition-colors cursor-pointer">
                  {logoPreview ? (
                    <>
                      <img src={logoPreview} alt="Logo" className="h-full w-full object-contain p-2" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                        <div className="flex flex-col items-center justify-center text-white text-xs font-semibold">
                          <Upload className="h-5 w-5 mb-1" /> Change
                        </div>
                        <button
                          type="button"
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setLogoPreview(null); setLogoFile(null) }}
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
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-0"
                  />
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-5 flex-1 w-full pt-1">
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">Organisation Name *</Label>
                  <Input onChange={(e) => handleChange("orgName", e.target.value)} placeholder="e.g. Skyline Data Solutions" className="h-11 rounded-xl" />
                  {orgNameError && <p className="text-[11px] text-red-500">*{orgNameError}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">Company Type *</Label>
                  <Input onChange={(e) => handleChange("type", e.target.value)} placeholder="e.g. Data Center, Commercial" className="h-11 rounded-xl" />
                  {typeError && <p className="text-[11px] text-red-500">*{typeError}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">Short Word (Identifier) *</Label>
                  <Input onChange={(e) => handleChange("shortWord", e.target.value)} placeholder="e.g. KPT" className="h-11 rounded-xl" />
                  {shortWordError && <p className="text-[11px] text-red-500">*{shortWordError}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">Website URL</Label>
                  <Input onChange={(e) => handleChange("website", e.target.value)} placeholder="https://www.customer.com" className="h-11 rounded-xl" />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-[10px] uppercase font-bold text-slate-500">Business Description</Label>
                  <Textarea onChange={(e) => handleChange("description", e.target.value)} placeholder="Briefly describe the client's business..." className="rounded-xl border-slate-200 resize-none h-11 min-h-[44px]" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Location Details */}
      <section className="space-y-6 mt-8">
        <div className="flex items-center gap-3 border-b pb-3">
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Location Details</h3>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Address and location information</p>
          </div>
        </div>
        <Card className="border-slate-100 shadow-none bg-slate-50/10">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-5">
              <div className="space-y-1.5 sm:col-span-2 md:col-span-3">
                <Label className="text-[10px] uppercase font-bold text-slate-500">Address Line 1</Label>
                <Input onChange={(e) => handleChange("addressLine1", e.target.value)} placeholder="Street address, P.O. box" className="h-11 rounded-xl" />
              </div>
              <div className="space-y-1.5 sm:col-span-2 md:col-span-3">
                <Label className="text-[10px] uppercase font-bold text-slate-500">Address Line 2</Label>
                <Input onChange={(e) => handleChange("addressLine2", e.target.value)} placeholder="Apartment, suite, unit, building, floor" className="h-11 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-slate-500">City</Label>
                <Input onChange={(e) => handleChange("city", e.target.value)} placeholder="City" className="h-11 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-slate-500">State / Province</Label>
                <Input onChange={(e) => handleChange("state", e.target.value)} placeholder="State" className="h-11 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-slate-500">Pincode / ZIP</Label>
                <Input onChange={(e) => handleChange("pincode", e.target.value)} placeholder="Postcode" className="h-11 rounded-xl" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Contact Persons */}
      <section className="space-y-6 mt-8">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Contact Persons</h3>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Primary and additional contacts</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addContact} className="gap-2 text-xs">
            <Plus className="h-3 w-3" /> Add Contact
          </Button>
        </div>

        <div className="space-y-4">
          {contacts.map((contact, index) => (
            <Card key={contact.id} className="border-slate-100 shadow-none bg-slate-50/10">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] uppercase font-bold text-slate-500">
                    {contact.isPrimary ? (
                      <span className="inline-flex items-center gap-1.5">
                        Contact <span className="bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">Primary</span>
                      </span>
                    ) : `Contact ${index + 1}`}
                  </span>
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => removeContact(contact.id)}
                      className="h-7 w-7 bg-slate-100 hover:bg-red-100 text-slate-400 hover:text-red-600 rounded-lg transition-colors flex items-center justify-center"
                      title="Remove"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">Full Name</Label>
                    <Input value={contact.name} onChange={(e) => handleContactChange(contact.id, "name", e.target.value)} placeholder="John Doe" className="h-11 rounded-xl" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">Role</Label>
                    <Input value={contact.role} onChange={(e) => handleContactChange(contact.id, "role", e.target.value)} placeholder="Project Manager" className="h-11 rounded-xl" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">Email</Label>
                    <Input type="email" value={contact.email} onChange={(e) => handleContactChange(contact.id, "email", e.target.value)} placeholder="john@company.com" className="h-11 rounded-xl" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] uppercase font-bold text-slate-500">Phone</Label>
                    <PhoneInput value={contact.phone} onChange={(val) => handleContactChange(contact.id, "phone", val)} className="w-full" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Billing & Bank Details */}
      <section className="space-y-6 mt-8">
        <div className="flex items-center gap-3 border-b pb-3">
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Billing & Bank Details</h3>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Financial and remittance information</p>
          </div>
        </div>
        <Card className="border-slate-100 shadow-none bg-slate-50/10">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-5">
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-slate-500">Bank Name</Label>
                <Input onChange={(e) => handleChange("bankName", e.target.value)} placeholder="Common Wealth Bank" className="h-11 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-slate-500">Account Name</Label>
                <Input onChange={(e) => handleChange("accountName", e.target.value)} placeholder="Skyline Solutions PTY LTD" className="h-11 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-slate-500">Account Number</Label>
                <Input onChange={(e) => handleChange("accountNumber", e.target.value)} placeholder="0000 0000 0000" className="h-11 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-slate-500">IBS / Routing Code</Label>
                <Input onChange={(e) => handleChange("ibsRoutingCode", e.target.value)} placeholder="000-000" className="h-11 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-slate-500">IFSC Code</Label>
                <Input onChange={(e) => handleChange("ifscCode", e.target.value)} placeholder="IFSC123" className="h-11 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-slate-500">SWIFT Code</Label>
                <Input onChange={(e) => handleChange("swiftCode", e.target.value)} placeholder="SWIFT123" className="h-11 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] uppercase font-bold text-slate-500">VAT / Tax ID</Label>
                <Input onChange={(e) => handleChange("taxId", e.target.value)} placeholder="Tax ID Number" className="h-11 rounded-xl" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 mt-8 pb-12">
        <Button type="button" variant="ghost" onClick={() => onCancel ? onCancel() : navigate('/customers')} className="text-xs font-bold text-slate-500">
          Cancel
        </Button>
        <Button type="button" onClick={handleSubmit} disabled={isSubmitting} className="bg-slate-900 text-white rounded-lg px-8 text-xs font-bold hover:bg-slate-800">
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <Loader2 className="animate-spin" size={16} />
              <span>Submitting...</span>
            </div>
          ) : "Create Customer Record"}
        </Button>
      </div>

      <LogoCropperModal
        isOpen={cropperOpen}
        onClose={() => { setCropperOpen(false); setRawImageSrc(null) }}
        imageSrc={rawImageSrc}
        onCrop={handleCropDone}
        shape="square"
        title="Crop Company Logo"
        description="Adjust and crop the logo to fit the company avatar."
      />
    </div>
  )
}

export default CustomerCreationForm
