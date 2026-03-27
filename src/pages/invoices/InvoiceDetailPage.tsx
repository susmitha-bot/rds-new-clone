"use client"

import React, { useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { ArrowLeft } from "lucide-react"

// Sidebar & UI Components from your shared files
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

// --- Mock Data ---
// Removed static mockTransactions in favor of dynamic generation based on invoice.

const mockInvoices = [
  { id: "INV-001", client: "Kapitol Group", project: "MLC Sports Precinct", claimedAmount: 12500, deductionAmount: 0, deductionPercent: 0, receivedAmount: 12500, currency: "AUD", issuedDate: "2024-01-10", dueDate: "2024-02-10", status: "Paid" },
  { id: "INV-002", client: "Multiplex", project: "Western Sydney Airport", claimedAmount: 45000, deductionAmount: 4500, deductionPercent: 10, receivedAmount: 0, currency: "AUD", issuedDate: "2023-12-01", dueDate: "2024-01-01", status: "Overdue" },
  { id: "INV-003", client: "ALEC", project: "One Za'abeel", claimedAmount: 32000, deductionAmount: 3200, deductionPercent: 10, receivedAmount: 15000, currency: "AED", issuedDate: "2024-01-15", dueDate: "2024-02-15", status: "Issued" },
  { id: "INV-004", client: "Emaar Properties", project: "Dubai Hills Estate", claimedAmount: 85000, deductionAmount: 5000, deductionPercent: 5.8, receivedAmount: 0, currency: "AED", issuedDate: "2024-02-01", dueDate: "2024-03-01", status: "Pending" },
  { id: "INV-005", client: "Lendlease", project: "Melbourne Quarter", claimedAmount: 112000, deductionAmount: 0, deductionPercent: 0, receivedAmount: 50000, currency: "AUD", issuedDate: "2024-01-20", dueDate: "2024-02-20", status: "Partially Paid" },
  { id: "INV-006", client: "DLF Limited", project: "Cyber City Gurugram", claimedAmount: 250000, deductionAmount: 25000, deductionPercent: 10, receivedAmount: 0, currency: "INR", issuedDate: "2023-11-15", dueDate: "2023-12-15", status: "Rejected" },
]

export default function InvoiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const invoice = mockInvoices.find(inv => inv.id === id) || mockInvoices[0]

  // Generate transactions dynamically based on the invoice's received amount
  const [transactions] = useState(() => {
    if (invoice.receivedAmount <= 0) return [];

    // For INV-005, show multiple transactions for the partial payment
    if (invoice.id === "INV-005") {
      return [
        {
          transactionId: `TXN-982375-01`,
          paymentDate: "2024-02-10",
          amount: 25000,
          currency: invoice.currency,
          bank: "ANZ Bank",
          accountNumber: "**** **** **** 4455",
        },
        {
          transactionId: `TXN-982375-02`,
          paymentDate: "2024-02-18",
          amount: 25000,
          currency: invoice.currency,
          bank: "ANZ Bank",
          accountNumber: "**** **** **** 4455",
        }
      ]
    }

    return [{
      transactionId: `TXN-982374-${invoice.id.split('-')[1] || '01'}`,
      paymentDate: invoice.dueDate,
      amount: invoice.receivedAmount,
      currency: invoice.currency,
      bank: invoice.currency === 'AUD' ? "Commonwealth Bank" : invoice.currency === 'AED' ? "Emirates NBD" : "JP Morgan",
      accountNumber: "**** **** **** 1234",
    }]
  })

  const fmtCurrency = (val: number, currency = "AED") => {
    const locale = currency === 'AUD' ? 'en-AU' : currency === 'INR' ? 'en-IN' : currency === 'USD' ? 'en-US' : 'en-AE';
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency,
      maximumFractionDigits: 0,
    }).format(val).replace('A$', '$')
  }
  const netReceivable = invoice.claimedAmount - invoice.deductionAmount
  const outstanding = Math.max(netReceivable - invoice.receivedAmount, 0)

  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset>
        {/* Header matching CreateInvoice.tsx shell */}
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
                Invoice Details {id ? `- ${id}` : ""}
              </h1>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="p-6 bg-slate-50/50 min-h-[calc(100vh-48px)] space-y-6">

          {/* Main Details Section */}
          <div className="bg-white border text-sm border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight border-b pb-4">Main Details</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase text-slate-500">Invoice ID</p>
                <p className="font-bold text-slate-900">{invoice.id}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase text-slate-500">Project / Client</p>
                <p className="font-bold text-slate-900 line-clamp-1" title={invoice.client}>{invoice.client}</p>
                <p className="text-xs text-slate-500 font-medium line-clamp-1" title={invoice.project}>{invoice.project}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase text-slate-500">Status</p>
                <div className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold border uppercase tracking-wide w-fit ${invoice.status === 'Paid' ? 'bg-emerald-50/50 text-emerald-500 border-emerald-200'
                  : invoice.status === 'Partially Paid' ? 'bg-blue-50/50 text-blue-600/60 border-blue-200'
                    : invoice.status === 'Overdue' ? 'bg-rose-50/50 text-rose-500/70 border-rose-200'
                      : invoice.status === 'Rejected' ? 'bg-rose-50/50 text-rose-700/70 border-rose-300'
                        : 'bg-slate-50/60 text-slate-500 border-slate-200'
                  }`}>
                  {invoice.status}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase text-slate-500">Dates</p>
                <p className="text-xs text-slate-600 font-medium">Issued: {invoice.issuedDate}</p>
                <p className="text-xs text-slate-600 font-medium">Due: {invoice.dueDate}</p>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase text-slate-500">Total Claimed Amount</p>
                <p className="font-bold text-slate-900">{fmtCurrency(invoice.claimedAmount, invoice.currency)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase text-slate-500">Total Deduction</p>
                <p className="font-semibold text-slate-600">
                  {invoice.deductionAmount > 0 ? `${fmtCurrency(invoice.deductionAmount, invoice.currency)} (${invoice.deductionPercent}%)` : "—"}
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
                {transactions.length > 0 ? (
                  transactions.map((txn, idx) => (
                    <TableRow key={idx} className="hover:bg-slate-50/50 transition-colors">
                      <TableCell className="font-bold text-xs text-slate-900">
                        {txn.transactionId}
                      </TableCell>
                      <TableCell className="text-xs text-slate-600 font-medium">
                        {txn.paymentDate}
                      </TableCell>
                      <TableCell className="text-xs font-bold text-slate-900">
                        {fmtCurrency(txn.amount, txn.currency)}
                      </TableCell>
                      <TableCell className="text-xs text-slate-700">
                        {txn.bank}
                      </TableCell>
                      <TableCell className="text-xs text-slate-500 font-mono">
                        {txn.accountNumber}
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
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
