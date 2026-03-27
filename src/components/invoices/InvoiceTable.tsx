"use client"

import { useState, useRef, useEffect } from "react"
import { Download, FileDown, Edit2, Check, Filter, MoreVertical } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"


// --- Types ---

type InvoiceStatus =
  | "Paid"
  | "Pending"
  | "Overdue"
  | "Approved"
  | "Partially Paid"

interface Invoice {
  id: string
  invoiceNo: string
  claimPeriod: string
  invoiceDate: string
  dueDate: string
  claimedAmount: number
  receivedAmount: number
  deductionAmount: number
  deductionPercentAtCreation: number
}

// --- Data ---

const invoicesData: Invoice[] = [
  {
    id: "1",
    invoiceNo: "INV-2024-003",
    claimPeriod: "Project Start",
    invoiceDate: "2024-04-01",
    dueDate: "2024-04-10",
    claimedAmount: 150000,
    receivedAmount: 150000,
    deductionAmount: 0,
    deductionPercentAtCreation: 0,
  },
  {
    id: "2",
    invoiceNo: "INV-2024-002",
    claimPeriod: "Jun 2024",
    invoiceDate: "2024-06-02",
    dueDate: "2024-06-25",
    claimedAmount: 80000,
    receivedAmount: 40000,
    deductionAmount: 20000,
    deductionPercentAtCreation: 25,
  },
  {
    id: "3",
    invoiceNo: "INV-2024-001",
    claimPeriod: "May 2024",
    invoiceDate: "2024-05-01",
    dueDate: "2024-05-20",
    claimedAmount: 125000,
    receivedAmount: 75000,
    deductionAmount: 50000,
    deductionPercentAtCreation: 40,
  },
  {
    id: "4",
    invoiceNo: "INV-2024-004",
    claimPeriod: "Jul 2024",
    invoiceDate: "2024-07-01",
    dueDate: "2026-12-31",
    claimedAmount: 90000,
    receivedAmount: 0,
    deductionAmount: 9000,
    deductionPercentAtCreation: 10,
  },
  {
    id: "5",
    invoiceNo: "INV-2024-005",
    claimPeriod: "Aug 2024",
    invoiceDate: "2024-08-01",
    dueDate: "2024-08-15",
    claimedAmount: 110000,
    receivedAmount: 0,
    deductionAmount: 11000,
    deductionPercentAtCreation: 10,
  },
]

// --- Utilities ---

const fmt = (val: number) =>
  new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    maximumFractionDigits: 0,
  }).format(val)

const getStatus = (invoice: Invoice): InvoiceStatus => {
  const outstanding =
    invoice.claimedAmount - invoice.receivedAmount - invoice.deductionAmount

  const today = new Date()
  const due = new Date(invoice.dueDate)

  if (outstanding === 0) return "Paid"
  if (invoice.receivedAmount > 0 && outstanding > 0) return "Partially Paid"
  if (today > due) return "Overdue"
  return "Pending"
}

// --- Components ---

const StatusBadge = ({ status }: { status: InvoiceStatus }) => {
  const styles: Record<InvoiceStatus, string> = {
    Paid: "bg-emerald-50 text-emerald-500 font-medium border-emerald-200 rounded-xl",
    "Partially Paid": "bg-blue-50 text-blue-500 font-medium border-blue-200 rounded-xl",
    Pending: "bg-blue-50 text-blue-500 border-blue-200 font-medium rounded-xl",
    Overdue: "bg-rose-50 text-rose-500 border-rose-200 font-medium rounded-xl",
    Approved: "bg-blue-50 text-blue-500 border-blue-200 font-medium rounded-xl",
  }

  return (
    <div
      className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold border uppercase tracking-wide ${styles[status]}`}
    >
      {status}
    </div>
  )
}

export default function GrayscaleInvoiceTable() {
  const navigate = useNavigate()
  const [advanceAmount, setAdvanceAmount] = useState<number>(150000)
  const [currentDeductionPercent, setCurrentDeductionPercent] = useState<number>(10)
  const [editing, setEditing] = useState(false)

  // Filter State
  const [selectedStatuses, setSelectedStatuses] = useState<InvoiceStatus[]>([])
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false) // State for the More menu
  const filterRef = useRef<HTMLDivElement>(null)

  // Close filter on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Filter Logic
  const toggleStatus = (status: InvoiceStatus) => {
    setSelectedStatuses((prev) =>
      prev.includes(status)
        ? prev.filter((s) => s !== status)
        : [...prev, status]
    )
  }

  const filteredData = invoicesData.filter((inv) => {
    if (selectedStatuses.length === 0) return true
    return selectedStatuses.includes(getStatus(inv))
  })

  // Totals Calculations
  const totalRecovered = invoicesData.reduce(
    (sum, inv) => sum + inv.deductionAmount,
    0
  )

  const advanceRemaining = Math.max(advanceAmount - totalRecovered, 0)

  const totalReceived = invoicesData.reduce(
    (sum, inv) => sum + inv.receivedAmount,
    0
  )

  const totalOutstanding = invoicesData.reduce((sum, inv) => {
    const netReceivable = inv.claimedAmount - inv.deductionAmount
    const outstanding = Math.max(netReceivable - inv.receivedAmount, 0)
    return sum + outstanding
  }, 0)

  const availableStatuses: InvoiceStatus[] = [
    "Paid",
    "Partially Paid",
    "Pending",
    "Overdue",
  ]

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 uppercase tracking-tight">
            Invoices & Claims
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
            Project Billing Ledger
          </p>
        </div>
        <div>
          {
            editing ? (
              <Button size={'sm'} onClick={() => setEditing(false)}>
                Save
              </Button>
            ) : (

              <Popover open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:bg-slate-100 rounded-full">
                    <MoreVertical size={18} />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-44 p-1">
                  <button
                    onClick={() => {
                      setEditing(true)
                      setIsMenuOpen(false)
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-md transition-colors"
                  >
                    <Edit2 size={14} className="text-slate-400" />
                    Edit Advance
                  </button>
                </PopoverContent>
              </Popover>
            )
          }
        </div>
      </div>

      {/* Controls Bar */}
      <div className="px-6 pb-4 border-b border-slate-100 flex flex-col lg:flex-row justify-between gap-6 lg:items-center">

        {/* Left Side Buttons */}
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded text-[11px] font-bold hover:bg-slate-50 transition-colors shadow-sm">
            <FileDown size={14} />
            Download All
          </button>

          {/* Filter Popover */}
          <div className="relative" ref={filterRef}>
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center justify-center h-[30px] w-[30px] rounded border transition-all ${isFilterOpen || selectedStatuses.length > 0
                ? "bg-slate-100 border-slate-300 text-slate-900"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
            >
              <Filter size={14} />
            </button>

            {/* Popover Content */}
            {isFilterOpen && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-slate-200 rounded-lg shadow-xl z-50 p-2 animate-in fade-in zoom-in-95 duration-200">
                <div className="px-2 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Filter by Status
                </div>
                <div className="space-y-1">
                  {availableStatuses.map((status) => (
                    <div
                      key={status}
                      onClick={() => toggleStatus(status)}
                      className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded cursor-pointer group"
                    >
                      <div
                        className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${selectedStatuses.includes(status)
                          ? "bg-slate-900 border-slate-900"
                          : "border-slate-300 group-hover:border-slate-400"
                          }`}
                      >
                        {selectedStatuses.includes(status) && (
                          <Check size={10} className="text-white" />
                        )}
                      </div>
                      <span className="text-xs font-medium text-slate-700">
                        {status}
                      </span>
                    </div>
                  ))}
                </div>
                {selectedStatuses.length > 0 && (
                  <button
                    onClick={() => {
                      setSelectedStatuses([])
                      setIsFilterOpen(false)
                    }}
                    className="w-full mt-2 pt-2 border-t border-slate-100 text-[10px] text-slate-500 hover:text-slate-900 text-center font-medium"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Side Inputs */}
        <div className="flex flex-col sm:flex-row gap-6 sm:gap-12 w-full lg:w-auto">
          <div className="flex gap-12 justify-between sm:justify-end w-full">
            <div className="text-right">
              <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest">
                Project Advance
              </p>
              {editing ? (
                <input
                  type="number"
                  autoFocus
                  value={advanceAmount}
                  onChange={(e) => setAdvanceAmount(Number(e.target.value))}
                  className="text-sm font-bold border border-slate-200 px-2 py-1 rounded w-32 focus:outline-none focus:border-slate-400"
                />
              ) : (
                <p className="text-sm font-black text-slate-900">
                  {fmt(advanceAmount)}
                </p>
              )}
            </div>

            <div className="text-right">
              <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest">
                Current Deduction %
              </p>
              {editing ? (
                <input
                  type="number"
                  value={currentDeductionPercent}
                  onChange={(e) =>
                    setCurrentDeductionPercent(Number(e.target.value))
                  }
                  className="text-sm font-bold border border-slate-200 px-2 py-1 rounded w-20 focus:outline-none focus:border-slate-400"
                />
              ) : (
                <p className="text-sm font-black text-slate-900">
                  {currentDeductionPercent}%
                </p>
              )}
              <p className="text-[9px] text-slate-400 mt-1">
                Applies to new invoices
              </p>
            </div>
          </div>


        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto min-h-[300px]">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-500 tracking-widest">
              <th className="px-6 py-4">Invoice</th>
              <th className="px-4 py-4 text-center">Status</th>
              <th className="px-4 py-4">Claimed</th>
              <th className="px-4 py-4">Deduction</th>
              <th className="px-4 py-4">Net Receivable</th>
              <th className="px-4 py-4">Received</th>
              <th className="px-4 py-4">Outstanding</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filteredData.length > 0 ? (
              filteredData.map((inv) => {
                const netReceivable = inv.claimedAmount - inv.deductionAmount
                const outstanding = Math.max(netReceivable - inv.receivedAmount, 0)
                const status = getStatus(inv)

                return (
                  <tr
                    key={inv.id}
                    className="hover:bg-slate-50/50 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span
                          className="text-xs font-bold text-slate-900 cursor-pointer hover:text-teal-600 hover:underline"
                          onClick={() => navigate(`/invoice/${inv.id}`)}
                        >
                          {inv.invoiceNo}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {inv.claimPeriod}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Due: {inv.dueDate}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-center">
                      <StatusBadge status={status} />
                    </td>

                    <td className="px-4 py-4 text-xs font-bold text-slate-900">
                      {fmt(inv.claimedAmount)}
                    </td>

                    <td className="px-4 py-4 text-xs font-semibold text-slate-600">
                      {inv.deductionAmount > 0
                        ? `${fmt(inv.deductionAmount)} (${inv.deductionPercentAtCreation}%)`
                        : "—"}
                    </td>

                    <td className="px-4 py-4 text-xs font-bold text-slate-900">
                      {fmt(netReceivable)}
                    </td>

                    <td className="px-4 py-4 text-xs font-semibold text-slate-600">
                      {fmt(inv.receivedAmount)}
                    </td>

                    <td className="px-4 py-4 text-xs font-black text-slate-900 underline decoration-slate-200">
                      {fmt(outstanding)}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button className="p-2 hover:bg-slate-900 hover:text-white rounded transition-all text-slate-400 ">
                        <Download size={14} />
                      </button>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Filter size={24} className="opacity-20" />
                    <p className="text-xs font-medium">No invoices match the selected filter.</p>
                    <button
                      onClick={() => setSelectedStatuses([])}
                      className="text-[10px] text-blue-500 hover:underline mt-1"
                    >
                      Clear Filters
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Totals */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-wrap gap-8 sm:gap-10">
          <div>
            <p className="text-[9px] uppercase font-black text-slate-400 tracking-widest">
              Total Received
            </p>
            <p className="text-sm font-black text-slate-900">
              {fmt(totalReceived)}
            </p>
          </div>

          <div>
            <p className="text-[9px] uppercase font-black text-slate-400 tracking-widest">
              Total Outstanding
            </p>
            <p className="text-sm font-black text-slate-900 underline decoration-slate-200">
              {fmt(totalOutstanding)}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest">
              Remaining Advance
            </p>
            <p className="text-sm font-black text-slate-900 underline decoration-slate-200">
              {fmt(advanceRemaining)}
            </p>
          </div>
        </div>

        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest hidden sm:block">
          End of Report
        </div>
      </div>
    </div>
  )
}
