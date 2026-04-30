"use client"

import { useState, useEffect } from 'react'
import { Save, X, Plus, Trash2, Loader2 } from 'lucide-react'
// @ts-ignore
import Logo from "@/assets/images/RDSLogo.png"
import { useNavigate, useLocation } from 'react-router-dom'
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCompanyDetail } from "@/store/slices/companyslice"
import { fetchCustomerById } from "@/store/slices/customerSlice"
import { fetchProjectDetail } from "@/store/slices/projectSlice"
import { createInvoice, fetchScopeSubtaskHistory } from "@/store/slices/invoiceSlice"
import MonthlyInvoiceCalculation, { type InvoiceCalculationRow } from "@/components/invoices/MonthlyInvoiceCalculation"
import { toast } from "sonner"

interface InvoiceItem {
  id: number
  description: string
  sac: string
  amount: number
}

const getCurrencySymbol = (c: string) => {
  const map: Record<string, string> = { INR: '₹', AED: 'AED', AUD: 'A$', EUR: '€', GBP: '£', USD: '$' }
  return map[c] ?? c
}

const InvoiceDirectCreatePage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()

  const navState = location.state as { companyId?: string; customerId?: number; projectId?: number } | null

  const companyDetail = useAppSelector(s => s.company.companyDetail)
  const customerDetail = useAppSelector(s => s.customer.selectedCustomer)
  const projectDetail = useAppSelector(s => s.project.project)
  const { submitting, historyEntries, historyLoading } = useAppSelector(s => s.invoice)
  const companyLoading = useAppSelector(s => s.company.loading)
  const customerLoading = useAppSelector(s => s.customer.isInitialLoading)
  const projectLoadingDetail = useAppSelector(s => s.project.loading.project)

  const isLoading = companyLoading || customerLoading || projectLoadingDetail

  useEffect(() => {
    const { companyId, customerId, projectId } = navState ?? {}
    if (companyId) dispatch(fetchCompanyDetail(companyId))
    if (customerId) dispatch(fetchCustomerById(customerId))
    if (projectId) {
      dispatch(fetchProjectDetail({ id: projectId }))
      dispatch(fetchScopeSubtaskHistory(projectId))
    }
  }, [])

  const [markedIds, setMarkedIds] = useState<Set<number | string>>(new Set())
  const [attempted, setAttempted] = useState(false)
  const [populatedFor, setPopulatedFor] = useState<string | null>(null)
  const populated = populatedFor === `${navState?.companyId}-${navState?.customerId}-${navState?.projectId}`

  const [sender, setSender] = useState({
    companyName: '', legalName: '', addressLine1: '', addressLine2: '',
    city: '', country: '', phone: '', email: '', taxInfo: '',
  })

  const [bank, setBank] = useState({
    accountName: '', accountNumber: '', bankName: '', branch: '', ifsc: '', swift: '',
  })

  const [client, setClient] = useState({
    name: '', address: '', phone: '', attn: '',
  })

  const [meta, setMeta] = useState({
    invoiceNo: `INV-${Date.now().toString().slice(-6)}`,
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    period: '',
    ref: '',
    projectName: '',
    currency: 'INR',
  })

  const [items, setItems] = useState<InvoiceItem[]>([
    { id: 1, description: '', sac: '', amount: 0 },
  ])

  // Populate editable state from Redux once all three match the requested IDs
  useEffect(() => {
    if (populated) return
    if (!companyDetail || !customerDetail || !projectDetail) return
    if (String(companyDetail.id) !== navState?.companyId) return
    if (customerDetail.id !== navState?.customerId) return
    if (projectDetail.id !== navState?.projectId) return

    const addr = companyDetail.address
    const bd = companyDetail.banks?.[0]

    setSender({
      companyName: companyDetail.name || '',
      legalName: companyDetail.legalName || '',
      addressLine1: addr?.addressline1 || '',
      addressLine2: addr?.addressline2 || '',
      city: addr?.city || '',
      country: addr?.country || '',
      phone: addr?.phone ? `Phone: ${addr.phone}` : '',
      email: addr?.email ? `Email: ${addr.email}` : '',
      taxInfo: companyDetail.taxType && companyDetail.taxNumber
        ? `${companyDetail.taxType}: ${companyDetail.taxNumber}`
        : '',
    })

    setBank({
      accountName: bd?.accountName || '',
      accountNumber: bd?.accountNumber ? `A/c ${bd.accountNumber}` : '',
      bankName: bd?.name || '',
      branch: bd?.branch || '',
      ifsc: bd?.ifscCode ? `IFSC: ${bd.ifscCode}` : '',
      swift: bd?.swiftCode ? `Swift: ${bd.swiftCode}` : '',
    })

    const primaryContact = customerDetail.contacts?.find(c => c.isPrimary) || customerDetail.contacts?.[0]
    const addrParts = [
      customerDetail.addressLine1,
      customerDetail.addressLine2,
      customerDetail.city,
      customerDetail.state,
      customerDetail.pincode,
    ].filter(Boolean)

    setClient({
      name: customerDetail.orgName || '',
      address: addrParts.join(', '),
      phone: primaryContact?.phone ? `Phone: ${primaryContact.phone}` : '',
      attn: primaryContact
        ? `Attn: ${primaryContact.name}${primaryContact.role ? ` | ${primaryContact.role}` : ''}`
        : '',
    })

    setMeta(prev => ({
      ...prev,
      projectName: projectDetail.projectTitle || '',
      currency: companyDetail.currencyType || 'INR',
    }))

    setPopulatedFor(`${navState?.companyId}-${navState?.customerId}-${navState?.projectId}`)
  }, [companyDetail, customerDetail, projectDetail])

  const addItem = () => setItems(prev => [...prev, { id: Date.now(), description: '', sac: '', amount: 0 }])
  const removeItem = (id: number) => setItems(prev => prev.filter(i => i.id !== id))
  const updateItem = (id: number, field: keyof InvoiceItem, value: any) =>
    setItems(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i))

  // Map API scope entries (+ their subtasks) → flat InvoiceCalculationRow list
  const safeEntries: any[] = Array.isArray(historyEntries) ? historyEntries : []
  const n = (v: any) => { const x = Number(v); return isNaN(x) ? 0 : x }
  const mapEntry = (e: any, idx: number, prefix = ''): InvoiceCalculationRow => {
    const contractAmount = n(e.contract_amount ?? e.contractAmount ?? e.amount)
    const totalPreviousClaim = n(e.previous_claim ?? e.total_previous_claim ?? e.totalPreviousClaim)
    const currentClaim = n(e.current_claim ?? e.currentClaim)
    const balance = n(e.balance ?? (contractAmount - totalPreviousClaim - currentClaim))
    return {
      id: e.sl_no ?? e.slNo ?? e.scope_id ?? e.subtask_id ?? e.id ?? `${prefix}${idx + 1}`,
      packageDescription: String(e.title ?? e.package_description ?? e.packageDescription ?? e.name ?? ''),
      contractAmount,
      totalCompletionPercent: n(e.total_completion ?? e.total_completion_percent ?? e.totalCompletionPercent ?? e.progress),
      totalPreviousClaim,
      currentClaim,
      balance,
      remarks: String(e.remarks ?? ''),
    }
  }
  const calcRows: InvoiceCalculationRow[] = safeEntries.flatMap((e: any, idx: number) => {
    const parent = mapEntry(e, idx)
    const subtasks: InvoiceCalculationRow[] = Array.isArray(e.subtasks)
      ? e.subtasks.map((s: any, si: number) => mapEntry(s, si, `${idx + 1}.`))
      : []
    return [parent, ...subtasks]
  })

  const total = items.reduce((s, i) => s + Number(i.amount), 0)
  const sym = getCurrencySymbol(meta.currency)

  const handleSave = async () => {
    setAttempted(true)
    if (!meta.issueDate) {
      toast.error('Invoice date is required.')
      return
    }
    if (!meta.dueDate) {
      toast.error('Invoice due date is required.')
      return
    }
    if (items.every(i => !i.description)) {
      toast.error('Add at least one line item.')
      return
    }
    const toISO = (d: string) => d ? new Date(d).toISOString().replace(/\.\d{3}Z$/, 'Z').replace(/T\d{2}:\d{2}:\d{2}Z$/, 'T00:00:00Z') : d
    const payload = {
      projectId: navState?.projectId,
      issueDate: toISO(meta.issueDate),
      dueDate: toISO(meta.dueDate),
      notes: meta.ref || '',
      items: items.map(({ description, sac, amount }) => ({ description, sac, amount: Number(amount) })),
      historyEntries: safeEntries.map((scope: any) => ({
        ...scope,
        marked: markedIds.has(scope.scope_id ?? scope.id),
        subtasks: Array.isArray(scope.subtasks)
          ? scope.subtasks.map((sub: any) => ({
              ...sub,
              marked: markedIds.has(sub.subtask_id ?? sub.id),
            }))
          : [],
      })),
    }
    const result = await dispatch(createInvoice(payload))
    if (createInvoice.fulfilled.match(result)) {
      toast.success('Invoice created successfully!')
      navigate('/invoices')
    } else {
      toast.error((result.payload as string) || 'Failed to create invoice')
    }
  }

  const inputBase = "w-full bg-transparent outline-none border-none p-0 text-slate-900 placeholder-slate-400 focus:bg-gray-100 rounded-sm transition-colors"

  if (isLoading && !populated) {
    return (
      <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
        <AppSidebar variant="inset" />
        <SidebarInset className="bg-gray-200">
          <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4 bg-white">
            <div className="flex w-full items-center gap-2">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
              <h1 className="text-base font-semibold">Create Invoice</h1>
            </div>
          </header>
          <div className="flex flex-1 items-center justify-center min-h-[80vh]">
            <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset className="bg-gray-200">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4 bg-white">
          <div className="flex w-full items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
            <h1 className="text-base font-semibold">Create Invoice</h1>
          </div>
        </header>

        <main className="py-10 flex flex-col items-center font-sans overflow-y-auto pb-32">

          {/* ── A4 SHEET ── */}
          <div className="bg-white w-[210mm] min-h-[297mm] p-12 shadow-2xl relative text-sm leading-snug text-black">

            {/* HEADER: Sender + Logo */}
            <div className="flex justify-between items-start mb-6">
              <div className="w-1/2 space-y-0.5">
                <input
                  className={`${inputBase} font-bold text-base`}
                  value={sender.companyName}
                  onChange={e => setSender({ ...sender, companyName: e.target.value })}
                  placeholder="Company Name"
                />
                <div className="text-xs space-y-0.5">
                  {(sender.legalName || !populated) && (
                    <input className={inputBase} value={sender.legalName} onChange={e => setSender({ ...sender, legalName: e.target.value })} placeholder="Legal Name" />
                  )}
                  <input className={inputBase} value={sender.addressLine1} onChange={e => setSender({ ...sender, addressLine1: e.target.value })} placeholder="Address Line 1" />
                  <input className={inputBase} value={sender.addressLine2} onChange={e => setSender({ ...sender, addressLine2: e.target.value })} placeholder="Address Line 2" />
                  <input className={inputBase} value={sender.city} onChange={e => setSender({ ...sender, city: e.target.value })} placeholder="City" />
                  <input className={inputBase} value={sender.country} onChange={e => setSender({ ...sender, country: e.target.value })} placeholder="Country" />
                  <div className="mt-2" />
                  <input className={inputBase} value={sender.phone} onChange={e => setSender({ ...sender, phone: e.target.value })} placeholder="Telephone: +XX XXXXXXXXXX" />
                  <input className={inputBase} value={sender.email} onChange={e => setSender({ ...sender, email: e.target.value })} placeholder="Email: contact@company.com" />
                  <input className={`${inputBase} font-bold italic mt-1`} value={sender.taxInfo} onChange={e => setSender({ ...sender, taxInfo: e.target.value })} placeholder="GST / VAT / TRN number" />
                </div>
              </div>
              <div className="w-1/2 flex justify-end">
                <img src={Logo} alt="RDS Logo" className="w-32 object-contain" />
              </div>
            </div>

            {/* TITLE */}
            <div className="text-center mb-2">
              <h1 className="text-2xl font-normal text-black">Invoice</h1>
            </div>

            {/* MAIN GRID */}
            <div className="border border-black">

              {/* ROW 1: Client + Invoice Meta */}
              <div className="flex border-b border-black">
                <div className="w-1/2 border-r border-black p-2">
                  <span className="block mb-1">To:</span>
                  <input
                    className={`${inputBase} font-bold`}
                    value={client.name}
                    onChange={e => setClient({ ...client, name: e.target.value })}
                    placeholder="Client / Customer Name"
                  />
                  <textarea
                    rows={3}
                    className={`${inputBase} resize-none overflow-hidden`}
                    value={client.address}
                    onChange={e => setClient({ ...client, address: e.target.value })}
                    placeholder="Client Address"
                  />
                  <input
                    className={inputBase}
                    value={client.phone}
                    onChange={e => setClient({ ...client, phone: e.target.value })}
                    placeholder="Phone"
                  />
                </div>

                <div className="w-1/2 p-2 grid grid-cols-[120px_1fr] gap-x-2 gap-y-1 content-start text-xs">
                  <span>Invoice Date :</span>
                  <input type="date" className={`${inputBase} text-right${attempted && !meta.issueDate ? ' border border-red-500 rounded' : ''}`} value={meta.issueDate} onChange={e => setMeta({ ...meta, issueDate: e.target.value })} />

                  <span>Invoice Due date :</span>
                  <input type="date" className={`${inputBase} text-right${attempted && !meta.dueDate ? ' border border-red-500 rounded' : ''}`} value={meta.dueDate} onChange={e => setMeta({ ...meta, dueDate: e.target.value })} />

                  <span>Invoice Period :</span>
                  <input className={`${inputBase} text-right`} value={meta.period} onChange={e => setMeta({ ...meta, period: e.target.value })} placeholder="01-01-2025 to 31-01-2025" />

                  <div className="h-4 col-span-2" />

                  <span className="font-bold">Invoice No:</span>
                  <input className={`${inputBase} text-right font-bold`} value={meta.invoiceNo} onChange={e => setMeta({ ...meta, invoiceNo: e.target.value })} />

                  <span>Reference :</span>
                  <input className={`${inputBase} text-right`} value={meta.ref} onChange={e => setMeta({ ...meta, ref: e.target.value })} placeholder="PO / Ref number" />
                </div>
              </div>

              {/* ROW 2: Attn + Project */}
              <div className="flex border-b border-black">
                <div className="w-1/2 border-r border-black p-2 font-bold">
                  <input
                    className={`${inputBase} font-bold`}
                    value={client.attn}
                    onChange={e => setClient({ ...client, attn: e.target.value })}
                    placeholder="Attn: Contact Name | Role"
                  />
                </div>
                <div className="w-1/2 p-2 font-bold flex">
                  <span className="whitespace-nowrap mr-2">Project Name:</span>
                  <input
                    className={`${inputBase} font-bold`}
                    value={meta.projectName}
                    onChange={e => setMeta({ ...meta, projectName: e.target.value })}
                    placeholder="Project Name"
                  />
                </div>
              </div>

              {/* ROW 3: Column Headers */}
              <div className="flex border-b border-black font-bold text-xs">
                <div className="w-[60%] border-r border-black p-2">Description</div>
                <div className="w-[20%] border-r border-black p-2 text-center">SAC</div>
                <div className="w-[20%] p-2 text-right">Amount ({meta.currency})</div>
              </div>

              {/* ROW 4: Line Items */}
              <div className="flex min-h-40">
                <div className="w-[60%] border-r border-black p-2 relative">
                  {items.map(item => (
                    <div key={item.id} className="mb-4 group relative">
                      <textarea
                        value={item.description}
                        onChange={e => updateItem(item.id, 'description', e.target.value)}
                        className={`${inputBase} h-20 resize-none`}
                        placeholder="Item description..."
                      />
                      {items.length > 1 && (
                        <button
                          onClick={() => removeItem(item.id)}
                          className="absolute -right-1 bottom-0 text-red-500 opacity-0 group-hover:opacity-100 p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button onClick={addItem} className="flex items-center text-xs text-gray-400 hover:text-black mt-2">
                    <Plus size={13} className="mr-1" /> Add Item
                  </button>
                </div>

                <div className="w-[20%] border-r border-black p-2">
                  {items.map(item => (
                    <div key={item.id} className="mb-4 h-20">
                      <input
                        value={item.sac}
                        onChange={e => updateItem(item.id, 'sac', e.target.value)}
                        className={`${inputBase} text-center`}
                        placeholder="998391"
                      />
                    </div>
                  ))}
                </div>

                <div className="w-[20%] p-2">
                  {items.map(item => (
                    <div key={item.id} className="mb-4 h-20">
                      <input
                        type="number"
                        value={item.amount || ''}
                        onChange={e => updateItem(item.id, 'amount', Number(e.target.value))}
                        className={`${inputBase} text-right`}
                        placeholder="0.00"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* ROW 5: Total Row */}
              <div className="flex border-t border-black">
                <div className="w-[60%] border-r border-black p-2 flex items-center justify-end font-bold">Total</div>
                <div className="w-[20%] border-r border-black p-2" />
                <div className="w-[20%] p-2 text-right font-bold">
                  {sym} {total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            {/* TOTAL IN WORDS BOX */}
            <div className="border border-black border-t-0 flex">
              <div className="w-[60%] border-r border-black p-2 font-bold text-xs">
                Total invoice amount
              </div>
              <div className="w-[20%] border-r border-black bg-gray-100" />
              <div className="w-[20%] p-2 text-right font-bold text-xs">
                {sym} {total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>

            {/* FOOTER */}
            <div className="mt-8">
              <div className="flex justify-between items-end">
                <div className="text-xs font-bold leading-relaxed w-1/2 space-y-0.5">
                  <p className="mb-1">BANK DETAILS:</p>
                  <p className="font-normal">Please make all payments to:</p>
                  <input className={`${inputBase} font-bold`} value={bank.accountName} onChange={e => setBank({ ...bank, accountName: e.target.value })} placeholder="Account Name" />
                  <input className={inputBase} value={bank.accountNumber} onChange={e => setBank({ ...bank, accountNumber: e.target.value })} placeholder="Account Number" />
                  <input className={inputBase} value={bank.bankName} onChange={e => setBank({ ...bank, bankName: e.target.value })} placeholder="Bank Name" />
                  <input className={inputBase} value={bank.branch} onChange={e => setBank({ ...bank, branch: e.target.value })} placeholder="Branch" />
                  <input className={inputBase} value={bank.ifsc} onChange={e => setBank({ ...bank, ifsc: e.target.value })} placeholder="IFSC / IBAN" />
                  <input className={inputBase} value={bank.swift} onChange={e => setBank({ ...bank, swift: e.target.value })} placeholder="Swift Code" />
                </div>
                <div className="text-xs italic font-bold">
                  This is an electronically generated invoice<br />and needs no signature
                </div>
              </div>
            </div>
          </div>

          {/* CALCULATION TABLE */}
          <div className="w-[210mm] mt-2">
            <div className="flex items-center gap-3 mb-1 px-1">
              <div className="flex-1 h-px bg-slate-300" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Price Breakdown & Calculations</span>
              <div className="flex-1 h-px bg-slate-300" />
            </div>
            <MonthlyInvoiceCalculation
              isEditable
              loading={historyLoading}
              initialRows={historyLoading ? undefined : calcRows}
              defaultCurrency={meta.currency}
              onMarkedChange={setMarkedIds}
            />
          </div>

          {/* FLOATING ACTION BUTTONS */}
          <div className="fixed bottom-8 flex gap-4 z-50">
            <button
              onClick={() => navigate('/invoices')}
              className="flex items-center gap-2 px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-full shadow-lg hover:bg-gray-50 transition-all font-semibold"
            >
              <X size={20} /> Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={submitting}
              className="flex items-center gap-2 px-8 py-3 bg-black text-white rounded-full shadow-xl hover:bg-gray-800 transition-all transform hover:-translate-y-1 font-semibold disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
            >
              {submitting
                ? <><Loader2 size={18} className="animate-spin" /> Saving...</>
                : <><Save size={20} /> Generate Invoice</>
              }
            </button>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default InvoiceDirectCreatePage