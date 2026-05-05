"use client"

import React, { useState, useMemo, useEffect } from "react"
import { useParams, useLocation } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchStaffScopeById } from "@/store/slices/staffScopeSlice"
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
import { projectData } from "@/data/staff-dashboard-data"
import { Separator } from "@/components/ui/separator"
import StaffSubscopeTable from "@/components/staff/projects/SubscopeTable"


export default function StaffScopeDetails() {
    const { id } = useParams<{ id: string }>()
    const location = useLocation()
    const dispatch = useAppDispatch()
    const { selectedScope } = useAppSelector(s => s.staffScope)

    const projectId = (location.state as any)?.projectId

    useEffect(() => {
        if (id && projectId) {
            dispatch(fetchStaffScopeById({ projectId, scopeId: id }))
        }
    }, [dispatch, id, projectId])

    const mockScope = useMemo(() => {
        for (const project of projectData) {
            const found = project.scopes.find(s => s.id === id)
            if (found) return { ...found, projectName: project.projectName }
        }
        return null
    }, [id])

    const scope = useMemo(() => {
        if (!selectedScope) return mockScope
        const s = selectedScope as any
        return {
            ...(mockScope ?? {}),
            id: s.id,
            name: s.scope_name ?? s.name ?? s.title ?? mockScope?.name ?? "—",
            projectName: s.project_name ?? s.projectName ?? mockScope?.projectName ?? "—",
            type: s.type ?? mockScope?.type ?? "—",
            status: s.status ?? mockScope?.status ?? "—",
            priority: s.priority ?? mockScope?.priority ?? "Medium",
            startDate: s.start_date ?? s.startDate ?? mockScope?.startDate ?? "—",
            totalHours: s.total_hours ?? s.totalHours ?? mockScope?.totalHours ?? "0",
            assignedHours: s.assigned_hours ?? s.assignedHours ?? mockScope?.assignedHours ?? "1",
            description: s.description ?? mockScope?.description ?? "",
            links: s.links ?? mockScope?.links ?? [],
            assignedSheets: s.assignedSheets ?? mockScope?.assignedSheets ?? [],
        }
    }, [selectedScope, mockScope])

    const [activeSheets, setActiveSheets] = useState<any[]>(scope?.assignedSheets || [])

    // Update activeSheets when scope changes
    React.useEffect(() => {
        if (scope?.assignedSheets) {
            setActiveSheets(scope.assignedSheets)
        }
    }, [scope])

    const handleSheetStatusChange = (sheetId: string, newStatus: string) => {
        setActiveSheets(prev => prev.map(s => s.id === sheetId ? { ...s, status: newStatus } : s))
    }

    const [hourClaims, setHourClaims] = useState<any[]>([
        {
            id: 1,
            date: "2025-05-12",
            type: "Meeting",
            hours: 2,
            status: "Approved",
            approvedBy: { name: "Sarah Chen", role: "Project Lead" }
        },
        {
            id: 2,
            date: "2025-06-18",
            type: "Cultural Rehearsal",
            hours: 4,
            status: "Pending",
            approvedBy: { name: "--", role: "--" }
        },
        // More mock data for pagination testing
        { id: 3, date: "2025-06-20", type: "Leave", hours: 8, status: "Approved", approvedBy: { name: "Sarah Chen", role: "Project Lead" } },
        { id: 4, date: "2025-06-22", type: "Other", hours: 1, status: "Pending", approvedBy: { name: "--", role: "--" } },
        { id: 5, date: "2025-06-25", type: "Meeting", hours: 1.5, status: "Approved", approvedBy: { name: "Sarah Chen", role: "Project Lead" } },
        { id: 6, date: "2025-06-28", type: "Cultural Rehearsal", hours: 3, status: "Pending", approvedBy: { name: "--", role: "--" } },
        { id: 7, date: "2025-07-02", type: "Meeting", hours: 2, status: "Approved", approvedBy: { name: "Sarah Chen", role: "Project Lead" } },
        { id: 8, date: "2025-07-05", type: "Leave", hours: 4, status: "Approved", approvedBy: { name: "Sarah Chen", role: "Project Lead" } },
        { id: 9, date: "2025-07-10", type: "Meeting", hours: 1, status: "Pending", approvedBy: { name: "--", role: "--" } },
        { id: 10, date: "2025-07-12", type: "Other", hours: 2, status: "Approved", approvedBy: { name: "Sarah Chen", role: "Project Lead" } },
        { id: 11, date: "2025-07-15", type: "Meeting", hours: 1.5, status: "Pending", approvedBy: { name: "--", role: "--" } },
    ])

    const [progressUpdates, setProgressUpdates] = useState<any[]>([
        {
            id: 1,
            date: "2025-05-10",
            description: "Completed the core architectural framework for the main structure. This involved coordinating with the structural engineering team to ensure all load-bearing elements align with the latest design revisions. We also finalized the initial HVAC routing layouts to avoid potential clashes in the utility corridors.\n\nThe next phase will focus on detailing the interior partition systems and coordinating the electrical load requirements for the server rooms. We are currently on schedule for the upcoming milestone review.",
            author: "Ajith"
        },
        {
            id: 2,
            date: "2025-06-15",
            description: "Conducted a detailed site analysis of the drainage conditions following the recent land survey data. We've identified two specific areas in the south-west quadrant that require additional grading to prevent water accumulation near the secondary access points.\n\nThe updated site plan has been submitted for internal review, and we expect to receive feedback by the end of this week. All calculations for the retention basins have been double-checked for compliance with local environmental regulations.",
            author: "Ajith"
        },
        { id: 3, date: "2025-06-20", description: "Coordination meeting with electrical sub-contractors completed.", author: "Ajith" },
        { id: 4, date: "2025-06-25", description: "Foundation work documentation finalized.", author: "Ajith" },
        { id: 5, date: "2025-07-01", description: "Review of structural steel specifications.", author: "Ajith" },
        { id: 6, date: "2025-07-05", description: "Plumbing schematic review with municipal authority.", author: "Ajith" },
        { id: 7, date: "2025-07-10", description: "Landscape design integration finalized.", author: "Ajith" },
        { id: 8, date: "2025-07-15", description: "Fire safety system routing approved.", author: "Ajith" },
        { id: 9, date: "2025-07-20", description: "Interior ceiling heights adjusted for service clearance.", author: "Ajith" },
        { id: 10, date: "2025-07-25", description: "External cladding selection confirmed.", author: "Ajith" },
        { id: 11, date: "2025-08-01", description: "Final milestone documentation preparation started.", author: "Ajith" },
    ])

    if (!scope) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-muted-foreground font-bold">Scope not found</p>
            </div>
        )
    }

    const enhancedDescription = `${scope.description}\n\nThe current progress involves detailed coordination with multiple stakeholders to ensure all deliverables meet the specified quality standards. We are actively monitoring the timelines and resource allocation to address any potential bottlenecks proactively. This week, the focus is on finalizing technical specifications and obtaining formal approvals for the proposed design variations.\n\nMoving forward, we will initiate the secondary review phase which captures feedback from the sustainability and safety consulting teams. This comprehensive approach ensures that the final output is not only functionally superior but also fully compliant with the evolving regulatory requirements. Regular status meetings are scheduled to maintain alignment across all project workstreams.`;

    const [showFullDesc, setShowFullDesc] = useState(false)
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)
    const [isClaimModalOpen, setIsClaimModalOpen] = useState(false)
    const [updateData, setUpdateData] = useState({
        description: ""
    })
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
        getPaginationRowModel: getPaginationRowModel(),
        initialState: {
            pagination: { pageSize: 5 }
        }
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
        getPaginationRowModel: getPaginationRowModel(),
        initialState: {
            pagination: { pageSize: 5 }
        }
    })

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
            <h1 className="text-base font-semibold"> Scope Detail</h1>
          </div>
        </header>
                <div className="h-[calc(100vh-3rem)] overflow-y-auto">
                    <div className="p-4 md:p-10 max-w-400 mx-auto w-full">

                        {/* Header Section Sync with ScopeDetailpage */}
                        <section className="overflow-hidden border-b border-slate-300 pb-8">
                            <div className="">
                                <div className="flex flex-col md:flex-row justify-between gap-6">
                                    <div className="flex-1">
                                        <span className="rounded-md bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-700 border border-teal-100">
                                            {scope.projectName} • {scope.type}
                                        </span>
                                        <h2 className="text-2xl font-bold mt-6 tracking-tight text-slate-900 leading-tight">
                                            {scope.name}
                                        </h2>
                                        <div className="mt-3 flex items-center gap-6 text-xs text-slate-500">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4 opacity-70" />
                                                <span>Started: <b className="text-slate-700">{scope.startDate}</b></span>
                                            </div>
                                            <div className="h-4 w-px bg-slate-200" />
                                            <div className="flex items-center gap-2">
                                                <Clock className="h-4 w-4 text-slate-500 opacity-70" />
                                                <span>Hours: <b className="text-slate-700">{scope.totalHours}h</b></span>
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
                                <div className="pt-4 border-t border-slate-50 mt-6">
                                    <p
                                        className="text-sm leading-relaxed text-slate-600 whitespace-pre-wrap transition-all duration-300"
                                        style={{
                                            display: "-webkit-box",
                                            WebkitBoxOrient: "vertical",
                                            WebkitLineClamp: showFullDesc ? "unset" : 3,
                                            overflow: "hidden"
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

                                    {scope.type === 'Sheet' && activeSheets.length > 0 && (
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
                                                                className={`appearance-none w-full pl-3 pr-8 py-1 rounded-full text-[9px] uppercase tracking-wider font-bold h-6 border focus:outline-none focus:ring-1 focus:ring-slate-300 cursor-pointer ${sheet.status === 'Completed' ? 'bg-teal-50 text-teal-700 border-teal-200' :
                                                                        sheet.status === 'In Progress' ? 'bg-slate-100 text-slate-700 border-slate-200' :
                                                                            'bg-amber-50 text-amber-700 border-amber-200'
                                                                    }`}
                                                            >
                                                                <option value="Not Started" className="bg-white text-slate-700">Pending</option>
                                                                <option value="In Progress" className="bg-white text-slate-700">Active</option>
                                                                <option value="Completed" className="bg-white text-slate-700">Done</option>
                                                            </select>
                                                            <ChevronDown className={`absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 pointer-events-none ${sheet.status === 'Completed' ? 'text-teal-700' :
                                                                    sheet.status === 'In Progress' ? 'text-slate-500' :
                                                                        'text-amber-700'
                                                                }`} />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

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
                                <div className="mt-8 space-y-2">
                                    <div className="flex justify-between items-end">
                                        <span className="text-[10px] font-black uppercase text-slate-400">Scope Progress</span>
                                        <span className="text-sm font-bold text-teal-700">68%</span>
                                    </div>
                                    <Progress value={68} className="h-1.5" />
                                </div>
                            </div>
                        </section>

                        {/* Right Column: Status & Team */}
                        <div className="pt-10 flex gap-10 w-full justify-between">

                            {/* Status Card */}
                            <div className="rounded-2xl border border-slate-200 w-full p-8 shadow-sm bg-white">
                                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-6 text-slate-400">Current Progress</h3>
                                <div className="flex items-baseline gap-2 mb-2">
                                    <span className="text-5xl font-black text-slate-900">{scope.totalHours}</span>
                                    <span className="text-xs font-bold text-slate-400 uppercase">Hours</span>
                                </div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase mb-8">Logged of {scope.assignedHours}h assigned</p>

                                <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-4">
                                    <div
                                        className="h-full bg-[#74bdb6] rounded-full transition-all duration-1000"
                                        style={{ width: `${(parseFloat(scope.totalHours) / parseFloat(scope.assignedHours)) * 100}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400">
                                    <span>Utilization</span>
                                    <span className="text-slate-600">{Math.round((parseFloat(scope.totalHours) / parseFloat(scope.assignedHours)) * 100)}%</span>
                                </div>
                            </div>

                            {/* Team Card stub */}
                            <div className="rounded-2xl border border-slate-200 p-6 w-full bg-white shadow-sm">
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">Collaboration</h3>
                                <div className="flex -space-x-2">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="h-10 w-10 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                                            {['JD', 'AS', 'MK'][i - 1]}
                                        </div>
                                    ))}
                                    <div className="h-10 w-10 rounded-full border-2 border-white bg-[#2f7d78] flex items-center justify-center text-[10px] font-bold text-white">
                                        +2
                                    </div>
                                </div>
                                <p className="text-xs font-medium text-slate-500 mt-4 leading-relaxed">
                                    This scope is currently being managed by the primary engineering team.
                                </p>
                            </div>
                        </div>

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
                                        {claimTable.getRowModel().rows?.length ? (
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
                                        Displaying {claimTable.getFilteredRowModel().rows.length} of {hourClaims.length} records
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="flex items-center gap-1.5">
                                            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => claimTable.setPageIndex(0)} disabled={!claimTable.getCanPreviousPage()}>
                                                <IconChevronsLeft className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => claimTable.previousPage()} disabled={!claimTable.getCanPreviousPage()}>
                                                <IconChevronLeft className="h-3.5 w-3.5" />
                                            </Button>
                                            <div className="px-3 text-[11px] font-bold text-muted-foreground">
                                                {claimTable.getState().pagination.pageIndex + 1} / {claimTable.getPageCount()}
                                            </div>
                                            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => claimTable.nextPage()} disabled={!claimTable.getCanNextPage()}>
                                                <IconChevronRight className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => claimTable.setPageIndex(claimTable.getPageCount() - 1)} disabled={!claimTable.getCanNextPage()}>
                                                <IconChevronsRight className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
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
                                        {updateTable.getRowModel().rows?.length ? (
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
                                        Displaying {updateTable.getFilteredRowModel().rows.length} of {progressUpdates.length} records
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <div className="flex items-center gap-1.5">
                                            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => updateTable.setPageIndex(0)} disabled={!updateTable.getCanPreviousPage()}>
                                                <IconChevronsLeft className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => updateTable.previousPage()} disabled={!updateTable.getCanPreviousPage()}>
                                                <IconChevronLeft className="h-3.5 w-3.5" />
                                            </Button>
                                            <div className="px-3 text-[11px] font-bold text-muted-foreground">
                                                {updateTable.getState().pagination.pageIndex + 1} / {updateTable.getPageCount()}
                                            </div>
                                            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => updateTable.nextPage()} disabled={!updateTable.getCanNextPage()}>
                                                <IconChevronRight className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => updateTable.setPageIndex(updateTable.getPageCount() - 1)} disabled={!updateTable.getCanNextPage()}>
                                                <IconChevronsRight className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Subscope Table */}
                        <section className="mt-12 border-t border-slate-100 pt-10">
                            <StaffSubscopeTable />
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
                                    <Button className="bg-slate-900 text-white" onClick={() => {
                                        setProgressUpdates([{
                                            id: Date.now(),
                                            date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                                            description: updateData.description,
                                            author: "You"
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
                                            date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                                            type: claimData.type,
                                            hours: claimData.hours,
                                            description: claimData.description,
                                            status: "Pending",
                                            approvedBy: { name: "--", role: "--" }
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
        </SidebarProvider >
    )
}
