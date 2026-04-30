import { useEffect } from "react"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { StaffSidebar } from "@/components/staff/staff-sidebar"
import { StaffHeader } from "@/components/staff/staff-header"
import { Card, CardContent } from "@/components/ui/card"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchActivitySessions } from "@/store/slices/staffActivitySlice"
import { Loader2, Timer, CheckCircle2, ClipboardList } from "lucide-react"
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
    const { sessions: rawSessions, loading } = useAppSelector((s) => s.staffActivity)

    useEffect(() => {
        dispatch(fetchActivitySessions())
    }, [dispatch])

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
                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 h-[calc(100vh-3rem)] overflow-y-auto">
                    <div className="px-4 lg:px-6 flex flex-col gap-2">
                        <h1 className="text-2xl font-bold tracking-tight text-primary">Activity Sessions</h1>
                        <p className="text-muted-foreground text-sm">View your complete activity timeline and logged hours.</p>
                    </div>

                    <div className="px-4 lg:px-6 pb-6">
                        <Card className="border-border/50 bg-card overflow-hidden flex flex-col">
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
                                        <p className="text-xs text-muted-foreground/60">Your logged sessions will appear here once you start tracking.</p>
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
                        </Card>
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
