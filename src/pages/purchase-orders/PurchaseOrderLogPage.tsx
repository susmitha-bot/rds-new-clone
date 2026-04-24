"use client"

import { useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchPOLog, type POLogEntry } from "@/store/slices/purchaseOrderSlice"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { ChevronLeft, Loader2 } from "lucide-react"
import { IconClipboardList } from "@tabler/icons-react"

function groupByCycle(logs: POLogEntry[]) {
    const groups: Record<number, POLogEntry[]> = {}
    logs.forEach(log => {
        if (!groups[log.cycle]) groups[log.cycle] = []
        groups[log.cycle].push(log)
    })
    return Object.entries(groups)
        .sort(([a], [b]) => Number(b) - Number(a))
        .map(([cycle, entries]) => ({
            cycle: Number(cycle),
            entries: [...entries].sort(
                (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
            ),
        }))
}

function formatDate(dateStr: string) {
    const d = new Date(dateStr)
    const date = d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    const time = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })
    return `${date} · ${time}`
}

function formatStatus(status: string) {
    return status.replace(/_/g, " ").toUpperCase()
}

function getStatusStyle(status: string): { dot: string; badge: string } {
    if (status.startsWith("approved_")) {
        return {
            dot: "bg-teal-400 ring-2 ring-teal-100",
            badge: "bg-teal-50 text-teal-600 border-teal-200",
        }
    }
    if (status.startsWith("rejected_")) {
        return {
            dot: "bg-rose-400 ring-2 ring-rose-100",
            badge: "bg-rose-50 text-rose-500 border-rose-200",
        }
    }
    return {
        dot: "bg-slate-300 ring-2 ring-slate-100",
        badge: "bg-slate-50 text-slate-500 border-slate-200",
    }
}

export default function PurchaseOrderLogPage() {
    const { poId } = useParams<{ poId: string }>()
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const { poLog, loadingLog } = useAppSelector((state) => state.purchaseOrder)

    useEffect(() => {
        if (poId) dispatch(fetchPOLog(poId))
    }, [dispatch, poId])

    const grouped = groupByCycle(poLog)

    console.log(poLog, "Grouped log:", grouped)

    return (
        <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
            {/* Header — same pattern as all other pages */}
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate("/purchase-orders")}
                        className="gap-1 text-muted-foreground hover:text-foreground font-medium text-xs h-7 px-2"
                    >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Purchase Orders
                    </Button>
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <span className="text-xs font-mono font-semibold text-slate-500">{poId}</span>
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <span className="text-sm font-semibold text-foreground">Activity Log</span>
                </div>
            </header>

            {/* Content */}
            <div className="flex flex-col gap-4 p-6 pb-0 max-w-350 mx-auto w-full h-[calc(100vh-3rem)] overflow-y-auto">

                {/* Page heading — matches PO page style */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4 shrink-0">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-primary">Activity Log</h1>
                        <p className="text-muted-foreground text-sm hidden sm:block">
                            Approval history for{" "}
                            <span className="font-mono font-bold text-slate-700 bg-slate-100/70 px-1.5 py-0.5 rounded text-xs">
                                {poId}
                            </span>
                        </p>
                    </div>
                    {!loadingLog && (
                        <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full shrink-0">
                            {poLog.length} {poLog.length === 1 ? "entry" : "entries"}
                        </span>
                    )}
                </div>

                {/* Loading */}
                {loadingLog && (
                    <div className="flex flex-col items-center justify-center flex-1 gap-2 pb-10">
                        <Loader2 className="h-8 w-8 animate-spin text-slate-300" />
                        <p className="text-sm font-medium text-slate-400">Loading activity log...</p>
                    </div>
                )}

                {/* Empty */}
                {!loadingLog && poLog.length === 0 && (
                    <div className="flex flex-col items-center justify-center flex-1 gap-3 pb-10">
                        <IconClipboardList className="h-10 w-10 text-slate-200" />
                        <p className="text-sm font-semibold text-slate-400">No activity found</p>
                        <p className="text-xs text-slate-300">This purchase order has no approval history yet.</p>
                    </div>
                )}

                {/* Timeline */}
                {!loadingLog && poLog.length > 0 && (
                    <div className="flex flex-col pb-10">
                        {grouped.map(({ cycle, entries }, groupIdx) => {
                            const isLastGroup = groupIdx === grouped.length - 1
                            return (
                                <div key={cycle}>
                                    {/* Cycle divider */}
                                    <div className="flex items-center gap-3 mb-5">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 shrink-0">
                                            Cycle {cycle}
                                        </p>
                                        <div className="flex-1 h-px bg-slate-100" />
                                    </div>

                                    {/* Entries */}
                                    {entries.map((entry, entryIdx) => {
                                        const isLastEntry = isLastGroup && entryIdx === entries.length - 1
                                        const style = getStatusStyle(entry.status)

                                        return (
                                            <div key={entry.id} className="flex gap-4">
                                                {/* Dot + connector line */}
                                                <div className="flex flex-col items-center shrink-0 w-4">
                                                    <div className={`w-3 h-3 rounded-full mt-1.5 shrink-0 ${style.dot}`} />
                                                    {!isLastEntry && (
                                                        <div className="w-px flex-1 bg-slate-200 my-2" style={{ minHeight: 32 }} />
                                                    )}
                                                </div>

                                                {/* Card */}
                                                <div className={`flex-1 bg-white border border-slate-100 rounded-xl shadow-sm p-4 ${isLastEntry ? "mb-0" : "mb-5"}`}>
                                                    {/* Status badge + date */}
                                                    <div className="flex items-start justify-between gap-3 mb-3">
                                                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold border uppercase tracking-wide ${style.badge}`}>
                                                            {formatStatus(entry.status)}
                                                        </span>
                                                        <span className="text-[11px] text-slate-400 font-medium shrink-0 text-right">
                                                            {formatDate(entry.date)}
                                                        </span>
                                                    </div>

                                                    {/* Meta: phase · user · role */}
                                                    <div className="flex items-center gap-2 flex-wrap mb-3">
                                                        <span className="text-[11px] text-slate-500 font-semibold">
                                                            Phase {entry.phase}
                                                        </span>
                                                        <span className="text-slate-300 text-xs">·</span>
                                                        <span className="text-[11px] text-slate-500 font-medium">
                                                            {entry.user?.name}
                                                        </span>
                                                        {entry.user?.role && (
                                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide bg-slate-100 px-1.5 py-0.5 rounded">
                                                                {entry.user.role}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Description */}
                                                    {entry.description ? (
                                                        <div className="bg-slate-50 border-l-2 border-slate-200 rounded-r-lg px-3 py-2">
                                                            <p className="text-xs text-slate-600 italic">
                                                                "{entry.description}"
                                                            </p>
                                                        </div>
                                                    ) : (
                                                        <p className="text-[11px] text-slate-300 italic">
                                                            No description provided
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    })}

                                    {!isLastGroup && <div className="mb-4" />}
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </SidebarInset>
    )
}
