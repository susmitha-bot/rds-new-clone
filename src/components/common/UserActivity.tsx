import { useEffect, useState } from "react"
import { Timer, CheckCircle2, ClipboardList, CalendarIcon, X, Loader2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchActivitySessions } from "@/store/slices/staffActivitySlice"
import { isToday, isYesterday, parseISO, format } from "date-fns"

function formatTime12(t: string) {
    if (!t) return ""
    const [h, m] = t.split(":").map(Number)
    const ampm = h >= 12 ? "PM" : "AM"
    const h12 = h % 12 || 12
    return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`
}

function fmtDateLabel(dateStr: string): string {
    try {
        const d = parseISO(dateStr)
        if (isToday(d)) return "Today"
        if (isYesterday(d)) return "Yesterday"
        return format(d, "MMM dd, yyyy")
    } catch {
        return dateStr
    }
}

export function UserActivity({ className = "" }: { className?: string }) {
    const dispatch = useAppDispatch()
    const { sessions: rawSessions, total, loading } = useAppSelector((s) => s.staffActivity)

    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
    const [calOpen, setCalOpen] = useState(false)

    const totalPages = Math.max(1, Math.ceil(total / pageSize))

    useEffect(() => {
        const dateStr = selectedDate ? format(selectedDate, "yyyy-MM-dd") : undefined
        dispatch(fetchActivitySessions({ page: page - 1, limit: pageSize, date: dateStr }))
    }, [dispatch, page, pageSize, selectedDate])

    function handleDateSelect(date: Date | undefined) {
        setSelectedDate(date)
        setPage(1)
        setCalOpen(false)
    }

    function clearDate() {
        setSelectedDate(undefined)
        setPage(1)
    }

    function handlePageSize(val: string) {
        setPageSize(Number(val))
        setPage(1)
    }

    const activityGroups = rawSessions.map((group: any) => ({
        date: fmtDateLabel(group.date),
        sessions: (group.sessions ?? []).map((s: any) => ({
            id: s.task_id,
            scopeName: s.task_label ?? "—",
            projectName: s.project_title ?? "—",
            duration: s.duration ?? "—",
            time: s.start_time
                ? `${formatTime12(s.start_time)}${s.end_time ? ` - ${formatTime12(s.end_time)}` : " - Now"}`
                : "—",
            status: s.is_active ? "Active" : "Completed",
        })),
    }))

    const displayedCount = activityGroups.reduce((acc: number, g: any) => acc + g.sessions.length, 0)

    return (
        <div className={`h-[calc(95vh-24rem)] flex flex-col overflow-hidden ${className}`}>
            {/* Filter bar — always visible at top */}
            <div className="flex items-center justify-between pb-3 shrink-0">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                    Activity Sessions
                </p>
                <div className="flex items-center gap-2">
                    {selectedDate && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-muted-foreground hover:text-foreground"
                            onClick={clearDate}
                        >
                            <X className="h-3.5 w-3.5" />
                        </Button>
                    )}
                    <Popover open={calOpen} onOpenChange={setCalOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-7 gap-1.5 text-[11px] font-medium border-border/60"
                            >
                                <CalendarIcon className="h-3 w-3 text-muted-foreground" />
                                {selectedDate ? format(selectedDate, "MMM dd, yyyy") : "Filter by date"}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="end">
                            <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={handleDateSelect}
                                disabled={(d) => d > new Date()}
                            />
                        </PopoverContent>
                    </Popover>
                </div>
            </div>

            {/* Scrollable session list — flex-1 + min-h-0 lets it shrink and scroll */}
            <div className="flex-1 min-h-0 overflow-y-auto border border-border/10 rounded-xl">
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                ) : activityGroups.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                        <div className="h-10 w-10 rounded-xl bg-muted/30 flex items-center justify-center">
                            <ClipboardList className="h-5 w-5 text-muted-foreground/40" />
                        </div>
                        <p className="text-sm font-semibold text-muted-foreground">No activity sessions found</p>
                        <p className="text-xs text-muted-foreground/60">
                            {selectedDate
                                ? `No sessions recorded on ${format(selectedDate, "MMM dd, yyyy")}.`
                                : "Your logged sessions will appear here once you start tracking."}
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-border/5">
                        {activityGroups.map((group: any) => (
                            <div key={group.date} className="p-4 space-y-3">
                                <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                                    {group.date}
                                    <div className="flex-1 h-px bg-border/10" />
                                </h4>
                                <div className="space-y-3">
                                    {group.sessions.map((session: any) => (
                                        <div key={session.id} className="flex gap-3">
                                            <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border border-border/10 ${session.status === "Active" ? "bg-zinc-100 border-zinc-200" : "bg-muted/20"}`}>
                                                {session.status === "Active" ? (
                                                    <Timer className="size-4 text-zinc-900 animate-pulse" />
                                                ) : (
                                                    <CheckCircle2 className="size-4 text-muted-foreground/60" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[12px] font-bold text-zinc-900 truncate">{session.scopeName}</p>
                                                <div className="flex items-center justify-between mt-0.5">
                                                    <span className="text-[9px] font-medium text-muted-foreground uppercase">{session.projectName}</span>
                                                    <span className="text-[10px] font-bold text-zinc-900 tabular-nums">{session.duration}</span>
                                                </div>
                                                <p className="text-[8px] font-medium text-muted-foreground/60 uppercase mt-0.5 tracking-tighter">{session.time}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Pagination bar — always visible at bottom */}
            <div className="shrink-0 border-t border-border/10 pt-2 mt-2 flex items-center justify-between bg-white">
                <span className="text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                    {displayedCount} of {total} sessions
                </span>

                <div className="flex items-center gap-4">
                    <div className="hidden sm:flex items-center gap-2">
                        <Label className="text-[10px] font-bold text-muted-foreground/70 uppercase">Per page</Label>
                        <Select value={pageSize.toString()} onValueChange={handlePageSize}>
                            <SelectTrigger size="sm" className="h-7 w-14 text-[11px] font-semibold border-muted-foreground/10 shadow-none">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent side="top">
                                {[5, 10, 20, 30].map(n => (
                                    <SelectItem key={n} value={n.toString()} className="text-xs">{n}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex items-center gap-1">
                        <Button variant="outline" className="h-7 w-7 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary"
                            onClick={() => setPage(1)} disabled={page === 1 || loading}>
                            <ChevronsLeft className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="outline" className="h-7 w-7 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary"
                            onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1 || loading}>
                            <ChevronLeft className="h-3.5 w-3.5" />
                        </Button>
                        <div className="px-2 text-[11px] font-bold text-muted-foreground">
                            {page} / {totalPages}
                        </div>
                        <Button variant="outline" className="h-7 w-7 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary"
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages || loading}>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="outline" className="h-7 w-7 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary"
                            onClick={() => setPage(totalPages)} disabled={page >= totalPages || loading}>
                            <ChevronsRight className="h-3.5 w-3.5" />
                        </Button>
                    </div>

export interface Session {
    id: number;
    scopeName: string;
    projectName: string;
    duration: string;
    time: string;
    status: string;
}

export interface ActivityGroup {
    date: string;
    sessions: Session[];
}

export const defaultUserActivitySessions: ActivityGroup[] = [
    {
        date: "Today",
        sessions: [
            { id: 1, scopeName: "Electrical Load Analysis", projectName: "Next DC", duration: "2h 15m", time: "09:30 AM - 11:45 AM", status: "Completed" },
            { id: 2, scopeName: "Cable Tray Routing", projectName: "Next DC", duration: "1h 30m", time: "01:00 PM - 02:30 PM", status: "Active" }
        ]
    },
    {
        date: "Yesterday",
        sessions: [
            { id: 3, scopeName: "Steel Detailing", projectName: "High Street", duration: "4h 00m", time: "10:00 AM - 02:00 PM", status: "Completed" },
            { id: 4, scopeName: "Project Consultation", projectName: "RDS Design", duration: "0h 45m", time: "03:00 PM - 03:45 PM", status: "Completed" },
            { id: 5, scopeName: "Site Inspection", projectName: "Next DC", duration: "1h 15m", time: "04:30 PM - 05:45 PM", status: "Completed" }
        ]
    },
    {
        date: "Feb 01, 2026",
        sessions: [
            { id: 6, scopeName: "Documentation Review", projectName: "High Street", duration: "2h 30m", time: "09:00 AM - 11:30 AM", status: "Completed" },
            { id: 7, scopeName: "BIM Coordination", projectName: "Next DC", duration: "3h 15m", time: "01:00 PM - 04:15 PM", status: "Completed" }
        ]
    },
    {
        date: "Jan 31, 2026",
        sessions: [
            { id: 8, scopeName: "Client Meeting", projectName: "Project Alpha", duration: "1h 00m", time: "10:00 AM - 11:00 AM", status: "Completed" },
            { id: 9, scopeName: "Design Drafting", projectName: "Project Alpha", duration: "4h 00m", time: "11:30 AM - 03:30 PM", status: "Completed" }
        ]
    },
    {
        date: "Jan 30, 2026",
        sessions: [
            { id: 10, scopeName: "Site Survey", projectName: "New Horizons", duration: "5h 00m", time: "08:00 AM - 01:00 PM", status: "Completed" }
        ]
    },
    {
        date: "Jan 29, 2026",
        sessions: [
            { id: 11, scopeName: "Internal Sync", projectName: "Internal", duration: "0h 30m", time: "09:00 AM - 09:30 AM", status: "Completed" },
            { id: 12, scopeName: "Quality Assurance", projectName: "High Street", duration: "3h 00m", time: "10:00 AM - 01:00 PM", status: "Completed" }
        ]
    },
    {
        date: "Jan 28, 2026",
        sessions: [
            { id: 13, scopeName: "Initial Consultation", projectName: "Skyline Tower", duration: "1h 30m", time: "02:00 PM - 03:30 PM", status: "Completed" }
        ]
    }
]

export interface UserActivityProps {
    sessions?: ActivityGroup[];
    className?: string;
    variant?: "default" | "plain";
    paginate?: boolean;
    itemsPerPage?: number;
}

export function UserActivity({
    sessions = defaultUserActivitySessions,
    className = "",
    variant = "default",
    paginate = false,
    itemsPerPage = 2
}: UserActivityProps) {
    const [currentPage, setCurrentPage] = useState(1);

    const totalPages = paginate ? Math.ceil(sessions.length / itemsPerPage) : 1;
    const currentSessions = paginate
        ? sessions.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
        : sessions;

    const content = (
        <div className="divide-y divide-border/5">
            {currentSessions.map((group) => (
                <div key={group.date} className="p-4 space-y-3">
                    <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                        {group.date}
                        <div className="flex-1 h-px bg-border/10" />
                    </h4>
                    <div className="space-y-3">
                        {group.sessions.map((session) => (
                            <div key={session.id} className="flex gap-3">
                                <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border border-border/10 ${session.status === 'Active' ? 'bg-zinc-100 border-zinc-200' : 'bg-muted/20'}`}>
                                    {session.status === 'Active' ? (
                                        <Timer className="size-4 text-zinc-900 animate-pulse" />
                                    ) : (
                                        <CheckCircle2 className="size-4 text-muted-foreground/60" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[12px] font-bold text-zinc-900 truncate">{session.scopeName}</p>
                                    <div className="flex items-center justify-between mt-0.5">
                                        <span className="text-[9px] font-medium text-muted-foreground uppercase">{session.projectName}</span>
                                        <span className="text-[10px] font-bold text-zinc-900 tabular-nums">{session.duration}</span>
                                    </div>
                                    <p className="text-[8px] font-medium text-muted-foreground/60 uppercase mt-0.5 tracking-tighter">{session.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );

    const paginationControls = paginate && totalPages > 1 ? (
        <div className="flex items-center justify-end gap-2 p-4 border-t border-border/10 mt-auto">
            <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="h-8 w-8 p-0"
            >
                <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-[10px] font-bold text-muted-foreground uppercase">Page {currentPage} of {totalPages}</span>
            <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="h-8 w-8 p-0"
            >
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
    ) : null;

    if (variant === "plain") {
        return (
            <div className={`w-full flex flex-col ${className}`}>
                <div className="flex-1 overflow-y-auto w-full">
                    {content}
                </div>
            </div>
        </div>
    )
}
