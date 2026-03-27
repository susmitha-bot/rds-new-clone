"use client"

import React, { useState } from "react"
import { Upload, X, } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"

const CustomerCreationForm = () => {
  const navigate = useNavigate()
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [contacts, setContacts] = useState([
    { id: 1, name: "", role: "", email: "", phone: "", isPrimary: true }
  ])

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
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

  return (
    <form className="space-y-10 pb-20 w-full max-w-6xl mx-auto">
      {/* SECTION 1: ORGANIZATION DETAILS */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <h2 className="text-lg font-bold text-slate-800">Organization Information</h2>
        </div>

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
                  onClick={() => setLogoPreview(null)}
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
              <Input placeholder="e.g. Skyline Data Solutions" className="rounded-md border-slate-200" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-600">Company Type</Label>
              <Input placeholder="e.g. Data Center, Commercial" className="rounded-md border-slate-200" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-600">Short Word (Identifer)</Label>
              <Input placeholder="e.g. KPT" className="rounded-md border-slate-200" />
            </div>
            <div className="md:col-span-1 space-y-2">
              <Label className="text-xs font-semibold text-slate-600">Website URL</Label>
              <Input placeholder="https://www.customer.com" className="rounded-md border-slate-200" />
            </div>
            <div className="md:col-span-2 space-y-2">
              <Label className="text-xs font-semibold text-slate-600">Business Description</Label>
              <Textarea placeholder="Briefly describe the client's business..." className="rounded-md border-slate-200 resize-none h-20" />
            </div>
          </div>
        </div>
      </section>


      {/* SECTION 3: LOCATION & ADDRESS (PROFESSIONAL TYPE) */}
      <section>
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-800">Location Details</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">Address Line 1</Label>
            <Input placeholder="Street address, P.O. box" className="rounded-md border-slate-200" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">Address Line 2</Label>
            <Input placeholder="Apartment, suite, unit, building, floor" className="rounded-md border-slate-200" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 md:col-span-2 gap-5">
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-600">City</Label>
              <Input placeholder="City" className="rounded-md border-slate-200" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-600">State / Province</Label>
              <Input placeholder="State" className="rounded-md border-slate-200" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-slate-600">Pincode / ZIP</Label>
              <Input placeholder="Postcode" className="rounded-md border-slate-200" />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: CONTACT PERSONS (MULTIPLE) */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">Contact Persons</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addContact}
            className="rounded-lg gap-2 bg-black text-white "
          >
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
                <Input placeholder="John Doe" className="rounded-md" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">Role</Label>
                <Input placeholder="Project Manager" className="rounded-md" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">Email</Label>
                <Input type="email" placeholder="john@company.com" className="rounded-md" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600">Phone</Label>
                <Input placeholder="+1 (555) 000-0000" className="rounded-md" />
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
            <Input placeholder="Common Wealth Bank" className="bg-white rounded-lg border-slate-200" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">Account Name</Label>
            <Input placeholder="Skyline Solutions PTY LTD" className="bg-white rounded-lg border-slate-200" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">Account Number</Label>
            <Input placeholder="0000 0000 0000" className="bg-white rounded-lg border-slate-200" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">BSB / Routing Code</Label>
            <Input placeholder="000-000" className="bg-white rounded-lg border-slate-200" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">SWIFT / IFSC Code</Label>
            <Input placeholder="SWIFT123" className="bg-white rounded-lg border-slate-200" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-600">VAT / Tax ID</Label>
            <Input placeholder="Tax ID Number" className="bg-white rounded-lg border-slate-200" />
          </div>
        </div>
      </section>

      {/* ACTIONS */}
      <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
        <Button onClick={() => navigate('/customers')} size="sm" variant="outline" className="rounded-md px-8 h-11 text-slate-600">Cancel</Button>
        <Button onClick={() => navigate('/customers')} size="sm" className="rounded-md px-10 h-11 bg-slate-900 hover:bg-slate-800">Create Customer Record</Button>
      </div>
    </form>
  )
}

export default CustomerCreationForm
