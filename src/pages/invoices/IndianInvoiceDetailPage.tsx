import React, { useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { ArrowLeft, Loader2 } from "lucide-react"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchIndianInvoiceDetail } from "@/store/slices/invoiceSlice"

const fmtDate = (d: any) => {
  if (!d) return ''
  if (d instanceof Date) return d.toISOString().split('T')[0]
  const s = typeof d === 'object' ? '' : String(d)
  return s.split('T')[0]
}

const fmtCurrency = (val: number, currency = "INR") => {
  const locale = currency === 'AUD' ? 'en-AU' : currency === 'USD' ? 'en-US' : currency === 'AED' ? 'en-AE' : 'en-IN'
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(val).replace('A$', '$')
}

const str = (v: any, ...fallbacks: any[]): string => {
  for (const candidate of [v, ...fallbacks]) {
    if (candidate === null || candidate === undefined) continue
    if (typeof candidate === 'object') continue
    return String(candidate)
  }
  for (const candidate of [v, ...fallbacks]) {
    if (candidate && typeof candidate === 'object') {
      const pick = candidate.orgName ?? candidate.name ?? candidate.title ?? candidate.projectTitle ?? candidate.label
      if (pick !== undefined) return String(pick)
    }
  }
  return ''
}

const normalizeInvoice = (inv: any) => {
  const txns = inv.transactions ?? inv.payments ?? inv.payment_history
  return {
    id: str(inv.id, inv.invoice_id, inv.invoiceId),
    client: str(inv.client, inv.clientName, inv.client_name, inv.customer_name, inv.customerName, inv.customer),
    project: str(inv.project, inv.project_name, inv.projectName, inv.project_title, inv.projectTitle),
    claimedAmount: Number(inv.claimedAmount ?? inv.claimed_amount ?? inv.total ?? inv.amount ?? 0) || 0,
    deductionAmount: Number(inv.deductionAmount ?? inv.deduction_amount ?? 0) || 0,
    deductionPercent: Number(inv.deductionPercent ?? inv.deduction_percent ?? 0) || 0,
    receivedAmount: Number(inv.receivedAmount ?? inv.received_amount ?? 0) || 0,
    currency: str(inv.currency, inv.currencyType) || 'INR',
    issuedDate: fmtDate(inv.issuedDate ?? inv.issued_date ?? inv.issue_date ?? inv.issueDate),
    dueDate: fmtDate(inv.dueDate ?? inv.due_date),
    status: str(inv.status) || 'Issued',
    gstNumber: str(inv.gstNumber, inv.gst_number, inv.gstin),
    panNumber: str(inv.panNumber, inv.pan_number, inv.pan),
    cgst: Number(inv.cgst ?? 0) || 0,
    sgst: Number(inv.sgst ?? 0) || 0,
    igst: Number(inv.igst ?? 0) || 0,
    transactions: Array.isArray(txns) ? txns : [],
  }
}

const statusClass = (status: string) => {
  switch (status) {
    case 'Paid':
    case 'Fully Paid':   return 'bg-emerald-50/50 text-emerald-500 border-emerald-200'
    case 'Partially Paid': return 'bg-blue-50/50 text-blue-600/60 border-blue-200'
    case 'Overdue':      return 'bg-rose-50/50 text-rose-500/70 border-rose-200'
    case 'Rejected':     return 'bg-rose-50/50 text-rose-700/70 border-rose-300'
    default:             return 'bg-slate-50/60 text-slate-500 border-slate-200'
  }
}

export default function IndianInvoiceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const { indianInvoiceDetail: raw, indianInvoiceDetailLoading } = useAppSelector((state) => state.invoice)

  useEffect(() => {
    if (id) dispatch(fetchIndianInvoiceDetail(id))
  }, [dispatch, id])

  const invoice = raw ? normalizeInvoice(raw) : null
  const netReceivable = invoice ? invoice.claimedAmount - invoice.deductionAmount : 0
  const taxTotal = invoice ? invoice.cgst + invoice.sgst + invoice.igst : 0
  const outstanding = invoice ? Math.max(netReceivable - invoice.receivedAmount, 0) : 0

  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <div className="flex w-full items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 h-4" />
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => navigate("/invoices")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <h1 className="text-sm font-semibold text-slate-900">
                Indian Invoice Details {id ? `- ${id}` : ""}
              </h1>
            </div>
          </div>
        </header>

        <main className="p-6 bg-slate-50/50 min-h-[calc(100vh-48px)] space-y-6">
          {indianInvoiceDetailLoading && (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
            </div>
          )}

          {!indianInvoiceDetailLoading && !invoice && (
            <div className="flex flex-col items-center justify-center py-24 text-slate-400 space-y-2">
              <p className="font-bold text-slate-600">Invoice not found</p>
              <p className="text-sm">The invoice <span className="font-mono">{id}</span> could not be loaded.</p>
            </div>
          )}

          {!indianInvoiceDetailLoading && invoice && (
            <>
              {/* Main Details */}
              <div className="bg-white border text-sm border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight border-b pb-4">Main Details</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Invoice ID</p>
                    <p className="font-bold text-slate-900">{invoice.id || id}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Project / Client</p>
                    <p className="font-bold text-slate-900 line-clamp-1" title={invoice.client}>{invoice.client || '—'}</p>
                    <p className="text-xs text-slate-500 font-medium line-clamp-1" title={invoice.project}>{invoice.project || '—'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Status</p>
                    <div className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold border uppercase tracking-wide w-fit ${statusClass(invoice.status)}`}>
                      {invoice.status}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Dates</p>
                    <p className="text-xs text-slate-600 font-medium">Issued: {invoice.issuedDate || '—'}</p>
                    <p className="text-xs text-slate-600 font-medium">Due: {invoice.dueDate || '—'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Total Claimed Amount</p>
                    <p className="font-bold text-slate-900">{fmtCurrency(invoice.claimedAmount, invoice.currency)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Total Deduction</p>
                    <p className="font-semibold text-slate-600">
                      {invoice.deductionAmount > 0
                        ? `${fmtCurrency(invoice.deductionAmount, invoice.currency)} (${invoice.deductionPercent}%)`
                        : "—"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Total Net Receivable</p>
                    <p className="font-bold text-slate-900">{fmtCurrency(netReceivable, invoice.currency)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Total Received</p>
                    <p className="font-semibold text-slate-600">{fmtCurrency(invoice.receivedAmount, invoice.currency)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-slate-500">Total Outstanding</p>
                    <p className="font-black text-rose-600 underline decoration-rose-200">{fmtCurrency(outstanding, invoice.currency)}</p>
                  </div>
                </div>
              </div>

              {/* Tax Details — only shown if any tax field is present */}
              {(invoice.gstNumber || invoice.panNumber || taxTotal > 0) && (
                <div className="bg-white border text-sm border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight border-b pb-4">Tax Details</h2>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
                    {invoice.gstNumber && (
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase text-slate-500">GSTIN</p>
                        <p className="font-mono text-sm font-bold text-slate-900">{invoice.gstNumber}</p>
                      </div>
                    )}
                    {invoice.panNumber && (
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase text-slate-500">PAN</p>
                        <p className="font-mono text-sm font-bold text-slate-900">{invoice.panNumber}</p>
                      </div>
                    )}
                    {invoice.cgst > 0 && (
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase text-slate-500">CGST</p>
                        <p className="font-semibold text-slate-700">{fmtCurrency(invoice.cgst, invoice.currency)}</p>
                      </div>
                    )}
                    {invoice.sgst > 0 && (
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase text-slate-500">SGST</p>
                        <p className="font-semibold text-slate-700">{fmtCurrency(invoice.sgst, invoice.currency)}</p>
                      </div>
                    )}
                    {invoice.igst > 0 && (
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase text-slate-500">IGST</p>
                        <p className="font-semibold text-slate-700">{fmtCurrency(invoice.igst, invoice.currency)}</p>
                      </div>
                    )}
                    {taxTotal > 0 && (
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase text-slate-500">Total Tax</p>
                        <p className="font-black text-slate-900">{fmtCurrency(taxTotal, invoice.currency)}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Transactions */}
              <div>
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">Transactions</h2>
                <p className="text-sm text-slate-500">Payment history for this invoice.</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <Table>
                  <TableHeader className="bg-slate-50/80">
                    <TableRow>
                      <TableHead className="text-[10px] font-bold uppercase text-slate-500">Transaction ID</TableHead>
                      <TableHead className="text-[10px] font-bold uppercase text-slate-500">Payment Date</TableHead>
                      <TableHead className="text-[10px] font-bold uppercase text-slate-500">Amount</TableHead>
                      <TableHead className="text-[10px] font-bold uppercase text-slate-500">Bank</TableHead>
                      <TableHead className="text-[10px] font-bold uppercase text-slate-500">Account Number</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoice.transactions.length > 0 ? (
                      invoice.transactions.map((txn: any, idx: number) => (
                        <TableRow key={txn.transactionId ?? txn.transaction_id ?? txn.txn_id ?? idx} className="hover:bg-slate-50/50 transition-colors">
                          <TableCell className="font-bold text-xs text-slate-900">
                            {txn.transactionId ?? txn.transaction_id ?? txn.txn_id ?? '—'}
                          </TableCell>
                          <TableCell className="text-xs text-slate-600 font-medium">
                            {fmtDate(txn.paymentDate ?? txn.payment_date) || '—'}
                          </TableCell>
                          <TableCell className="text-xs font-bold text-slate-900">
                            {fmtCurrency(Number(txn.amount ?? txn.paymentAmount ?? txn.payment_amount ?? 0), invoice.currency)}
                          </TableCell>
                          <TableCell className="text-xs text-slate-700">
                            {txn.bankName ?? txn.bank_name ?? txn.bank ?? '—'}
                          </TableCell>
                          <TableCell className="text-xs text-slate-500 font-mono">
                            {txn.accountNumber ?? txn.account_number ?? '—'}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-sm text-slate-500">
                          No transactions found for this invoice.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
