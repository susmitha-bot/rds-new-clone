import { useNavigate } from "react-router-dom"
import { User2, Calendar, Plus } from "lucide-react"

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

type Assignee = {
    name: string
    color: string
}

type Task = {
    id: string
    title: string
    description?: string
    status: string
    assignees: Assignee[]
    baseBudget: number
    variationAmount: number
    dueDate: string
    startDate?: string
    priority: "High" | "Medium" | "Low"
    progress: number,
    type: string
}

// Avatar Stack - Pastel Colors
const AvatarStack = ({ assignees, isAdmin }: { assignees: Assignee[], isAdmin: boolean }) => {
    const STACK_LIMIT = 4
    const hasAssignees = assignees.length > 0
    const showOverflow = assignees.length > STACK_LIMIT
    const displayLimit = showOverflow ? STACK_LIMIT - 1 : STACK_LIMIT
    const displayAssignees = assignees.slice(0, displayLimit)
    const overflowCount = assignees.length - displayLimit

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button className="flex -space-x-2 overflow-visible outline-none rounded-full hover:opacity-80 transition-opacity" onClick={(e) => e.stopPropagation()}>
                    {hasAssignees ? (
                        <>
                            {displayAssignees.map((person, i) => (
                                <div key={i} className={`h-8 w-8 rounded-full border-2 border-white ${person.color.replace('blue', 'slate').replace('indigo', 'slate')} flex items-center justify-center shrink-0 shadow-sm overflow-hidden bg-slate-100`}>
                                    {person.name === "You" ? (
                                        <div className="bg-slate-700 h-full w-full flex items-center justify-center text-white">
                                            <User2 size={12} />
                                        </div>
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center text-slate-500 font-bold text-sm bg-slate-50">
                                            {person.name.charAt(0)}
                                        </div>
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
                        <div className="text-slate-300 text-xs italic">Unassigned</div>
                    )}
                </button>
            </PopoverTrigger>

            <PopoverContent className="w-[260px] p-5 rounded-2xl shadow-2xl border-slate-200" side="top" align="start" onClick={(e) => e.stopPropagation()}>
                <h4 className="text-center text-sm font-bold text-slate-800 mb-5">Team Members</h4>
                <div className="grid grid-cols-3 gap-y-5 gap-x-2 justify-items-center">
                    {assignees.map((person, i) => (
                        <div key={i} className="flex flex-col items-center gap-1.5 group cursor-default">
                            <div className={`h-11 w-11 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 shadow-sm`}>
                                {person.name === "You" ? (
                                    <div className="bg-slate-700 h-full w-full rounded-full flex items-center justify-center text-white">
                                        <User2 size={18} />
                                    </div>
                                ) : (
                                    <span className="text-xs font-bold text-slate-600">{person.name.charAt(0)}</span>
                                )}
                            </div>
                            <span className="text-xs text-slate-500 font-semibold truncate w-16 text-center">{person.name}</span>
                        </div>
                    ))}

                    {/* Only show Add button if Admin */}
                    {isAdmin && (
                        <button className="flex flex-col items-center gap-1.5 group">
                            <div className="h-11 w-11 rounded-full bg-slate-50 flex items-center justify-center border-2 border-dashed border-slate-300 text-slate-400 group-hover:border-slate-400 group-hover:bg-slate-100 transition-all">
                                <Plus size={20} />
                            </div>
                            <span className="text-xs text-slate-400 font-bold">Add</span>
                        </button>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}

export default function StaffProjectTaskTable({ tasks, setIsOpen, admin, projectId }: { tasks: Task[], admin: boolean, setIsOpen: (open: boolean) => void, projectId?: string }) {
    const navigate = useNavigate()

    return (
        <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
                <h3 className="text-lg font-bold text-slate-800">Scope Items </h3>
                {admin && (
                    <button className="flex items-center gap-2 bg-slate-800 text-white px-3 py-1.5 rounded text-[11px] font-bold hover:bg-slate-700 transition-colors" onClick={() => setIsOpen(true)}>
                        <Plus size={14} /> Add Scope
                    </button>
                )}
            </div>

            {/* Header */}
            <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50/50 text-[10px] font-bold uppercase text-slate-400 tracking-widest border-b border-slate-100">
                <div className="col-span-4">Task Details</div>
                <div className="col-span-2">Due Date</div>
                <div className="col-span-2 text-center">Priority</div>
                <div className="col-span-2 text-center">Progress</div>
                <div className="col-span-2 text-center">Team</div>
            </div>

            <div className="divide-y divide-slate-50">
                {tasks.map((t) => {
                    return (
                        <div key={t.id} className="transition-all duration-200 border-l-3 border-transparent hover:bg-slate-100/60">
                            <div
                                className="grid grid-cols-12 gap-4 px-6 py-4 items-center cursor-pointer"
                                onClick={() => navigate(`/staff/scope/${t.id}`, { state: { projectId } })}
                            >

                                {/* Task Details (Title) */}
                                <div className="col-span-4 relative">
                                    <div className="flex items-center gap-2">
                                        <div className="text-sm font-bold text-slate-700 truncate">{t.title}</div>
                                    </div>
                                    {/* <div className="text-[11px] text-slate-400 font-medium font-mono mt-0.5">ID: {t.id.toString().padStart(2, '0')}</div> */}
                                </div>

                                {/* Due Date - New Column */}
                                <div className="col-span-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                                    <Calendar size={13} className="text-slate-300" />
                                    {t.dueDate}
                                </div>

                                <div className="col-span-2 text-center">
                                    <span className={`text-[10px] px-2 py-1 rounded-full font-bold inline-flex items-center gap-1.5 ${t.priority === 'High' ? 'bg-rose-50 text-[#c96a6abf] border border-rose-100' :
                                        t.priority === 'Medium' ? 'bg-amber-50 text-amber-600/60 border border-amber-100' :
                                            'bg-[#79bdb8]/10 text-[#79bdb8] border border-[#79bdb8]/2 0 '
                                        }`}>
                                        <span className={`h-1.5 w-1.5 rounded-full ${t.priority === 'High' ? 'bg-[#c96a6abf]' :
                                            t.priority === 'Medium' ? 'bg-amber-500/60' :
                                                'bg-[#79bdb8]'
                                            }`} />
                                        {t.priority}
                                    </span>
                                </div>

                                <div className="col-span-2 px-2">
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                                            {/* Progress bar: Dark gray */}
                                            <div className="h-full bg-slate-400 rounded-full transition-all duration-500" style={{ width: `${t.progress}%` }} />
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-500 w-6 text-right">{t.progress}%</span>
                                    </div>
                                </div>

                                <div className="col-span-2 flex justify-center">
                                    <AvatarStack assignees={t.assignees} isAdmin={admin} />
                                </div>

                                {/* <div className="col-span-1 text-right">
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <button
                                                className="p-1.5 text-slate-300 hover:text-slate-600 rounded-md hover:bg-slate-100 transition-colors"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <MoreVertical size={16} />
                                            </button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-40 p-1.5 rounded-lg border-slate-100 shadow-xl" side="left" align="end" onClick={(e) => e.stopPropagation()}>
                                            <button className="w-full text-left px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 rounded-md transition-colors">View Details</button>
                                            {admin && <button className="w-full text-left px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-md transition-colors">Delete Scope</button>}
                                        </PopoverContent>
                                    </Popover>
                                </div> */}
                            </div>

                        </div>
                    )
                })}
            </div>
        </div>
    )
}
