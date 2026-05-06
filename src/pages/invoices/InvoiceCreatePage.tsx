"use client"

import React, { useState, useEffect, useRef } from 'react'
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

// A4 = 297mm at 96 dpi
const A4_PX = Math.round(297 * (96 / 25.4))

// Shared paper page styles — used across all paginated pages
const PAPER = "bg-white w-[210mm] p-12 shadow-[0_2px_16px_rgba(0,0,0,0.18)] text-sm leading-snug text-black"

// ── Pagination heights (px) — A4 inner area = ~1027px after p-12 padding ───
// These are the canonical block heights at the current font size; if any of
// the surrounding sections change height, retune these constants.
const PAGE_PADDING_PX = 96            // p-12 top + bottom
const PAGE_INNER_PX = A4_PX - PAGE_PADDING_PX
const PAGE1_HEADER_PX = 510           // sender block + logo + title + client/meta + attn/project
const SUBPAGE_HEADER_PX = 56          // continuation banner row
const COL_HEADER_PX = 32              // column headers row
const ITEM_ROW_PX = 96                // h-20 textarea + mb-4 spacing
const TOTALS_PX = 96                  // total row + total-in-words row
const BANK_PX = 240                   // bank details + signature note
const ADD_BTN_PX = 36

const paginateItems = (items: InvoiceItem[]): InvoiceItem[][] => {
  if (items.length === 0) return [[]]
  const pages: InvoiceItem[][] = []
  let i = 0
  let firstPage = true
  while (i < items.length) {
    const headerPx = (firstPage ? PAGE1_HEADER_PX : SUBPAGE_HEADER_PX) + COL_HEADER_PX
    const remaining = items.length - i
    const lastBudget = PAGE_INNER_PX - headerPx - TOTALS_PX - BANK_PX - ADD_BTN_PX
    const fitsAsLast = Math.max(1, Math.floor(lastBudget / ITEM_ROW_PX))
    if (remaining <= fitsAsLast) {
      pages.push(items.slice(i, i + remaining))
      break
    }
    const continueBudget = PAGE_INNER_PX - headerPx
    const fits = Math.max(1, Math.floor(continueBudget / ITEM_ROW_PX))
    pages.push(items.slice(i, i + fits))
    i += fits
    firstPage = false
  }
  return pages
}

const inputBase = "w-full bg-transparent outline-none border-none p-0 text-slate-900 placeholder-slate-400 focus:bg-gray-100 rounded-sm transition-colors"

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

  // Step 1: fetch project + progress on mount
  useEffect(() => {
    if (!projectId) return
    dispatch(fetchProjectDetail({ id: projectId }))
    dispatch(fetchProgressByProject(projectId))
    dispatch(fetchNextInvoiceId(projectId))
  }, [projectId])

  // Step 2: once progressDetail loads, fetch company + customer
  useEffect(() => {
    if (!Array.isArray(progressDetail) || progressDetail.length === 0) return
    const first = progressDetail[0]
    const compId = first.company_id ?? first.companyId
    const custId = first.project?.customer?.id ?? first.project?.customer_id ?? first.project?.customerId
    if (compId) dispatch(fetchCompanyDetail(String(compId)))
    if (custId) dispatch(fetchCustomerById(Number(custId)))
  }, [progressDetail])

  const [markedIds, setMarkedIds] = useState<Set<number | string>>(new Set())
  const [attempted, setAttempted] = useState(false)
  const [populatedFor, setPopulatedFor] = useState<number | null>(null)
  const [bankOnNewPage, setBankOnNewPage] = useState(false)
  const lastPageRef = useRef<HTMLDivElement>(null)
  const bankRef = useRef<HTMLDivElement>(null)
  const populated = populatedFor === projectId

  const [sender, setSender] = useState({
    companyName: '', legalName: '', addressLine1: '', addressLine2: '',
    city: '', country: '', phone: '', email: '', taxInfo: '',
  })
  const [bank, setBank] = useState({
    accountName: '', accountNumber: '', bankName: '', branch: '', ifsc: '', swift: '',
  })
  const [client, setClient] = useState({ name: '', address: '', phone: '', attn: '' })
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

  // Populate form once all data is loaded for this project
  useEffect(() => {
    if (populated) return
    if (!companyDetail || !customerDetail || !projectDetail || !progressDetail) return
    if (Number(projectDetail.id) !== projectId) return
    const expectedCompId = progressDetail[0]?.company_id ?? progressDetail[0]?.companyId
    if (expectedCompId && String(companyDetail.id) !== String(expectedCompId)) return

    const addrLine1 = companyDetail.addressline1 || companyDetail.address?.addressline1 || ""
    const addrLine2 = companyDetail.addressline2 || companyDetail.address?.addressline2 || ""
    const city = companyDetail.city || companyDetail.address?.city || ""
    const country = companyDetail.country || companyDetail.address?.country || ""
    const phone = companyDetail.phone || companyDetail.address?.phone || ""
    const email = companyDetail.email || companyDetail.address?.email || ""

    setSender({
      companyName: companyDetail.name || "",
      legalName: companyDetail.legalName || "",
      addressLine1: addrLine1, addressLine2: addrLine2, city, country,
      phone: phone ? `Phone: ${phone}` : "",
      email: email ? `Email: ${email}` : "",
      taxInfo: companyDetail.taxNumber ? `${companyDetail.taxType || "GSTIN"}: ${companyDetail.taxNumber}` : "",
    })

    const bd = Array.isArray(companyDetail.banks)
      ? (companyDetail.banks.find((b: any) => b.isPrimary) ?? companyDetail.banks[0])
      : null
    setBank({
      accountName: bd?.accountName || "",
      accountNumber: bd?.accountNumber ? `A/c ${bd.accountNumber}` : "",
      bankName: bd?.name || "",
      branch: bd?.branch || "",
      ifsc: bd?.ifscCode ? `IFSC: ${bd.ifscCode}` : "",
      swift: bd?.swiftCode ? `Swift: ${bd.swiftCode}` : "",
    })

    const primaryContact = customerDetail.contacts?.find((c: any) => c.isPrimary) || customerDetail.contacts?.[0]
    const addrParts = [customerDetail.addressLine1, customerDetail.addressLine2, customerDetail.city, customerDetail.state, customerDetail.pincode].filter(Boolean)
    setClient({
      name: customerDetail.orgName || "",
      address: addrParts.join(", "),
      phone: primaryContact?.phone ? `Phone: ${primaryContact.phone}` : "",
      attn: primaryContact ? `Attn: ${primaryContact.name}${primaryContact.role ? ` | ${primaryContact.role}` : ""}` : "",
    })

    setMeta(prev => ({
      ...prev,
      projectName: projectDetail.projectTitle || "",
      currency: companyDetail.currencyType || "INR",
    }))

    if (progressDetail.length > 0) {
      setItems(progressDetail.map((r: any, idx: number) => ({
        id: idx + 1,
        description: r.note || r.description || (projectDetail.projectTitle ? `Consultancy services for ${projectDetail.projectTitle}` : ""),
        sac: r.sac || "",
        amount: Number(r.claim_amount ?? r.claimAmount ?? 0),
      })))
    }

    setPopulatedFor(projectId ?? null)
  }, [companyDetail, customerDetail, projectDetail, progressDetail])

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

  // Detect if the bank section overflows the last page's A4 boundary.
  // If so, move it to a dedicated second page so it is never cut or clipped.
  useEffect(() => {
    setBankOnNewPage(false)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const lastPage = lastPageRef.current
        const bank = bankRef.current
        if (!lastPage || !bank) return
        const lastPageTop = lastPage.getBoundingClientRect().top
        const bankBottom = bank.getBoundingClientRect().bottom
        if (bankBottom > lastPageTop + A4_PX) setBankOnNewPage(true)
      })
    })
  }, [items])

  const addItem = () => setItems(prev => [...prev, { id: Date.now(), description: '', sac: '', amount: 0 }])
  const removeItem = (id: number) => setItems(prev => prev.filter(i => i.id !== id))
  const updateItem = (id: number, field: keyof InvoiceItem, value: any) =>
    setItems(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i))

  const calcRows: InvoiceCalculationRow[] = (Array.isArray(progressDetail) ? progressDetail : []).map((r: any, idx: number) => ({
    id: r.id ?? idx + 1,
    packageDescription: r.subtask?.title ?? r.scope?.title ?? r.note ?? `Item ${idx + 1}`,
    contractAmount: 0,
    totalCompletionPercent: Number(r.progress_percentage ?? r.progressPercentage ?? 0),
    totalPreviousClaim: 0,
    currentClaim: Number(r.claim_amount ?? r.claimAmount ?? 0),
    balance: 0,
    remarks: r.note ?? '',
  }))

  const total = items.reduce((s, i) => s + Number(i.amount), 0)
  const sym = getCurrencySymbol(meta.currency)

  const handleSave = async () => {
    setAttempted(true)
    if (!meta.issueDate) { toast.error('Invoice date is required.'); return }
    if (!meta.dueDate) { toast.error('Invoice due date is required.'); return }
    if (items.every(i => !i.description)) { toast.error('Add at least one line item.'); return }
    const toISO = (d: string) => d ? new Date(d).toISOString().replace(/\.\d{3}Z$/, 'Z').replace(/T\d{2}:\d{2}:\d{2}Z$/, 'T00:00:00Z') : d
    const result = await dispatch(createInvoice({
      projectId,
      issueDate: toISO(meta.issueDate),
      dueDate: toISO(meta.dueDate),
      notes: meta.ref || '',
      items: items.map(({ description, sac, amount, progressUpdateId }) => ({ description, sac, amount: Number(amount), progressUpdateId })),
      historyEntries: (Array.isArray(progressDetail) ? progressDetail : []).map((r: any) => ({
        ...r,
        marked: markedIds.has(r.id),
      })),
    }))
    if (createInvoice.fulfilled.match(result)) {
      toast.success('Invoice created successfully!')
      navigate('/invoices')
    } else {
      toast.error((result.payload as string) || 'Failed to create invoice')
    }
  }

  const pages = paginateItems(items)

  const BankSection = () => (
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
        <div className="text-xs italic font-bold text-right">
          This is an electronically generated invoice<br />and needs no signature
        </div>
      </div>
    </div>
  )

  const ColumnHeaders = () => (
    <div className="flex border-b border-black font-bold text-xs">
      <div className="w-[60%] border-r border-black p-2">Description</div>
      <div className="w-[20%] border-r border-black p-2 text-center">SAC</div>
      <div className="w-[20%] p-2 text-right">Amount ({meta.currency})</div>
    </div>
  )

  const ItemColumns = ({ pageItems, showAdd }: { pageItems: InvoiceItem[]; showAdd: boolean }) => (
    <div className="flex min-h-40">
      <div className="w-[60%] border-r border-black p-2 relative">
        {pageItems.map(item => (
          <div key={item.id} className="mb-4 group relative">
            <textarea
              value={item.description}
              onChange={e => updateItem(item.id, 'description', e.target.value)}
              className={`${inputBase} h-20 resize-none`}
              placeholder="Item description..."
            />
            {items.length > 1 && (
              <button onClick={() => removeItem(item.id)} className="absolute -right-1 bottom-0 text-red-500 opacity-0 group-hover:opacity-100 p-1">
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
        {showAdd && (
          <button onClick={addItem} className="flex items-center text-xs text-gray-400 hover:text-black mt-2">
            <Plus size={13} className="mr-1" /> Add Item
          </button>
        )}
      </div>
      <div className="w-[20%] border-r border-black p-2">
        {pageItems.map(item => (
          <div key={item.id} className="mb-4 h-20">
            <input value={item.sac} onChange={e => updateItem(item.id, 'sac', e.target.value)} className={`${inputBase} text-center`} placeholder="998391" />
          </div>
        ))}
      </div>
      <div className="w-[20%] p-2">
        {pageItems.map(item => (
          <div key={item.id} className="mb-4 h-20">
            <input type="number" value={item.amount || ''} onChange={e => updateItem(item.id, 'amount', Number(e.target.value))} className={`${inputBase} text-right`} placeholder="0.00" />
          </div>
        ))}
      </div>
    </div>
  )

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
    // ── Google Docs canvas: gray background, pages stacked vertically ──────
    <div className="flex-1 overflow-y-auto bg-[#e8e8e8] py-10 pb-32 flex flex-col items-center font-sans gap-0">

      {pages.map((pageItems, pageIdx) => {
        const isFirst = pageIdx === 0
        const isLast = pageIdx === pages.length - 1
        return (
          <React.Fragment key={pageIdx}>
            {pageIdx > 0 && <div className="h-8 w-full bg-[#e8e8e8] shrink-0" />}
            <div ref={isLast ? lastPageRef : undefined} className={`${PAPER} min-h-[297mm] flex flex-col relative`}>

              {/* Page indicator */}
              {pages.length > 1 && (
                <div className="absolute top-3 right-5 text-[10px] uppercase tracking-[0.2em] text-slate-400 font-semibold">
                  Page {pageIdx + 1} / {pages.length}
                </div>
              )}

              {isFirst && (
                <>
                  {/* HEADER: Sender + Logo */}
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

                  <div className="text-center mb-2">
                    <h1 className="text-2xl font-normal text-black">Invoice</h1>
                  </div>
                </>
              )}

              <div className="border border-black">
                {isFirst ? (
                  <>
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
                        {nextInvoiceIdLoading
                          ? <span className="flex justify-end"><Loader2 size={13} className="animate-spin text-slate-400" /></span>
                          : <input className={`${inputBase} text-right font-bold`} value={meta.invoiceNo} onChange={e => setMeta({ ...meta, invoiceNo: e.target.value })} placeholder="Loading..." />
                        }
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
                  </>
                ) : (
                  // Continuation banner — compact reminder of which invoice this page belongs to
                  <div className="flex items-center justify-between border-b border-black px-3 py-2 bg-slate-50 text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-700">{sender.companyName || 'Invoice'}</span>
                      <span className="text-slate-300">|</span>
                      <span className="text-slate-500">Invoice No.</span>
                      <span className="font-bold text-black">{meta.invoiceNo || '—'}</span>
                    </div>
                    <span className="italic text-slate-400">continued from page {pageIdx}</span>
                  </div>
                )}

                <ColumnHeaders />
                <ItemColumns pageItems={pageItems} showAdd={isLast} />

                {isLast && (
                  <div className="flex border-t border-black">
                    <div className="w-[60%] border-r border-black p-2 flex items-center justify-end font-bold">Total</div>
                    <div className="w-[20%] border-r border-black p-2" />
                    <div className="w-[20%] p-2 text-right font-bold">
                      {sym} {total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                )}
              </div>

              {isLast && (
                <>
                  <div className="border border-black border-t-0 flex">
                    <div className="w-[60%] border-r border-black p-2 font-bold text-xs">Total invoice amount</div>
                    <div className="w-[20%] border-r border-black bg-gray-100" />
                    <div className="w-[20%] p-2 text-right font-bold text-xs">
                      {sym} {total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                  {!bankOnNewPage && <div ref={bankRef}><BankSection /></div>}
                </>
              )}

              {!isLast && (
                <div className="mt-auto pt-6 text-center text-[10px] uppercase tracking-[0.25em] text-slate-400 font-semibold">
                  Continued on next page →
                </div>
              )}
            </div>
          </React.Fragment>
        )
      })}

      {/* ── Bank details page (only when bank overflows the last items page) ── */}
      {bankOnNewPage && (
        <>
          <div className="h-8 w-full bg-[#e8e8e8] shrink-0" />
          <div className={`${PAPER} min-h-[297mm] flex flex-col relative`}>
            <BankSection />
          </div>
        </>
      )}

      {/* ── Calculation Table (always below all pages) ── */}
      <div className="w-[210mm] mt-6">
        <div className="flex items-center gap-3 mb-1 px-1">
          <div className="flex-1 h-px bg-slate-400" />
          <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Price Breakdown & Calculations</span>
          <div className="flex-1 h-px bg-slate-400" />
        </div>
        <MonthlyInvoiceCalculation
          isEditable
          loading={progressDetailLoading}
          initialRows={progressDetailLoading ? undefined : calcRows}
          defaultCurrency={meta.currency}
          onMarkedChange={setMarkedIds}
        />
      </div>

      {/* ── Floating Save/Cancel ── */}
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
