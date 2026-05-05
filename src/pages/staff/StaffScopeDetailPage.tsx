"use client"

import React, { useState, useMemo, useEffect } from "react"
import { useParams, useLocation, useNavigate } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { api } from "@/services/EventService"
import { fetchStaffScopeById } from "@/store/slices/staffScopeSlice"
import { fetchStaffProjectById } from "@/store/slices/staffProjectSlice"
import { fetchStaffSubscopes } from "@/store/slices/staffSubscopeSlice"
import { fetchStaffClaims, createStaffClaim } from "@/store/slices/staffActivityClaimSlice"
import { fetchStaffTechnicalUpdates, createStaffTechnicalUpdate } from "@/store/slices/staffTechnicalUpdateSlice"
import {
    flexRender,
    getCoreRowModel,
    useReactTable,
    type ColumnDef,
} from "@tanstack/react-table"
import {
    Calendar,
    Clock,
    Plus,
    CheckCircle2,
    ExternalLink,
    FileText,
    ChevronDown,
    Target,
    Mail,
    Phone
} from "lucide-react"
import {
    IconChevronLeft,
    IconChevronRight,
    IconChevronsLeft,
    IconChevronsRight
} from "@tabler/icons-react"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { StaffSidebar } from "@/components/staff/staff-sidebar"
// import { StaffHeader } from "@/components/staff/staff-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import StaffSubscopeTable from "@/components/staff/projects/SubscopeTable"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"


function normalizeSheetStatus(raw: string | undefined | null): string {
    const s = (raw ?? "").toLowerCase().trim()
    if (s === "completed" || s === "done") return "completed"
    if (s === "in-progress" || s === "in progress" || s === "active") return "in-progress"
    if (s === "on hold" || s === "on-hold") return "on hold"
    if (s === "planning") return "planning"
    return "created"
}

export default function StaffScopeDetails() {
    const { id } = useParams<{ id: string }>()
    const location = useLocation()
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const { selectedScope } = useAppSelector(s => s.staffScope)
    const { selectedProject } = useAppSelector(s => s.staffProject)
    const { subscopes } = useAppSelector(s => s.staffSubscope)
    const { claims: hourClaims, loading: claimsLoading, creating: claimCreating, meta: claimMeta } = useAppSelector(s => s.staffActivityClaim)
    const { updates: progressUpdatesData, loading: updatesLoading, creating: updateCreating, meta: updateMeta } = useAppSelector(s => s.staffTechnicalUpdate)

    const PAGE_LIMIT = 5
    const [claimPage, setClaimPage] = useState(1)
    const [updatePage, setUpdatePage] = useState(1)

    const projectId = (location.state as any)?.projectId

    useEffect(() => {
        if (id && projectId) {
            dispatch(fetchStaffScopeById({ projectId, scopeId: id }))
            dispatch(fetchStaffProjectById({ id: projectId }))
        }
        if (id) {
            dispatch(fetchStaffSubscopes({ scopeId: id }))
        }
    }, [dispatch, id, projectId])

    useEffect(() => {
        if (id) dispatch(fetchStaffClaims({ scopeId: id, page: claimPage, limit: PAGE_LIMIT }))
    }, [dispatch, id, claimPage])

    useEffect(() => {
        if (id) dispatch(fetchStaffTechnicalUpdates({ scopeId: id, page: updatePage, limit: PAGE_LIMIT }))
    }, [dispatch, id, updatePage])

    const scope = useMemo(() => {
        if (!selectedScope) return null
        const s = selectedScope as any
        return {
            id: s.id,
            title: s.scope_title || s.name || s.title || "—",
            category: s.scope_type || s.type || "—",
            status: s.status || "N/A",
            priority: s.priority ?? "Medium",
            startDate: s.start_date && !(s.start_date as string).startsWith("0001-01-01")
                ? new Date(s.start_date as string).toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" })
                : "N/A",
            deliveryDate: s.end_date && !(s.end_date as string).startsWith("0001-01-01")
                ? new Date(s.end_date as string).toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" })
                : "N/A",
            totalHours: s.total_hours ?? s.totalHours ?? "0",
            assignedHours: s.assigned_hours ?? s.assignedHours ?? "1",
            description: s.description ?? "",
            links: s.links ?? [],
            assignedSheets: (
                (s.model_custom?.sheet_details || s.model_2d?.sheet_details || []).map((sh: any) => ({
                    ...sh,
                    name: sh.sheet_name || sh.name || "—",
                    status: normalizeSheetStatus(sh.current_status || sh.status)
                }))
            ) as any[],
            progress: s.total_progress_percentage ?? s.progress ?? 0,
            assignees: s.scope_assignees ?? [],
            totalWorkTime: s.total_work_time ?? 0,
        }
    }, [selectedScope])

    const formattedWorkTime = useMemo(() => {
        if (typeof scope?.totalWorkTime !== 'number') return "0 Hr 0 min";
        const totalSeconds = Math.floor(scope.totalWorkTime / 1e9);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        return `${hours} Hr ${minutes} min`;
    }, [scope?.totalWorkTime])

    const mappedSubscopes = useMemo(() => subscopes.map((s: any) => ({
        id: String(s.id),
        scopeId: id!,
        title: s.subtask_title ?? s.title ?? s.name ?? "—",
        parentScope: scope?.title ?? "—",
        status: s.status ?? "—",
        assignees: (s.subtask_assignees ?? []).map((a: any) => ({
            name: a.employee?.name ?? a.Employee?.name ?? "?",
            color: "bg-slate-100",
        })),
        dueDate: s.end_date ? new Date(s.end_date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—",
        priority: (s.priority ?? "Medium") as "High" | "Medium" | "Low",
        progress: s.total_progress_percentage ?? s.progress ?? 0,
        description: s.description ?? "",
    })), [subscopes, id, scope?.title])

    const [activeSheets, setActiveSheets] = useState<any[]>(scope?.assignedSheets || [])

    // Update activeSheets when scope changes
    React.useEffect(() => {
        if (scope?.assignedSheets) {
            setActiveSheets(scope.assignedSheets)
        }
    }, [scope])

    const handleSheetStatusChange = async (sheetId: string, newStatus: string) => {
        const prevSheets = activeSheets
        setActiveSheets(prev => prev.map(s => s.id === sheetId ? { ...s, status: newStatus } : s))
        const userId = localStorage.getItem("userId")
        const isCustom = (selectedScope as any)?.scope_type === "custom"
        const sheetSegment = isCustom ? "custom_sheet" : "sheet"
        try {
            await api.patchEvent(
                `/api/v1/staff/${userId}/project/${projectId}/scope/${id}/${sheetSegment}/${sheetId}/update_status`,
                { status: newStatus }
            )
        } catch {
            setActiveSheets(prevSheets)
        }
    }


    const progressUpdates = useMemo(() =>
        progressUpdatesData.map((item: any) => ({
            id: item.id,
            date: item.date ? new Date(item.date).toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" }) : "—",
            description: item.update_description ?? item.description ?? "",
            author: item.employee?.name ?? "—",
        })), [progressUpdatesData])

    const [showFullDesc, setShowFullDesc] = useState(false)
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)
    const [isClaimModalOpen, setIsClaimModalOpen] = useState(false)
    const [updateData, setUpdateData] = useState({ description: "" })
    const [claimData, setClaimData] = useState({
        type: "Meeting",
        hours: 0,
        description: ""
    })

    // --- TanStack Table Setup for Hour Claims ---
    const claimColumns = React.useMemo<ColumnDef<any>[]>(() => [
        {
            accessorKey: "date",
            header: "Date",
            cell: ({ row }) => {
                const d = row.original.date
                const formatted = d ? new Date(d).toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" }) : "—"
                return <span className="text-xs text-slate-500 font-medium">{formatted}</span>
            },
        },
        {
            accessorKey: "type",
            header: "Type",
            cell: ({ row }) => <span className="text-xs font-bold text-slate-700">{row.original.type}</span>,
        },
        {
            accessorKey: "hours",
            header: () => <div className="text-center">Hours</div>,
            cell: ({ row }) => <div className="text-center font-bold text-xs text-slate-700">{row.original.hours}h</div>,
        },
        {
            accessorKey: "description",
            header: "Description",
            cell: ({ row }) => (
                <div className="py-2 min-w-[200px]">
                    <p className="text-xs text-slate-600 leading-relaxed font-medium line-clamp-2 hover:line-clamp-none transition-all cursor-help">{row.original.description || "--"}</p>
                </div>
            ),
        },
        {
            accessorKey: "status",
            header: () => <div className="text-right">Status</div>,
            cell: ({ row }) => (
                <div className="text-right">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${row.original.status === 'Approved' ? 'bg-teal-50 text-teal-700 border border-teal-200' :
                        row.original.status === 'Rejected' ? 'bg-red-50 text-red-700 border border-red-200' :
                            'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}>
                        {row.original.status === 'Approved' && <CheckCircle2 className="h-3 w-3" />}
                        {row.original.status}
                    </span>
                </div>
            ),
        }
    ], [])

    const claimTable = useReactTable({
        data: hourClaims,
        columns: claimColumns,
        getCoreRowModel: getCoreRowModel(),
    })

    // --- TanStack Table Setup for Progress Updates ---
    const updateColumns = React.useMemo<ColumnDef<any>[]>(() => [
        {
            accessorKey: "date",
            header: "Date",
            cell: ({ row }) => <span className="text-xs text-slate-500 font-medium align-top">{row.original.date}</span>,
        },
        {
            accessorKey: "description",
            header: "Description",
            cell: ({ row }) => (
                <div className="py-2">
                    <p className="text-xs text-slate-600 leading-relaxed font-medium whitespace-pre-wrap">{row.original.description}</p>
                </div>
            ),
        },
        {
            accessorKey: "author",
            header: () => <div className="text-center">Posted By</div>,
            cell: ({ row }) => <div className="text-center text-xs font-bold text-slate-600 align-top">{row.original.author}</div>,
        }
    ], [])

    const updateTable = useReactTable({
        data: progressUpdates,
        columns: updateColumns,
        getCoreRowModel: getCoreRowModel(),
    })

    if (!scope) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-muted-foreground font-bold">Scope not found</p>
            </div>
        )
    }

    return (
        <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
            <StaffSidebar variant="inset" />
            <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
                {/* HEADER */}
                <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                    <div className="flex w-full items-center gap-2">
                        <SidebarTrigger className="-ml-1" />
                        <Separator
                            orientation="vertical"
                            className="mx-2 data-[orientation=vertical]:h-4"
                        />
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/staff/projects")}>Projects</span>
                            <Separator orientation="vertical" className="h-3">/</Separator>
                            <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => navigate(`/staff/project/${projectId}`)}>
                                {(selectedProject as any)?.projectTitle || "Loading..."}
                            </span>
                            <Separator orientation="vertical" className="h-3">/</Separator>
                            <span className="font-semibold text-foreground">{scope?.title || "—"}</span>
                        </div>
                    </div>
                </header>
                <div className="h-[calc(100vh-3rem)] overflow-y-auto">
                    <div className="p-4 md:p-10 max-w-400 mx-auto w-full">

                        {/* Header Section Sync with ScopeDetailpage */}
                        <section className="border-b border-slate-300 pb-8">
                            <div className="flex flex-col md:flex-row justify-between gap-6">
                                <div className="flex-1">
                                    <span className="rounded-md bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-700 border border-teal-100">
                                        {scope.category || "—"}
                                    </span>
                                    <h2 className="text-2xl font-bold mt-4 tracking-tight text-slate-900 leading-tight">{scope.title || "—"}</h2>
                                    <div className="mt-3 flex items-center gap-6 text-xs text-slate-500">
                                        <div className="flex items-center gap-2"><Calendar className="h-4 w-4 opacity-70" /><span>Started: <b className="text-slate-700">{scope.startDate}</b></span></div>
                                        <div className="h-4 w-px bg-slate-200" />
                                        <div className="flex items-center gap-2">
                                            <Target className="h-4 w-4 text-[#cf7676ff]" />
                                            <span className="font-medium text-[#cf7676ff]">Due: {scope.deliveryDate}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-10 pr-4">
                                    <div>
                                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Status</p>
                                        <Badge className={`uppercase tracking-tighter text-[10px] ${scope.status === 'Urgent' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-teal-50 text-teal-600 border-teal-100'}`}>
                                            {scope.status}
                                        </Badge>
                                    </div>
                                    <div className="h-10 w-px bg-slate-200 self-center" />
                                    <div>
                                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Priority</p>
                                        <Badge variant="outline" className={`uppercase tracking-tighter text-[10px] border-0 ${scope.priority === 'High' ? 'text-red-400 bg-red-50/50' : scope.priority === 'Medium' ? 'text-amber-400 bg-amber-50/50' : 'text-teal-400 bg-teal-50/50'}`}>
                                            {scope.priority}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                            {scope.description && (
                                <div className="pt-4 border-t border-slate-100 mt-6">
                                    <p
                                        className="text-sm leading-relaxed text-slate-600 whitespace-pre-wrap transition-all duration-300"
                                        style={{
                                            display: "-webkit-box",
                                            WebkitBoxOrient: "vertical",
                                            WebkitLineClamp: showFullDesc ? "unset" : 3,
                                            overflow: "hidden",
                                        }}
                                    >
                                        {scope.description || "No description provided."}
                                    </p>
                                    {scope.description.length > 180 && (
                                        <button
                                            onClick={() => setShowFullDesc(!showFullDesc)}
                                            className="mt-3 text-[11px] font-black uppercase tracking-widest text-teal-700 flex items-center gap-1 hover:text-teal-800 transition-colors cursor-pointer"
                                        >
                                            {showFullDesc ? "Read less" : "Read full brief"}
                                        </button>
                                    )}

                                    {/* Related Resources */}
                                    {scope.links && scope.links.length > 0 && (
                                        <div className="mt-6 pt-6 border-t border-slate-50">
                                            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3">Related Resources</h4>
                                            <div className="flex flex-wrap gap-2 items-start">
                                                {scope.links.map((link: { label: string; url: string }, index: number) => (
                                                    <a
                                                        key={index}
                                                        href={link.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-2 px-3 py-1 bg-gray-50 hover:bg-gray-100 text-primary rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors border border-gray-200/50"
                                                    >
                                                        {link.label}
                                                        <ExternalLink className="h-3 w-3 opacity-50" />
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Assigned Sheets */}
                            {activeSheets.length > 0 && (
                                <div className="mt-6 pt-6 border-t border-slate-100">
                                    <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3">Assigned Sheets</h4>
                                    <div className="space-y-2">
                                        {activeSheets.map((sheet) => (
                                            <div key={sheet.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg border border-slate-100 bg-slate-50/50">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded bg-white border border-slate-200 flex items-center justify-center shrink-0">
                                                        <FileText className="h-4 w-4 text-slate-400" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-bold text-slate-700">{sheet.name}</p>
                                                        <p className="text-[10px] font-semibold text-slate-400">${sheet.price.toLocaleString()}</p>
                                                    </div>
                                                </div>
                                                <div className="relative w-28">
                                                    <select
                                                        value={sheet.status}
                                                        onChange={(e) => handleSheetStatusChange(sheet.id, e.target.value)}
                                                        className={`appearance-none w-full pl-3 pr-8 py-1 rounded-full text-[9px] uppercase tracking-wider font-bold h-6 border focus:outline-none focus:ring-1 focus:ring-slate-300 cursor-pointer ${sheet.status === "completed"
                                                            ? "bg-teal-50 text-teal-700 border-teal-200"
                                                            : sheet.status === "in-progress"
                                                                ? "bg-slate-100 text-slate-700 border-slate-200"
                                                                : "bg-amber-50 text-amber-700 border-amber-200"
                                                            }`}
                                                    >
                                                        <option value="created" className="bg-white text-slate-700">Pending</option>
                                                        <option value="in-progress" className="bg-white text-slate-700">Active</option>
                                                        <option value="completed" className="bg-white text-slate-700">Done</option>
                                                    </select>
                                                    <ChevronDown className={`absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 pointer-events-none ${sheet.status === "completed" ? "text-teal-700" : sheet.status === "in-progress" ? "text-slate-500" : "text-amber-700"}`} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            <div className="mt-8 space-y-2">
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black uppercase text-slate-400">Scope Progress</span>
                                    <span className="text-sm font-bold text-teal-700">{scope.progress}%</span>
                                </div>
                                <Progress value={scope.progress} className="h-1.5" />
                            </div>
                        </section>




                        {/* Right Column: Status & Team */}
                        <section className="pt-10">
                            <div className="flex gap-10 w-full justify-between">

                                {/* Status Card */}
                                <div className="rounded-2xl border border-slate-200 w-full p-8 shadow-sm bg-white">
                                    <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-2 text-slate-400">Current Progress</h3>
                                    <div className="flex items-baseline gap-2 mb-2">
                                        <span className="text-5xl font-black text-slate-900">{formattedWorkTime.split(' ')[0]}</span>
                                        <span className="text-xs font-bold text-slate-400 uppercase">Hr</span>
                                        <span className="text-2xl font-bold text-slate-900 ml-2">{formattedWorkTime.split(' ')[2]}</span>
                                        <span className="text-xs font-bold text-slate-400 uppercase">min</span>
                                    </div>
                                    <p className="text-xs font-medium text-slate-500 mt-4 leading-relaxed">Total working hours recorded for current scope deliverables</p>


                                </div>

                                {/* Team Card stub */}
                                <div className="rounded-2xl border border-slate-200 p-6 w-full bg-white shadow-sm">
                                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">Collaboration</h3>
                                    <div className="flex -space-x-2">
                                        {scope.assignees.slice(0, 4).map((assignee: any) => {
                                            const emp = assignee.employee || {};
                                            const initials = emp.name
                                                ? emp.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
                                                : "??";

                                            return (
                                                <Popover key={assignee.employee_id}>
                                                    <PopoverTrigger asChild>
                                                        <Avatar className="h-10 w-10 border-2 border-white cursor-pointer hover:scale-105 transition-transform">
                                                            <AvatarImage src={emp.profilePic} alt={emp.name} />
                                                            <AvatarFallback className="bg-slate-100 text-[10px] font-bold text-slate-500">
                                                                {initials}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                    </PopoverTrigger>
                                                    <PopoverContent align="start" className="w-80 p-5 shadow-xl border-slate-100">
                                                        <div className="flex flex-col gap-3">
                                                            <div className="flex items-start justify-between gap-4">
                                                                <h4 className="font-bold text-slate-900 leading-tight">{emp.name}</h4>
                                                                <Badge variant="outline" className="bg-slate-50 text-[9px] font-black uppercase text-slate-500 tracking-wider px-2 py-0.5 whitespace-nowrap border-slate-200">
                                                                    {emp.role || "MEMBER"}
                                                                </Badge>
                                                            </div>
                                                            <div className="space-y-2 mt-1">
                                                                <div className="flex items-center gap-2.5 text-[11px] text-slate-500 font-medium">
                                                                    <div className="h-7 w-7 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                                                                        <Mail className="h-3.5 w-3.5" />
                                                                    </div>
                                                                    <span>{emp.email || "—"}</span>
                                                                </div>
                                                                <div className="flex items-center gap-2.5 text-[11px] text-slate-500 font-medium">
                                                                    <div className="h-7 w-7 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                                                                        <Phone className="h-3.5 w-3.5" />
                                                                    </div>
                                                                    <span>{emp.mobile || emp.personalMobile || "—"}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </PopoverContent>
                                                </Popover>
                                            );
                                        })}
                                        {scope.assignees.length > 4 && (
                                            <div className="h-10 w-10 rounded-full border-2 border-white bg-[#2f7d78] flex items-center justify-center text-[10px] font-bold text-white relative z-10">
                                                +{scope.assignees.length - 4}
                                            </div>
                                        )}
                                        {scope.assignees.length === 0 && (
                                            <div className="h-10 w-10 rounded-full border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-400">
                                                --
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-xs font-medium text-slate-500 mt-4 leading-relaxed">
                                        {scope.assignees.length > 0
                                            ? `This scope is currently being managed by ${scope.assignees.length} team members.`
                                            : "No team members are currently assigned to this scope."}
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* --- HOUR CLAIMS SECTION --- */}
                        <section className="space-y-4   pt-10 px-2">
                            <div className="flex items-center justify-between w-full px-2 mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">Time Logs & Activity Claims</h3>
                                    <p className="text-xs text-slate-500">Track your hourly submissions and approval status</p>
                                </div>
                                <Button
                                    onClick={() => setIsClaimModalOpen(true)}
                                    variant="outline"
                                    className="border-slate-300 text-slate-700 font-bold text-xs uppercase tracking-wider h-9"
                                >
                                    <Clock className="h-3.5 w-3.5 mr-2" /> Claim Hours
                                </Button>
                            </div>

                            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                                <Table>
                                    <TableHeader className="bg-slate-50 sticky top-0 z-20 shadow-sm">
                                        {claimTable.getHeaderGroups().map((headerGroup) => (
                                            <TableRow key={headerGroup.id} className="hover:bg-transparent border-b border-slate-100">
                                                {headerGroup.headers.map((header) => (
                                                    <TableHead key={header.id} className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight border-none">
                                                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                                    </TableHead>
                                                ))}
                                            </TableRow>
                                        ))}
                                    </TableHeader>
                                    <TableBody>
                                        {claimsLoading ? (
                                            <TableRow>
                                                <TableCell colSpan={claimColumns.length} className="h-32 text-center">
                                                    <div className="flex justify-center"><div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-slate-600" /></div>
                                                </TableCell>
                                            </TableRow>
                                        ) : claimTable.getRowModel().rows?.length ? (
                                            claimTable.getRowModel().rows.map((row) => (
                                                <TableRow key={row.id} className="group transition-colors hover:bg-slate-50 border-b border-slate-100 last:border-0">
                                                    {row.getVisibleCells().map((cell) => (
                                                        <TableCell key={cell.id} className="py-3 px-4 border-none">
                                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={claimColumns.length} className="h-32 text-center text-muted-foreground/60 italic text-xs">
                                                    No hours identified in the current records.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>

                                {/* Claim Pagination */}
                                <div className="flex items-center justify-between px-4 py-4 bg-slate-50/50 border-t border-slate-100">
                                    <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                                        {claimMeta.total_count} records · page {claimPage} of {claimMeta.total_pages}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setClaimPage(1)} disabled={claimPage <= 1 || claimsLoading}><IconChevronsLeft className="h-3.5 w-3.5" /></Button>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setClaimPage(p => p - 1)} disabled={claimPage <= 1 || claimsLoading}><IconChevronLeft className="h-3.5 w-3.5" /></Button>
                                        <div className="px-3 text-[11px] font-bold text-muted-foreground">{claimPage} / {claimMeta.total_pages}</div>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setClaimPage(p => p + 1)} disabled={claimPage >= claimMeta.total_pages || claimsLoading}><IconChevronRight className="h-3.5 w-3.5" /></Button>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setClaimPage(claimMeta.total_pages)} disabled={claimPage >= claimMeta.total_pages || claimsLoading}><IconChevronsRight className="h-3.5 w-3.5" /></Button>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* --- PROGRESS UPDATES SECTION --- */}
                        <section className="space-y-4  mt-12 border-t border-slate-100 pt-10 px-2">
                            <div className="flex items-center justify-between w-full px-2 mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">Technical Progress Updates</h3>
                                    <p className="text-xs text-slate-500">Detailed log of milestones and technical work history</p>
                                </div>
                                <Button
                                    onClick={() => {
                                        setUpdateData({ description: "" });
                                        setIsUpdateModalOpen(true);
                                    }}
                                    className="bg-slate-900 text-white font-bold text-xs uppercase tracking-wider h-9 shadow-lg shadow-slate-200 hover:bg-slate-800"
                                >
                                    <Plus className="h-3.5 w-3.5 mr-2" /> Add Update
                                </Button>
                            </div>

                            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                                <Table>
                                    <TableHeader className="bg-slate-50 sticky top-0 z-20 shadow-sm">
                                        {updateTable.getHeaderGroups().map((headerGroup) => (
                                            <TableRow key={headerGroup.id} className="hover:bg-transparent border-b border-slate-100">
                                                {headerGroup.headers.map((header) => (
                                                    <TableHead
                                                        key={header.id}
                                                        className={`py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight border-none ${header.id === 'date' ? 'w-35' :
                                                            header.id === 'author' ? 'w-40' : ''
                                                            }`}
                                                    >
                                                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                                    </TableHead>
                                                ))}
                                            </TableRow>
                                        ))}
                                    </TableHeader>
                                    <TableBody>
                                        {updatesLoading ? (
                                            <TableRow>
                                                <TableCell colSpan={updateColumns.length} className="h-32 text-center">
                                                    <div className="flex justify-center"><div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-slate-600" /></div>
                                                </TableCell>
                                            </TableRow>
                                        ) : updateTable.getRowModel().rows?.length ? (
                                            updateTable.getRowModel().rows.map((row) => (
                                                <TableRow key={row.id} className="group transition-colors hover:bg-slate-50 border-b border-slate-100 last:border-0">
                                                    {row.getVisibleCells().map((cell) => (
                                                        <TableCell
                                                            key={cell.id}
                                                            className={`py-3 px-4 border-none ${cell.column.id === 'date' ? 'w-35' :
                                                                cell.column.id === 'author' ? 'w-40' : ''
                                                                }`}
                                                        >
                                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={updateColumns.length} className="h-32 text-center text-muted-foreground/60 italic text-xs">
                                                    No updates identified in the current records.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>

                                {/* Update Pagination */}
                                <div className="flex items-center justify-between px-4 py-4 bg-slate-50/50 border-t border-slate-100">
                                    <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                                        {updateMeta.total_count} records · page {updatePage} of {updateMeta.total_pages}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setUpdatePage(1)} disabled={updatePage <= 1 || updatesLoading}><IconChevronsLeft className="h-3.5 w-3.5" /></Button>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setUpdatePage(p => p - 1)} disabled={updatePage <= 1 || updatesLoading}><IconChevronLeft className="h-3.5 w-3.5" /></Button>
                                        <div className="px-3 text-[11px] font-bold text-muted-foreground">{updatePage} / {updateMeta.total_pages}</div>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setUpdatePage(p => p + 1)} disabled={updatePage >= updateMeta.total_pages || updatesLoading}><IconChevronRight className="h-3.5 w-3.5" /></Button>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setUpdatePage(updateMeta.total_pages)} disabled={updatePage >= updateMeta.total_pages || updatesLoading}><IconChevronsRight className="h-3.5 w-3.5" /></Button>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Subscope Table */}
                        <section className="mt-12 border-t border-slate-100 pt-10">
                            <StaffSubscopeTable subscopes={mappedSubscopes} />
                        </section>

                        {/* Modals */}
                        <Dialog open={isUpdateModalOpen} onOpenChange={setIsUpdateModalOpen}>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Add Progress Update</DialogTitle>
                                    <DialogDescription>Briefly inform seniors about the work progress.</DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase text-slate-500">Update Description</Label>
                                        <Textarea
                                            placeholder="What was accomplished..."
                                            className="min-h-32"
                                            value={updateData.description}
                                            onChange={(e) => setUpdateData({ ...updateData, description: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setIsUpdateModalOpen(false)}>Cancel</Button>
                                    <Button
                                        className="bg-slate-900 text-white"
                                        disabled={updateCreating}
                                        onClick={async () => {
                                            if (!id || !updateData.description.trim()) return
                                            await dispatch(createStaffTechnicalUpdate({
                                                scopeId: id,
                                                update_description: updateData.description,
                                                date: new Date().toISOString(),
                                            }))
                                            setUpdatePage(1)
                                            dispatch(fetchStaffTechnicalUpdates({ scopeId: id, page: 1, limit: PAGE_LIMIT }))
                                            setUpdateData({ description: "" })
                                            setIsUpdateModalOpen(false)
                                        }}
                                    >
                                        {updateCreating ? "Posting..." : "Post Update"}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <Dialog open={isClaimModalOpen} onOpenChange={setIsClaimModalOpen}>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Claim General Hours</DialogTitle>
                                    <DialogDescription>Log hours for meetings or other official activities.</DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase text-slate-500">Claim Type</Label>
                                        <select
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                                            value={claimData.type}
                                            onChange={(e) => setClaimData({ ...claimData, type: e.target.value })}
                                        >
                                            <option value="Meeting">Meeting</option>
                                            <option value="Leave">Leave</option>
                                            <option value="Cultural Rehearsal">Cultural Rehearsal</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase text-slate-500">Hours</Label>
                                        <Input
                                            type="number"
                                            step="0.5"
                                            value={claimData.hours || ""}
                                            onChange={(e) => setClaimData({ ...claimData, hours: parseFloat(e.target.value) })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold uppercase text-slate-500">Description</Label>
                                        <Textarea
                                            placeholder="What were these hours for..."
                                            className="min-h-20"
                                            value={claimData.description}
                                            onChange={(e) => setClaimData({ ...claimData, description: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setIsClaimModalOpen(false)}>Cancel</Button>
                                    <Button
                                        className="bg-slate-900 text-white"
                                        disabled={claimCreating}
                                        onClick={async () => {
                                            if (!id) return
                                            await dispatch(createStaffClaim({
                                                scopeId: id,
                                                type: claimData.type,
                                                date: new Date().toISOString(),
                                                hours: claimData.hours,
                                                description: claimData.description,
                                            }))
                                            setClaimPage(1)
                                            dispatch(fetchStaffClaims({ scopeId: id, page: 1, limit: PAGE_LIMIT }))
                                            setClaimData({ type: "Meeting", hours: 0, description: "" })
                                            setIsClaimModalOpen(false)
                                        }}
                                    >
                                        {claimCreating ? "Submitting..." : "Submit Claim"}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>


                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider >
    )
}
