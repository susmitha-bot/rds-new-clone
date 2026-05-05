"use client"

import React, { useState, useMemo, useEffect } from "react"
import { useParams } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchStaffSubscopeById } from "@/store/slices/staffSubscopeSlice"
import {
    flexRender,
    getCoreRowModel,
    getPaginationRowModel,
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
    ChevronDown
} from "lucide-react"
import {
    IconChevronLeft,
    IconChevronRight,
    IconChevronsLeft,
    IconChevronsRight
} from "@tabler/icons-react"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { StaffSidebar } from "@/components/staff/staff-sidebar"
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


/* ---------- Mock subscope data (replace with API when ready) ---------- */
const mockSubscopes = [
    {
        id: "ss1",
        scopeId: "s1",
        name: "Ground Floor Layout — Zone A",
        parentScope: "Inground Services",
        projectName: "High Street Preston",
        type: "Model",
        status: "In Progress",
        priority: "High" as const,
        totalHours: "12.5",
        assignedHours: "20.0",
        startDate: "Jan 20, 2026",
        description: "Detailed layout modelling for Ground Floor Zone A. Covers all structural elements from foundation to first-floor slab.",
        links: [{ label: "Zone A Drawings", url: "#" }],
        assignedSheets: [],
    },
    {
        id: "ss2",
        scopeId: "s4",
        name: "Level 1 Structural Detailing",
        parentScope: "Construction Tracker",
        projectName: "High Street Preston",
        type: "Sheet",
        status: "To Do",
        priority: "Medium" as const,
        totalHours: "0.0",
        assignedHours: "15.0",
        startDate: "Feb 01, 2026",
        description: "Structural steel detailing for Level 1 including connection plates and splice details.",
        links: [],
        assignedSheets: [
            { id: "sh_a", name: "L1 Steel Connection Plan", price: 500, status: "Not Started" },
            { id: "sh_b", name: "L1 Splice Details", price: 400, status: "Not Started" },
        ],
    },
]

export default function StaffSubscopeDetails() {
    const { scopeId, id } = useParams<{ scopeId: string; id: string }>()
    const dispatch = useAppDispatch()
    const { selectedSubscope } = useAppSelector(s => s.staffSubscope)

    useEffect(() => {
        if (scopeId && id) {
            dispatch(fetchStaffSubscopeById({ scopeId, subscopeId: id }))
        }
    }, [dispatch, scopeId, id])

    const mockSubscope = useMemo(
        () => mockSubscopes.find(s => s.id === id) ?? mockSubscopes[0],
        [id]
    )

    const subscope = useMemo(() => {
        if (!selectedSubscope) return mockSubscope
        const s = selectedSubscope as any
        return {
            ...mockSubscope,
            id: s.id,
            name: s.subscope_name ?? s.name ?? s.title ?? mockSubscope.name,
            parentScope: s.parent_scope ?? s.parentScope ?? s.scope_name ?? mockSubscope.parentScope,
            projectName: s.project_name ?? s.projectName ?? mockSubscope.projectName,
            type: s.type ?? mockSubscope.type,
            status: s.status ?? mockSubscope.status,
            priority: s.priority ?? mockSubscope.priority,
            startDate: s.start_date ?? s.startDate ?? mockSubscope.startDate,
            totalHours: s.total_hours ?? s.totalHours ?? mockSubscope.totalHours,
            assignedHours: s.assigned_hours ?? s.assignedHours ?? mockSubscope.assignedHours,
            description: s.description ?? mockSubscope.description,
            links: s.links ?? mockSubscope.links,
            assignedSheets: s.assignedSheets ?? mockSubscope.assignedSheets,
        }
    }, [selectedSubscope, mockSubscope])

    const [activeSheets, setActiveSheets] = useState<any[]>(subscope?.assignedSheets ?? [])
    const [showFullDesc, setShowFullDesc] = useState(false)
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)
    const [isClaimModalOpen, setIsClaimModalOpen] = useState(false)
    const [updateData, setUpdateData] = useState({ description: "" })
    const [claimData, setClaimData] = useState({ type: "Meeting", hours: 0, description: "" })

    React.useEffect(() => {
        setActiveSheets(subscope?.assignedSheets ?? [])
    }, [subscope])

    const handleSheetStatusChange = (sheetId: string, newStatus: string) => {
        setActiveSheets(prev => prev.map(s => s.id === sheetId ? { ...s, status: newStatus } : s))
    }

    const [hourClaims, setHourClaims] = useState<any[]>([
        { id: 1, date: "2025-05-12", type: "Meeting", hours: 2, status: "Approved", approvedBy: { name: "Sarah Chen", role: "Project Lead" } },
        { id: 2, date: "2025-06-18", type: "Cultural Rehearsal", hours: 4, status: "Pending", approvedBy: { name: "--", role: "--" } },
        { id: 3, date: "2025-06-20", type: "Leave", hours: 8, status: "Approved", approvedBy: { name: "Sarah Chen", role: "Project Lead" } },
        { id: 4, date: "2025-06-22", type: "Other", hours: 1, status: "Pending", approvedBy: { name: "--", role: "--" } },
        { id: 5, date: "2025-06-25", type: "Meeting", hours: 1.5, status: "Approved", approvedBy: { name: "Sarah Chen", role: "Project Lead" } },
        { id: 6, date: "2025-06-28", type: "Cultural Rehearsal", hours: 3, status: "Pending", approvedBy: { name: "--", role: "--" } },
    ])

    const [progressUpdates, setProgressUpdates] = useState<any[]>([
        { id: 1, date: "2025-05-10", description: "Initial modelling framework established. Coordination with structural team completed for load-bearing element placement.", author: "Ajith" },
        { id: 2, date: "2025-06-15", description: "Site analysis conducted. Two areas in the south-west quadrant flagged for additional review before final sign-off.", author: "Ajith" },
        { id: 3, date: "2025-06-20", description: "Coordination meeting with sub-contractors completed.", author: "Ajith" },
        { id: 4, date: "2025-07-01", description: "Review of structural specifications with QA team.", author: "Ajith" },
        { id: 5, date: "2025-07-10", description: "Integration with adjacent subscopes verified.", author: "Ajith" },
    ])

    const enhancedDescription = `${subscope.description}\n\nDetailed coordination with multiple stakeholders is in progress to ensure all deliverables meet the specified quality standards. Resource allocation is being actively monitored to address potential bottlenecks. The secondary review phase will incorporate feedback from sustainability and safety consulting teams.`

    // ----- Claim columns -----
    const claimColumns = React.useMemo<ColumnDef<any>[]>(() => [
        {
            accessorKey: "date",
            header: "Date",
            cell: ({ row }) => <span className="text-xs text-slate-500 font-medium">{row.original.date}</span>,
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
            accessorKey: "approvedBy",
            header: "Approved By",
            cell: ({ row }) => (
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-700">{row.original.approvedBy.name}</span>
                    <span className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">{row.original.approvedBy.role}</span>
                </div>
            ),
        },
        {
            accessorKey: "status",
            header: () => <div className="text-right">Status</div>,
            cell: ({ row }) => (
                <div className="text-right">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${row.original.status === "Approved"
                        ? "bg-teal-50 text-teal-700 border border-teal-200"
                        : row.original.status === "Rejected"
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : "bg-amber-50 text-amber-700 border border-amber-100"
                        }`}>
                        {row.original.status === "Approved" && <CheckCircle2 className="h-3 w-3" />}
                        {row.original.status}
                    </span>
                </div>
            ),
        },
    ], [])

    const claimTable = useReactTable({
        data: hourClaims,
        columns: claimColumns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize: 5 } },
    })

    // ----- Update columns -----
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
        },
    ], [])

    const updateTable = useReactTable({
        data: progressUpdates,
        columns: updateColumns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize: 5 } },
    })

    return (
        <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
            <StaffSidebar variant="inset" />
            <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
                {/* HEADER */}
                <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                    <div className="flex w-full items-center gap-2">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                        <h1 className="text-base font-semibold">Subscope Detail</h1>
                    </div>
                </header>

                <div className="h-[calc(100vh-3rem)] overflow-y-auto">
                    <div className="p-4 md:p-10 max-w-400 mx-auto w-full">

                        {/* Header Section */}
                        <section className="overflow-hidden border-b border-slate-300 pb-8">
                            <div className="flex flex-col md:flex-row justify-between gap-6">
                                <div className="flex-1">
                                    <span className="rounded-md bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-700 border border-teal-100">
                                        {subscope.projectName} • {subscope.parentScope} • {subscope.type}
                                    </span>
                                    <h2 className="text-2xl font-bold mt-6 tracking-tight text-slate-900 leading-tight">
                                        {subscope.name}
                                    </h2>
                                    <div className="mt-3 flex items-center gap-6 text-xs text-slate-500">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 opacity-70" />
                                            <span>Started: <b className="text-slate-700">{subscope.startDate}</b></span>
                                        </div>
                                        <div className="h-4 w-px bg-slate-200" />
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-slate-500 opacity-70" />
                                            <span>Hours: <b className="text-slate-700">{subscope.totalHours}h</b></span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-10 pr-4">
                                    <div>
                                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Status</p>
                                        <Badge className={`uppercase tracking-tighter text-[10px] ${subscope.status === "Urgent" ? "bg-red-50 text-red-600 border-red-100" : "bg-teal-50 text-teal-600 border-teal-100"}`}>
                                            {subscope.status}
                                        </Badge>
                                    </div>
                                    <div className="h-10 w-px bg-slate-200 self-center" />
                                    <div>
                                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Priority</p>
                                        <Badge variant="outline" className={`uppercase tracking-tighter text-[10px] border-0 ${subscope.priority === "High" ? "text-red-400 bg-red-50/50" : subscope.priority === "Medium" ? "text-amber-400 bg-amber-50/50" : "text-teal-400 bg-teal-50/50"}`}>
                                            {subscope.priority}
                                        </Badge>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-50 mt-6">
                                <p
                                    className="text-sm leading-relaxed text-slate-600 whitespace-pre-wrap transition-all duration-300"
                                    style={{
                                        display: "-webkit-box",
                                        WebkitBoxOrient: "vertical",
                                        WebkitLineClamp: showFullDesc ? "unset" : 3,
                                        overflow: "hidden",
                                    }}
                                >
                                    {enhancedDescription}
                                </p>
                                <button
                                    onClick={() => setShowFullDesc(!showFullDesc)}
                                    className="mt-3 text-[11px] font-black uppercase tracking-widest text-teal-700 flex items-center gap-1 hover:text-teal-800 transition-colors cursor-pointer"
                                >
                                    {showFullDesc ? "Read less" : "Read full brief"}
                                </button>

                                {/* Assigned Sheets */}
                                {subscope.type === "Sheet" && activeSheets.length > 0 && (
                                    <div className="mt-6 pt-6 border-t border-slate-50">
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
                                                            className={`appearance-none w-full pl-3 pr-8 py-1 rounded-full text-[9px] uppercase tracking-wider font-bold h-6 border focus:outline-none focus:ring-1 focus:ring-slate-300 cursor-pointer ${sheet.status === "Completed"
                                                                ? "bg-teal-50 text-teal-700 border-teal-200"
                                                                : sheet.status === "In Progress"
                                                                    ? "bg-slate-100 text-slate-700 border-slate-200"
                                                                    : "bg-amber-50 text-amber-700 border-amber-200"
                                                                }`}
                                                        >
                                                            <option value="Not Started" className="bg-white text-slate-700">Pending</option>
                                                            <option value="In Progress" className="bg-white text-slate-700">Active</option>
                                                            <option value="Completed" className="bg-white text-slate-700">Done</option>
                                                        </select>
                                                        <ChevronDown className={`absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 pointer-events-none ${sheet.status === "Completed" ? "text-teal-700" : sheet.status === "In Progress" ? "text-slate-500" : "text-amber-700"}`} />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Related Resources */}
                                {subscope.links && subscope.links.length > 0 && (
                                    <div className="mt-6 pt-6 border-t border-slate-50">
                                        <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3">Related Resources</h4>
                                        <div className="flex flex-wrap gap-2 items-start">
                                            {subscope.links.map((link: { label: string; url: string }, index: number) => (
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

                            {/* Progress Bar */}
                            <div className="mt-8 space-y-2">
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black uppercase text-slate-400">Subscope Progress</span>
                                    <span className="text-sm font-bold text-teal-700">
                                        {Math.round((parseFloat(subscope.totalHours) / parseFloat(subscope.assignedHours)) * 100) || 0}%
                                    </span>
                                </div>
                                <Progress
                                    value={Math.round((parseFloat(subscope.totalHours) / parseFloat(subscope.assignedHours)) * 100) || 0}
                                    className="h-1.5"
                                />
                            </div>
                        </section>

                        {/* Status + Collaboration Cards */}
                        <div className="pt-10 flex gap-10 w-full justify-between">
                            <div className="rounded-2xl border border-slate-200 w-full p-8 shadow-sm bg-white">
                                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-6 text-slate-400">Current Progress</h3>
                                <div className="flex items-baseline gap-2 mb-2">
                                    <span className="text-5xl font-black text-slate-900">{subscope.totalHours}</span>
                                    <span className="text-xs font-bold text-slate-400 uppercase">Hours</span>
                                </div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase mb-8">Logged of {subscope.assignedHours}h assigned</p>
                                <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-4">
                                    <div
                                        className="h-full bg-[#74bdb6] rounded-full transition-all duration-1000"
                                        style={{ width: `${(parseFloat(subscope.totalHours) / parseFloat(subscope.assignedHours)) * 100}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400">
                                    <span>Utilization</span>
                                    <span className="text-slate-600">
                                        {Math.round((parseFloat(subscope.totalHours) / parseFloat(subscope.assignedHours)) * 100)}%
                                    </span>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200 p-6 w-full bg-white shadow-sm">
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">Collaboration</h3>
                                <div className="flex -space-x-2">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="h-10 w-10 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                                            {["JD", "AS", "MK"][i - 1]}
                                        </div>
                                    ))}
                                    <div className="h-10 w-10 rounded-full border-2 border-white bg-[#2f7d78] flex items-center justify-center text-[10px] font-bold text-white">
                                        +2
                                    </div>
                                </div>
                                <p className="text-xs font-medium text-slate-500 mt-4 leading-relaxed">
                                    This subscope is currently being managed by the primary engineering team.
                                </p>
                            </div>
                        </div>

                        {/* Hour Claims */}
                        <section className="space-y-4 pt-10 px-2">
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
                                        {claimTable.getHeaderGroups().map((hg) => (
                                            <TableRow key={hg.id} className="hover:bg-transparent border-b border-slate-100">
                                                {hg.headers.map((h) => (
                                                    <TableHead key={h.id} className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight border-none">
                                                        {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                                                    </TableHead>
                                                ))}
                                            </TableRow>
                                        ))}
                                    </TableHeader>
                                    <TableBody>
                                        {claimTable.getRowModel().rows.length ? (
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
                                <div className="flex items-center justify-between px-4 py-4 bg-slate-50/50 border-t border-slate-100">
                                    <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                                        Displaying {claimTable.getFilteredRowModel().rows.length} of {hourClaims.length} records
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => claimTable.setPageIndex(0)} disabled={!claimTable.getCanPreviousPage()}><IconChevronsLeft className="h-3.5 w-3.5" /></Button>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => claimTable.previousPage()} disabled={!claimTable.getCanPreviousPage()}><IconChevronLeft className="h-3.5 w-3.5" /></Button>
                                        <div className="px-3 text-[11px] font-bold text-muted-foreground">{claimTable.getState().pagination.pageIndex + 1} / {claimTable.getPageCount()}</div>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => claimTable.nextPage()} disabled={!claimTable.getCanNextPage()}><IconChevronRight className="h-3.5 w-3.5" /></Button>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => claimTable.setPageIndex(claimTable.getPageCount() - 1)} disabled={!claimTable.getCanNextPage()}><IconChevronsRight className="h-3.5 w-3.5" /></Button>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Technical Progress Updates */}
                        <section className="space-y-4 mt-12 border-t border-slate-100 pt-10 px-2">
                            <div className="flex items-center justify-between w-full px-2 mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">Technical Progress Updates</h3>
                                    <p className="text-xs text-slate-500">Detailed log of milestones and technical work history</p>
                                </div>
                                <Button
                                    onClick={() => { setUpdateData({ description: "" }); setIsUpdateModalOpen(true) }}
                                    className="bg-slate-900 text-white font-bold text-xs uppercase tracking-wider h-9 shadow-lg shadow-slate-200 hover:bg-slate-800"
                                >
                                    <Plus className="h-3.5 w-3.5 mr-2" /> Add Update
                                </Button>
                            </div>

                            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                                <Table>
                                    <TableHeader className="bg-slate-50 sticky top-0 z-20 shadow-sm">
                                        {updateTable.getHeaderGroups().map((hg) => (
                                            <TableRow key={hg.id} className="hover:bg-transparent border-b border-slate-100">
                                                {hg.headers.map((h) => (
                                                    <TableHead
                                                        key={h.id}
                                                        className={`py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight border-none ${h.id === "date" ? "w-35" : h.id === "author" ? "w-40" : ""}`}
                                                    >
                                                        {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                                                    </TableHead>
                                                ))}
                                            </TableRow>
                                        ))}
                                    </TableHeader>
                                    <TableBody>
                                        {updateTable.getRowModel().rows.length ? (
                                            updateTable.getRowModel().rows.map((row) => (
                                                <TableRow key={row.id} className="group transition-colors hover:bg-slate-50 border-b border-slate-100 last:border-0">
                                                    {row.getVisibleCells().map((cell) => (
                                                        <TableCell
                                                            key={cell.id}
                                                            className={`py-3 px-4 border-none ${cell.column.id === "date" ? "w-35" : cell.column.id === "author" ? "w-40" : ""}`}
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
                                <div className="flex items-center justify-between px-4 py-4 bg-slate-50/50 border-t border-slate-100">
                                    <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                                        Displaying {updateTable.getFilteredRowModel().rows.length} of {progressUpdates.length} records
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => updateTable.setPageIndex(0)} disabled={!updateTable.getCanPreviousPage()}><IconChevronsLeft className="h-3.5 w-3.5" /></Button>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => updateTable.previousPage()} disabled={!updateTable.getCanPreviousPage()}><IconChevronLeft className="h-3.5 w-3.5" /></Button>
                                        <div className="px-3 text-[11px] font-bold text-muted-foreground">{updateTable.getState().pagination.pageIndex + 1} / {updateTable.getPageCount()}</div>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => updateTable.nextPage()} disabled={!updateTable.getCanNextPage()}><IconChevronRight className="h-3.5 w-3.5" /></Button>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => updateTable.setPageIndex(updateTable.getPageCount() - 1)} disabled={!updateTable.getCanNextPage()}><IconChevronsRight className="h-3.5 w-3.5" /></Button>
                                    </div>
                                </div>
                            </div>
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
                                            onChange={(e) => setUpdateData({ description: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setIsUpdateModalOpen(false)}>Cancel</Button>
                                    <Button className="bg-slate-900 text-white" onClick={() => {
                                        setProgressUpdates([{
                                            id: Date.now(),
                                            date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
                                            description: updateData.description,
                                            author: "You",
                                        }, ...progressUpdates])
                                        setIsUpdateModalOpen(false)
                                    }}>Post Update</Button>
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
                                    <Button className="bg-slate-900 text-white" onClick={() => {
                                        setHourClaims([{
                                            id: Date.now(),
                                            date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
                                            type: claimData.type,
                                            hours: claimData.hours,
                                            description: claimData.description,
                                            status: "Pending",
                                            approvedBy: { name: "--", role: "--" },
                                        }, ...hourClaims])
                                        setClaimData({ type: "Meeting", hours: 0, description: "" })
                                        setIsClaimModalOpen(false)
                                    }}>Submit Claim</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
