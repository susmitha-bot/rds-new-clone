import { useNavigate } from "react-router-dom"
import { User2, Calendar, Plus } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type Assignee = {
    name: string
    color: string
}

export type Subscope = {
    id: string
    scopeId: string
    title: string
    parentScope: string
    status: string
    assignees: Assignee[]
    dueDate: string
    priority: "High" | "Medium" | "Low"
    progress: number
    description?: string
}

const mockSubscopes: Subscope[] = [
    {
        id: "ss1",
        scopeId: "s1",
        title: "Ground Floor Layout — Zone A",
        parentScope: "Inground Services",
        status: "In Progress",
        assignees: [{ name: "Anjana", color: "bg-slate-100" }, { name: "Anoop", color: "bg-slate-100" }],
        dueDate: "Mar 15, 2026",
        priority: "High",
        progress: 45,
        description: "Detailed layout modelling for Ground Floor Zone A",
    },
    {
        id: "ss2",
        scopeId: "s2",
        title: "Level 1 Structural Detailing",
        parentScope: "Construction Tracker",
        status: "To Do",
        assignees: [{ name: "Thinkal", color: "bg-slate-100" }],
        dueDate: "Apr 02, 2026",
        priority: "Medium",
        progress: 0,
    },
    {
        id: "ss3",
        scopeId: "s3",
        title: "Basement Substructure Modelling",
        parentScope: "BELM",
        status: "Completed",
        assignees: [{ name: "Aziya", color: "bg-slate-100" }, { name: "Reshma", color: "bg-slate-100" }, { name: "Aswini", color: "bg-slate-100" }],
        dueDate: "Feb 28, 2026",
        priority: "High",
        progress: 100,
    },
    {
        id: "ss4",
        scopeId: "s4",
        title: "Temporary Propping Plan",
        parentScope: "Temp Works",
        status: "In Progress",
        assignees: [{ name: "Anugrahith", color: "bg-slate-100" }],
        dueDate: "Mar 20, 2026",
        priority: "Low",
        progress: 72,
    },
    {
        id: "ss5",
        scopeId: "s4",
        title: "Shoring Layout Details",
        parentScope: "Temp Works",
        status: "Overdue",
        assignees: [],
        dueDate: "Feb 10, 2026",
        priority: "High",
        progress: 30,
    },
]

const STATUS_STYLES: Record<string, string> = {
    "In Progress": "bg-[#79bdb8]/10 text-[#187c75] border border-[#79bdb8]/30",
    "To Do":       "bg-slate-50 text-slate-500 border border-slate-200",
    "Completed":   "bg-emerald-50 text-emerald-600 border border-emerald-100",
    "Overdue":     "bg-rose-50 text-[#c96a6abf] border border-rose-100",
    "On Hold":     "bg-amber-50 text-amber-600 border border-amber-100",
}

const AvatarStack = ({ assignees }: { assignees: Assignee[] }) => {
    const STACK_LIMIT = 4
    const hasAssignees = assignees.length > 0
    const showOverflow = assignees.length > STACK_LIMIT
    const displayLimit = showOverflow ? STACK_LIMIT - 1 : STACK_LIMIT
    const displayAssignees = assignees.slice(0, displayLimit)
    const overflowCount = assignees.length - displayLimit

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    className="flex -space-x-2 overflow-visible outline-none rounded-full hover:opacity-80 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                >
                    {hasAssignees ? (
                        <>
                            {displayAssignees.map((person, i) => (
                                <div
                                    key={i}
                                    className="h-8 w-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center shrink-0 shadow-sm"
                                >
                                    {person.name === "You" ? (
                                        <div className="bg-slate-700 h-full w-full rounded-full flex items-center justify-center text-white">
                                            <User2 size={12} />
                                        </div>
                                    ) : (
                                        <span className="text-[11px] font-bold text-slate-500">
                                            {person.name.charAt(0)}
                                        </span>
                                    )}
                                </div>
                            ))}
                            {showOverflow && (
                                <div className="h-7 w-7 rounded-full border-2 border-white bg-slate-50 flex items-center justify-center text-xs font-bold text-slate-400 shrink-0 shadow-sm">
                                    +{overflowCount}
                                </div>
                            )}
                        </>
                    ) : (
                        <span className="text-slate-300 text-xs italic">Unassigned</span>
                    )}
                </button>
            </PopoverTrigger>
            <PopoverContent
                className="w-[260px] p-5 rounded-2xl shadow-2xl border-slate-200"
                side="top"
                align="start"
                onClick={(e) => e.stopPropagation()}
            >
                <h4 className="text-center text-sm font-bold text-slate-800 mb-5">Team Members</h4>
                <div className="grid grid-cols-3 gap-y-5 gap-x-2 justify-items-center">
                    {assignees.map((person, i) => (
                        <div key={i} className="flex flex-col items-center gap-1.5 cursor-default">
                            <div className="h-11 w-11 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 shadow-sm">
                                {person.name === "You" ? (
                                    <div className="bg-slate-700 h-full w-full rounded-full flex items-center justify-center text-white">
                                        <User2 size={18} />
                                    </div>
                                ) : (
                                    <span className="text-xs font-bold text-slate-600">{person.name.charAt(0)}</span>
                                )}
                            </div>
                            <span className="text-xs text-slate-500 font-semibold truncate w-16 text-center">
                                {person.name}
                            </span>
                        </div>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    )
}

interface StaffSubscopeTableProps {
    subscopes?: Subscope[]
    admin?: boolean
    onAdd?: () => void
}

export default function StaffSubscopeTable({
    subscopes = mockSubscopes,
    admin = false,
    onAdd,
}: StaffSubscopeTableProps) {
    const navigate = useNavigate()

    return (
        <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Table Header Bar */}
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
                <div>
                    <h3 className="text-lg font-bold text-slate-800">Subscope Items</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">Detailed work breakdown per scope</p>
                </div>
                {admin && (
                    <button
                        className="flex items-center gap-2 bg-slate-800 text-white px-3 py-1.5 rounded text-[11px] font-bold hover:bg-slate-700 transition-colors"
                        onClick={onAdd}
                    >
                        <Plus size={14} /> Add Subscope
                    </button>
                )}
            </div>

            {/* Column Headers */}
            <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50/50 text-[10px] font-bold uppercase text-slate-400 tracking-widest border-b border-slate-100">
                <div className="col-span-3">Subscope Details</div>
                <div className="col-span-2">Parent Scope</div>
                <div className="col-span-2">Due Date</div>
                <div className="col-span-1 text-center">Status</div>
                <div className="col-span-1 text-center">Priority</div>
                <div className="col-span-2 text-center">Progress</div>
                <div className="col-span-1 text-center">Team</div>
            </div>

            {/* Rows */}
            <div className="divide-y divide-slate-50">
                {subscopes.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-14 gap-3 text-center">
                        <div className="h-10 w-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center">
                            <Calendar size={16} className="text-slate-300" />
                        </div>
                        <p className="text-sm font-semibold text-slate-400">No subscopes yet</p>
                        <p className="text-[11px] text-slate-300 uppercase tracking-wide">
                            Add subscopes to break down scope work
                        </p>
                    </div>
                ) : (
                    subscopes.map((s) => (
                        <div
                            key={s.id}
                            className="transition-all duration-200 border-l-3 border-transparent hover:bg-slate-100/60"
                        >
                            <div
                                className="grid grid-cols-12 gap-4 px-6 py-4 items-center cursor-pointer"
                                onClick={() => navigate(`/staff/scope/${s.scopeId}/subscope/${s.id}`)}
                            >

                                {/* Subscope Title */}
                                <div className="col-span-3">
                                    <div className="text-sm font-bold text-slate-700 truncate">{s.title}</div>
                                    {s.description && (
                                        <div className="text-[11px] text-slate-400 font-medium mt-0.5 truncate">
                                            {s.description}
                                        </div>
                                    )}
                                </div>

                                {/* Parent Scope */}
                                <div className="col-span-2 text-xs font-medium text-slate-500 truncate">
                                    {s.parentScope}
                                </div>

                                {/* Due Date */}
                                <div className="col-span-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                                    <Calendar size={13} className="text-slate-300 shrink-0" />
                                    {s.dueDate}
                                </div>

                                {/* Status */}
                                <div className="col-span-1 flex justify-center">
                                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tight ${STATUS_STYLES[s.status] ?? "bg-slate-50 text-slate-400 border border-slate-200"}`}>
                                        {s.status}
                                    </span>
                                </div>

                                {/* Priority */}
                                <div className="col-span-1 flex justify-center">
                                    <span className={`text-[10px] px-2 py-1 rounded-full font-bold inline-flex items-center gap-1.5 ${s.priority === "High"
                                        ? "bg-rose-50 text-[#c96a6abf] border border-rose-100"
                                        : s.priority === "Medium"
                                            ? "bg-amber-50 text-amber-600/60 border border-amber-100"
                                            : "bg-[#79bdb8]/10 text-[#79bdb8] border border-[#79bdb8]/20"
                                        }`}>
                                        <span className={`h-1.5 w-1.5 rounded-full ${s.priority === "High"
                                            ? "bg-[#c96a6abf]"
                                            : s.priority === "Medium"
                                                ? "bg-amber-500/60"
                                                : "bg-[#79bdb8]"
                                            }`} />
                                        {s.priority}
                                    </span>
                                </div>

                                {/* Progress Bar */}
                                <div className="col-span-2 px-2">
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-slate-400 rounded-full transition-all duration-500"
                                                style={{ width: `${s.progress}%` }}
                                            />
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-500 w-6 text-right">
                                            {s.progress}%
                                        </span>
                                    </div>
                                </div>

                                {/* Team Avatars */}
                                <div className="col-span-1 flex justify-center">
                                    <AvatarStack assignees={s.assignees} />
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
