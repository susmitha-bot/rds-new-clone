"use client"

import { useState } from "react"
import { User2, Calendar, Plus, MoreVertical } from "lucide-react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu"
import { Button } from "./button"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { useAppDispatch } from "@/store/hooks"
import { deleteScope, fetchScopes } from "@/store/slices/scopeSlice"

type Assignee = {
  name: string
  color: string
}

type Task = {
  id: number
  title: string
  status: string
  assignees: Assignee[]
  baseBudget: number
  variationAmount: number
  dueDate: string
  priority: "High" | "Medium" | "Low"
  progress: number,
  type: string
}

const fmt = (val: number) =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(val)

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
        <button className="flex -space-x-2 overflow-visible outline-none rounded-full hover:opacity-80 transition-opacity">
          {hasAssignees ? (
            <>
              {displayAssignees.map((person, i) => (
                <div
                  key={i}
                  className={`h-8 w-8 rounded-full border-2 border-white ${person.color} flex items-center justify-center shrink-0 shadow-sm overflow-hidden`}
                >
                  {person.name === "You" ? (
                    <div className="bg-slate-800 h-full w-full flex items-center justify-center text-white">
                      <User2 size={12} />
                    </div>
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-500 font-bold text-sm">
                      {person.name.charAt(0)}
                    </div>
                  )}
                </div>
              ))}
              {showOverflow && (
                <div className="h-7 w-7 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 shrink-0 shadow-sm">
                  +{overflowCount}
                </div>
              )}
            </>
          ) : (
            <div className="h-7 w-7 rounded-full border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-300">
              <Plus size={12} />
            </div>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent className="w-65 p-5 rounded-2xl shadow-2xl border-slate-200" side="top" align="start">
        <h4 className="text-center text-sm font-bold text-slate-800 mb-5">Team Members</h4>

        <div className="grid grid-cols-3 gap-y-5 gap-x-2 justify-items-center">
          {assignees.map((person, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 group cursor-default">
              <div className={`h-11 w-11 rounded-full ${person.color} flex items-center justify-center border border-slate-100 shadow-sm transition-transform group-hover:scale-105`}>
                {person.name === "You" ? (
                  <div className="bg-slate-800 h-full w-full rounded-full flex items-center justify-center text-white">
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

          {/* Add Button strictly inside Popover */}
          <button className="flex flex-col items-center gap-1.5 group">
            <div className="h-11 w-11 rounded-full bg-blue-50 flex items-center justify-center border-2 border-dashed border-blue-200 text-blue-500 group-hover:border-blue-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-all">
              <Plus size={20} />
            </div>
            <span className="text-xs text-blue-500 font-bold text-center group-hover:text-blue-600">Add</span>
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default function ProjectTaskTable({ tasks, setIsOpen, admin, projectId }: { tasks: Task[], admin: boolean, setIsOpen: (open: boolean) => void, projectId?: string | number }) {

  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [popoverId, setPopoverId] = useState<string | null>(null)
  const [deleteLoader, setDeleteLoader] = useState(false)

  const handleDelete = async (scopeId: string | number) => {
    try {
      setDeleteLoader(true)
      await dispatch(deleteScope({ projectId: projectId!, scopeId })).unwrap()
      toast.success("Scope deleted successfully")
      dispatch(fetchScopes(projectId!))
    } catch (error) {
      toast.error(error as string || "Failed to delete scope")
    } finally {
      setDeleteLoader(false)
      setPopoverId(null)
      setMenuOpenId(null)
    }
  }

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm">
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
        <h3 className="text-xl font-semibold text-slate-800">Scope Items</h3>
        {
          admin &&
          <button className="flex items-center cursor-pointer gap-2 bg-slate-900 text-white px-3 py-1.5 rounded text-[11px] font-bold hover:bg-slate-800 transition-colors shadow-sm" onClick={() => setIsOpen(true)}>
            <Plus size={14} />
            Create Scope
          </button>

        }
      </div>

      <div className="grid grid-cols-12 gap-6 px-4 py-2 bg-slate-50/50 border-b border-slate-100 text-xs font-bold uppercase text-slate-400 tracking-widest">
        <div className="col-span-3">Scope Details</div>
        <div className="col-span-2 text-center">Scope type</div>
        <div className="col-span-2 text-center">Progress</div>
        <div className="col-span-2 text-center">Assignees</div>
        <div className="col-span-2 text-right">Allocation</div>
        <div className=" text-right">Action</div>
      </div>

      <div className="divide-y divide-slate-50">
        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8">
            <p className="text-sm text-gray-500 font-medium">No scopes found for this project.</p>
          </div>
        )}
        {tasks.map((t) => (
          <div key={t.id} className="grid grid-cols-12 gap-8 px-6 py-5 items-center hover:bg-slate-50/30 transition-colors">
            <div className="col-span-3 flex items-center gap-4 cursor-pointer" onClick={() => navigate(`/scopeDetails/${projectId}/${t.id}`)}>
              <span className="text-sm font-mono text-slate-300">{t.id.toString().padStart(2, '0')}</span>
              <div className="truncate">
                <div className="text-sm font-bold text-slate-700">{t.title}</div>
                <div className="flex items-center gap-2 mt-1 text-xs text-slate-400 font-medium">
                  <Calendar size={10} /> {t.dueDate}
                </div>
              </div>
            </div>
            <div className="col-span-2 flex justify-center">
              <div className="text-sm  text-slate-500">{t.type}</div>
            </div>

            <div className="col-span-2 justify-center px-auto">
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 bg-slate-100 rounded-full">
                  <div className="h-full bg-slate-400 rounded-full" style={{ width: `${t.progress}%` }} />
                </div>
                <span className="text-xs font-bold text-slate-500">{t.progress}%</span>
              </div>
            </div>

            <div className="col-span-2 flex justify-center">
              <AvatarStack assignees={t.assignees} />
            </div>

            <div className="col-span-2 text-right">
              <div className="text-sm font-bold text-slate-800">{fmt(t.baseBudget + t.variationAmount)}</div>
              {t.variationAmount > 0 && (
                <div className="text-xs text-amber-600 font-bold bg-amber-50 inline-block px-1 rounded">
                  + {fmt(t.variationAmount)} Variation
                </div>
              )}
            </div>
            <div className="text-right" onClick={(e) => e.stopPropagation()}>
              <DropdownMenu
                open={menuOpenId === String(t.id)}
                onOpenChange={(open) => setMenuOpenId(open ? String(t.id) : null)}
              >
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-slate-600">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-42">
                  <DropdownMenuItem
                    className="gap-2 text-xs font-medium cursor-pointer"
                    onClick={() => { setMenuOpenId(null); navigate(`/project/${projectId}/scope/${t.id}/edit`) }}
                  >
                    Edit Scope
                  </DropdownMenuItem>
                  <Popover
                    open={popoverId === String(t.id)}
                    onOpenChange={(open) => setPopoverId(open ? String(t.id) : null)}
                  >
                    <PopoverTrigger asChild>
                      <DropdownMenuItem
                        className="text-[#dd8083] focus:text-[#dd8083] focus:bg-[#dd8083]/10 gap-2 text-xs font-medium cursor-pointer"
                        onSelect={(e) => {
                          e.preventDefault()
                          setPopoverId(String(t.id))
                        }}
                      >
                        Delete Scope
                      </DropdownMenuItem>
                    </PopoverTrigger>
                    <PopoverContent
                      side="left"
                      align="start"
                      className="w-56 p-4 shadow-xl border-muted-foreground/10 relative z-50"
                      onInteractOutside={(e) => e.preventDefault()}
                    >
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Delete Scope</h4>
                          <p className="text-[11px] text-muted-foreground leading-normal font-medium">Are you sure? This action cannot be undone.</p>
                        </div>
                        <div className="flex items-center gap-2 pt-1 justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                            onClick={() => { setPopoverId(null); setMenuOpenId(null) }}
                          >
                            Cancel
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            className="h-7 text-[10px] bg-[#ea9697]! font-bold px-3 shadow-sm"
                            onClick={() => handleDelete(t.id)}
                            disabled={deleteLoader}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
