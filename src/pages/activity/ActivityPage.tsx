"use client"

import { useEffect, useRef, useState } from "react"
import { Search, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Link } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchActivityLogs } from "@/store/slices/activitySlice"

const AVATAR_COLORS = [
    "bg-slate-100 text-slate-600",
    "bg-teal-50 text-teal-600",
    "bg-orange-50 text-orange-500",
    "bg-purple-50 text-purple-500",
    "bg-rose-50 text-rose-400",
    "bg-blue-50 text-blue-500",
    "bg-indigo-50 text-indigo-500",
    "bg-emerald-50 text-emerald-600",
]

const ACTION_VERB: Record<string, string> = {
    CREATE: "Created",
    UPDATE: "Updated",
    DELETE: "Deleted",
    UPDATE_STATUS: "Updated status of",
    UPDATE_DISTRIBUTION: "Updated distribution of",
    CONVERT_TO_ASSET: "Converted to asset",
    approved: "Approved",
    rejected: "Rejected",
}

// "RolePermissions" → "Role Permissions", "PurchaseOrder" → "Purchase Order", etc.
function formatModule(module: string) {
    return module.replace(/([a-z])([A-Z])/g, "$1 $2")
}

// Capitalize first letter of a sentence
function toSentenceCase(str: string) {
    if (!str) return str
    return str.charAt(0).toUpperCase() + str.slice(1)
}

function getInitials(name: string) {
    const parts = name.trim().split(" ")
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function getRelativeTime(iso: string) {
    const diff = Date.now() - new Date(iso).getTime()
    const minutes = Math.floor(diff / 60000)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    return `${Math.floor(hours / 24)}d ago`
}

export default function ActivityPage() {
    const dispatch = useAppDispatch()
    const { logs, totalPages, totalCount, isInitialLoading, error } = useAppSelector((state) => state.activity)

    const [searchQuery, setSearchQuery] = useState("")
    const [pageSize, setPageSize] = useState(20)
    const [currentPage, setCurrentPage] = useState(1)
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const fetch = (page: number, limit: number, search: string) => {
        dispatch(fetchActivityLogs({ page, limit, search }))
    }

    // Debounce search; immediate on page/limit change
    useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current)
        debounceRef.current = setTimeout(() => {
            fetch(currentPage, pageSize, searchQuery)
        }, 400)
        return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
    }, [searchQuery])

    useEffect(() => {
        fetch(currentPage, pageSize, searchQuery)
    }, [currentPage, pageSize])

    const handleSearchChange = (value: string) => {
        setSearchQuery(value)
        setCurrentPage(1)
    }

    return (
        <SidebarInset className="bg-white max-h-[95vh] overflow-hidden flex flex-col" style={{ "--header-height": "48px" } as React.CSSProperties}>
            {/* ── Top bar ── */}
            <header className="flex h-12 shrink-0 items-center justify-between border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <h1 className="text-base font-semibold">Global Activity</h1>
                </div>
            </header>

            <div className="flex flex-1 flex-col overflow-hidden px-12">
                {/* ── Page heading ── */}
                <div className="bg-white px-6 pt-6 shrink-0">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-primary">Activity Log</h1>
                            <p className="text-muted-foreground text-sm hidden sm:block">Track user actions and system events across all modules.</p>
                        </div>
                    </div>
                </div>

                {/* ── Filters ── */}
                <div className="bg-white px-6 pt-6 pb-1 shrink-0">
                    <div className="mx-auto flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search by user, module, resource or action..."
                                className="pl-9 h-9 text-sm border-gray-200"
                                value={searchQuery}
                                onChange={(e) => handleSearchChange(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* ── Scrollable list ── */}
                <div className="px-4 lg:px-6 flex-1 overflow-y-auto min-h-0">
                    <div className="mx-auto flex flex-col py-4">
                        {isInitialLoading ? (
                            <div className="flex justify-center py-20">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600" />
                            </div>
                        ) : error ? (
                            <div className="flex flex-col items-center justify-center py-20 rounded-xl border border-dashed border-gray-200">
                                <p className="text-sm text-red-500 font-medium">{error}</p>
                            </div>
                        ) : logs.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 rounded-xl border border-dashed border-gray-200">
                                <p className="text-sm text-gray-500 font-medium">No activity found matching your criteria.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100 rounded-xl">
                                {logs.map((item) => {
                                    const actionVerb = ACTION_VERB[item.action] ?? toSentenceCase(item.action)
                                    const moduleFmt = formatModule(item.module)
                                    // Use the human-readable description if available, else construct a fallback
                                    const actionText = item.description
                                        ? toSentenceCase(item.description)
                                        : `${actionVerb} ${moduleFmt}${item.resource_name ? ` — ${item.resource_name}` : ""}`
                                    const avatarColor = AVATAR_COLORS[item.employee.id % AVATAR_COLORS.length]
                                    return (
                                        <div key={item.id} className="p-4 flex items-start gap-4 hover:bg-slate-50/50 transition-colors">
                                            <Link to={`/employees/${item.employee.id}`} className="shrink-0 mt-1">
                                                {item.employee.profile_pic ? (
                                                    <img
                                                        src={item.employee.profile_pic}
                                                        alt={item.employee.name}
                                                        className="h-10 w-10 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className={`h-10 w-10 rounded-full flex items-center justify-center text-xs font-bold ${avatarColor}`}>
                                                        {getInitials(item.employee.name)}
                                                    </div>
                                                )}
                                            </Link>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between">
                                                    <Link
                                                        to={`/employees/${item.employee.id}`}
                                                        className="text-sm font-semibold text-slate-900 truncate hover:underline hover:text-slate-700"
                                                    >
                                                        {item.employee.name}
                                                    </Link>
                                                    <span className="text-xs text-slate-400 shrink-0 ml-2">
                                                        {getRelativeTime(item.created_at)}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-slate-600 mt-0.5">{actionText}</p>
                                                <div className="flex items-center gap-3 mt-2">
                                                    <span className="inline-flex items-center rounded-sm bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                                                        {moduleFmt}
                                                    </span>
                                                    <span className="text-xs text-slate-400 flex items-center gap-1">
                                                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                                                        {item.employee.role}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Pagination ── */}
                {totalCount > 0 && (
                    <div className="px-6 py-4 shrink-0">
                        <div className="mx-auto flex items-center justify-between">
                            <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                                Displaying {logs.length} of {totalCount} activities
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="items-center gap-3 lg:flex hidden">
                                    <Label htmlFor="rows-per-page" className="text-[11px] font-bold text-muted-foreground/70 uppercase">Per page</Label>
                                    <Select
                                        value={pageSize.toString()}
                                        onValueChange={(val) => { setPageSize(Number(val)); setCurrentPage(1) }}
                                    >
                                        <SelectTrigger size="sm" className="h-8 w-16 text-[11px] font-semibold border-muted-foreground/10 shadow-none" id="rows-per-page">
                                            <SelectValue placeholder={pageSize} />
                                        </SelectTrigger>
                                        <SelectContent side="top">
                                            {[10, 20, 30, 40, 50].map((size) => (
                                                <SelectItem key={size} value={size.toString()} className="text-xs">{size}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        variant="outline"
                                        className="h-8 w-8 p-0 border-gray-200 hover:border-gray-300 hover:text-slate-900 transition-all"
                                        onClick={() => setCurrentPage(1)}
                                        disabled={currentPage === 1}
                                    >
                                        <ChevronsLeft className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="h-8 w-8 p-0 border-gray-200 hover:border-gray-300 hover:text-slate-900 transition-all"
                                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                        disabled={currentPage === 1}
                                    >
                                        <ChevronLeft className="h-3.5 w-3.5" />
                                    </Button>
                                    <div className="px-3 text-[11px] font-bold text-slate-500">
                                        {currentPage} / {totalPages}
                                    </div>
                                    <Button
                                        variant="outline"
                                        className="h-8 w-8 p-0 border-gray-200 hover:border-gray-300 hover:text-slate-900 transition-all"
                                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                        disabled={currentPage === totalPages}
                                    >
                                        <ChevronRight className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="h-8 w-8 p-0 border-gray-200 hover:border-gray-300 hover:text-slate-900 transition-all"
                                        onClick={() => setCurrentPage(totalPages)}
                                        disabled={currentPage === totalPages}
                                    >
                                        <ChevronsRight className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </SidebarInset>
    )
}
