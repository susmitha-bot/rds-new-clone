import { useEffect, useState } from "react"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { StaffSidebar } from "@/components/staff/staff-sidebar"
import { StaffHeader } from "@/components/staff/staff-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchActivitySessions } from "@/store/slices/staffActivitySlice"
import {
    Loader2, Timer, CheckCircle2, ClipboardList, CalendarIcon, X,
    ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
} from "lucide-react"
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

export default function StaffActivityPage() {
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

    return (
        <SidebarProvider style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
            <StaffSidebar variant="inset" />
            <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
                <StaffHeader />
                <div className="flex flex-col gap-4 pt-4 md:gap-6 md:pt-6 h-[calc(100vh-3rem)] overflow-hidden">
                    {/* Page header */}
                    <div className="px-4 lg:px-6 flex items-start justify-between gap-2 shrink-0">
                        <div className="flex flex-col gap-1">
                            <h1 className="text-2xl font-bold tracking-tight text-primary">Activity Sessions</h1>
                            <p className="text-muted-foreground text-sm">View your complete activity timeline and logged hours.</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            {selectedDate && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 px-2 text-muted-foreground hover:text-foreground"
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
                                        className="h-8 gap-2 text-xs font-medium border-border/60"
                                    >
                                        <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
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

                    {/* Card with scrollable list + sticky pagination */}
                    <div className="px-3 lg:px-6  flex-1 overflow-hidden flex flex-col">
                        <Card className="border-0  shadow-none overflow-hidden flex flex-col flex-1">
                            {/* Scrollable list */}
                            <div className="flex-1 overflow-y-auto">
                                <CardContent className="p-0">
                                    {loading ? (
                                        <div className="flex items-center justify-center py-20">
                                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                        </div>
                                    ) : activityGroups.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
                                            <div className="h-12 w-12 rounded-xl bg-muted/30 flex items-center justify-center">
                                                <ClipboardList className="h-6 w-6 text-muted-foreground/40" />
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
                                </CardContent>
                            </div>

                            {/* Pagination bar */}
                            <div className="shrink-0 border-t border-border/10 px-2 py-1 flex items-center justify-between">
                                <span className="text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                                    Displaying {activityGroups.reduce((acc: number, group: any) => acc + group.sessions.length, 0)} of {total} sessions
                                </span>

                                <div className="flex items-center gap-6">
                                    <div className="hidden lg:flex items-center gap-3">
                                        <Label className="text-[11px] font-bold text-muted-foreground/70 uppercase">Per page</Label>
                                        <Select value={pageSize.toString()} onValueChange={handlePageSize}>
                                            <SelectTrigger size="sm" className="h-8 w-16 text-[11px] font-semibold border-muted-foreground/10 shadow-none">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent side="top">
                                                {[5, 10, 20, 30].map(n => (
                                                    <SelectItem key={n} value={n.toString()} className="text-xs">{n}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary"
                                            onClick={() => setPage(1)} disabled={page === 1 || loading}>
                                            <ChevronsLeft className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary"
                                            onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1 || loading}>
                                            <ChevronLeft className="h-3.5 w-3.5" />
                                        </Button>
                                        <div className="px-3 text-[11px] font-bold text-muted-foreground">
                                            {page} / {totalPages}
                                        </div>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary"
                                            onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages || loading}>
                                            <ChevronRight className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary"
                                            onClick={() => setPage(totalPages)} disabled={page >= totalPages || loading}>
                                            <ChevronsRight className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
