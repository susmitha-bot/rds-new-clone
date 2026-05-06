"use client"

import React, { useState, useEffect, useRef } from 'react'
import { Save, X, Plus, Trash2, Loader2, Check, ChevronsUpDown } from 'lucide-react'
// @ts-ignore
import Logo from "@/assets/images/RDSLogo.png"
import { useNavigate, useLocation } from 'react-router-dom'
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCompanyDetail, fetchCompanyList } from "@/store/slices/companyslice"
import { fetchCustomerById, fetchCustomerList } from "@/store/slices/customerSlice"
import { fetchProjectDetail, fetchProjects } from "@/store/slices/projectSlice"
import { fetchBankList } from "@/store/slices/bankslice"
import { createInvoice, fetchNextInvoiceId, fetchScopeSubtaskHistory, clearHistoryEntries } from "@/store/slices/invoiceSlice"
import MonthlyInvoiceCalculation, { type InvoiceCalculationRow } from "@/components/invoices/MonthlyInvoiceCalculation"
import { toast } from "sonner"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { cn } from "@/lib/utils"

interface InvoiceItem {
  id: number
  description: string
  sac: string
  amount: number
}

// A4 = 297mm at 96 dpi
const A4_PX = Math.round(297 * (96 / 25.4))

const PAPER = "bg-white w-[210mm] p-12 shadow-[0_2px_16px_rgba(0,0,0,0.18)] text-sm leading-snug text-black"

// ── Pagination heights (px) — A4 inner = ~1027px after p-12 padding ────────
const PAGE_PADDING_PX = 96
const PAGE_INNER_PX = A4_PX - PAGE_PADDING_PX
const PAGE1_HEADER_PX = 510
const SUBPAGE_HEADER_PX = 56
const COL_HEADER_PX = 32
const ITEM_ROW_PX = 96
const TOTALS_PX = 96
const BANK_PX = 240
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
  const { companies } = useAppSelector(s => s.company)
  const { customers } = useAppSelector(s => s.customer)
  const { projects } = useAppSelector(s => s.project)
  const { banks } = useAppSelector(s => s.bank)
  const { submitting, historyEntries, historyLoading, nextInvoiceId, nextInvoiceIdLoading } = useAppSelector(s => s.invoice)
  const projectLoadingDetail = useAppSelector(s => s.project.loading.project)

  // "display" = show populated data + clear btn; "dropdown" = show searchable picker
  const [companyMode, setCompanyMode] = useState<"display" | "dropdown">(
    navState?.companyId ? "display" : "dropdown"
  )
  const [customerMode, setCustomerMode] = useState<"display" | "dropdown">(
    navState?.customerId ? "display" : "dropdown"
  )
  const [companyOpen, setCompanyOpen] = useState(false)
  const [customerOpen, setCustomerOpen] = useState(false)
  const [projectOpen, setProjectOpen] = useState(false)
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(navState?.companyId ?? "")
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(navState?.customerId ?? null)
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(navState?.projectId ?? null)
  const [projectMode, setProjectMode] = useState<"display" | "dropdown">(
    navState?.projectId ? "display" : "dropdown"
  )

  // Show spinner only during the initial nav-state load (not during dropdown re-selections)
  const [isInitialLoading, setIsInitialLoading] = useState(
    !!(navState?.companyId || navState?.customerId || navState?.projectId)
  )

  const [attempted, setAttempted] = useState(false)
  const [markedIds, setMarkedIds] = useState<Set<number | string>>(new Set())
  const [bankOnNewPage, setBankOnNewPage] = useState(false)
  const lastPageRef = useRef<HTMLDivElement>(null)
  const bankRef = useRef<HTMLDivElement>(null)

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

  // Mount: kick off all initial fetches from nav state
  useEffect(() => {
    const { companyId, customerId, projectId } = navState ?? {}
    if (companyId) {
      dispatch(fetchCompanyDetail(companyId))
      dispatch(fetchBankList({ filters: [{ id: "companyId", value: companyId }] }))
    }
    if (customerId) dispatch(fetchCustomerById(customerId))
    if (projectId) {
      dispatch(fetchProjectDetail({ id: projectId }))
      dispatch(fetchScopeSubtaskHistory(projectId))
      dispatch(fetchNextInvoiceId(projectId))
    }
    // Always load lists for dropdowns (in case user clears and re-selects)
    dispatch(fetchCompanyList({ limit: 100 }))
    dispatch(fetchCustomerList({ page: 1, limit: 100 }))
  }, [])

  // Reload project list whenever customer changes — skip on mount (mount effect handles initial load)
  const isFirstCustomerEffect = useRef(true)
  useEffect(() => {
    if (isFirstCustomerEffect.current) {
      isFirstCustomerEffect.current = false
      if (selectedCustomerId) dispatch(fetchProjects({ limit: 100, customer_id: selectedCustomerId }))
      return
    }
    if (selectedCustomerId) {
      dispatch(fetchProjects({ limit: 100, customer_id: selectedCustomerId }))
    }
  }, [selectedCustomerId])

  // Populate sender when companyDetail matches the selected company
  useEffect(() => {
    if (!companyDetail) return
    if (selectedCompanyId && String(companyDetail.id) !== selectedCompanyId) return

    setSender({
      companyName: companyDetail.name || '',
      legalName: companyDetail.legalName || '',
      addressLine1: companyDetail.addressline1 || companyDetail.address?.addressline1 || '',
      addressLine2: companyDetail.addressline2 || companyDetail.address?.addressline2 || '',
      city: companyDetail.address?.city || (companyDetail as any).city || '',
      country: companyDetail.address?.country || (companyDetail as any).country || '',
      phone: (companyDetail.phone || companyDetail.address?.phone)
        ? `Phone: ${companyDetail.phone || companyDetail.address?.phone}`
        : '',
      email: (companyDetail.email || companyDetail.address?.email)
        ? `Email: ${companyDetail.email || companyDetail.address?.email}`
        : '',
      taxInfo: companyDetail.taxType && companyDetail.taxNumber
        ? `${companyDetail.taxType}: ${companyDetail.taxNumber}`
        : '',
    })
    setMeta(prev => ({ ...prev, currency: companyDetail.currencyType || prev.currency }))
    setCompanyMode("display")
    setIsInitialLoading(false)
  }, [companyDetail])

  // Populate bank fields from fetchBankList result.
  // Guard: only apply when at least one bank belongs to the currently selected company,
  // preventing stale bank data from other pages bleeding in.
  useEffect(() => {
    if (!banks || banks.length === 0) return
    const relevantBanks = selectedCompanyId
      ? banks.filter(b => !b.companyId || String(b.companyId) === selectedCompanyId)
      : banks
    if (relevantBanks.length === 0) return
    const bd = relevantBanks[0]
    setBank({
      accountName: bd.accountName || '',
      accountNumber: bd.accountNumber ? `A/c ${bd.accountNumber}` : '',
      bankName: bd.name || '',
      branch: bd.branch || '',
      ifsc: bd.ifscCode ? `IFSC: ${bd.ifscCode}` : '',
      swift: bd.swiftCode ? `Swift: ${bd.swiftCode}` : '',
    })
  }, [banks, selectedCompanyId])

  // Populate client when customerDetail matches the selected customer
  useEffect(() => {
    if (!customerDetail) return
    if (selectedCustomerId && customerDetail.id !== selectedCustomerId) return

    const primaryContact = customerDetail.contacts?.find((c: any) => c.isPrimary) || customerDetail.contacts?.[0]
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

    setCustomerMode("display")
  }, [customerDetail])

  // Populate project name when projectDetail matches the selected project
  useEffect(() => {
    if (!projectDetail || projectDetail.id !== selectedProjectId) return
    setMeta(prev => ({ ...prev, projectName: projectDetail.projectTitle || '' }))
    setProjectMode("display")
  }, [projectDetail])

  // Populate invoice number once fetched
  useEffect(() => {
    if (nextInvoiceId) setMeta(prev => ({ ...prev, invoiceNo: nextInvoiceId }))
  }, [nextInvoiceId])

  // Detect if the bank section overflows the last page's A4 boundary.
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
    if (!meta.issueDate) { toast.error('Invoice date is required.'); return }
    if (!meta.dueDate) { toast.error('Invoice due date is required.'); return }
    if (items.every(i => !i.description)) { toast.error('Add at least one line item.'); return }
    const toISO = (d: string) => d ? new Date(d).toISOString().replace(/\.\d{3}Z$/, 'Z').replace(/T\d{2}:\d{2}:\d{2}Z$/, 'T00:00:00Z') : d
    const payload = {
      projectId: selectedProjectId ?? navState?.projectId,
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

  const clearProject = () => {
    setMeta(prev => ({ ...prev, projectName: '', invoiceNo: '' }))
    setMarkedIds(new Set())
    setSelectedProjectId(null)
    setProjectMode('dropdown')
    dispatch(clearHistoryEntries())
  }

  const clearCustomer = () => {
    setClient({ name: '', address: '', phone: '', attn: '' })
    setSelectedCustomerId(null)
    setCustomerMode('dropdown')
    clearProject()
  }

  const clearCompany = () => {
    setSender({ companyName: '', legalName: '', addressLine1: '', addressLine2: '', city: '', country: '', phone: '', email: '', taxInfo: '' })
    setBank({ accountName: '', accountNumber: '', bankName: '', branch: '', ifsc: '', swift: '' })
    setSelectedCompanyId('')
    setCompanyMode('dropdown')
  }

  const uniqueCompanies: any[] = Array.from(
    new Map(
      companies.filter((co: any) => co.name)
        .map((co: any) => [co.name.toLowerCase(), co])
    ).values()
  )

  const uniqueCustomers: any[] = Array.from(
    new Map(
      customers.filter((cu: any) => cu.orgName || cu.name)
        .map((cu: any) => [(cu.orgName || cu.name).toLowerCase(), cu])
    ).values()
  )

  // Projects already filtered by customer_id from the API
  const uniqueProjects: any[] = Array.from(
    new Map(
      projects.filter((p: any) => p.projectTitle)
        .map((p: any) => [String(p.id), p])
    ).values()
  )

  const inputBase = "w-full bg-transparent outline-none border-none p-0 text-slate-900 placeholder-slate-400 focus:bg-gray-100 rounded-sm transition-colors"

  const sidebarShell = (content: React.ReactNode) => (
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
        {content}
      </SidebarInset>
    </SidebarProvider>
  )

  if (isInitialLoading && projectLoadingDetail) {
    return sidebarShell(
      <div className="flex flex-1 items-center justify-center min-h-[80vh]">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    )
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
        <div className="text-xs italic font-bold">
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

  return sidebarShell(
    <main className="py-10 flex flex-col items-center font-sans overflow-y-auto pb-32 bg-[#e8e8e8]">

      {/* ── PAGE 1 ── */}
      <div ref={pages.length === 1 ? lastPageRef : undefined} className={`${PAPER} min-h-[297mm] flex flex-col relative`}>

        {pages.length > 1 && (
          <div className="absolute top-3 right-5 text-[10px] uppercase tracking-[0.2em] text-slate-400 font-semibold">
            Page 1 / {pages.length}
          </div>
        )}

        {/* HEADER: Sender + Logo */}
        <div className="flex justify-between items-start mb-6">
          <div className="w-1/2 space-y-0.5">

            {/* Company: display mode = editable input + clear btn; dropdown mode = searchable picker */}
            {companyMode === "display" ? (
              <div className="flex items-center gap-1 group">
                <input
                  className={`${inputBase} font-bold text-base`}
                  value={sender.companyName}
                  onChange={e => setSender({ ...sender, companyName: e.target.value })}
                  placeholder="Company Name"
                />
                <button
                  onClick={clearCompany}
                  title="Clear company"
                  className="shrink-0 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ) : (
              <Popover open={companyOpen} onOpenChange={setCompanyOpen}>
                <PopoverTrigger asChild>
                  <button className="w-full flex items-center justify-between text-left bg-transparent outline-none border-none p-0 hover:bg-gray-100 rounded-sm transition-colors">
                    <span className="text-slate-400 font-normal text-sm">Select company...</span>
                    <ChevronsUpDown size={13} className="text-slate-400 shrink-0 ml-1" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-72 p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Search company..." />
                    <CommandList>
                      <CommandEmpty>No company found.</CommandEmpty>
                      <CommandGroup>
                        {uniqueCompanies.map((co: any) => (
                          <CommandItem
                            key={co.id}
                            value={co.name}
                            onPointerDown={(e) => { e.preventDefault(); e.stopPropagation() }}
                            onSelect={() => {
                              setSelectedCompanyId(String(co.id))
                              dispatch(fetchCompanyDetail(String(co.id)))
                              dispatch(fetchBankList({ filters: [{ id: "companyId", value: String(co.id) }] }))
                              setCompanyOpen(false)
                            }}
                            className="flex items-center px-2 py-1.5 cursor-pointer opacity-100! pointer-events-auto! aria-selected:bg-slate-100 data-disabled:opacity-100 data-disabled:pointer-events-auto"
                          >
                            <Check size={13} className={cn("mr-2 shrink-0", selectedCompanyId === String(co.id) ? "opacity-100" : "opacity-0")} />
                            {co.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            )}

            <div className="text-xs space-y-0.5">
              {sender.legalName && (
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

              {/* Customer: display mode = editable input + clear btn; dropdown mode = searchable picker */}
              {customerMode === "display" ? (
                <div className="flex items-center gap-1 group mb-1">
                  <input
                    className={`${inputBase} font-bold`}
                    value={client.name}
                    onChange={e => setClient({ ...client, name: e.target.value })}
                    placeholder="Client / Customer Name"
                  />
                  <button
                    onClick={clearCustomer}
                    title="Clear customer"
                    className="shrink-0 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ) : (
                <Popover open={customerOpen} onOpenChange={setCustomerOpen}>
                  <PopoverTrigger asChild>
                    <button className="w-full flex items-center justify-between font-bold text-left bg-transparent outline-none border-none p-0 hover:bg-gray-100 rounded-sm transition-colors text-sm mb-1">
                      <span className="text-slate-400 font-normal">Select customer...</span>
                      <ChevronsUpDown size={13} className="text-slate-400 shrink-0 ml-1" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-72 p-0" align="start">
                    <Command>
                      <CommandInput placeholder="Search customer..." />
                      <CommandList>
                        <CommandEmpty>No customer found.</CommandEmpty>
                        <CommandGroup>
                          {uniqueCustomers.map((cu: any) => (
                            <CommandItem
                              key={cu.id}
                              value={cu.orgName || cu.name}
                              onPointerDown={(e) => { e.preventDefault(); e.stopPropagation() }}
                              onSelect={() => {
                                setSelectedCustomerId(Number(cu.id))
                                dispatch(fetchCustomerById(Number(cu.id)))
                                setCustomerOpen(false)
                              }}
                              className="flex items-center px-2 py-1.5 cursor-pointer opacity-100! pointer-events-auto! aria-selected:bg-slate-100 data-disabled:opacity-100 data-disabled:pointer-events-auto"
                            >
                              <Check size={13} className={cn("mr-2 shrink-0", selectedCustomerId === cu.id ? "opacity-100" : "opacity-0")} />
                              {cu.orgName || cu.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              )}

              <textarea rows={3} className={`${inputBase} resize-none overflow-hidden`} value={client.address} onChange={e => setClient({ ...client, address: e.target.value })} placeholder="Client Address" />
              <input className={inputBase} value={client.phone} onChange={e => setClient({ ...client, phone: e.target.value })} placeholder="Phone" />
            </div>

            <div className="w-1/2 p-2 grid grid-cols-[120px_1fr] gap-x-2 gap-y-1 content-start text-xs">
              <span>Invoice Date :</span>
              <input type="date" className={`${inputBase} text-right${attempted && !meta.issueDate ? ' border border-red-500 rounded' : ''}`} value={meta.issueDate} onChange={e => setMeta({ ...meta, issueDate: e.target.value })} />

              <span className="whitespace-nowrap">Invoice Due date :</span>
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
              <input
                className={`${inputBase} font-bold`}
                value={client.attn}
                onChange={e => setClient({ ...client, attn: e.target.value })}
                placeholder="Attn: Contact Name | Role"
              />
            </div>
            <div className="w-1/2 p-2 font-bold flex items-start gap-2">
              <span className="whitespace-nowrap">Project Name:</span>
              {projectMode === "display" ? (
                <div className="flex items-center gap-1 group flex-1 min-w-0">
                  <input
                    className={`${inputBase} font-bold`}
                    value={meta.projectName}
                    onChange={e => setMeta({ ...meta, projectName: e.target.value })}
                    placeholder="Project Name"
                  />
                  <button
                    onClick={clearProject}
                    title="Clear project"
                    className="shrink-0 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ) : (
                <Popover open={projectOpen} onOpenChange={setProjectOpen}>
                  <PopoverTrigger asChild>
                    <button className="flex-1 flex items-center justify-between text-left bg-transparent outline-none border-none p-0 hover:bg-gray-100 rounded-sm transition-colors min-w-0">
                      <span className={`truncate text-sm font-normal ${selectedCustomerId ? 'text-slate-400' : 'text-slate-300'}`}>
                        {selectedCustomerId ? 'Select project...' : 'Select customer first'}
                      </span>
                      <ChevronsUpDown size={13} className="text-slate-400 shrink-0 ml-1" />
                    </button>
                  </PopoverTrigger>
                  {selectedCustomerId && (
                    <PopoverContent className="w-72 p-0" align="start">
                      <Command>
                        <CommandInput placeholder="Search project..." />
                        <CommandList>
                          <CommandEmpty>No projects found.</CommandEmpty>
                          <CommandGroup>
                            {uniqueProjects.map((p: any) => (
                              <CommandItem
                                key={p.id}
                                value={p.projectTitle}
                                onPointerDown={(e) => { e.preventDefault(); e.stopPropagation() }}
                                onSelect={() => {
                                  setSelectedProjectId(Number(p.id))
                                  dispatch(fetchProjectDetail({ id: Number(p.id) }))
                                  dispatch(fetchScopeSubtaskHistory(Number(p.id)))
                                  dispatch(fetchNextInvoiceId(Number(p.id)))
                                  setProjectOpen(false)
                                }}
                                className="flex items-center px-2 py-1.5 cursor-pointer opacity-100! pointer-events-auto! aria-selected:bg-slate-100 data-disabled:opacity-100 data-disabled:pointer-events-auto"
                              >
                                <Check size={13} className={cn("mr-2 shrink-0", selectedProjectId === Number(p.id) ? "opacity-100" : "opacity-0")} />
                                {p.projectTitle}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  )}
                </Popover>
              )}
            </div>
          </div>

          {/* ROW 3: Column Headers */}
          <div className="flex border-b border-black font-bold text-xs">
            <div className="w-[60%] border-r border-black p-2">Description</div>
            <div className="w-[20%] border-r border-black p-2 text-center">SAC</div>
            <div className="w-[20%] p-2 text-right">Amount ({meta.currency})</div>
          </div>

          {/* ROW 4: Line Items — only the items that fit on page 1 */}
          <ItemColumns pageItems={pages[0]} showAdd={pages.length === 1} />

          {pages.length === 1 && (
            <div className="flex border-t border-black">
              <div className="w-[60%] border-r border-black p-2 flex items-center justify-end font-bold">Total</div>
              <div className="w-[20%] border-r border-black p-2" />
              <div className="w-[20%] p-2 text-right font-bold">
                {sym} {total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
          )}
        </div>

        {pages.length === 1 && (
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

        {pages.length > 1 && (
          <div className="mt-auto pt-6 text-center text-[10px] uppercase tracking-[0.25em] text-slate-400 font-semibold">
            Continued on next page →
          </div>
        )}
      </div>

      {/* ── Continuation pages 2..N ── */}
      {pages.slice(1).map((pageItems, idx) => {
        const pageIdx = idx + 1
        const isLast = pageIdx === pages.length - 1
        return (
          <React.Fragment key={pageIdx}>
            <div className="h-8 w-full bg-[#e8e8e8] shrink-0" />
            <div ref={isLast ? lastPageRef : undefined} className={`${PAPER} min-h-[297mm] flex flex-col relative`}>
              <div className="absolute top-3 right-5 text-[10px] uppercase tracking-[0.2em] text-slate-400 font-semibold">
                Page {pageIdx + 1} / {pages.length}
              </div>

              <div className="border border-black">
                <div className="flex items-center justify-between border-b border-black px-3 py-2 bg-slate-50 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-700">{sender.companyName || 'Invoice'}</span>
                    <span className="text-slate-300">|</span>
                    <span className="text-slate-500">Invoice No.</span>
                    <span className="font-bold text-black">{meta.invoiceNo || '—'}</span>
                  </div>
                  <span className="italic text-slate-400">continued from page {pageIdx}</span>
                </div>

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

              {isLast ? (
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
              ) : (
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

      {/* CALCULATION TABLE */}
      <div className="w-[210mm] mt-2">
        <div className="flex items-center gap-3 mb-1 px-1">
          <div className="flex-1 h-px bg-slate-300" />
          <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Price Breakdown & Calculations</span>
          <div className="flex-1 h-px bg-slate-300" />
        </div>
        <MonthlyInvoiceCalculation
          key={selectedProjectId ?? 'empty'}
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
  )
}

export default InvoiceDirectCreatePage
