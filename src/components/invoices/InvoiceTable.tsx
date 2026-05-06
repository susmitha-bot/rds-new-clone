"use client"

import { useState, useRef, useEffect, useMemo } from "react"
import { Download, Edit2, Check, Filter, MoreVertical, ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchIssuedInvoices, fetchInvoiceDetail } from "@/store/slices/invoiceSlice"
import { updateProjectFinancials } from "@/store/slices/projectSlice"
import { fetchCompanyDetail } from "@/store/slices/companyslice"
import { toast } from "sonner"
import { buildInvoicePdf, downloadBlob } from "@/lib/poToPdf"
import UaeInvoicePreview from "@/components/invoices/UaeInvoicePreview"
import IndiaInvoicePreview from "@/components/invoices/IndiaInvoicePreview"

// --- Types ---

type InvoiceStatus =
  | "Paid"
  | "Issued"
  | "Partially Paid"
  | "Approved"
  | "Overdue"
  | "Pending"

interface Invoice {
  id: string
  projectId: number
  claimedAmount: number
  receivedAmount: number
  deductionAmount: number | null
  deductionPercentage: number | null
  status: string
  issueDate: string
  dueDate: string
  currency?: {
    symbol: string
    code: string
  }
}

interface InvoiceTableProps {
  projectId: string | number
}

// --- Utilities ---

const getStatusLabel = (status: string): InvoiceStatus => {
  if (status === "Paid") return "Paid"
  if (status === "Issued") return "Issued"
  if (status === "Partially Paid") return "Partially Paid"
  return "Pending"
}

// --- Components ---

const StatusBadge = ({ status }: { status: string }) => {
  const label = getStatusLabel(status)
  const styles: Record<InvoiceStatus, string> = {
    Paid: "bg-emerald-50 text-emerald-500 font-medium border-emerald-200 rounded-xl",
    "Partially Paid": "bg-blue-50 text-blue-500 font-medium border-blue-200 rounded-xl",
    Issued: "bg-blue-50 text-blue-500 border-blue-200 font-medium rounded-xl",
    Pending: "bg-slate-50 text-slate-500 border-slate-200 font-medium rounded-xl",
    Overdue: "bg-rose-50 text-rose-500 border-rose-200 font-medium rounded-xl",
    Approved: "bg-teal-50 text-teal-500 border-teal-200 font-medium rounded-xl",
  }

  return (
    <div
      className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold border uppercase tracking-wide ${styles[label] || styles.Pending}`}
    >
      {status}
    </div>
  )
}

export default function GrayscaleInvoiceTable({ projectId }: InvoiceTableProps) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  
  // Redux State
  const { issuedInvoices: rawIssuedInvoices, issuedLoading, issuedMeta, invoiceDetail, invoiceDetailLoading } = useAppSelector((state) => state.invoice)
  const issuedInvoices = rawIssuedInvoices as Invoice[]
  const { project } = useAppSelector((state) => state.project)
  const { companyDetail: modalCompanyDetail } = useAppSelector((s) => s.company)

  // Local State
  const [advanceAmount, setAdvanceAmount] = useState<number>(0)
  const [currentDeductionPercent, setCurrentDeductionPercent] = useState<number>(0)
  const [editing, setEditing] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  // Offscreen download state
  const [pendingDownload, setPendingDownload] = useState<{ id: string; type: "issued" } | null>(null)
  const offscreenInvoiceRef = useRef<HTMLDivElement>(null)
  const [downloadQueue, setDownloadQueue] = useState<string[]>([])
  const [isDownloadingAll, setIsDownloadingAll] = useState(false)

  // Filter & Pagination State
  const [selectedStatus, setSelectedStatus] = useState<string>("")
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const filterRef = useRef<HTMLDivElement>(null)

  // Initialize financial values from project
  useEffect(() => {
    if (project) {
      setAdvanceAmount(project.advanceAmount || 0)
      setCurrentDeductionPercent(project.deductionPercentage || 0)
    }
  }, [project])

  // Fetch Invoices
  useEffect(() => {
    dispatch(fetchIssuedInvoices({ 
      projectId, 
      page: issuedMeta.page, 
      limit: 10,
      status: selectedStatus 
    }))
  }, [dispatch, projectId, issuedMeta.page, selectedStatus])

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

  // Fetch company detail when invoice detail loads (needed for offscreen PDF render)
  useEffect(() => {
    const compId = invoiceDetail?.companyId
    if (compId) dispatch(fetchCompanyDetail(String(compId)))
  }, [invoiceDetail])

  // Offscreen PDF generation — also advances the queue for Download All
  useEffect(() => {
    if (!pendingDownload) return
    if (invoiceDetailLoading) return
    if (!invoiceDetail) { setPendingDownload(null); return }
    const { id } = pendingDownload
    const raf = requestAnimationFrame(() => {
      setTimeout(async () => {
        if (!offscreenInvoiceRef.current) { setPendingDownload(null); return }
        try {
          const blob = await buildInvoicePdf(offscreenInvoiceRef.current)
          const invoiceNo = invoiceDetail?.invoiceNo || invoiceDetail?.invoice_no || id
          downloadBlob(blob, `Invoice-${invoiceNo}.pdf`)
        } catch (err) {
          console.error("Offscreen invoice PDF failed:", err)
          toast.error("Failed to generate PDF. Please try again.")
        } finally {
          setDownloadQueue((prev) => {
            const [next, ...rest] = prev
            if (next) {
              dispatch(fetchInvoiceDetail(next))
              setPendingDownload({ id: next, type: "issued" })
            } else {
              setIsDownloadingAll(false)
              setPendingDownload(null)
            }
            return rest
          })
        }
      }, 400)
    })
    return () => cancelAnimationFrame(raf)
  }, [pendingDownload, invoiceDetailLoading])

  const handleRowDownloadInvoice = (id: string) => {
    dispatch(fetchInvoiceDetail(id))
    setPendingDownload({ id, type: "issued" })
  }

  const handleDownloadAll = () => {
    if (issuedInvoices.length === 0 || isDownloadingAll) return
    const ids = issuedInvoices.map((inv) => String(inv.id))
    const [first, ...rest] = ids
    setDownloadQueue(rest)
    setIsDownloadingAll(true)
    dispatch(fetchInvoiceDetail(first))
    setPendingDownload({ id: first, type: "issued" })
  }

  const handleSaveFinancials = async () => {
    setIsUpdating(true)
    try {
      await dispatch(updateProjectFinancials({
        projectId,
        payload: {
          advanceAmount: advanceAmount,
          deductionPercentage: currentDeductionPercent
        }
      })).unwrap()
      toast.success("Project financials updated successfully")
      setEditing(false)
    } catch (err: any) {
      toast.error(err || "Failed to update financials")
    } finally {
      setIsUpdating(false)
    }
  }

  const fmt = (val: number) => {
    const symbol = issuedInvoices?.[0]?.currency?.symbol || "$"
    return new Intl.NumberFormat("en-AU", {
      style: "currency",
      currency: issuedInvoices?.[0]?.currency?.code || "AUD",
      maximumFractionDigits: 0,
    }).format(val).replace(/^[A-Z$]+/, symbol)
  }

  // Totals Calculations based on all invoices (mocking for now as we don't have all-time totals in meta)
  // In real app, these should come from the project object or a summary API
  const advanceRemaining = useMemo(() => {
    return Math.max(advanceAmount, 0) // Backend handles deduction from advance on payment
  }, [advanceAmount])

  const totalReceived = useMemo(() => {
    return issuedInvoices.reduce((sum, inv) => sum + (inv.receivedAmount || 0), 0)
  }, [issuedInvoices])

  const totalOutstanding = useMemo(() => {
    return issuedInvoices.reduce((sum, inv) => {
      const net = (inv.claimedAmount || 0) - (inv.deductionAmount || 0)
      return sum + Math.max(net - (inv.receivedAmount || 0), 0)
    }, 0)
  }, [issuedInvoices])

  const statuses = ["Issued", "Paid", "Partially Paid"]

  return (
    <>
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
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
          {editing ? (
            <div className="flex gap-2">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => {
                  setEditing(false)
                  if (project) {
                    setAdvanceAmount(project.advanceAmount || 0)
                    setCurrentDeductionPercent(project.deductionPercentage || 0)
                  }
                }}
                disabled={isUpdating}
              >
                Cancel
              </Button>
              <Button size="sm" onClick={handleSaveFinancials} disabled={isUpdating}>
                {isUpdating ? <Loader2 size={14} className="animate-spin mr-1" /> : null}
                Save
              </Button>
            </div>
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
                  Edit Financials
                </button>
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="px-6 pb-4 border-b border-slate-100 flex flex-col lg:flex-row justify-between gap-6 lg:items-center">
        
        {/* Left Side Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadAll}
            disabled={isDownloadingAll || issuedInvoices.length === 0}
            className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded text-[11px] font-bold hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-40"
          >
            {isDownloadingAll
              ? <Loader2 size={14} className="animate-spin" />
              : <Download size={14} />
            }
            {isDownloadingAll ? `Downloading...` : "Download All"}
          </button>

          {/* Filter Popover */}
          <div className="relative" ref={filterRef}>
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center justify-center h-[30px] w-[30px] rounded border transition-all ${isFilterOpen || selectedStatus
                ? "bg-slate-100 border-slate-300 text-slate-900"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
            >
              <Filter size={14} />
            </button>

            {isFilterOpen && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-slate-200 rounded-lg shadow-xl z-50 p-2 animate-in fade-in zoom-in-95 duration-200">
                <div className="px-2 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Filter by Status
                </div>
                <div className="space-y-1">
                  {statuses.map((status) => (
                    <div
                      key={status}
                      onClick={() => {
                        setSelectedStatus(selectedStatus === status ? "" : status)
                        setIsFilterOpen(false)
                      }}
                      className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded cursor-pointer group"
                    >
                      <div
                        className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${selectedStatus === status
                          ? "bg-slate-900 border-slate-900"
                          : "border-slate-300 group-hover:border-slate-400"
                          }`}
                      >
                        {selectedStatus === status && (
                          <Check size={10} className="text-white" />
                        )}
                      </div>
                      <span className="text-xs font-medium text-slate-700">
                        {status}
                      </span>
                    </div>
                  ))}
                </div>
                {selectedStatus && (
                  <button
                    onClick={() => {
                      setSelectedStatus("")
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
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto min-h-[300px] relative">
        {issuedLoading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
            <Loader2 className="animate-spin text-slate-400" size={32} />
          </div>
        )}
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-500 tracking-widest">
              <th className="px-6 py-4">Invoice ID</th>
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
            {issuedInvoices.length > 0 ? (
              issuedInvoices.map((inv) => {
                const netReceivable = (inv.claimedAmount || 0) - (inv.deductionAmount || 0)
                const outstanding = Math.max(netReceivable - (inv.receivedAmount || 0), 0)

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
                          {inv.id}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Issued: {new Date(inv.issueDate).toLocaleDateString()}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          Due: {new Date(inv.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-center">
                      <StatusBadge status={inv.status} />
                    </td>

                    <td className="px-4 py-4 text-xs font-bold text-slate-900">
                      {fmt(inv.claimedAmount)}
                    </td>

                    <td className="px-4 py-4 text-xs font-semibold text-slate-600">
                      {inv.deductionAmount && inv.deductionAmount > 0
                        ? `${fmt(inv.deductionAmount)} (${inv.deductionPercentage}%)`
                        : "N/A"}
                    </td>

                    <td className="px-4 py-4 text-xs font-bold text-slate-900">
                      {fmt(netReceivable)}
                    </td>

                    <td className="px-4 py-4 text-xs font-semibold text-slate-600">
                      {fmt(inv.receivedAmount || 0)}
                    </td>

                    <td className="px-4 py-4 text-xs font-black text-slate-900 underline decoration-slate-200">
                      {fmt(outstanding)}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleRowDownloadInvoice(String(inv.id))}
                        disabled={pendingDownload?.id === String(inv.id)}
                        className="p-2 hover:bg-slate-900 hover:text-white rounded transition-all text-slate-400 disabled:opacity-40"
                      >
                        {pendingDownload?.id === String(inv.id)
                          ? <Loader2 size={14} className="animate-spin" />
                          : <Download size={14} />
                        }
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
                    <p className="text-xs font-medium">No invoices found.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer & Pagination */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-8">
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
            <p className="text-[9px] uppercase font-black text-slate-400 tracking-widest">
              Remaining Advance
            </p>
            <p className="text-sm font-black text-slate-900 underline decoration-slate-200">
              {fmt(advanceRemaining)}
            </p>
          </div>
        </div>

        {/* Pagination Controls */}
        {issuedMeta.total_pages > 1 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => dispatch(fetchIssuedInvoices({ projectId, page: issuedMeta.page - 1, limit: 10, status: selectedStatus }))}
              disabled={issuedMeta.page === 1 || issuedLoading}
              className="p-1.5 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-50 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-[11px] font-bold text-slate-600 px-2">
              Page {issuedMeta.page} of {issuedMeta.total_pages}
            </span>
            <button
              onClick={() => dispatch(fetchIssuedInvoices({ projectId, page: issuedMeta.page + 1, limit: 10, status: selectedStatus }))}
              disabled={issuedMeta.page === issuedMeta.total_pages || issuedLoading}
              className="p-1.5 rounded border border-slate-200 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-50 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>

    {/* OFFSCREEN INVOICE RENDERER — used for row-level PDF download */}
    {pendingDownload && (
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: "-9999px",
          top: 0,
          pointerEvents: "none",
          visibility: "hidden",
          zIndex: -1,
        }}
      >
        <div ref={offscreenInvoiceRef}>
          {!invoiceDetailLoading && invoiceDetail && (
            invoiceDetail.currency === "INR"
              ? <IndiaInvoicePreview data={invoiceDetail} companyDetail={modalCompanyDetail} />
              : <UaeInvoicePreview data={invoiceDetail} companyDetail={modalCompanyDetail} />
          )}
        </div>
      </div>
    )}
    </>
  )
}
