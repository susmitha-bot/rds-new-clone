"use client"

import React, { useState } from "react"
import { Loader2, Upload, X, } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import { createCustomer } from "@/store/slices/customerSlice"
import { useAppDispatch } from "@/store/hooks"
import { toast } from "sonner"

const CustomerCreationForm = ({ 
  onSuccess, 
  onCancel, 
  hideHeader = false 
}: { 
  onSuccess?: (customerData: any) => void, 
  onCancel?: () => void,
  hideHeader?: boolean
}) => {
  const navigate = useNavigate()
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [logoFile, setLogoFile] = useState<File | null>(null)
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
    bsbOrRoutingCode: "",
    swiftCode: "",
    ifscCode: "",
    taxId: ""
  })

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setLogoFile(file)
      setLogoPreview(URL.createObjectURL(file))
    }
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
  }

  const handleContactChange = (id: number, field: string, value: string) => {
    setContacts(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c))
  }

  const handleSubmit = async () => {

const bankFields = [
  form.bankName, form.accountName, form.accountNumber,
  form.bsbOrRoutingCode, form.ifscCode, form.swiftCode, form.taxId,
];
const hasBankData = bankFields.some(v => v?.trim());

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
        bsbOrRoutingCode: form.bsbOrRoutingCode,
        swiftOrIfscCode: form.ifscCode,
        // swiftCode: form.swiftCode, // Excluded from payload as requested
        taxId: form.taxId,
      }
    : {},

 contacts: contacts
  ? contacts
      .map(({ id, ...rest }) => rest)
      .filter(c => {
        const { isPrimary, ...stringFields } = c;
        return Object.values(stringFields).some(v => String(v ?? "").trim() !== "");
      })
  : [],
};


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
        onSuccess(response);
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
    <form className={`space-y-10 pb-20 w-full ${!hideHeader ? 'max-w-6xl mx-auto' : ''}`}>
      <section>
        {!hideHeader && (
          <div className="flex items-center gap-2 mb-6">
            <h2 className="text-lg font-bold text-slate-800">Organization Information</h2>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
          <div className="flex flex-col items-center gap-3">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Company Logo</Label>
            <div className="relative group">
              <div className="h-40 w-40 rounded-full border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden transition-all group-hover:border-indigo-300 group-hover:bg-indigo-50">
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo" className="h-full w-full object-cover" />
                ) : (
                  <Upload className="text-slate-300 group-hover:text-indigo-400" size={24} />
                )}
                <input
                  type="file"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={handleLogoChange}
                  accept="image/*"
                />
              </div>
              {logoPreview && (
                <button
                  type="button"
                  onClick={() => { setLogoPreview(null); setLogoFile(null) }}
                  className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-sm border border-slate-200 text-slate-400 hover:text-red-500"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-600">Organization Name</Label>
              <Input onChange={(e) => handleChange("orgName", e.target.value)} placeholder="e.g. Skyline Data Solutions" className="rounded-md border-slate-200" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-600">Company Type</Label>
              <Input onChange={(e) => handleChange("type", e.target.value)} placeholder="e.g. Data Center, Commercial" className="rounded-md border-slate-200" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-600">Short Word (Identifer)</Label>
              <Input onChange={(e) => handleChange("shortWord", e.target.value)} placeholder="e.g. KPT" className="rounded-md border-slate-200" />
            </div>
            <div className="md:col-span-1 space-y-2">
              <Label className="text-xs font-semibold text-slate-600">Website URL</Label>
              <Input onChange={(e) => handleChange("website", e.target.value)} placeholder="https://www.customer.com" className="rounded-md border-slate-200" />
            </div>
            <div className="md:col-span-2 space-y-2">
              <Label className="text-xs font-semibold text-slate-600">Business Description</Label>
              <Textarea onChange={(e) => handleChange("description", e.target.value)} placeholder="Briefly describe the client's business..." className="rounded-md border-slate-200 resize-none h-20" />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: LOCATION & ADDRESS */}
      <section>
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-800">Location Details</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">Address Line 1</Label>
            <Input onChange={(e) => handleChange("addressLine1", e.target.value)} placeholder="Street address, P.O. box" className="rounded-md border-slate-200" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">Address Line 2</Label>
            <Input onChange={(e) => handleChange("addressLine2", e.target.value)} placeholder="Apartment, suite, unit, building, floor" className="rounded-md border-slate-200" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 md:col-span-2 gap-5">
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-600">City</Label>
              <Input onChange={(e) => handleChange("city", e.target.value)} placeholder="City" className="rounded-md border-slate-200" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-600">State / Province</Label>
              <Input onChange={(e) => handleChange("state", e.target.value)} placeholder="State" className="rounded-md border-slate-200" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-600">Pincode / ZIP</Label>
              <Input onChange={(e) => handleChange("pincode", e.target.value)} placeholder="Postcode" className="rounded-md border-slate-200" />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: CONTACT PERSONS */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">Contact Persons</h2>
          <Button type="button" variant="outline" size="sm" onClick={addContact} className="rounded-lg gap-2 bg-black text-white">
            Add Contact
          </Button>
        </div>

        <div className="space-y-4">
          {contacts.map((contact, index) => (
            <div key={contact.id} className="relative p-5 rounded-2xl border border-slate-200 bg-white grid grid-cols-1 md:grid-cols-4 gap-4">
              {index > 0 && (
                <button
                  type="button"
                  onClick={() => removeContact(contact.id)}
                  className="absolute -top-2 -right-2 bg-white border border-slate-200 p-1 rounded-full text-slate-400 hover:text-red-500 shadow-sm"
                >
                  <X size={14} />
                </button>
              )}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">
                  Full Name {contact.isPrimary && <span className="ml-2 text-[10px] bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">Primary</span>}
                </Label>
                <Input value={contact.name} onChange={(e) => handleContactChange(contact.id, "name", e.target.value)} placeholder="John Doe" className="rounded-md" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">Role</Label>
                <Input value={contact.role} onChange={(e) => handleContactChange(contact.id, "role", e.target.value)} placeholder="Project Manager" className="rounded-md" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">Email</Label>
                <Input type="email" value={contact.email} onChange={(e) => handleContactChange(contact.id, "email", e.target.value)} placeholder="john@company.com" className="rounded-md" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">Phone</Label>
                <Input value={contact.phone} onChange={(e) => handleContactChange(contact.id, "phone", e.target.value)} placeholder="+1 (555) 000-0000" className="rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: BANK DETAILS */}
      <section className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-2 mb-6">
          <h2 className="text-lg font-bold text-slate-800">Billing & Bank Details</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">Bank Name</Label>
            <Input onChange={(e) => handleChange("bankName", e.target.value)} placeholder="Common Wealth Bank" className="bg-white rounded-lg border-slate-200" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">Account Name</Label>
            <Input onChange={(e) => handleChange("accountName", e.target.value)} placeholder="Skyline Solutions PTY LTD" className="bg-white rounded-lg border-slate-200" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">Account Number</Label>
            <Input onChange={(e) => handleChange("accountNumber", e.target.value)} placeholder="0000 0000 0000" className="bg-white rounded-lg border-slate-200" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">IBS / Routing Code</Label>
            <Input onChange={(e) => handleChange("bsbOrRoutingCode", e.target.value)} placeholder="000-000" className="bg-white rounded-lg border-slate-200" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">IFSC Code</Label>
            <Input onChange={(e) => handleChange("ifscCode", e.target.value)} placeholder="IFSC123" className="bg-white rounded-lg border-slate-200" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">SWIFT Code</Label>
            <Input onChange={(e) => handleChange("swiftCode", e.target.value)} placeholder="SWIFT123" className="bg-white rounded-lg border-slate-200" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">VAT / Tax ID</Label>
            <Input onChange={(e) => handleChange("taxId", e.target.value)} placeholder="Tax ID Number" className="bg-white rounded-lg border-slate-200" />
          </div>
        </div>
      </section>

      {/* ACTIONS */}
      <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
        <Button type="button" onClick={() => onCancel ? onCancel() : navigate('/customers')} size="sm" variant="outline" className="rounded-md px-8 h-11 text-slate-600">Cancel</Button>
        <Button type="button" onClick={handleSubmit} size="sm" className="rounded-md px-10 h-11 bg-slate-900 hover:bg-slate-800">
          {isSubmitting ? (
            <div className="flex items-center gap-2">

              <span>Submitting.</span>
              <Loader2 className="animate-spin" size={16} />
            </div>
          ) : "Create Customer Record"}
        </Button>      </div>
    </form>
  )
}

export default CustomerCreationForm