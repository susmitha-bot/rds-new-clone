"use client"

import { useState, useEffect, useRef } from "react"
import { useDebounce } from "@/hooks/use-debounce"
import { toast } from "sonner"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { fetchProgressInvoices, fetchIssuedInvoices, recordInvoicePayment, recordRdsToRdsInvoicePayment, fetchIndianInvoices, fetchRdsToRdsInvoices, fetchReceivedInvoices, fetchInvoiceDetail, fetchIndianInvoiceDetail, fetchRdsToRdsInvoiceDetail, uploadReceivedInvoice, fetchReceivedInvoiceDetail, rejectInvoice } from "@/store/slices/invoiceSlice"
import { api } from "@/services/EventService"
import { fetchCurrencyList } from "@/store/slices/currencyslice"
import { getVendors } from "@/store/slices/vendorslice"
import { Separator } from "@/components/ui/separator"
import {
  Download, FileSpreadsheet, X, ZoomIn, ZoomOut, Maximize, Printer, Upload, Loader2,
  MoreVertical, XCircle, AlertCircle, Building2, Users, FolderOpen, Check
} from "lucide-react"
import { fetchCompanyList, fetchCompanyDetail } from "@/store/slices/companyslice"
import { fetchCustomerList } from "@/store/slices/customerSlice"
import { fetchProjects } from "@/store/slices/projectSlice"
import { fetchBankList } from "@/store/slices/bankslice"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useNavigate } from "react-router-dom"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card } from "@/components/ui/card"

import UaeInvoicePreview from "@/components/invoices/UaeInvoicePreview"
import IndiaInvoicePreview from "@/components/invoices/IndiaInvoicePreview"
import { StatusBadge } from "@/components/ui/status-badge"
import RdsToRdsInvoicePreview from "@/components/invoices/RdsToRdsInvoicePreview"
import { InvoiceDataTable } from "@/components/invoices/InvoiceDataTable"
import { getCurrencySymbol, formatCurrency } from "@/utils/currencyUtils"
import type { ColumnDef } from "@tanstack/react-table"

import { buildInvoicePdf, downloadBlob, printPdfBlob } from "@/lib/poToPdf"

// Configure PDF worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`


// Removed local fmtCurrencyBase in favor of formatCurrency from @/utils/currencyUtils

const InvoiceDashboard = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { progressInvoices, progressInvoicesLoading, progressInvoicesMeta, issuedInvoices: rawIssuedInvoices, issuedLoading, issuedMeta, indianInvoices: rawIndianInvoices, indianInvoicesLoading, indianInvoicesMeta, rdsToRdsInvoices: rawRdsToRdsInvoices, rdsToRdsInvoicesLoading, receivedInvoices: rawReceivedInvoices, receivedInvoicesLoading, uploadReceivedInvoiceLoading, paymentSubmitting, invoiceDetail, invoiceDetailLoading, indianInvoiceDetail, indianInvoiceDetailLoading, rdsToRdsInvoiceDetail, rdsToRdsInvoiceDetailLoading, receivedInvoiceDetail, receivedInvoiceDetailLoading } = useAppSelector((state) => state.invoice)
  const { currencies } = useAppSelector((s) => s.currency)
  const { vendor: vendorList, loading: vendorListLoading } = useAppSelector((s) => s.vendor)

  const [requestsPage, setRequestsPage] = useState(1)
  const [requestsLimit, setRequestsLimit] = useState(10)
  const [issuedPage, setIssuedPage] = useState(1)
  const [issuedLimit, setIssuedLimit] = useState(10)
  const [indianPage, setIndianPage] = useState(1)
  const [indianLimit, setIndianLimit] = useState(10)
  const [issuedSearch, setIssuedSearch] = useState("")
  const [indianSearch, setIndianSearch] = useState("")
  const debouncedIssuedSearch = useDebounce(issuedSearch, 400)
  const debouncedIndianSearch = useDebounce(indianSearch, 400)

  useEffect(() => {
    dispatch(fetchProgressInvoices({ page: requestsPage, limit: requestsLimit }))
  }, [dispatch, requestsPage, requestsLimit])

  useEffect(() => {
    dispatch(fetchIssuedInvoices({ page: issuedPage, limit: issuedLimit, search: debouncedIssuedSearch || undefined }))
  }, [dispatch, issuedPage, issuedLimit, debouncedIssuedSearch])

  useEffect(() => {
    dispatch(fetchIndianInvoices({ page: indianPage, limit: indianLimit, search: debouncedIndianSearch || undefined }))
  }, [dispatch, indianPage, indianLimit, debouncedIndianSearch])

  // Reset to page 1 when search changes
  useEffect(() => { setIssuedPage(1) }, [debouncedIssuedSearch])
  useEffect(() => { setIndianPage(1) }, [debouncedIndianSearch])

  // ── Company detail for invoice modal bank section ────────────────────────
  const { companyDetail: modalCompanyDetail } = useAppSelector((s) => s.company)

  useEffect(() => {
    const compId = invoiceDetail?.companyId
    if (compId) dispatch(fetchCompanyDetail(String(compId)))
  }, [invoiceDetail])

  useEffect(() => {
    const compId = indianInvoiceDetail?.companyId
    if (compId) dispatch(fetchCompanyDetail(String(compId)))
  }, [indianInvoiceDetail])

  useEffect(() => {
    const compId = rdsToRdsInvoiceDetail?.companyId
    if (compId) dispatch(fetchCompanyDetail(String(compId)))
  }, [rdsToRdsInvoiceDetail])

  useEffect(() => {
    dispatch(fetchRdsToRdsInvoices())
  }, [dispatch])

  useEffect(() => {
    dispatch(fetchReceivedInvoices())
  }, [dispatch])

  // ── Redux selectors for dialog selects ───────────────────────────────────
  const { companies, loading: companyLoading } = useAppSelector((s) => s.company)
  const { customers, loading: customerLoading } = useAppSelector((s) => s.customer)
  const { projects, loading: projectLoading } = useAppSelector((s) => s.project)
  const { banks, loading: banksLoading } = useAppSelector((s) => s.bank)

  useEffect(() => {
    dispatch(fetchBankList({}))
  }, [dispatch])

  // ── Create Invoice Dialog ─────────────────────────────────────────────────
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [createForm, setCreateForm] = useState({ companyId: "", customerId: "", projectId: "" })

  const canProceed = createForm.companyId && createForm.customerId && createForm.projectId

  const openCreateDialog = () => {
    setCreateForm({ companyId: "", customerId: "", projectId: "" })
    setIsCreateDialogOpen(true)
    dispatch(fetchCompanyList({ page: 1, limit: 100 }))
    dispatch(fetchCustomerList({ page: 1, limit: 100 }))
  }

  const handleProceed = () => {
    setIsCreateDialogOpen(false)
    navigate("/invoice/direct-create", {
      state: {
        companyId: createForm.companyId,
        customerId: Number(createForm.customerId),
        projectId: Number(createForm.projectId),
      },
    })
  }

  /*
    State for Active Tab
    - Controls which tab is currently viewed
    - Used to conditionally render the header action button (Create vs Upload)
  */
  const [activeTab, setActiveTab] = useState("issued")

  // State for Viewing Issued Invoice Details
  const [viewInvoice, setViewInvoice] = useState<any>(null)
  const [isViewInvoiceOpen, setIsViewInvoiceOpen] = useState(false)
  const [viewInvoiceType, setViewInvoiceType] = useState<"issued" | "indian" | "received" | "rds-to-rds" | null>(null)
  const [zoom, setZoom] = useState(0.8);
  const [pdfDownloading, setPdfDownloading] = useState(false);
  const [pdfPrinting, setPdfPrinting] = useState(false);
  const invoicePreviewRef = useRef<HTMLDivElement>(null);

  // Offscreen download state
  const [pendingDownload, setPendingDownload] = useState<{ id: string; type: "issued" | "indian" } | null>(null)
  const offscreenInvoiceRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!pendingDownload) return
    const isLoading =
      pendingDownload.type === "issued" ? invoiceDetailLoading : indianInvoiceDetailLoading
    if (isLoading) return
    // Detail has loaded — wait two animation frames so the offscreen element paints
    const id = pendingDownload.id
    const type = pendingDownload.type
    const detail = type === "issued" ? invoiceDetail : indianInvoiceDetail
    if (!detail) { setPendingDownload(null); return }
    const raf = requestAnimationFrame(() => {
      setTimeout(async () => {
        if (!offscreenInvoiceRef.current) { setPendingDownload(null); return }
        try {
          const blob = await buildInvoicePdf(offscreenInvoiceRef.current)
          const invoiceNo =
            type === "issued"
              ? (invoiceDetail?.invoiceNo || invoiceDetail?.invoice_no || id)
              : (indianInvoiceDetail?.invoiceNo || indianInvoiceDetail?.invoice_no || id)
          downloadBlob(blob, `Invoice-${invoiceNo}.pdf`)
        } catch (err) {
          console.error("Offscreen invoice PDF failed:", err)
          toast.error("Failed to generate PDF. Please try again.")
        } finally {
          setPendingDownload(null)
        }
      }, 400)
    })
    return () => cancelAnimationFrame(raf)
  }, [pendingDownload, invoiceDetailLoading, indianInvoiceDetailLoading])

  const zoomIn = () => setZoom((z) => Math.min(z + 0.1, 1.5));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.1, 0.4));

  const getInvoiceFilename = () => {
    const id =
      viewInvoiceType === "rds-to-rds" ? (rdsToRdsInvoiceDetail?.invoiceNo || viewInvoice?.id) :
      viewInvoiceType === "indian" ? (indianInvoiceDetail?.invoiceNo || indianInvoiceDetail?.invoice_no || viewInvoice?.id) :
      viewInvoiceType === "issued" ? (invoiceDetail?.invoiceNo || invoiceDetail?.invoice_no || viewInvoice?.id) :
      (viewInvoice?.id || "Document")
    return `Invoice-${id}.pdf`
  }

  const handleRowDownloadInvoice = (id: string, type: "issued" | "indian") => {
    setOpenMenuId(null)
    if (type === "issued") {
      dispatch(fetchInvoiceDetail(id))
    } else {
      dispatch(fetchIndianInvoiceDetail(id))
    }
    setPendingDownload({ id, type })
  }

  const handleDownloadInvoice = async () => {
    if (previewFile) {
      const link = document.createElement("a")
      link.href = previewFile
      link.download = getInvoiceFilename()
      link.click()
      return
    }
    if (!invoicePreviewRef.current || pdfDownloading) return
    setPdfDownloading(true)
    try {
      const blob = await buildInvoicePdf(invoicePreviewRef.current)
      downloadBlob(blob, getInvoiceFilename())
    } catch (err) {
      console.error("Invoice PDF generation failed:", err)
      toast.error("Failed to generate PDF. Please try again.")
    } finally {
      setPdfDownloading(false)
    }
  }

  const handlePrintInvoice = async () => {
    if (previewFile) {
      const res = await fetch(previewFile)
      const blob = await res.blob()
      printPdfBlob(blob)
      return
    }
    if (!invoicePreviewRef.current || pdfPrinting) return
    setPdfPrinting(true)
    try {
      const blob = await buildInvoicePdf(invoicePreviewRef.current)
      printPdfBlob(blob)
    } catch (err) {
      console.error("Invoice print generation failed:", err)
      toast.error("Failed to prepare print. Please try again.")
    } finally {
      setPdfPrinting(false)
    }
  }

  // Logic to fit the A4 height into the current screen
  const fitScreen = () => {
    const availableHeight = window.innerHeight - 150;
    const a4HeightPx = 1122; // approx 297mm in px at 96dpi
    setZoom(Number((availableHeight / a4HeightPx).toFixed(2)));
  };

  const renderInvoiceContent = () => {
    // Loader condition
    if (
      (viewInvoiceType === "rds-to-rds" && rdsToRdsInvoiceDetailLoading) ||
      (viewInvoiceType === "issued" && invoiceDetailLoading) ||
      (viewInvoiceType === "indian" && indianInvoiceDetailLoading) ||
      (viewInvoiceType === "received" && (previewLoading || receivedInvoiceDetailLoading))
    ) {
      return (
        <div className="w-[210mm] h-[297mm] bg-white shadow-lg flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-slate-400" />
        </div>
      );
    }

    // Received Invoice Case
    if (viewInvoiceType === "received") {
      if (previewFile) {
        const lowerUrl = receivedInvoiceDetail?.documentUrl?.toLowerCase() || '';
        const isPdf = lowerUrl.endsWith('.pdf') || (previewFile.startsWith('blob:') && lowerUrl.endsWith('.pdf')) || previewFile.toLowerCase().endsWith('.pdf');
        
        if (isPdf) {
          return (
            <div className="bg-slate-50 p-8 min-h-[297mm] shadow-lg flex justify-center">
              <Document
                file={previewFile}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                className="flex flex-col gap-8 items-center"
                loading={
                  <div className="flex items-center justify-center h-[297mm] w-[210mm] bg-white shadow-lg">
                    <Loader2 className="h-10 w-10 animate-spin text-slate-400" />
                  </div>
                }
                error={
                  <div className="flex flex-col items-center justify-center h-[297mm] w-[210mm] bg-white shadow-lg text-rose-500">
                    <p className="font-bold">Failed to load PDF</p>
                    <p className="text-sm">Please try downloading the file.</p>
                  </div>
                }
              >
                {Array.from(new Array(numPages), (_, index) => (
                  <Page
                    key={`page_${index + 1}`}
                    pageNumber={index + 1}
                    scale={1}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                    className="shadow-sm border border-slate-100 bg-white"
                    width={794}
                  />
                ))}
              </Document>
            </div>
          );
        } else if (lowerUrl.endsWith('.jpg') || lowerUrl.endsWith('.jpeg') || lowerUrl.endsWith('.png') || lowerUrl.endsWith('.webp')) {
          return (
            <div className="flex items-center justify-center bg-white shadow-sm border border-slate-100 p-12" style={{ width: '210mm', minHeight: '297mm' }}>
              <img src={previewFile} alt="Invoice Preview" className="max-w-full h-auto shadow-md rounded-lg" />
            </div>
          );
        } else {
           return (
            <div className="bg-white shadow-sm border border-slate-100" style={{ width: '210mm', height: '297mm' }}>
              <iframe
                src={previewFile}
                title="Invoice Document"
                className="w-full h-full border-none"
              />
            </div>
          );
        }
      }

      // No previewFile (e.g. Excel or missing document)
      const docUrl = receivedInvoiceDetail?.documentUrl?.toLowerCase() || '';
      if (docUrl.endsWith('.xlsx') || docUrl.endsWith('.xls')) {
        return (
          <div className="flex flex-col items-center justify-center bg-white shadow-sm border border-slate-100 p-24 text-center" style={{ width: '210mm', minHeight: '297mm' }}>
            <div className="bg-[#8fd2cc]/10 h-24 w-24 rounded-2xl flex items-center justify-center mb-10 border border-[#8fd2cc]/20">
              <FileSpreadsheet className="h-12 w-12 text-[#8fd2cc]" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-4 uppercase tracking-tight">Excel Document Attached</h3>
            <p className="text-sm font-medium text-slate-500 mb-12 leading-relaxed max-w-sm">
              Spreadsheets cannot be previewed directly in the browser. Please download the file to view the full details.
            </p>
            <Button
              className="bg-slate-900 text-white hover:bg-slate-800 gap-3 font-bold h-14 px-10 rounded-2xl shadow-lg shadow-slate-200/50"
              onClick={() => {
                const url = docUrl.startsWith('http') ? receivedInvoiceDetail.documentUrl : `${import.meta.env.VITE_DEVURL || ''}${receivedInvoiceDetail.documentUrl}`
                window.open(url, '_blank')
              }}
            >
              <Download className="h-5 w-5" /> Download Excel File
            </Button>
          </div>
        );
      }

      return (
        <div className="flex flex-col items-center justify-center bg-white shadow-sm border border-slate-100 text-slate-400 text-center p-24" style={{ width: '210mm', minHeight: '297mm' }}>
          <div className="bg-slate-50 h-24 w-24 rounded-full flex items-center justify-center mb-8 border border-slate-100">
            <Upload className="h-10 w-10 opacity-20 text-slate-400" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">No document preview</p>
          <p className="text-sm font-medium text-slate-500 mt-3 max-w-[240px]">This invoice record exists, but no previewable file was attached.</p>
        </div>
      );
    }

    // RDS to RDS
    if (viewInvoiceType === "rds-to-rds") {
      return <RdsToRdsInvoicePreview data={rdsToRdsInvoiceDetail} companyDetail={modalCompanyDetail} />;
    }

    // INR
    if (viewInvoice?.currency === "INR") {
      return (
        <IndiaInvoicePreview
          data={viewInvoiceType === "indian" ? indianInvoiceDetail : invoiceDetail}
          companyDetail={modalCompanyDetail}
        />
      );
    }

    // UAE / Default
    return (
      <UaeInvoicePreview
        data={viewInvoiceType === "issued" ? invoiceDetail : viewInvoiceType === "indian" ? indianInvoiceDetail : undefined}
        companyDetail={modalCompanyDetail}
      />
    );
  };


  // Optimistic local overrides for payment/cancel actions (keyed by invoice id)
  const [issuedOverrides, setIssuedOverrides] = useState<Record<string, Partial<{ receivedAmount: number; currency: string; status: string }>>>({})
  const [indianOverrides, setIndianOverrides] = useState<Record<string, Partial<{ receivedAmount: number; currency: string; status: string }>>>({})

  // Normalize API response fields → shape expected by issuedColumns
  const fmtDate = (d: any) => {
    if (!d) return ''
    const s = typeof d === 'object' ? '' : String(d)
    return s.split('T')[0]
  }
  // Safely extract a primitive string from a value that might be an object
  const str = (v: any, ...fallbacks: any[]): string => {
    for (const candidate of [v, ...fallbacks]) {
      if (candidate === null || candidate === undefined) continue
      if (typeof candidate === 'object') continue
      return String(candidate)
    }
    // last resort: try nested object fields
    for (const candidate of [v, ...fallbacks]) {
      if (candidate && typeof candidate === 'object') {
        const pick = candidate.orgName ?? candidate.name ?? candidate.title ?? candidate.projectTitle ?? candidate.label ?? candidate.currencyCode ?? candidate.code
        if (pick !== undefined) return String(pick)
      }
    }
    return ''
  }
  const issuedInvoices = (Array.isArray(rawIssuedInvoices) ? rawIssuedInvoices : []).map((inv: any) => ({
    id: str(inv.id, inv.invoice_id, inv.invoiceId),
    client: str(inv.client, inv.customer_name, inv.customerName, inv.customer),
    project: str(inv.project, inv.project_name, inv.projectName, inv.project_title, inv.projectTitle),
    claimedAmount: Number(inv.claimedAmount ?? inv.claimed_amount ?? inv.total ?? inv.amount ?? 0) || 0,
    deductionAmount: Number(inv.deductionAmount ?? inv.deduction_amount ?? 0) || 0,
    deductionPercent: Number(inv.deductionPercent ?? inv.deduction_percent ?? 0) || 0,
    receivedAmount: Number(inv.receivedAmount ?? inv.received_amount ?? 0) || 0,
    currency: str(inv.currency, inv.currencyType) || 'INR',
    issuedDate: fmtDate(inv.issuedDate ?? inv.issued_date ?? inv.issue_date ?? inv.issueDate),
    dueDate: fmtDate(inv.dueDate ?? inv.due_date),
    status: str(inv.status) || 'Issued',
  })).map((inv: any) => ({ ...inv, ...issuedOverrides[inv.id] }))

  const indianInvoices = (rawIndianInvoices ?? []).map((inv: any) => ({
    id: str(inv.id ?? inv.invoice_id) || '—',
    client: (() => { const v = inv.customer?.orgName || inv.customer?.name || inv.client || inv.clientName || inv.client_name || inv.customer_name || inv.customerName; return (typeof v === 'string' && v.trim()) ? v.trim() : '—' })(),
    project: (inv.project?.projectTitle || inv.project?.name || inv.projectName || inv.project_name || inv.project_title || inv.projectTitle) || '—',
    status: str(inv.status) || 'Issued',
    claimedAmount: Number(inv.claimedAmount ?? inv.claimed_amount ?? 0) || 0,
    deductionAmount: Number(inv.deductionAmount ?? inv.deduction_amount ?? 0) || 0,
    deductionPercent: Number(inv.deductionPercent ?? inv.deduction_percent ?? 0) || 0,
    receivedAmount: Number(inv.receivedAmount ?? inv.received_amount ?? 0) || 0,
    currency: str(inv.currency ?? inv.currencyType) || 'INR',
    issuedDate: fmtDate(inv.issuedDate ?? inv.issued_date ?? inv.issue_date ?? inv.issueDate),
    dueDate: fmtDate(inv.dueDate ?? inv.due_date),
  })).map((inv: any) => ({ ...inv, ...indianOverrides[inv.id] }))

  const rdsToRdsInvoices = (rawRdsToRdsInvoices ?? []).map((inv: any) => {
    // company object is empty on list endpoint — derive client from linked Indian invoices' customer
    const clientName = str(
      inv.indianInvoices?.[0]?.customer?.orgName ??
      inv.indianInvoices?.[0]?.customer?.name ??
      inv.company?.name
    ) || 'N/A'

    // collect all unique project titles from linked Indian invoices
    const projectTitles: string[] = Array.from(new Set(
      (inv.indianInvoices ?? [])
        .map((ii: any) => str(ii.project?.projectTitle ?? ii.projectName))
        .filter(Boolean)
    ))
    const projectLabel = projectTitles.length > 0 ? projectTitles.join(', ') : 'N/A'

    return {
      id: str(inv.id ?? inv.invoice_id) || '—',
      client: clientName,
      project: projectLabel,
      status: str(inv.status) || 'Issued',
      amount: Number(inv.totalAmount ?? inv.amount ?? 0),
      receivedAmount: Number(inv.receivedAmount ?? inv.received_amount ?? 0) || 0,
      outstanding: Number(inv.receivedOutstanding ?? inv.outstanding ?? 0),
      currency: str(inv.currency, inv.currencyType) || 'INR',
      issuedDate: fmtDate(inv.issuedDate ?? inv.issued_date),
      dueDate: fmtDate(inv.dueDate ?? inv.due_date),
    }
  })

  const receivedInvoices = (rawReceivedInvoices ?? []).map((inv: any) => ({
    id: str(inv.id ?? inv.invoice_id) || '—',
    vendorName: str(inv.vendor?.name ?? inv.client ?? inv.clientName ?? inv.client_name) || '—',
    description: str(inv.description ?? inv.project ?? inv.projectName ?? inv.project_name) || '—',
    status: str(inv.status) || 'Pending',
    amount: Number(inv.amount ?? inv.claimedAmount ?? 0) || 0,
    currency: str(inv.currency ?? inv.currencyType) || 'INR',
    date: fmtDate(inv.issuedDate ?? inv.issued_date ?? inv.date ?? inv.created_at ?? inv.createdAt),
    documentUrl: inv.documentUrl ?? inv.document_url ?? inv.fileUrl ?? inv.file_url ?? inv.file ?? null,
    type: 'received' as const,
  }))

  // ── Action Menu ──────────────────────────────────────────────────────────
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)

  // ── Payment Modal ─────────────────────────────────────────────────────────
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [paymentTargetId, setPaymentTargetId] = useState<string | null>(null)
  const [paymentType, setPaymentType] = useState<"Fully Paid" | "Partially Paid">("Fully Paid")
  const [paymentSource, setPaymentSource] = useState<"issued" | "indian" | "rds-to-rds">("issued")
  const [paymentForm, setPaymentForm] = useState({
    transactionId: "",
    bankName: "",
    paymentAmount: "",
    receivedAmount: "",
    currency: "AUD",
    paymentDate: new Date().toISOString().split('T')[0],
  })

  // ── Reject / Cancel ───────────────────────────────────────────────────────
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null)
  const [rejectLoading, setRejectLoading] = useState(false)

  const openPaymentModal = (id: string, type: "Fully Paid" | "Partially Paid", source: "issued" | "indian" | "rds-to-rds" = "issued") => {
    setPaymentTargetId(id)
    setPaymentType(type)
    setPaymentSource(source)
    const inv = issuedInvoices.find(i => i.id === id) || indianInvoices.find(i => i.id === id) || rdsToRdsInvoices.find(i => i.id === id) || receivedInvoices.find(i => i.id === id)
    setPaymentForm({
      transactionId: "",
      bankName: "",
      paymentAmount: "",
      receivedAmount: "",
      currency: inv?.currency || "AUD",
      paymentDate: new Date().toISOString().split('T')[0]
    })
    setIsPaymentModalOpen(true)
    setOpenMenuId(null)
  }

  const handleRejectInvoice = async (id: string, source: "issued" | "indian") => {
    try {
      setRejectLoading(true)
      await dispatch(rejectInvoice(id)).unwrap()
      toast.success("Invoice rejected successfully")
      setConfirmCancelId(null)
      setOpenMenuId(null)
      if (source === "indian") {
        dispatch(fetchIndianInvoices({ page: indianPage, limit: indianLimit, search: debouncedIndianSearch || undefined }))
      } else {
        dispatch(fetchIssuedInvoices({ page: issuedPage, limit: issuedLimit, search: debouncedIssuedSearch || undefined }))
      }
    } catch (err: any) {
      toast.error(err || "Failed to reject invoice")
    } finally {
      setRejectLoading(false)
    }
  }

  const handlePaymentSubmit = async () => {
    if (!paymentTargetId) return
    const paymentVal = parseFloat(paymentForm.paymentAmount) || 0
    const receivedVal = parseFloat(paymentForm.receivedAmount) || 0
    const toISO = (d: string) => d ? `${d}T00:00:00Z` : ''

    let result: any;
    if (paymentSource === "rds-to-rds") {
      result = await dispatch(recordRdsToRdsInvoicePayment({
        invoiceId: paymentTargetId,
        payload: {
          paymentType,
          transactionId: paymentForm.transactionId,
          bankName: paymentForm.bankName,
          paymentAmount: paymentVal,
          receivedAmount: receivedVal,
          paymentDate: toISO(paymentForm.paymentDate),
        },
      }))
    } else {
      result = await dispatch(recordInvoicePayment({
        invoiceId: paymentTargetId,
        payload: {
          paymentType,
          transactionId: paymentForm.transactionId,
          bankName: paymentForm.bankName,
          paymentAmount: paymentVal,
          receivedAmount: receivedVal,
          paymentDate: toISO(paymentForm.paymentDate),
        },
      }))
    }

    if (recordInvoicePayment.fulfilled.match(result) || recordRdsToRdsInvoicePayment.fulfilled.match(result)) {
      if (paymentSource !== "rds-to-rds") {
        const sourceList = paymentSource === "indian" ? indianInvoices : issuedInvoices
        const inv = sourceList.find((i: any) => i.id === paymentTargetId)
        if (inv) {
          const newReceived = inv.receivedAmount + paymentVal
          const netReceivable = inv.claimedAmount - inv.deductionAmount
          const newStatus = paymentType === "Fully Paid" || newReceived >= netReceivable ? "Fully Paid" : "Partially Paid"
          const setter = paymentSource === "indian" ? setIndianOverrides : setIssuedOverrides
          setter(prev => ({
            ...prev,
            [paymentTargetId!]: { ...prev[paymentTargetId!], receivedAmount: newReceived, status: newStatus },
          }))
        }
      }
      toast.success("Payment recorded successfully.")
      setIsPaymentModalOpen(false)
      if (paymentSource === "indian") {
        dispatch(fetchIndianInvoices({ page: indianPage, limit: indianLimit }))
      } else if (paymentSource === "rds-to-rds") {
        dispatch(fetchRdsToRdsInvoices())
      } else {
        dispatch(fetchIssuedInvoices({ page: issuedPage, limit: issuedLimit }))
      }
    } else {
      toast.error((result.payload as string) || "Failed to record payment.")
    }
  }


  // Upload Modal State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const emptyUploadForm = {
    date: "",
    dueDate: "",
    vendorId: "",
    description: "",
    status: "Pending",
    amount: "",
    currencyId: "",
    notes: "",
    file: null as File | null,
  }
  const [uploadFormData, setUploadFormData] = useState(emptyUploadForm)

  const openUploadModal = () => {
    setUploadFormData(emptyUploadForm)
    dispatch(fetchCurrencyList())
    dispatch(getVendors({ page: 1, limit: 100 }))
    setIsUploadModalOpen(true)
  }

  const handleUpload = async () => {
    if (!uploadFormData.file) {
      toast.error("Please attach an invoice document.")
      return
    }
    const toISO = (d: string) => d ? `${d}T00:00:00Z` : ""
    const result = await dispatch(uploadReceivedInvoice({
      vendorId: uploadFormData.vendorId,
      description: uploadFormData.description,
      issuedDate: toISO(uploadFormData.date),
      dueDate: toISO(uploadFormData.dueDate),
      status: uploadFormData.status,
      amount: parseFloat(uploadFormData.amount) || 0,
      currencyId: Number(uploadFormData.currencyId) || 0,
      notes: uploadFormData.notes,
      files: uploadFormData.file,
    }))
    if (uploadReceivedInvoice.fulfilled.match(result)) {
      toast.success("Invoice uploaded successfully.")
      setIsUploadModalOpen(false)
      setUploadFormData(emptyUploadForm)
      dispatch(fetchReceivedInvoices())
    } else {
      toast.error((result.payload as string) || "Failed to upload invoice.")
    }
  }

  const [previewFile, setPreviewFile] = useState<string | null>(null)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [numPages, setNumPages] = useState<number>(0)

  const openReceivedPreview = async (inv: any) => {
    if (previewFile?.startsWith('blob:')) URL.revokeObjectURL(previewFile)
    setViewInvoice(inv)
    setViewInvoiceType("received")
    setPreviewFile(null)
    setIsViewInvoiceOpen(true)

    setPreviewLoading(true)
    try {
      // 1. Fetch JSON detail from the correct endpoint
      const result = await dispatch(fetchReceivedInvoiceDetail(inv.id))
      if (fetchReceivedInvoiceDetail.fulfilled.match(result)) {
        const detail = result.payload
        const docUrl = detail?.documentUrl || detail?.document_url || detail?.fileUrl || detail?.file_url || detail?.file

        if (docUrl) {
          const lowerUrl = docUrl.toLowerCase()
          const isPdf = lowerUrl.endsWith('.pdf')
          const isImage = lowerUrl.endsWith('.jpg') || lowerUrl.endsWith('.jpeg') || lowerUrl.endsWith('.png') || lowerUrl.endsWith('.webp')

          if (isPdf || isImage) {
            const baseUrl = import.meta.env.VITE_DEVURL || ''
            const url = docUrl.startsWith('http') ? docUrl : `${baseUrl}${docUrl}`
            
            if (docUrl.startsWith('http')) {
              // Use window.fetch to avoid the application's Axios interceptors (no toxic Auth headers)
              // This also allows us to convert it to a blob, preventing the browser from force-downloading it
              const response = await fetch(url)
              if (!response.ok) throw new Error(`Failed to fetch external document: ${response.statusText}`)
              const blob = await response.blob()
              const blobUrl = URL.createObjectURL(blob)
              setPreviewFile(blobUrl)
            } else {
              // Internal URL: fetch via API service as blob (includes auth)
              const response = await api.getEvents(url, { responseType: 'blob' })
              const blobUrl = URL.createObjectURL(response.data)
              setPreviewFile(blobUrl)
            }
          } else {
            // Not directly previewable in the viewer (e.g. Excel)
            setPreviewFile(null)
          }
        }
      }
    } catch (err) {
      console.error('Error loading received preview:', err)
      toast.error('Failed to load invoice document.')
    } finally {
      setPreviewLoading(false)
    }
  }

  // Selection state for RDS to RDS creation (simplified)
  const [isSelectingInvoices, setIsSelectingInvoices] = useState(false)
  // We don't need selectedInvoiceIds state anymore because the table handles it internally,
  // but we still need a way to pass the selected rows to the next screen.

  const handleContinueToCreateRds = (selectedRows: any[]) => {
    setIsSelectingInvoices(false)
    // Here we'd typically store selectedRows in a global state or pass via navigation state
    navigate("/invoice/create-rds-to-rds", { state: { selectedInvoices: selectedRows } })
  }

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
  }

  function onDocumentLoadError(error: Error) {
    console.error('Error loading PDF:', error);
  }

  // Custom filter functions
  const amountFilterFn = (row: any, columnId: string, filterValue: [number, number]) => {
    const amount = row.getValue(columnId) as number
    if (filterValue?.length === 2) {
      return amount >= filterValue[0] && amount <= filterValue[1]
    }
    return true
  }

  const dateFilterFn = (row: any, columnId: string, filterValue: { from?: Date; to?: Date }) => {
    const cellValue = row.getValue(columnId) as string;
    if (!cellValue) return true;

    // Simple parse (assumes mm/dd/yyyy or yyyy-mm-dd format in data, adapt if needed)
    // The data seems to use yyyy-mm-dd
    const cellDate = new Date(cellValue);

    if (filterValue?.from && filterValue?.to) {
      // Normalize dates to start/end of day to ensure inclusive range matching
      const from = new Date(filterValue.from);
      from.setHours(0, 0, 0, 0);
      const to = new Date(filterValue.to);
      to.setHours(23, 59, 59, 999);
      return cellDate >= from && cellDate <= to;
    }
    if (filterValue?.from) {
      const from = new Date(filterValue.from);
      from.setHours(0, 0, 0, 0);
      return cellDate >= from;
    }
    if (filterValue?.to) {
      const to = new Date(filterValue.to);
      to.setHours(23, 59, 59, 999);
      return cellDate <= to;
    }
    return true;
  }

  // --- COLUMN DEFINITIONS ---

  const requestColumns: ColumnDef<any>[] = [
    {
      accessorKey: "date",
      header: "Request Date",
      size: 180,
      cell: ({ row }) => {
        const r = row.original
        const raw = r.date ?? r.created_at ?? r.request_date
        const date = raw ? new Date(raw).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "N/A"
        return <span className="text-xs text-slate-500">{date}</span>
      },
    },
    {
      accessorKey: "client",
      header: "Client / Project",
      size: 400,
      cell: ({ row }) => {
        const r = row.original
        const client = r.client ?? r.client_name ?? r.customer_name ?? "N/A"
        const project = r.project ?? r.project_name ?? r.project_title ?? "N/A"
        const projectId = r.project_id ?? r.projectId ?? r.id
        return (
          <div
            className="flex flex-col cursor-pointer"
            onClick={() => navigate(`/invoice/create/${projectId}`)}
          >
            <span className="text-sm font-bold text-slate-800 hover:text-teal-600 transition-colors">{client}</span>
            <span className="text-[11px] text-slate-500 font-medium">{project}</span>
          </div>
        )
      },
    },
    {
      accessorKey: "company_name",
      header: "Company",
      size: 160,
      cell: ({ row }) => {
        const r = row.original
        const company = r.company_name ?? r.branch ?? r.branch_name ?? r.region ?? "N/A"
        return <Badge className="bg-slate-100 text-slate-600 border-slate-200 text-[9px] px-2">{company}</Badge>
      },
    },
    {
      accessorKey: "amount",
      size: 160,
      header: () => <div className="text-right">Claim Value</div>,
      cell: ({ row }) => {
        const r = row.original
        const amount = r.total_claim_amount ?? r.amount ?? r.claim_amount ?? r.claimed_amount ?? 0
        const currency = (typeof r.currency === 'object' ? r.currency?.currencyCode : r.currency) ?? r.currency_code ?? "AED"
        const progress = r.total_progress_percentage ?? r.progress ?? r.progress_percentage ?? r.progress_percent ?? null
        return (
          <div className="text-right">
            <span className="text-sm font-black text-slate-900">{Number(amount).toLocaleString()} {currency}</span>
            {progress !== null && (
              <p className="text-[10px] text-teal-600 font-bold">{progress}% progress</p>
            )}
          </div>
        )
      },
    },
  ]

  const issuedColumns: ColumnDef<any>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-[2px]"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-[2px]"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "issuedDate",
      header: () => <div className="hidden">Issued Date</div>,
      cell: () => null,
      filterFn: dateFilterFn,
      enableHiding: false,
    },
    {
      accessorKey: "id",
      header: "Invoice",
      cell: ({ row }) => {
        const inv = row.original
        const idStr = String(inv.id ?? '')
        return (
          <div className="flex flex-col">
            <span
              className="text-xs font-bold text-slate-900 cursor-pointer hover:text-teal-600 hover:underline"
              onClick={() => navigate(`/invoice/${idStr.replace('IND-', '')}`)}
            >
              {idStr || 'N/A'}
            </span>
            <span className="text-[10px] text-slate-400">Issued: {inv.issuedDate || 'N/A'}</span>
            <span className="text-[10px] text-slate-400">Due: {inv.dueDate || 'N/A'}</span>
          </div>
        )
      }
    },
    {
      accessorKey: "client",
      header: "Project / Client",
      cell: ({ row }) => (
        <div
          className="flex flex-col cursor-pointer"
          onClick={() => { setViewInvoice(row.original); setViewInvoiceType("issued"); setPreviewFile(null); setIsViewInvoiceOpen(true); dispatch(fetchInvoiceDetail(String(row.original.id))); }}
        >
          <span className="text-sm font-bold text-slate-800 hover:text-teal-600 transition-colors">{row.original.client || 'N/A'}</span>
          <span className="text-[11px] text-slate-500 font-medium">{row.original.project || 'N/A'}</span>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: () => <div className="text-center">Status</div>,
      cell: ({ row }) => (
        <div className="flex justify-center">
          <StatusBadge status={row.original.status} />
        </div>
      ),
    },
    {
      accessorKey: "claimedAmount",
      header: "Claimed Amount",
      cell: ({ row }) => <span className="text-xs font-bold text-slate-900">{formatCurrency(row.original.claimedAmount, row.original.currency)}</span>,
      filterFn: amountFilterFn,
    },
    {
      accessorKey: "deductionAmount",
      header: "Deduction",
      cell: ({ row }) => (
        <span className="text-xs font-semibold text-slate-600">
          {row.original.deductionAmount > 0
            ? `${formatCurrency(row.original.deductionAmount, row.original.currency)} (${row.original.deductionPercent}%)`
            : "N/A"}
        </span>
      ),
    },
    {
      accessorFn: (row) => row.claimedAmount - row.deductionAmount,
      id: "netReceivable",
      header: "Net Receivable",
      cell: ({ row }) => {
        const net = row.original.claimedAmount - row.original.deductionAmount
        return <span className="text-xs font-bold text-slate-900">{formatCurrency(net, row.original.currency)}</span>
      },
      filterFn: amountFilterFn,
    },
    {
      accessorKey: "receivedAmount",
      header: "Received",
      cell: ({ row }) => <span className="text-xs font-semibold text-slate-600">{formatCurrency(row.original.receivedAmount, row.original.currency)}</span>,
      filterFn: amountFilterFn,
    },
    {
      accessorFn: (row) => Math.max((row.claimedAmount - row.deductionAmount) - row.receivedAmount, 0),
      id: "outstanding",
      header: "Outstanding",
      cell: ({ row }) => {
        const net = row.original.claimedAmount - row.original.deductionAmount
        const outstanding = Math.max(net - row.original.receivedAmount, 0)
        return <span className="text-xs font-black text-slate-900 underline decoration-slate-200">{formatCurrency(outstanding, row.original.currency)}</span>
      },
      filterFn: amountFilterFn,
    },
    {
      id: "actions",
      enableHiding: false,
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const inv = row.original
        return (
          <div className="flex items-center justify-end gap-1">
            <PermissionGate module="Invoice_Management" permissionKey="can_change_invoice">
              <Button
                variant="ghost"
                size="sm"
                disabled={inv.status === 'Paid' || inv.status === 'Rejected' || inv.status === 'Fully Paid'}
                onClick={() => openPaymentModal(inv.id, 'Fully Paid')}
                className="text-[11px] font-bold text-emerald-600/80 hover:text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
              >
                Mark as Paid
              </Button>
            </PermissionGate>
            <div className="relative">
              <Popover
                open={openMenuId === inv.id}
                onOpenChange={(open) => {
                  if (!open && confirmCancelId === inv.id) return
                  setOpenMenuId(open ? inv.id : null)
                  if (!open) setConfirmCancelId(null)
                }}
              >
                <PopoverTrigger asChild>
                  <button className="p-2 hover:bg-slate-100 rounded transition-all text-slate-400">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-48 p-0 overflow-hidden rounded-xl shadow-xl z-50 border-slate-200">
                  <div className="px-3 py-2 text-[9px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">Actions</div>
                  <button
                    onClick={() => handleRowDownloadInvoice(inv.id, "issued")}
                    disabled={pendingDownload?.id === inv.id}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
                  >
                    {pendingDownload?.id === inv.id
                      ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      : <Download className="h-3.5 w-3.5" />}
                    {pendingDownload?.id === inv.id ? "Generating…" : "Download Invoice"}
                  </button>
                  <div className="border-t border-slate-100" />
                  <Popover
                    open={confirmCancelId === inv.id}
                    onOpenChange={(open) => {
                      setConfirmCancelId(open ? inv.id : null)
                      if (!open) setOpenMenuId(null)
                    }}
                  >
                    <PopoverTrigger asChild>
                      <button
                        disabled={inv.status === 'Rejected'}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        onClick={(e) => { e.preventDefault(); setConfirmCancelId(inv.id) }}
                      >
                        <XCircle className="h-3.5 w-3.5" /> Cancel (Rejected)
                      </button>
                    </PopoverTrigger>
                    <PopoverContent side="left" align="start" className="w-56 p-4 shadow-xl border-muted-foreground/10 z-50" onInteractOutside={(e) => e.preventDefault()}>
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Reject Invoice</h4>
                          <p className="text-[11px] text-muted-foreground leading-normal font-medium">This will mark the invoice as Rejected. This cannot be undone.</p>
                        </div>
                        <div className="flex items-center gap-2 pt-1 justify-end">
                          <Button variant="outline" size="sm" className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                            onClick={() => { setConfirmCancelId(null); setOpenMenuId(null) }}>
                            Cancel
                          </Button>
                          <Button variant="destructive" size="sm" className="h-7 text-[10px] bg-[#EA9697]! font-bold px-3 shadow-sm"
                            disabled={rejectLoading}
                            onClick={() => handleRejectInvoice(inv.id, "issued")}>
                            Reject
                          </Button>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        )
      }
    },
  ]

  const indianInvoicesColumns: ColumnDef<any>[] = issuedColumns
    .filter((col) => !('accessorKey' in col) || col.accessorKey !== 'receivedAmount')
    .map((col) => {
    if ('accessorKey' in col && col.accessorKey === 'id') {
      return {
        ...col,
        cell: ({ row }: any) => {
          const inv = row.original
          const idStr = String(inv.id ?? '')
          return (
            <div className="flex flex-col">
              <span
                className="text-xs font-bold text-slate-900 cursor-pointer hover:text-teal-600 hover:underline"
                onClick={() => navigate(`/indian-invoice/${idStr}`)}
              >
                {idStr || 'N/A'}
              </span>
              <span className="text-[10px] text-slate-400">Issued: {inv.issuedDate || 'N/A'}</span>
              <span className="text-[10px] text-slate-400">Due: {inv.dueDate || 'N/A'}</span>
            </div>
          )
        },
      }
    }
    if ('accessorKey' in col && col.accessorKey === 'client') {
      return {
        ...col,
        cell: ({ row }: any) => (
          <div
            className="flex flex-col cursor-pointer"
            onClick={() => { setViewInvoice(row.original); setViewInvoiceType("indian"); setPreviewFile(null); setIsViewInvoiceOpen(true); dispatch(fetchIndianInvoiceDetail(String(row.original.id))); }}
          >
            <span className="text-sm font-bold text-slate-800 hover:text-teal-600 transition-colors">{row.original.client || 'N/A'}</span>
            <span className="text-[11px] text-slate-500 font-medium">{row.original.project || 'N/A'}</span>
          </div>
        ),
      }
    }
    if ('id' in col && col.id === 'actions') {
      return {
        ...col,
        cell: ({ row }: any) => {
          const inv = row.original
          return (
            <div className="flex items-center justify-end gap-1">
              <div className="relative">
                <Popover
                  open={openMenuId === inv.id}
                  onOpenChange={(open) => {
                    if (!open && confirmCancelId === inv.id) return
                    setOpenMenuId(open ? inv.id : null)
                    if (!open) setConfirmCancelId(null)
                  }}
                >
                  <PopoverTrigger asChild>
                    <button className="p-2 hover:bg-slate-100 rounded transition-all text-slate-400">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-48 p-0 overflow-hidden rounded-xl shadow-xl z-50 border-slate-200">
                    <div className="px-3 py-2 text-[9px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">Actions</div>
                    <button
                      onClick={() => handleRowDownloadInvoice(inv.id, "indian")}
                      disabled={pendingDownload?.id === inv.id}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
                    >
                      {pendingDownload?.id === inv.id
                        ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        : <Download className="h-3.5 w-3.5" />}
                      {pendingDownload?.id === inv.id ? "Generating…" : "Download Invoice"}
                    </button>
                    <div className="border-t border-slate-100" />
                    <Popover
                      open={confirmCancelId === inv.id}
                      onOpenChange={(open) => {
                        setConfirmCancelId(open ? inv.id : null)
                        if (!open) setOpenMenuId(null)
                      }}
                    >
                      <PopoverTrigger asChild>
                        <button
                          disabled={inv.status === 'Rejected'}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold text-rose-500 hover:bg-rose-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          onClick={(e) => { e.preventDefault(); setConfirmCancelId(inv.id) }}
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel (Rejected)
                        </button>
                      </PopoverTrigger>
                      <PopoverContent side="left" align="start" className="w-56 p-4 shadow-xl border-muted-foreground/10 z-50" onInteractOutside={(e) => e.preventDefault()}>
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Reject Invoice</h4>
                            <p className="text-[11px] text-muted-foreground leading-normal font-medium">This will mark the invoice as Rejected. This cannot be undone.</p>
                          </div>
                          <div className="flex items-center gap-2 pt-1 justify-end">
                            <Button variant="outline" size="sm" className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                              onClick={() => { setConfirmCancelId(null); setOpenMenuId(null) }}>
                              Cancel
                            </Button>
                            <Button variant="destructive" size="sm" className="h-7 text-[10px] bg-[#EA9697]! font-bold px-3 shadow-sm"
                              disabled={rejectLoading}
                              onClick={() => handleRejectInvoice(inv.id, "indian")}>
                              Reject
                            </Button>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          )
        },
      }
    }
    return col
  })

  const rdsToRdsColumns: ColumnDef<any>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-[2px]"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-[2px]"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "id",
      header: "Invoice ID",
      cell: ({ row }) => <span className="text-xs font-bold text-slate-900">{row.original.id}</span>,
    },
    {
      accessorKey: "client",
      header: "Client / Project",
      cell: ({ row }) => (
        <div
          className="flex flex-col cursor-pointer"
          onClick={() => { setViewInvoice(row.original); setViewInvoiceType("rds-to-rds"); setPreviewFile(null); setIsViewInvoiceOpen(true); dispatch(fetchRdsToRdsInvoiceDetail(String(row.original.id))); }}
        >
          <span className="text-sm font-bold text-slate-800 hover:text-teal-600 transition-colors">{row.original.client || 'N/A'}</span>
          <span className="text-[11px] text-slate-500 font-medium">{row.original.project || 'N/A'}</span>
        </div>
      ),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => (
        <span className="text-xs font-bold text-slate-900">
          {formatCurrency(Number(row.original.amount), row.original.currency)}
        </span>
      ),
      filterFn: amountFilterFn,
    },
    {
      accessorKey: "issuedDate",
      header: "Issued Date",
      cell: ({ row }) => <span className="text-xs text-slate-500">{row.original.issuedDate}</span>,
      filterFn: dateFilterFn,
    },
    {
      accessorKey: "dueDate",
      header: "Due Date",
      cell: ({ row }) => <span className="text-xs text-slate-500">{row.original.dueDate}</span>,
    },
    {
      accessorKey: "receivedAmount",
      header: "Received",
      cell: ({ row }) => <span className="text-xs font-semibold text-slate-600">{formatCurrency(row.original.receivedAmount, row.original.currency)}</span>,
      filterFn: amountFilterFn,
    },
    {
      accessorKey: "status",
      header: () => <div className="text-center">Status</div>,
      cell: ({ row }) => (
        <div className="flex justify-center">
          <StatusBadge status={row.original.status} />
        </div>
      ),
    },
    {
      id: "actions",
      enableHiding: false,
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const inv = row.original
        return (
          <div className="flex items-center justify-end gap-1">
            <PermissionGate module="Invoice_Management" permissionKey="can_change_invoice">
              <Button
                variant="ghost"
                size="sm"
                disabled={inv.status === 'Paid' || inv.status === 'Rejected' || inv.status === 'Fully Paid'}
                onClick={() => openPaymentModal(inv.id, 'Fully Paid', 'rds-to-rds')}
                className="text-[11px] font-bold text-emerald-600/80 hover:text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
              >
                Mark as Paid
              </Button>
            </PermissionGate>
            <Popover
              open={openMenuId === inv.id}
              onOpenChange={(open) => setOpenMenuId(open ? inv.id : null)}
            >
              <PopoverTrigger asChild>
                <button className="p-2 hover:bg-slate-100 rounded transition-all text-slate-400">
                  <MoreVertical className="h-4 w-4" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-48 p-0 overflow-hidden rounded-xl shadow-xl z-50 border-slate-200">
                <div className="px-3 py-2 text-[9px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">Actions</div>
                <button
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                  onClick={() => { setOpenMenuId(null); navigate(`/invoice/${inv.id}`) }}
                >
                  <Download className="h-3.5 w-3.5" /> View Invoice
                </button>
              </PopoverContent>
            </Popover>
          </div>
        )
      },
    },
  ]

  const receivedColumns: ColumnDef<any>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-[2px]"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-[2px]"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "id",
      header: "Invoice ID",
      cell: ({ row }) => <span className="text-xs font-bold text-slate-900">{row.original.id}</span>,
    },
    {
      accessorKey: "date",
      header: "Date",
      cell: ({ row }) => <span className="text-xs text-slate-500">{row.original.date}</span>,
      filterFn: dateFilterFn,
    },
    {
      accessorKey: "vendorName",
      header: "Client / Project",
      cell: ({ row }) => (
        <div
          className="flex flex-col cursor-pointer"
          onClick={() => openReceivedPreview(row.original)}
        >
          <span className="text-sm font-bold text-slate-800 hover:text-teal-600 transition-colors">{row.original.vendorName}</span>
          <span className="text-[11px] text-slate-500 font-medium">{row.original.description}</span>
        </div>
      ),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => <span className="text-xs font-bold text-slate-900">{formatCurrency(row.original.amount, row.original.currency)}</span>,
      filterFn: amountFilterFn,
    },
    {
      accessorKey: "status",
      header: () => <div className="text-center">Status</div>,
      cell: ({ row }) => (
        <div className="flex justify-center">
          <StatusBadge status={row.original.status} />
        </div>
      ),
    },
    {
      id: "actions",
      enableHiding: false,
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => (
        <div className="flex items-center justify-end">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-slate-400 hover:text-primary transition-colors"
            onClick={() => openReceivedPreview(row.original)}
          >
            <Download className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  const statusFilterCategories = [
    {
      id: "status",
      title: "Status",
      type: "select" as const,
      options: [
        { label: "Fully Paid", value: "Fully Paid" },
        { label: "Pending", value: "Pending" },
        { label: "Overdue", value: "Overdue" },
        { label: "Partially Paid", value: "Partially Paid" },
        { label: "Rejected", value: "Rejected" },
        { label: "Issued", value: "Issued" },
      ],
    },
    {
      id: "issuedDate",
      title: "Issued Date",
      type: "date" as const,
    },
    {
      id: "claimedAmount",
      title: "Claim Amount",
      type: "amount" as const,
      min: 0,
      max: 1000000,
      step: 100,
    },
    {
      id: "receivedAmount",
      title: "Received Amount",
      type: "amount" as const,
      min: 0,
      max: 1000000,
      step: 100,
    },
    {
      id: "netReceivable",
      title: "Net Receivable",
      type: "amount" as const,
      min: 0,
      max: 1000000,
      step: 100,
    },
    {
      id: "outstanding",
      title: "Outstanding Amount",
      type: "amount" as const,
      min: 0,
      max: 1000000,
      step: 100,
    },
  ]

  // Filter configs for tables that use 'amount' instead of claim/received/net breakdown
  const amountFilterCategories = [
    {
      id: "status",
      title: "Status",
      type: "select" as const,
      options: [
        { label: "Fully Paid", value: "Fully Paid" },
        { label: "Pending", value: "Pending" },
        { label: "Overdue", value: "Overdue" },
        { label: "Partially Paid", value: "Partially Paid" },
        { label: "Rejected", value: "Rejected" },
        { label: "Issued", value: "Issued" },
      ],
    },
    {
      id: "issuedDate",
      title: "Issued Date",
      type: "date" as const,
    },
    {
      id: "amount",
      title: "Amount",
      type: "amount" as const,
      min: 0,
      max: 1000000,
      step: 100,
    },
  ]

  const receivedFilterCategories = [
    {
      id: "status",
      title: "Status",
      type: "select" as const,
      options: [
        { label: "Pending", value: "Pending" },
        { label: "Paid", value: "Paid" },
        { label: "Processing", value: "Processing" },
      ],
    },
    {
      id: "date",
      title: "Date",
      type: "date" as const,
    },
    {
      id: "amount",
      title: "Amount",
      type: "amount" as const,
      min: 0,
      max: 1000000,
      step: 100,
    },
  ]

  return (

    <SidebarProvider className="h-screen overflow-hidden">
      <AppSidebar variant="inset" />
      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <div className="flex w-full items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mx-2 data-[orientation=vertical]:h-4"
            />
            <h1 className="text-base font-semibold"> Invoices</h1>
          </div>
        </header>


        <main className="flex-1 flex flex-col overflow-hidden bg-white p-6 gap-6">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Finance Operations</h1>
              <p className="text-sm text-slate-500">Review PM claims and generate cross-border tax invoices</p>
            </div>
            {!isSelectingInvoices && (
              <div className="flex gap-3">
                {activeTab === "received" ? (
                  <PermissionGate module="Invoice_Management" permissionKey="can_change_invoice">
                    <Button onClick={openUploadModal} className="bg-slate-900 text-white font-bold text-xs shadow-sm">
                      <Upload className="h-4 w-4 mr-2" /> Upload Invoice
                    </Button>
                  </PermissionGate>
                ) : activeTab === "rds-to-rds" ? (
                  <PermissionGate module="Invoice_Management" permissionKey="can_change_invoice">
                    <Button
                      variant="outline"
                      onClick={() => { setIsSelectingInvoices(true); setActiveTab("indian-invoices") }}
                      className="bg-white border-slate-200 text-slate-600 font-bold text-xs shadow-sm"
                    >
                      <FileSpreadsheet className="h-4 w-4 mr-2 text-emerald-600" /> Create Invoice
                    </Button>
                  </PermissionGate>
                ) : (
                  <PermissionGate module="Invoice_Management" permissionKey="can_change_invoice">
                    <Button variant="outline" onClick={openCreateDialog} className="bg-white border-slate-200 text-slate-600 font-bold text-xs shadow-sm">
                      <FileSpreadsheet className="h-4 w-4 mr-2 text-emerald-600" /> Create Invoice
                    </Button>
                  </PermissionGate>
                )}
              </div>
            )}
          </div>

          <Tabs defaultValue="issued" value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0 w-full">
            {!isSelectingInvoices && (
              <TabsList className="bg-slate-200/50 p-1 w-full justify-start h-auto flex flex-wrap gap-1 max-w-5xl shrink-0">
                <TabsTrigger value="issued" className="text-xs font-bold px-6">ISSUED INVOICES ({issuedInvoices.length})</TabsTrigger>
                <TabsTrigger value="indian-invoices" className="text-xs font-bold px-6 uppercase">Indian Invoices ({indianInvoicesMeta.total_count || indianInvoices.length})</TabsTrigger>
                <TabsTrigger value="requests" className="text-xs font-bold px-6">PM REQUESTS ({progressInvoices.length})</TabsTrigger>
                <TabsTrigger value="rds-to-rds" className="text-xs font-bold px-6">RDS TO RDS ({rdsToRdsInvoices.length})</TabsTrigger>
                <TabsTrigger value="received" className="text-xs font-bold px-6">RECEIVED INVOICES ({receivedInvoices.length})</TabsTrigger>
              </TabsList>
            )}

            <TabsContent value="requests" className="mt-4 flex-1 flex flex-col min-h-0">
              {progressInvoicesLoading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
                </div>
              ) : (
                <InvoiceDataTable
                  columns={requestColumns}
                  data={progressInvoices}
                  placeholder="No PM requests found."
                  tableFixed={true}
                  serverSide={true}
                  serverPage={progressInvoicesMeta.page}
                  serverPageSize={progressInvoicesMeta.limit}
                  serverPageCount={progressInvoicesMeta.total_pages}
                  serverTotalCount={progressInvoicesMeta.total_count}
                  onServerPageChange={(page, limit) => {
                    setRequestsPage(page)
                    setRequestsLimit(limit)
                  }}
                />
              )}
            </TabsContent>

            <TabsContent value="issued" className="mt-4 flex-1 flex flex-col min-h-0">
              {issuedLoading && issuedInvoices.length === 0 ? (
                <div className="flex flex-1 items-center justify-center py-20">
                  <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
                </div>
              ) : (
                <div className="relative flex-1 flex flex-col min-h-0">
                  {issuedLoading && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60 rounded-xl">
                      <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
                    </div>
                  )}
                  <InvoiceDataTable
                    columns={issuedColumns}
                    data={issuedInvoices}
                    filterCategories={statusFilterCategories}
                    placeholder="No issued invoices found."
                    enableRowSelection={true}
                    onPrint={(rows) => console.log('Print', rows)}
                    serverSide={true}
                    serverPage={issuedMeta.page}
                    serverPageSize={issuedMeta.limit}
                    serverPageCount={issuedMeta.total_pages}
                    serverTotalCount={issuedMeta.total_count}
                    onServerPageChange={(page, limit) => {
                      setIssuedPage(page)
                      setIssuedLimit(limit)
                    }}
                    search={issuedSearch}
                    onSearchChange={setIssuedSearch}
                  />
                </div>
              )}
            </TabsContent>

            <TabsContent value="indian-invoices" className="mt-4 flex-1 flex flex-col min-h-0">
              {indianInvoicesLoading && indianInvoices.length === 0 ? (
                <div className="flex flex-1 items-center justify-center py-20">
                  <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
                </div>
              ) : null}
              {isSelectingInvoices && (
                <div className="mb-4 flex items-center justify-between p-3 bg-teal-50 border border-teal-100 rounded-lg animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center gap-3">
                    <div className="bg-teal-100 p-2 rounded-full">
                      <AlertCircle className="h-4 w-4 text-teal-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-teal-900">Select invoices to combine</p>
                      <p className="text-[11px] text-teal-600 font-medium">Select invoices below then click Continue</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setIsSelectingInvoices(false);
                        setActiveTab("rds-to-rds");
                      }}
                      className="text-xs font-bold text-slate-500 hover:text-slate-700 hover:bg-white"
                    >
                      Cancel
                    </Button>
                    {/* The Continue button logically belongs on the table when items are selected.
                        We repurpose the table's "Print Selected" slot to be "Continue" when in selection mode. */}
                  </div>
                </div>
              )}
              {indianInvoices.length > 0 || !indianInvoicesLoading ? (
                <div className="relative flex-1 flex flex-col min-h-0">
                  {indianInvoicesLoading && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60 rounded-xl">
                      <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
                    </div>
                  )}
                  <InvoiceDataTable
                    columns={indianInvoicesColumns}
                    data={indianInvoices}
                    filterCategories={statusFilterCategories}
                    placeholder="No Indian invoices found."
                    enableRowSelection={isSelectingInvoices}
                    onPrint={isSelectingInvoices ? handleContinueToCreateRds : undefined}
                    customActionLabel={isSelectingInvoices ? "Continue with Selected" : undefined}
                    serverSide={true}
                    serverPage={indianInvoicesMeta.page}
                    serverPageSize={indianInvoicesMeta.limit}
                    serverPageCount={indianInvoicesMeta.total_pages}
                    serverTotalCount={indianInvoicesMeta.total_count}
                    onServerPageChange={(page, limit) => {
                      setIndianPage(page)
                      setIndianLimit(limit)
                    }}
                    search={indianSearch}
                    onSearchChange={setIndianSearch}
                  />
                </div>
              ) : null}
            </TabsContent>

            <TabsContent value="rds-to-rds" className="mt-4 flex-1 flex flex-col min-h-0">
              {rdsToRdsInvoicesLoading ? (
                <div className="flex flex-1 items-center justify-center py-20">
                  <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
                </div>
              ) : (
                <InvoiceDataTable
                  columns={rdsToRdsColumns}
                  data={rdsToRdsInvoices}
                  filterCategories={amountFilterCategories}
                  placeholder="No RDS to RDS invoices found."
                />
              )}
            </TabsContent>

            <TabsContent value="received" className="mt-4 flex-1 flex flex-col min-h-0">
              {receivedInvoicesLoading ? (
                <div className="flex flex-1 items-center justify-center py-20">
                  <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
                </div>
              ) : (
                <InvoiceDataTable
                  columns={receivedColumns}
                  data={receivedInvoices}
                  filterCategories={receivedFilterCategories}
                  placeholder="No received invoices found."
                />
              )}
            </TabsContent>
          </Tabs>

          {/* CUSTOM FULLSCREEN INVOICE MODAL */}
          {
            isViewInvoiceOpen && (
              <div className="fixed inset-0 z-100 flex flex-col bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-200 overflow-hidden">

                {/* MODAL HEADER */}
                <nav className="flex h-16 items-center justify-between px-6 bg-white border-b shadow-sm">
                  <div className="flex items-center gap-4">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 leading-none font-mono tracking-tight">
                        {(() => {
                          if (viewInvoiceType === "received") return receivedInvoiceDetail?.id || viewInvoice?.id
                          if (viewInvoiceType === "rds-to-rds") return rdsToRdsInvoiceDetail?.invoiceNo || rdsToRdsInvoiceDetail?.id || viewInvoice?.id
                          if (viewInvoiceType === "indian") return indianInvoiceDetail?.invoiceNo || indianInvoiceDetail?.invoice_no || viewInvoice?.id
                          if (viewInvoiceType === "issued") return invoiceDetail?.invoiceNo || invoiceDetail?.invoice_no || viewInvoice?.id
                          return viewInvoice?.id
                        })()}
                      </h2>
                      <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black mt-1.5">Tax Invoice Preview</p>
                    </div>
                  </div>

                  {/* VIEW CONTROLS */}
                  <div className="flex items-center bg-slate-50 border border-slate-100 rounded-xl px-1.5 py-1 shadow-sm">
                    <Button variant="ghost" size="icon" onClick={zoomOut} className="h-8 w-8 rounded-lg text-slate-500 hover:text-slate-900"><ZoomOut className="h-4 w-4" /></Button>
                    <div className="w-14 text-center">
                      <span className="text-[10px] font-mono font-black text-slate-600 tracking-tight">
                        {Math.round(zoom * 100)}%
                      </span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={zoomIn} className="h-8 w-8 rounded-lg text-slate-500 hover:text-slate-900"><ZoomIn className="h-4 w-4" /></Button>
                    <Separator orientation="vertical" className="mx-2 h-4 bg-slate-200" />
                    <Button variant="ghost" size="sm" onClick={fitScreen} className="text-[10px] font-black uppercase tracking-widest h-8 text-slate-500 hover:text-slate-900 px-3">
                      <Maximize className="h-3 w-3 mr-1.5" /> Fit
                    </Button>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      className="bg-slate-900 text-white hover:bg-slate-800 gap-2 font-bold h-9 text-xs rounded-lg px-4 disabled:opacity-60"
                      onClick={handlePrintInvoice}
                      disabled={pdfPrinting}
                    >
                      <Printer className="h-4 w-4" />
                      PRINT
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 rounded-lg border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 shadow-sm transition-all disabled:opacity-60"
                      onClick={handleDownloadInvoice}
                      disabled={pdfDownloading}
                      title="Download Invoice"
                    >
                      {pdfDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    </Button>
                    <Separator orientation="vertical" className="h-8 mx-1 bg-slate-100" />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setIsViewInvoiceOpen(false)
                        if (previewFile?.startsWith('blob:')) URL.revokeObjectURL(previewFile)
                      }}
                      className="h-9 w-9 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-900"
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                </nav>

                {/* VIEWPORT AREA */}
                <div className="flex-1 overflow-auto p-12 flex justify-center custom-scrollbar">
                  <div
                    className="relative transition-all duration-200 ease-out origin-top mb-20 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)]"
                    style={{ transform: `scale(${zoom})` }}
                  >
                    {/* ref is on the unscaled inner node so pdf capture gets natural A4 dimensions */}
                    <div ref={invoicePreviewRef}>
                      {renderInvoiceContent()}
                    </div>
                  </div>
                </div>
              </div>
            )
          }
        </main>
      </SidebarInset>

      {/* UPLOAD MODAL */}
      {
        isUploadModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
            <Card className="bg-white rounded-2xl shadow-2xl w-[540px] max-h-[90vh] overflow-hidden border-none animate-in zoom-in-95 duration-200">
              <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-indigo-50 rounded-xl flex items-center justify-center border border-indigo-100">
                    <Upload className="h-5 w-5 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider">Upload Received Invoice</h3>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black mt-0.5">Attach vendor document</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsUploadModalOpen(false)} className="h-9 w-9 rounded-full hover:bg-slate-200/50 text-slate-400">
                  <X className="h-5 w-5" />
                </Button>
              </div>
              
              <div className="p-8 space-y-8 overflow-y-auto max-h-[calc(90vh-80px)] scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Issue Date</label>
                    <input
                      type="date"
                      className="h-11 w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-4 outline-none focus:border-slate-400 transition-colors"
                      value={uploadFormData.date}
                      onChange={(e) => setUploadFormData({ ...uploadFormData, date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Due Date</label>
                    <input
                      type="date"
                      className="h-11 w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-4 outline-none focus:border-slate-400 transition-colors"
                      value={uploadFormData.dueDate}
                      onChange={(e) => setUploadFormData({ ...uploadFormData, dueDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Status</label>
                    <select
                      className="h-11 w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-4 outline-none focus:border-slate-400 transition-colors appearance-none cursor-pointer"
                      value={uploadFormData.status}
                      onChange={(e) => setUploadFormData({ ...uploadFormData, status: e.target.value })}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Overdue">Overdue</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Vendor</label>
                    <select
                      className="h-11 w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-4 outline-none focus:border-slate-400 transition-colors appearance-none cursor-pointer disabled:opacity-50"
                      value={uploadFormData.vendorId}
                      onChange={(e) => setUploadFormData({ ...uploadFormData, vendorId: e.target.value })}
                      disabled={vendorListLoading}
                    >
                      <option value="">{vendorListLoading ? "Loading vendors..." : "Select Vendor"}</option>
                      {vendorList?.map((v: any) => (
                        <option key={v.id} value={v.id}>{v.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Project / Description</label>
                  <input
                    type="text"
                    placeholder="e.g. Software License Renewal"
                    className="h-11 w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-4 outline-none focus:border-slate-400 transition-colors"
                    value={uploadFormData.description}
                    onChange={(e) => setUploadFormData({ ...uploadFormData, description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Amount</label>
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="0.00"
                        className="h-11 w-full text-xs font-black bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 outline-none focus:border-slate-400 transition-colors"
                        value={uploadFormData.amount}
                        onChange={(e) => setUploadFormData({ ...uploadFormData, amount: e.target.value })}
                      />
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">$</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Currency</label>
                    <select
                      className="h-11 w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-4 outline-none focus:border-slate-400 transition-colors appearance-none cursor-pointer"
                      value={uploadFormData.currencyId}
                      onChange={(e) => setUploadFormData({ ...uploadFormData, currencyId: e.target.value })}
                    >
                      <option value="">Select currency</option>
                      {currencies.map((c: any) => (
                        <option key={String(c.id)} value={String(c.id)}>{getCurrencySymbol(c.currencyCode)} {c.currencyCode}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Notes <span className="normal-case font-medium text-slate-400 ml-1">(Optional)</span></label>
                  <textarea
                    rows={2}
                    placeholder="Any additional notes..."
                    className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl p-4 outline-none focus:border-slate-400 resize-none transition-colors"
                    value={uploadFormData.notes}
                    onChange={(e) => setUploadFormData({ ...uploadFormData, notes: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Invoice Document</label>
                  <div className="relative group">
                    <input
                      type="file"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      accept=".pdf,.xls,.xlsx"
                      onChange={(e) => setUploadFormData({ ...uploadFormData, file: e.target.files ? e.target.files[0] : null })}
                    />
                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center bg-slate-50/50 group-hover:bg-slate-50 group-hover:border-indigo-200 transition-all">
                      <div className="h-12 w-12 bg-white rounded-full shadow-sm flex items-center justify-center mb-4 border border-slate-100">
                        <Upload className="h-5 w-5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                      </div>
                      <p className="text-xs font-bold text-slate-700">
                        {uploadFormData.file ? uploadFormData.file.name : "Click or drag to upload document"}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1 uppercase font-black tracking-widest">PDF, Excel (MAX 10MB)</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex items-center gap-4">
                  <Button
                    variant="ghost"
                    className="flex-1 text-xs font-bold text-slate-500 h-12 rounded-xl hover:bg-slate-100 transition-colors"
                    onClick={() => setIsUploadModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-[2] bg-slate-900 text-white hover:bg-slate-800 h-12 rounded-xl font-bold shadow-lg shadow-slate-200/50 disabled:opacity-50"
                    disabled={uploadReceivedInvoiceLoading}
                    onClick={handleUpload}
                  >
                    {uploadReceivedInvoiceLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    ) : (
                      <Check className="h-4 w-4 mr-2" />
                    )}
                    Upload Invoice
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )
      }

      {/* ── PAYMENT MODAL ──────────────────────────────────────────────── */}
      {
        isPaymentModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsPaymentModalOpen(false)}>
            <div className="bg-white rounded-2xl shadow-2xl w-[480px] overflow-hidden animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">
                    Record Payment {paymentTargetId ? `(${paymentTargetId})` : ''}
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-bold uppercase tracking-widest">
                    Outstanding: {
                      (() => {
                        let outstanding = 0;
                        let currency = "INR";
                        
                        if (paymentSource === "rds-to-rds") {
                          const inv = rdsToRdsInvoices.find(i => i.id === paymentTargetId);
                          outstanding = inv?.outstanding ?? 0;
                          currency = inv?.currency || "INR";
                        } else {
                          const inv = issuedInvoices.find(i => i.id === paymentTargetId) || indianInvoices.find(i => i.id === paymentTargetId);
                          if (inv) {
                            const netReceivable = (inv.claimedAmount ?? 0) - (inv.deductionAmount ?? 0);
                            outstanding = Math.max(netReceivable - (inv.receivedAmount ?? 0), 0);
                            currency = inv.currency || "INR";
                          }
                        }

                        return formatCurrency(outstanding, currency);
                      })()
                    }
                  </p>
                </div>
                <button onClick={() => setIsPaymentModalOpen(false)} className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-slate-200 text-slate-500 transition-colors">
                  <X className="h-4 w-4" />
                </button>
              </div>
              {/* Payment Type Selection */}
              <div className="px-6 pt-5 pb-1 flex gap-6">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentType"
                    value="Fully Paid"
                    checked={paymentType === 'Fully Paid'}
                    onChange={() => setPaymentType('Fully Paid')}
                    className="accent-emerald-600 w-4 h-4"
                  />
                  Fully Paid
                </label>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentType"
                    value="Partially Paid"
                    checked={paymentType === 'Partially Paid'}
                    onChange={() => setPaymentType('Partially Paid')}
                    className="accent-blue-600/70 w-4 h-4"
                  />
                  Partially Paid
                </label>
              </div>
              {/* Form */}
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Transaction ID</label>
                    <input
                      type="text"
                      placeholder="e.g. TXN-20240110"
                      className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-slate-400 focus:bg-white transition-colors"
                      value={paymentForm.transactionId}
                      onChange={(e) => setPaymentForm({ ...paymentForm, transactionId: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Bank Name</label>
                    <Select
                      value={paymentForm.bankName}
                      onValueChange={(value) => setPaymentForm({ ...paymentForm, bankName: value })}
                    >
                      <SelectTrigger className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg h-[34px] px-3 outline-none focus:ring-1 focus:ring-slate-400 focus:bg-white transition-colors">
                        <SelectValue placeholder="Select a bank" />
                      </SelectTrigger>
                      <SelectContent>
                        {banksLoading && (
                          <div className="flex items-center justify-center py-3">
                            <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                          </div>
                        )}
                        {!banksLoading && banks.map(b => (
                          <SelectItem key={b.id} value={b.name} className="text-xs">
                            {b.name} - {b.accountNumber} ({b.branch})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Payment Amount</label>
                    <div className="flex h-[34px] border border-slate-200 rounded-lg bg-slate-50 focus-within:border-slate-400 focus-within:bg-white transition-colors">
                      <select
                        value={paymentForm.currency}
                        onChange={(e) => setPaymentForm({ ...paymentForm, currency: e.target.value })}
                        className="w-[68px] shrink-0 text-xs font-bold bg-transparent border-none outline-none border-r border-slate-200 px-2 cursor-pointer"
                      >
                        {currencies.map((c: any) => (
                          <option key={c.id} value={c.currencyCode}>
                            {getCurrencySymbol(c.currencyCode)} {c.currencyCode}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        placeholder="0.00"
                        className="flex-1 min-w-0 text-xs font-medium bg-transparent border-none outline-none px-3"
                        value={paymentForm.paymentAmount}
                        onChange={(e) => setPaymentForm({ ...paymentForm, paymentAmount: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Payment Date</label>
                    <input
                      type="date"
                      className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-slate-400 focus:bg-white transition-colors h-[34px]"
                      value={paymentForm.paymentDate}
                      onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Received Amount</label>
                    <input
                      type="number"
                      placeholder="0.00"
                      className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-slate-400 focus:bg-white transition-colors h-[34px]"
                      value={paymentForm.receivedAmount}
                      onChange={(e) => setPaymentForm({ ...paymentForm, receivedAmount: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 bg-slate-50 flex justify-end gap-2 border-t border-slate-100">
                <Button variant="outline" size="sm" onClick={() => setIsPaymentModalOpen(false)}>Cancel</Button>
                <Button size="sm" disabled={paymentSubmitting} className={`text-white font-bold text-xs ${paymentType === 'Fully Paid' ? 'bg-emerald-600/70 hover:bg-emerald-700/70' : 'bg-blue-600/70 hover:bg-blue-700/70'} disabled:opacity-60`} onClick={handlePaymentSubmit}>
                  {paymentSubmitting ? <><Loader2 className="h-3 w-3 animate-spin mr-1" />Saving…</> : 'Confirm Payment'}
                </Button>
              </div>
            </div>
          </div>
        )
      }

      {/* ── CREATE INVOICE DIALOG ─────────────────────────────────────────── */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-md bg-white" onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">Create Invoice</DialogTitle>
            <p className="text-xs text-slate-500 mt-0.5">Select the company, customer, and project to continue.</p>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Company */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                <Building2 className="h-3 w-3" /> Company
              </label>
              <select
                className="w-full text-sm font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:border-slate-400 focus:bg-white transition-colors disabled:opacity-50"
                value={createForm.companyId}
                onChange={(e) => setCreateForm({ ...createForm, companyId: e.target.value })}
                disabled={companyLoading}
              >
                <option value="">
                  {companyLoading ? "Loading companies…" : "Select a company"}
                </option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Customer */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                <Users className="h-3 w-3" /> Customer
              </label>
              <select
                className="w-full text-sm font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:border-slate-400 focus:bg-white transition-colors disabled:opacity-50"
                value={createForm.customerId}
                onChange={(e) => {
                  const customerId = e.target.value;
                  setCreateForm({ ...createForm, customerId, projectId: "" });
                  if (customerId) {
                    dispatch(fetchProjects({ page: 1, limit: 100, customer_id: Number(customerId) }));
                  }
                }}
                disabled={customerLoading}
              >
                <option value="">
                  {customerLoading ? "Loading customers…" : "Select a customer"}
                </option>
                {customers.map((c) => (
                  <option key={c.id} value={String(c.id)}>{c.orgName}</option>
                ))}
              </select>
            </div>

            {/* Project */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                <FolderOpen className="h-3 w-3" /> Project
              </label>
              <select
                className="w-full text-sm font-medium bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:border-slate-400 focus:bg-white transition-colors disabled:opacity-50"
                value={createForm.projectId}
                onChange={(e) => setCreateForm({ ...createForm, projectId: e.target.value })}
                disabled={!createForm.customerId || projectLoading.list}
              >
                <option value="">
                  {!createForm.customerId
                    ? "Select a customer first"
                    : projectLoading.list
                    ? "Loading projects…"
                    : projects.length === 0
                    ? "No projects found"
                    : "Select a project"}
                </option>
                {projects.map((p) => (
                  <option key={p.id} value={String(p.id)}>{p.projectTitle}</option>
                ))}
              </select>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <button
              onClick={() => setIsCreateDialogOpen(false)}
              className="px-5 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleProceed}
              disabled={!canProceed}
              className="px-5 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Proceed
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
            {pendingDownload.type === "issued" && !invoiceDetailLoading && invoiceDetail && (
              invoiceDetail.currency === "INR" || viewInvoice?.currency === "INR"
                ? <IndiaInvoicePreview data={invoiceDetail} companyDetail={modalCompanyDetail} />
                : <UaeInvoicePreview data={invoiceDetail} companyDetail={modalCompanyDetail} />
            )}
            {pendingDownload.type === "indian" && !indianInvoiceDetailLoading && indianInvoiceDetail && (
              <IndiaInvoicePreview data={indianInvoiceDetail} companyDetail={modalCompanyDetail} />
            )}
          </div>
        </div>
      )}
    </SidebarProvider>
  )
}

export default InvoiceDashboard
