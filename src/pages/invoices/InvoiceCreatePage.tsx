"use client"

import React, { useState, useEffect } from 'react'
import { Save, X, Plus, Trash2, Loader2 } from 'lucide-react'
// @ts-ignore
import Logo from "@/assets/images/RDSLogo.png"
import { useNavigate, useParams } from 'react-router-dom'
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCompanyDetail } from "@/store/slices/companyslice"
import { fetchCustomerById } from "@/store/slices/customerSlice"
import { fetchProjectDetail } from "@/store/slices/projectSlice"
import { createInvoice, fetchNextInvoiceId, fetchProgressByProject } from "@/store/slices/invoiceSlice"
import MonthlyInvoiceCalculation, { type InvoiceCalculationRow } from "@/components/invoices/MonthlyInvoiceCalculation"
import { toast } from "sonner"

interface InvoiceItem {
  id: number
  description: string
  sac: string
  amount: number
  progressUpdateId?: number | string
}

const getCurrencySymbol = (c: string) => {
  const map: Record<string, string> = { INR: '₹', AED: 'AED', AUD: 'A$', EUR: '€', GBP: '£', USD: '$' }
  return map[c] ?? c
}

const InvoiceCreatePage = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { project_id } = useParams<{ project_id: string }>()
  const projectId = project_id ? Number(project_id) : undefined

  const companyDetail = useAppSelector(s => s.company.companyDetail)
  const customerDetail = useAppSelector(s => s.customer.selectedCustomer)
  const projectDetail = useAppSelector(s => s.project.project)
  const { submitting, progressDetail, progressDetailLoading, nextInvoiceId, nextInvoiceIdLoading } = useAppSelector(s => s.invoice)
  const companyLoading = useAppSelector(s => s.company.loading)
  const customerLoading = useAppSelector(s => s.customer.isInitialLoading)
  const projectLoadingDetail = useAppSelector(s => s.project.loading.project)

  const isLoading = companyLoading || customerLoading || projectLoadingDetail

  // Step 1: fetch project + progress detail on mount
  useEffect(() => {
    if (!projectId) return
    dispatch(fetchProjectDetail({ id: projectId }))
    dispatch(fetchProgressByProject(projectId))
    dispatch(fetchNextInvoiceId(projectId))
  }, [projectId])

  // Step 2: once progressDetail loads, extract company + customer from nested data and fetch them
  useEffect(() => {
    if (!Array.isArray(progressDetail) || progressDetail.length === 0) return
    const first = progressDetail[0]
    // ProgressUpdate has company_id + preloaded project.customer
    const compId = first.company_id ?? first.companyId
    const custId = first.project?.customer?.id ?? first.project?.customer_id ?? first.project?.customerId
    if (compId) dispatch(fetchCompanyDetail(String(compId)))
    if (custId) dispatch(fetchCustomerById(Number(custId)))
  }, [progressDetail])

  const [markedIds, setMarkedIds] = useState<Set<number | string>>(new Set())
  const [attempted, setAttempted] = useState(false)
  const [populatedFor, setPopulatedFor] = useState<number | null>(null)
  const populated = populatedFor === projectId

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
    invoiceNo: '',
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

    // Populate form once company + customer + project are all loaded for the right project
    useEffect(() => {
        if (populated) return;
        if (!companyDetail || !customerDetail || !projectDetail || !progressDetail) return;
        if (Number(projectDetail.id) !== projectId) return;
        
        // guard: only populate once the companyDetail matches the one fetched for this project
        const expectedCompId = progressDetail[0]?.company_id ?? progressDetail[0]?.companyId;
        if (expectedCompId && String(companyDetail.id) !== String(expectedCompId)) return;

        // Robust address mapping for sender
        const addrLine1 = companyDetail.addressline1 || companyDetail.address?.addressline1 || (companyDetail as any).address_line_1 || "";
        const addrLine2 = companyDetail.addressline2 || companyDetail.address?.addressline2 || (companyDetail as any).address_line_2 || "";
        const city = companyDetail.city || companyDetail.address?.city || "";
        const country = companyDetail.country || companyDetail.address?.country || "";
        const phone = companyDetail.phone || companyDetail.address?.phone || "";
        const email = companyDetail.email || companyDetail.address?.email || "";

        setSender({
            companyName: companyDetail.name || "",
            legalName: companyDetail.legalName || "",
            addressLine1: addrLine1,
            addressLine2: addrLine2,
            city,
            country,
            phone: phone ? `Phone: ${phone}` : "",
            email: email ? `Email: ${email}` : "",
            taxInfo: companyDetail.taxNumber
                ? `${companyDetail.taxType || "GSTIN"}: ${companyDetail.taxNumber}`
                : "",
        });

        // Bank details
        const bd = Array.isArray(companyDetail.banks)
            ? (companyDetail.banks.find((b: any) => b.isPrimary) ?? companyDetail.banks[0])
            : null;
        setBank({
            accountName: bd?.accountName || "",
            accountNumber: bd?.accountNumber ? `A/c ${bd.accountNumber}` : "",
            bankName: bd?.name || "",
            branch: bd?.branch || "",
            ifsc: bd?.ifscCode ? `IFSC: ${bd.ifscCode}` : "",
            swift: bd?.swiftCode ? `Swift: ${bd.swiftCode}` : "",
        });

        // Client details
        const primaryContact = customerDetail.contacts?.find((c: any) => c.isPrimary) || customerDetail.contacts?.[0];
        const addrParts = [
            customerDetail.addressLine1, customerDetail.addressLine2,
            customerDetail.city, customerDetail.state, customerDetail.pincode,
        ].filter(Boolean);

        setClient({
            name: customerDetail.orgName || "",
            address: addrParts.join(", "),
            phone: primaryContact?.phone ? `Phone: ${primaryContact.phone}` : "",
            attn: primaryContact
                ? `Attn: ${primaryContact.name}${primaryContact.role ? ` | ${primaryContact.role}` : ""}`
                : "",
        });

        // Meta
        setMeta(prev => ({
            ...prev,
            projectName: projectDetail.projectTitle || "",
            currency: companyDetail.currencyType || "INR",
        }));

        setPopulatedFor(projectId ?? null);
    }, [companyDetail, customerDetail, projectDetail, progressDetail]);

  // Always re-seed line items from fresh progressDetail — runs independently so stale
  // Redux cache in the population effect above never locks in old notes.
  useEffect(() => {
    if (!Array.isArray(progressDetail) || progressDetail.length === 0) return
    setItems(progressDetail.map((r: any, idx: number) => ({
      id: idx + 1,
      description: r.note || r.description || (projectDetail?.projectTitle ? `Consultancy services for ${projectDetail.projectTitle}` : ""),
      sac: r.sac || "",
      amount: Number(r.claim_amount ?? r.claimAmount ?? 0),
      progressUpdateId: r.id,
    })))
  }, [progressDetail])

  // Populate invoice number from backend once fetched
  useEffect(() => {
    if (nextInvoiceId) setMeta(prev => ({ ...prev, invoiceNo: nextInvoiceId }))
  }, [nextInvoiceId])

  const addItem = () => setItems(prev => [...prev, { id: Date.now(), description: '', sac: '', amount: 0 }])
  const removeItem = (id: number) => setItems(prev => prev.filter(i => i.id !== id))
  const updateItem = (id: number, field: keyof InvoiceItem, value: any) =>
    setItems(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i))

  // Map ProgressUpdate[] → InvoiceCalculationRow[]
  const n = (v: any) => { const x = Number(v); return isNaN(x) ? 0 : x }
  const calcRows: InvoiceCalculationRow[] = (Array.isArray(progressDetail) ? progressDetail : []).map((r: any, idx: number) => {
    const scopeTitle = r.scope?.title ?? r.scope?.name ?? ''
    const subtaskTitle = r.subtask?.title ?? r.subtask?.name ?? ''
    const packageDescription = subtaskTitle || scopeTitle || r.note || `Item ${idx + 1}`
    const currentClaim = n(r.claim_amount ?? r.claimAmount)
    const totalCompletionPercent = n(r.progress_percentage ?? r.progressPercentage)
    return {
      id: r.id ?? idx + 1,
      packageDescription,
      contractAmount: 0,
      totalCompletionPercent,
      totalPreviousClaim: 0,
      currentClaim,
      balance: 0,
      remarks: r.note ?? '',
    }
  })

  const total = items.reduce((s, i) => s + Number(i.amount), 0)
  const sym = getCurrencySymbol(meta.currency)

  const handleSave = async () => {
    setAttempted(true)
    if (!meta.issueDate) { toast.error('Invoice date is required.'); return }
    if (!meta.dueDate) { toast.error('Invoice due date is required.'); return }
    if (items.every(i => !i.description)) { toast.error('Add at least one line item.'); return }
    const toISO = (d: string) => d ? new Date(d).toISOString().replace(/\.\d{3}Z$/, 'Z').replace(/T\d{2}:\d{2}:\d{2}Z$/, 'T00:00:00Z') : d
    const payload = {
      projectId,
      issueDate: toISO(meta.issueDate),
      dueDate: toISO(meta.dueDate),
      notes: meta.ref || '',
      items: items.map(({ description, sac, amount, progressUpdateId }) => ({ description, sac, amount: Number(amount), progressUpdateId })),
      historyEntries: (Array.isArray(progressDetail) ? progressDetail : []).map((r: any) => ({
        ...r,
        marked: markedIds.has(r.id),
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

  const shell = (content: React.ReactNode) => (
    <SidebarProvider className="h-screen overflow-hidden">
      <AppSidebar variant="inset" />
      <SidebarInset className="flex flex-col overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4 bg-white">
          <div className="flex w-full items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
            <h1 className="text-base font-semibold">Create Invoice</h1>
          </div>
        </header>
        {content}
      </SidebarInset>
    </SidebarProvider>
  )

  if (isLoading && !populated) {
    return shell(
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    )
  }

  return shell(
    <div className="flex-1 overflow-y-auto bg-gray-200 py-10 pb-32 flex flex-col items-center font-sans">

          {/* ── A4 SHEET ── */}
          <div className="bg-white w-[210mm] min-h-[297mm] p-12 shadow-2xl relative text-sm leading-snug text-black">

            {/* HEADER */}
            <div className="flex justify-between items-start mb-6">
              <div className="w-1/2 space-y-0.5">
                <input className={`${inputBase} font-bold text-base`} value={sender.companyName} onChange={e => setSender({ ...sender, companyName: e.target.value })} placeholder="Company Name" />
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

              {/* ROW 1: Client + Meta */}
              <div className="flex border-b border-black">
                <div className="w-1/2 border-r border-black p-2">
                  <span className="block mb-1">To:</span>
                  <input className={`${inputBase} font-bold`} value={client.name} onChange={e => setClient({ ...client, name: e.target.value })} placeholder="Client / Customer Name" />
                  <textarea rows={3} className={`${inputBase} resize-none overflow-hidden`} value={client.address} onChange={e => setClient({ ...client, address: e.target.value })} placeholder="Client Address" />
                  <input className={inputBase} value={client.phone} onChange={e => setClient({ ...client, phone: e.target.value })} placeholder="Phone" />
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
                  {nextInvoiceIdLoading ? (
                    <span className="flex justify-end"><Loader2 size={13} className="animate-spin text-slate-400" /></span>
                  ) : (
                    <input className={`${inputBase} text-right font-bold`} value={meta.invoiceNo} onChange={e => setMeta({ ...meta, invoiceNo: e.target.value })} placeholder="Loading..." />
                  )}
                  <span>Reference :</span>
                  <input className={`${inputBase} text-right`} value={meta.ref} onChange={e => setMeta({ ...meta, ref: e.target.value })} placeholder="PO / Ref number" />
                </div>
              </div>

              {/* ROW 2: Attn + Project */}
              <div className="flex border-b border-black">
                <div className="w-1/2 border-r border-black p-2 font-bold">
                  <input className={`${inputBase} font-bold`} value={client.attn} onChange={e => setClient({ ...client, attn: e.target.value })} placeholder="Attn: Contact Name | Role" />
                </div>
                <div className="w-1/2 p-2 font-bold flex">
                  <span className="whitespace-nowrap mr-2">Project Name:</span>
                  <input className={`${inputBase} font-bold`} value={meta.projectName} onChange={e => setMeta({ ...meta, projectName: e.target.value })} placeholder="Project Name" />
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
                      <textarea value={item.description} onChange={e => updateItem(item.id, 'description', e.target.value)} className={`${inputBase} h-20 resize-none`} placeholder="Item description..." />
                      {items.length > 1 && (
                        <button onClick={() => removeItem(item.id)} className="absolute -right-1 bottom-0 text-red-500 opacity-0 group-hover:opacity-100 p-1">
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
                      <input value={item.sac} onChange={e => updateItem(item.id, 'sac', e.target.value)} className={`${inputBase} text-center`} placeholder="998391" />
                    </div>
                  ))}
                </div>
                <div className="w-[20%] p-2">
                  {items.map(item => (
                    <div key={item.id} className="mb-4 h-20">
                      <input type="number" value={item.amount || ''} onChange={e => updateItem(item.id, 'amount', Number(e.target.value))} className={`${inputBase} text-right`} placeholder="0.00" />
                    </div>
                  ))}
                </div>
              </div>

              {/* ROW 5: Total */}
              <div className="flex border-t border-black">
                <div className="w-[60%] border-r border-black p-2 flex items-center justify-end font-bold">Total</div>
                <div className="w-[20%] border-r border-black p-2" />
                <div className="w-[20%] p-2 text-right font-bold">
                  {sym} {total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            {/* TOTAL IN WORDS */}
            <div className="border border-black border-t-0 flex">
              <div className="w-[60%] border-r border-black p-2 font-bold text-xs">Total invoice amount</div>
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
              loading={progressDetailLoading}
              initialRows={progressDetailLoading ? undefined : calcRows}
              defaultCurrency={meta.currency}
              onMarkedChange={setMarkedIds}
            />
          </div>

          {/* FLOATING ACTIONS */}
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
        </div>
  )
}

export default InvoiceCreatePage
