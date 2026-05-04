"use client"

import { useState, useEffect, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchStaffProjects } from "@/store/slices/staffProjectSlice"
import { Search, Mail, Phone, Filter } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StaffSidebar } from "@/components/staff/staff-sidebar"
import {
  IconChevronsLeft,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsRight,
} from "@tabler/icons-react"

const getInitials = (name: string) =>
  name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)

const STATUS_STYLES: Record<string, string> = {
  "in progress": "bg-emerald-50 text-emerald-700",
  "completed":   "bg-sky-50 text-sky-700",
  "need review": "bg-rose-50 text-rose-700",
  "on hold":     "bg-slate-100 text-slate-600",
}

const StaffProjectList = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { projects, loading, total, totalPages } = useAppSelector(s => s.staffProject)

  const [search,          setSearch]          = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [statusFilter,    setStatusFilter]    = useState("all")
  const [pageSize,        setPageSize]        = useState(10)
  const [currentPage,     setCurrentPage]     = useState(1)

  // Debounce search — 400 ms
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400)
    return () => clearTimeout(t)
  }, [search])

  // Reset to page 1 on search / filter change
  useEffect(() => { setCurrentPage(1) }, [debouncedSearch, statusFilter])

  // Server-side fetch
  useEffect(() => {
    const params: any = { page: currentPage, limit: pageSize }
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim()
    if (statusFilter !== "all")  params.status = statusFilter
    dispatch(fetchStaffProjects(params))
  }, [dispatch, debouncedSearch, statusFilter, pageSize, currentPage])

  const rows = useMemo(() => projects.map((p: any) => ({
    id:         p.id,
    title:      p.projectTitle ?? "—",
    category:   p.industryType ?? "—",
    clientName: p.customer?.orgName ?? "—",
    location:   p.address ?? "—",
    status:     (p.status ?? "").toLowerCase(),
    endDate:    p.endDate
                  ? new Date(p.endDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
                  : "—",
    managers:   Array.isArray(p.projectManager) ? p.projectManager : [],
  })), [projects])

  return (
    <SidebarProvider style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
      <StaffSidebar variant="inset" />

      <SidebarInset className="bg-white max-h-[95vh] overflow-hidden flex flex-col">

        {/* ── Top bar ──────────────────────────────────── */}
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
          <h1 className="text-base font-semibold">Projects</h1>
        </header>

        {/* ── Controls bar ─────────────────────────────── */}
        <div className="shrink-0 px-6 pt-5 pb-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">Projects</span>
            <div className="h-4 w-px bg-muted-foreground/10" />
            <span className="text-[11px] text-muted-foreground/60 font-medium">{total} Total</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
              <Input
                placeholder="Search projects..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="h-9 w-60 pl-9 text-xs border-muted-foreground/10 bg-muted/5 focus-visible:ring-1 focus-visible:ring-primary/20 rounded-lg"
              />
            </div>

            <Filter className="h-4 w-4 text-muted-foreground/40 shrink-0" />
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v)}>
              <SelectTrigger className="h-9 w-36 text-xs border-muted-foreground/10">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="in progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="on hold">On Hold</SelectItem>
                <SelectItem value="need review">Need Review</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* ── Table (inner scroll) ─────────────────────── */}
        <div className="flex-1 min-h-0 px-6 overflow-hidden flex flex-col">
          <div className="flex-1 min-h-0 rounded-xl border border-slate-100 shadow-sm overflow-y-auto">
            <Table >
              <TableHeader className="bg-slate-50 sticky top-0 z-20 shadow-sm">
                <TableRow className="hover:bg-transparent border-b border-slate-100">
                  <TableHead className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Project Name</TableHead>
                  <TableHead className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Client / Location</TableHead>
                  <TableHead className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Project Manager</TableHead>
                  <TableHead className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Status</TableHead>
                  <TableHead className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Due Date</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center">
                      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600" />
                        Loading projects...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : rows.length > 0 ? (
                  rows.map(row => (
                    <TableRow
                      key={row.id}
                      className="group hover:bg-slate-50 border-b border-slate-100 last:border-0 cursor-pointer transition-colors"
                      onClick={() => navigate(`/staff/project/${row.id}`)}
                    >
                      {/* Project Name */}
                      <TableCell className="py-3 px-4 border-none">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800">{row.title}</span>
                          {row.category && row.category !== "—" && (
                            <span className="text-[11px] text-slate-400 mt-0.5">{row.category}</span>
                          )}
                        </div>
                      </TableCell>

                      {/* Client / Location */}
                      <TableCell className="py-3 px-4 border-none">
                        <div className="flex flex-col max-w-[180px]">
                          <span className="font-medium text-slate-700 truncate">{row.clientName}</span>
                          <span className="text-[11px] text-slate-400 truncate">{row.location}</span>
                        </div>
                      </TableCell>

                      {/* Project Lead */}
                      <TableCell className="py-3 px-4 border-none">
                        {row.managers.length === 0 ? (
                          <span className="text-[11px] text-slate-300 italic">Unassigned</span>
                        ) : (
                          <Popover>
                            <PopoverTrigger asChild onClick={e => e.stopPropagation()}>
                              <button className="flex items-center -space-x-2.5 hover:opacity-80 transition-opacity p-1 rounded-full outline-none">
                                {row.managers.slice(0, 3).map((pm: any, i: number) => (
                                  <Avatar key={i} className="h-8 w-8 border-2 border-white ring-1 ring-slate-200 shadow-sm">
                                    <AvatarImage src={pm.profilePic || undefined} />
                                    <AvatarFallback className="bg-slate-50 text-slate-600 text-[10px] font-bold uppercase">
                                      {getInitials(pm.name || "?")}
                                    </AvatarFallback>
                                  </Avatar>
                                ))}
                                {row.managers.length > 3 && (
                                  <div className="h-8 w-8 rounded-full border-2 border-white bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-500 ring-1 ring-slate-200 shadow-sm z-10">
                                    +{row.managers.length - 3}
                                  </div>
                                )}
                              </button>
                            </PopoverTrigger>
                            <PopoverContent align="center" className="w-80 p-0 shadow-xl border-slate-200 rounded-xl overflow-hidden" onClick={e => e.stopPropagation()}>
                              <div className="bg-slate-50/50 px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-900">Project Managers</span>
                                <Badge variant="outline" className="bg-white text-[10px] font-normal text-slate-500 h-5 px-2 border-slate-100">
                                  {row.managers.length} {row.managers.length === 1 ? "Member" : "Members"}
                                </Badge>
                              </div>
                              <div className="flex flex-col max-h-72 overflow-y-auto">
                                {row.managers.map((pm: any, i: number) => (
                                  <div key={i} className="flex items-start gap-3 p-4 hover:bg-slate-50 border-b border-slate-100 last:border-0">
                                    <Avatar className="h-9 w-9 shrink-0">
                                      <AvatarImage src={pm.profilePic || undefined} />
                                      <AvatarFallback className="bg-slate-100 text-slate-600 text-[10px] font-bold uppercase">
                                        {getInitials(pm.name || "?")}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center justify-between mb-0.5">
                                        <span className="text-sm font-semibold text-slate-900 truncate">{pm.name}</span>
                                        <span className="text-[10px] text-slate-500 uppercase tracking-wider bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                                          {pm.role || "Manager"}
                                        </span>
                                      </div>
                                      <div className="flex flex-col gap-1 mt-1">
                                        {pm.email && (
                                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                                            <Mail className="h-3 w-3 shrink-0" />
                                            <span className="truncate">{pm.email}</span>
                                          </div>
                                        )}
                                        {pm.mobile && (
                                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                                            <Phone className="h-3 w-3 shrink-0" />
                                            <span className="truncate">{pm.mobile}</span>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </PopoverContent>
                          </Popover>
                        )}
                      </TableCell>

                      {/* Status */}
                      <TableCell className="py-3 px-4 border-none text-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${STATUS_STYLES[row.status] ?? "bg-gray-50 text-gray-600"}`}>
                          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
                          {row.status || "—"}
                        </span>
                      </TableCell>

                      {/* Due Date */}
                      <TableCell className="py-3 px-4 border-none text-center">
                        <span className="text-xs font-mono font-medium text-slate-500 bg-slate-50 px-2 py-1 rounded">
                          {row.endDate}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-40 text-center">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <div className="p-4 bg-slate-50 rounded-full">
                          <Search className="h-6 w-6 text-slate-300" />
                        </div>
                        <p className="text-sm font-semibold text-slate-500">No projects found</p>
                        <p className="text-xs text-slate-400">Try adjusting your search or filters.</p>
                        {(search || statusFilter !== "all") && (
                          <Button variant="link" className="text-xs text-blue-600 h-auto p-0"
                            onClick={() => { setSearch(""); setStatusFilter("all") }}>
                            Clear filters
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* ── Pagination ──────────────────────────────── */}
        <div className="shrink-0 px-6 py-4 flex items-center justify-between">
          <span className="text-[11px] font-medium text-muted-foreground/60 tracking-tight">
            Displaying {rows.length} of {total} projects
          </span>

          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center gap-3">
              <Label className="text-[11px] font-bold text-muted-foreground/70 uppercase">Per page</Label>
              <Select
                value={pageSize.toString()}
                onValueChange={val => { setPageSize(Number(val)); setCurrentPage(1) }}
              >
                <SelectTrigger size="sm" className="h-8 w-16 text-[11px] font-semibold border-muted-foreground/10 shadow-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent side="top">
                  {[10, 20, 30, 50].map(n => (
                    <SelectItem key={n} value={n.toString()} className="text-xs">{n}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1.5">
              <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all"
                onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>
                <IconChevronsLeft className="h-3.5 w-3.5" />
              </Button>
              <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                <IconChevronLeft className="h-3.5 w-3.5" />
              </Button>
              <div className="px-3 text-[11px] font-bold text-muted-foreground">
                {currentPage} / {totalPages || 1}
              </div>
              <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all"
                onClick={() => setCurrentPage(p => Math.min(totalPages || 1, p + 1))} disabled={currentPage >= (totalPages || 1)}>
                <IconChevronRight className="h-3.5 w-3.5" />
              </Button>
              <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all"
                onClick={() => setCurrentPage(totalPages || 1)} disabled={currentPage >= (totalPages || 1)}>
                <IconChevronsRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>

      </SidebarInset>
    </SidebarProvider>
  )
}

export default StaffProjectList
