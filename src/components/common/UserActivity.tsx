import { useState } from "react"
import { Timer, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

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
                {paginationControls}
            </div>
        )
    }

    return (
        <Card className={`border-border/50 bg-card overflow-hidden flex flex-col ${className}`}>
            <CardHeader className="border-b border-border/10 flex flex-row items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                    <CardTitle className="text-xl font-bold">My Activity Sessions</CardTitle>
                </div>
                <button className="text-muted-foreground hover:text-foreground transition-colors">
                    <span className="text-lg">⋮</span>
                </button>
            </CardHeader>
            <CardContent className="p-0 flex-1 flex flex-col min-h-0">
                <div className="overflow-y-auto flex-1">
                    {content}
                </div>
                {paginationControls}
            </CardContent>
        </Card>
    )
}
