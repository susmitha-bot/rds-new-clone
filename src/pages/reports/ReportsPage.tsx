"use client"

import { useState } from "react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Download,
  Search,
  FileText,
  MoreHorizontal,
  Eye,
  Trash2
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// Reports using actual project data — vendors, companies, POs, invoices, assets
const reportData = [
  { id: "RPT-001", type: "Invoice", title: "RDS India — Monthly Invoice Summary (Feb 2025)", date: "2025-02-28", status: "Generated", author: "Prasad M G", size: "1.2 MB", company: "RDS India" },
  { id: "RPT-002", type: "Purchase Order", title: "Acme Global Solutions — PO Approval Report", date: "2025-02-25", status: "Generated", author: "John Doe", size: "890 KB", company: "RDS India" },
  { id: "RPT-003", type: "Vendor", title: "Vendor Spend Analysis — Tech Mahindra", date: "2025-02-20", status: "Generated", author: "Arjun K V", size: "2.1 MB", company: "RDS India" },
  { id: "RPT-004", type: "Financial", title: "RDS UAE — Q4 Revenue & Expense Report", date: "2025-01-15", status: "Generated", author: "Ahmed Al Maktoum", size: "3.4 MB", company: "RDS UAE" },
  { id: "RPT-005", type: "Asset", title: "IT Asset Registry — Quarterly Audit", date: "2025-02-10", status: "Review", author: "Arjun K V", size: "1.8 MB", company: "RDS India" },
  { id: "RPT-006", type: "Invoice", title: "RDS Australia — Outstanding Invoice Tracker", date: "2025-02-15", status: "Draft", author: "James Mitchell", size: "670 KB", company: "RDS Australia" },
  { id: "RPT-007", type: "Purchase Order", title: "Build-IT Corp — Hardware Procurement Summary", date: "2025-01-30", status: "Generated", author: "Sarah Tech", size: "1.5 MB", company: "RDS India" },
  { id: "RPT-008", type: "Financial", title: "RDS India — GST Filing Report (Q3 FY25)", date: "2025-01-10", status: "Generated", author: "Prasad M G", size: "4.2 MB", company: "RDS India" },
  { id: "RPT-009", type: "Vendor", title: "Cloud House Technologies — Service Agreement Report", date: "2025-02-05", status: "Draft", author: "Mr Aswin", size: "920 KB", company: "RDS India" },
  { id: "RPT-010", type: "Asset", title: "Software License Compliance — Annual Review", date: "2025-01-20", status: "Review", author: "Arjun K V", size: "2.6 MB", company: "RDS India" },
  { id: "RPT-011", type: "Financial", title: "RDS UAE — VAT Return Summary (2024)", date: "2025-02-01", status: "Generated", author: "Ahmed Al Maktoum", size: "1.9 MB", company: "RDS UAE" },
  { id: "RPT-012", type: "Invoice", title: "RDS India to RDS Australia — Inter-company Billing", date: "2025-02-18", status: "Generated", author: "Prasad M G", size: "540 KB", company: "RDS India" },
]

const statusColor: Record<string, string> = {
  Generated: "bg-emerald-50 text-emerald-700",
  Draft: "bg-slate-100 text-slate-600",
  Review: "bg-amber-50 text-amber-700",
}

const typeColor: Record<string, string> = {
  Financial: "bg-blue-50 text-blue-700",
  Invoice: "bg-violet-50 text-violet-700",
  Vendor: "bg-rose-50 text-rose-700",
  Asset: "bg-teal-50 text-teal-700",
  "Purchase Order": "bg-orange-50 text-orange-700",
}

export default function ReportsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [activeFilter, setActiveFilter] = useState("all")

  const filteredReports = reportData.filter(report => {
    const matchesSearch = report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.company.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = activeFilter === "all" || report.type.toLowerCase() === activeFilter
    return matchesSearch && matchesType
  })

  const categories = ["all", "financial", "invoice", "purchase order", "vendor", "asset"]

  return (
    <SidebarInset className="bg-white">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
        <div className="flex w-full items-center gap-2">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
          <h1 className="text-base font-semibold">Reports</h1>
        </div>
      </header>

      <div className="flex flex-col gap-8 p-8 max-w-400 mx-auto w-full min-h-screen">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-primary">Reports</h1>
            <p className="text-muted-foreground text-sm hidden sm:block">View, manage, and download reports across RDS entities.</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize transition-all duration-200 cursor-pointer ${activeFilter === cat
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
                  }`}
              >
                {cat === "all" ? "All" : cat}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="Search reports..."
              className="pl-9 h-9 text-sm rounded-lg border-slate-200 bg-slate-50/80 focus-visible:bg-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200">
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Report</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Category</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Company</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Author</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Date</th>
                <th className="text-left px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Status</th>
                <th className="text-right px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReports.length > 0 ? (
                filteredReports.map((report) => (
                  <tr key={report.id} className="group hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 group-hover:bg-white transition-colors">
                          <FileText className="h-4 w-4 text-slate-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800 text-[13px] leading-tight truncate max-w-xs">{report.title}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{report.id} · {report.size}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium ${typeColor[report.type] || "bg-slate-100 text-slate-600"}`}>
                        {report.type}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 text-[13px] font-medium whitespace-nowrap">{report.company}</td>
                    <td className="px-5 py-3.5 text-slate-500 text-[13px] whitespace-nowrap">{report.author}</td>
                    <td className="px-5 py-3.5 text-slate-500 text-[13px] tabular-nums whitespace-nowrap">{report.date}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium ${statusColor[report.status] || "bg-slate-100 text-slate-600"}`}>
                        {report.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-slate-400 hover:text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-slate-400 hover:text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <MoreHorizontal className="h-3.5 w-3.5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem className="text-xs gap-2">
                              <Eye className="h-3.5 w-3.5" /> View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-xs gap-2">
                              <Download className="h-3.5 w-3.5" /> Download
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-xs gap-2 text-red-600 focus:text-red-600">
                              <Trash2 className="h-3.5 w-3.5" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <FileText className="h-8 w-8 text-slate-200 mx-auto mb-3" />
                    <p className="text-sm text-slate-400 font-medium">No reports found</p>
                    <p className="text-xs text-slate-300 mt-1">Try adjusting your search or filter criteria.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-400">
            Showing <span className="font-medium text-slate-600">{filteredReports.length}</span> of {reportData.length} reports
          </p>
        </div>
      </div>
    </SidebarInset>
  )
}
