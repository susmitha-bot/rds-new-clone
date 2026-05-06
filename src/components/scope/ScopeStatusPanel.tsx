"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Calendar, Plus, MoreVertical, Check, } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Loader2, X,  } from "lucide-react"
import { type Subscope, deleteSubscope, fetchSubscopes, updateSubscopeStatus, fetchSubscopeStatuses, addSubscopeAssignees, removeSubscopeAssignees } from "@/store/slices/subscopeSlice"
import { type ScopeAssignee } from "@/store/slices/scopeSlice"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { IconChevronLeft, IconChevronRight, IconPencil, IconTrash } from "@tabler/icons-react"
import { toast } from "sonner"

const fmt = (val: number) =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(val)

const formatDate = (date: string | null | undefined) => {
  if (!date) return "N/A"
  const d = date.split("T")[0]
  if (!d || d === "0001-01-01") return "N/A"
  return d
}

interface ScopeStatusPanelProps {
  subscopes: Subscope[]
  scopeId: string | number
  scopeType: string
  projectId: string | number
}

export default function ScopeStatusPanel({
  subscopes,
  scopeId,
  scopeType,
  projectId,
}: ScopeStatusPanelProps) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  
  // Get parent scope assignees to show in the "available to assign" list
  const parentScope = useAppSelector(state => state.scope.selectedScope)
  const parentAssignees = (parentScope?.assignees || []) as ScopeAssignee[]

  const subscopeStatuses = useAppSelector((state) => state.subscope.subscopeStatuses)

  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [deletePopoverId, setDeletePopoverId] = useState<string | null>(null)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
  const [statusPopoverId, setStatusPopoverId] = useState<string | null>(null)
  const [statusInput, setStatusInput] = useState("")
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null)

  const handleStatusUpdate = async (subscopeId: string | number, status: string) => {
    if (!status.trim()) return
    setUpdatingStatusId(String(subscopeId))
    try {
      await dispatch(updateSubscopeStatus({ scopeId, subscopeId, status: status.trim() })).unwrap()
      toast.success("Status updated")
      setStatusPopoverId(null)
      setStatusInput("")
      await dispatch(fetchSubscopes({ scopeId, silent: true }))
    } catch (err: any) {
      toast.error(err || "Failed to update status")
    } finally {
      setUpdatingStatusId(null)
    }
  }

  const pageCount = Math.max(1, Math.ceil(subscopes.length / pagination.pageSize))
  const paginatedSubscopes = subscopes.slice(
    pagination.pageIndex * pagination.pageSize,
    (pagination.pageIndex + 1) * pagination.pageSize
  )

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm mt-8">
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Subscopes Status</h3>
          <p className="text-xs text-slate-500">Manage and track sub-level activities</p>
        </div>
        <button
          className="flex items-center cursor-pointer gap-2 bg-slate-900 text-white px-3 py-1.5 rounded text-[11px] font-bold hover:bg-slate-800 transition-colors shadow-sm"
          onClick={() => navigate(`/project/${projectId}/scope/${scopeId}/subscope/create?type=${encodeURIComponent(scopeType || "")}`)}
        >
          <Plus size={14} />
          Add Subscope
        </button>
      </div>

      <div className="grid grid-cols-12 gap-6 px-4 py-2 bg-slate-50/50 border-b border-slate-100 text-xs font-bold uppercase text-slate-400 tracking-widest">
        <div className="col-span-3">Subscope Details</div>
        <div className="col-span-2 text-center">Status</div>
        <div className="col-span-2 text-center">Progress</div>
        <div className="col-span-2 text-center">Assignees</div>
        <div className="col-span-2 text-right">Allocation</div>
        <div className="text-right">Action</div>
      </div>

      <div className="divide-y divide-slate-50">
        {subscopes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12">
            {/* <div className="h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center mb-3">
              <Target className="h-6 w-6 text-slate-300" />
            </div> */}
            <p className="text-sm text-slate-500 font-medium">No subscopes found for this scope.</p>
          </div>
        )}
        {paginatedSubscopes.map((t) => (
          <div key={t.id} className="grid grid-cols-12 gap-8 px-6 py-5 items-center hover:bg-slate-50/30 transition-colors">
            <div className="col-span-3">
              <div className="flex items-center gap-4">
                <span className="text-sm font-mono text-slate-300">{t.id.toString().slice(-2).padStart(2, "0")}</span>
                <div className="truncate">
                  <div
                    className="text-sm font-bold text-slate-700 cursor-pointer  transition-colors"
                    onClick={() => navigate(`/project/${projectId}/scope/${scopeId}/subscope/${t.id}`)}
                  >
                    {t.subtask_title as string}
                  </div>
                  <div className="flex items-center gap-3 mt-1.5">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                      <Calendar size={10} /> {formatDate(t.start_date)} - {formatDate(t.end_date)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-span-2 flex justify-center">
              <Popover
                open={statusPopoverId === String(t.id)}
                onOpenChange={(open) => {
                  if (open) {
                    setStatusPopoverId(String(t.id))
                    dispatch(fetchSubscopeStatuses({ scopeId }))
                  } else {
                    setStatusPopoverId(null)
                  }
                }}
              >
                <PopoverTrigger asChild>
                  <button
                    disabled={updatingStatusId === String(t.id)}
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase border whitespace-nowrap transition-colors ${
                      t.status === 'completed'
                        ? 'bg-teal-50 text-teal-700 border-teal-100 hover:bg-teal-100'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    } ${updatingStatusId === String(t.id) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    {updatingStatusId === String(t.id)
                      ? <Loader2 size={10} className="animate-spin mr-1" />
                      : null}
                    {t.status || "Pending"}
                  </button>
                </PopoverTrigger>
                <PopoverContent side="bottom" align="center" className="w-52 p-0 shadow-2xl border-slate-100 overflow-hidden rounded-xl">
                  <div className="px-3 py-2 border-b border-slate-100 bg-slate-50/50">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Set Status</p>
                  </div>
                  {subscopeStatuses.length > 0 && (
                    <div className="py-1 max-h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent border-b border-slate-100">
                      {subscopeStatuses.map((s) => {
                        const isActive = t.status === s
                        const isUpdating = updatingStatusId === String(t.id)
                        return (
                          <button
                            key={s}
                            disabled={isUpdating}
                            onClick={() => handleStatusUpdate(t.id, s)}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors disabled:opacity-40 ${isActive ? "bg-slate-50" : "hover:bg-slate-50"}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isActive ? "bg-teal-500" : "bg-slate-200"}`} />
                            <span className={`text-[11px] font-medium truncate ${isActive ? "text-teal-700 font-semibold" : "text-slate-600"}`}>{s}</span>
                            {isActive && <Check size={10} className="text-teal-500 ml-auto shrink-0" />}
                          </button>
                        )
                      })}
                    </div>
                  )}
                  <div className="p-3">
                    <Input
                      className="h-8 text-xs rounded-lg border-slate-200 focus-visible:ring-1 focus-visible:ring-primary/20"
                      placeholder="Custom status..."
                      value={statusInput}
                      onChange={(e) => setStatusInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleStatusUpdate(t.id, statusInput) }}
                      autoFocus
                    />
                    <div className="flex items-center justify-end gap-2 mt-2">
                      <Button variant="ghost" className="h-7 text-xs font-bold text-slate-500 px-2" onClick={() => { setStatusPopoverId(null); setStatusInput("") }}>
                        Cancel
                      </Button>
                      <Button
                        className="h-7 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 px-3"
                        disabled={!statusInput.trim() || updatingStatusId === String(t.id)}
                        onClick={() => handleStatusUpdate(t.id, statusInput)}
                      >
                        {updatingStatusId === String(t.id) ? <Loader2 size={10} className="animate-spin" /> : "Save"}
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <div className="col-span-2 justify-center">
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 rounded-full transition-all" style={{ width: `${t.total_progress_percentage || 0}%` }} />
                </div>
                <span className="text-[10px] font-bold text-slate-500">{Number((t.total_progress_percentage || 0).toFixed(1))}%</span>
              </div>
            </div>

            <div className="col-span-2 flex justify-center">
              <SubscopeAssigneesCell
                subscopeId={t.id}
                scopeId={scopeId}
                assignees={(t.assignees || []) as ScopeAssignee[]}
                availableMembers={parentAssignees}
              />
            </div>

            <div className="col-span-2 text-right">
              <div className="text-sm font-bold text-slate-800">{fmt(t.initial_fund || 0)}</div>
              <div className="text-[10px] text-slate-400 font-medium mt-0.5">
                Visibility: {t.pm_visibility}% ({fmt(t.visible_amount || 0)})
              </div>
            </div>

            <div className="text-right">
              <DropdownMenu
                open={menuOpenId === String(t.id)}
                onOpenChange={(open) => {
                  if (!open && deletePopoverId === String(t.id)) return
                  setMenuOpenId(open ? String(t.id) : null)
                  if (!open) setDeletePopoverId(null)
                }}
              >
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-slate-600">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  {/* <DropdownMenuItem
                    className="gap-2.5 text-xs font-medium cursor-pointer"
                    onClick={() => {
                      setMenuOpenId(null)
                      navigate(`/project/${projectId}/scope/${scopeId}/subscope/${t.id}`)
                    }}
                  >
                    View Details
                  </DropdownMenuItem> */}
                  <DropdownMenuItem
                    className="gap-2.5 text-xs font-medium cursor-pointer"
                    onClick={() => {
                      setMenuOpenId(null)
                      navigate(`/project/${projectId}/scope/${scopeId}/subscope/${t.id}/edit`)
                    }}
                  >
                    <IconPencil className="h-4 w-4 text-slate-500" />
                    Edit Subscope
                  </DropdownMenuItem>
                  <Popover
                    open={deletePopoverId === String(t.id)}
                    onOpenChange={(open) => {
                      setDeletePopoverId(open ? String(t.id) : null)
                      if (!open) setMenuOpenId(null)
                    }}
                  >
                    <PopoverTrigger asChild>
                      <DropdownMenuItem
                        className="text-[#dd8083] focus:text-[#dd8083] focus:bg-[#dd8083]/10 gap-2.5 text-xs font-medium cursor-pointer"
                        onSelect={(e) => {
                          e.preventDefault()
                          setDeletePopoverId(String(t.id))
                        }}
                      >
                        <IconTrash className="h-4 w-4 text-[#dd8083]" />
                        Delete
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
                          <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Delete Subscope</h4>
                          <p className="text-[11px] text-muted-foreground leading-normal font-medium">Are you sure? This action cannot be undone.</p>
                        </div>
                        <div className="flex items-center gap-2 pt-1 justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                            onClick={() => { setDeletePopoverId(null); setMenuOpenId(null) }}
                          >
                            Cancel
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            className="h-7 text-[10px] bg-[#ea9697]! font-bold px-3 shadow-sm"
                            onClick={async () => {
                              try {
                                await dispatch(deleteSubscope({ scopeId: String(scopeId), subscopeId: String(t.id) })).unwrap()
                                toast.success("Subscope deleted successfully.")
                              } catch (err: any) {
                                toast.error(err || "Failed to delete subscope.")
                              } finally {
                                setDeletePopoverId(null)
                                setMenuOpenId(null)
                              }
                            }}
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

      <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
        <div className="flex-1 flex items-center gap-4">
          <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
            {subscopes.length} subscopes active
          </span>
          {subscopes.length > 0 && (
            <span className="text-[10px] font-bold text-slate-600">
              Total: {fmt(subscopes.reduce((sum, t) => sum + (t.initial_fund ?? 0), 0))}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => setPagination(p => ({ ...p, pageIndex: p.pageIndex - 1 }))} disabled={pagination.pageIndex === 0}>
            <IconChevronLeft className="h-4 w-4" />
          </Button>
          <div className="text-[11px] font-bold text-slate-600 px-2">
            {pagination.pageIndex + 1} / {pageCount}
          </div>
          <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => setPagination(p => ({ ...p, pageIndex: p.pageIndex + 1 }))} disabled={pagination.pageIndex >= pageCount - 1}>
            <IconChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

    </div>
  )
}


/* ── SubscopeAssigneesCell ────────────────────────────────────────────── */

interface SubscopeAssigneesCellProps {
  subscopeId: string | number
  scopeId: string | number
  assignees: ScopeAssignee[]
  availableMembers: ScopeAssignee[]
}

function SubscopeAssigneesCell({
  subscopeId,
  scopeId,
  assignees,
  availableMembers,
}: SubscopeAssigneesCellProps) {
  const dispatch = useAppDispatch()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [addingId, setAddingId] = useState<number | null>(null)
  const [removingId, setRemovingId] = useState<number | null>(null)
  const [selectedUsers, setSelectedUsers] = useState<Set<number>>(new Set())
  const [isBulkRemoving, setIsBulkRemoving] = useState(false)

  const toggleUser = (id: number) => {
    setSelectedUsers((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleAdd = async (m: ScopeAssignee) => {
    if (addingId !== null) return
    setAddingId(m.employee_id)
    try {
      await dispatch(addSubscopeAssignees({ scopeId, subtaskId: subscopeId, employee_ids: [m.employee_id] })).unwrap()
      toast.success("Assignee added successfully")
      await dispatch(fetchSubscopes({ scopeId, silent: true }))
    } catch (err: any) {
      toast.error(err || "Failed to add assignee")
    } finally {
      setAddingId(null)
    }
  }

  const handleRemove = async (sa: ScopeAssignee) => {
    if (removingId !== null || isBulkRemoving) return
    setRemovingId(sa.employee_id)
    try {
      await dispatch(removeSubscopeAssignees({ scopeId, subtaskId: subscopeId, employee_ids: [sa.employee_id] })).unwrap()
      toast.success("Assignee removed successfully")
      await dispatch(fetchSubscopes({ scopeId, silent: true }))
    } catch (err: any) {
      toast.error(err || "Failed to remove assignee")
    } finally {
      setRemovingId(null)
    }
  }

  const handleBulkRemove = async () => {
    if (selectedUsers.size === 0 || isBulkRemoving) return
    const ids = Array.from(selectedUsers)
    setIsBulkRemoving(true)
    try {
      await dispatch(removeSubscopeAssignees({ scopeId, subtaskId: subscopeId, employee_ids: ids })).unwrap()
      toast.success(`${ids.length} assignee(s) removed`)
      setSelectedUsers(new Set())
      await dispatch(fetchSubscopes({ scopeId, silent: true }))
    } catch (err: any) {
      toast.error(err || "Failed to remove assignees")
    } finally {
      setIsBulkRemoving(false)
    }
  }

  const filtered = availableMembers.filter(
    (m) =>
      !assignees.some((a) => a.employee_id === m.employee_id) &&
      (search.trim() === "" ||
        m.employee.name.toLowerCase().includes(search.toLowerCase()) ||
        m.employee.employeeNo?.toLowerCase().includes(search.toLowerCase()))
  )

  const VISIBLE = 2
  const overflow = assignees.length - VISIBLE
  const hasSelection = selectedUsers.size > 0

  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setSearch(""); setSelectedUsers(new Set()) } }}>
      <PopoverTrigger asChild>
        <button className="flex items-center -space-x-2 hover:opacity-80 transition-opacity outline-none">
          {assignees.length === 0 ? (
            <div className="h-6 w-6 rounded-full border border-dashed border-slate-200 flex items-center justify-center text-slate-300 bg-white">
              <Plus size={10} />
            </div>
          ) : (
            <>
              {assignees.slice(0, VISIBLE).map((sa) => (
                <Avatar key={sa.employee_id} className="h-6 w-6 border-2 border-white shadow-sm shrink-0">
                  <AvatarImage src={sa.employee.profilePic || undefined} />
                  <AvatarFallback className="bg-primary/5 text-primary text-[8px] font-bold">
                    {sa.employee.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
              ))}
              {overflow > 0 && (
                <div className="h-6 w-6 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[8px] font-bold text-slate-500 shadow-sm z-10">
                  +{overflow}
                </div>
              )}
              <div className="h-6 w-6 rounded-full border border-dashed border-slate-200 flex items-center justify-center text-slate-300 bg-white ml-1 shrink-0">
                <Plus size={10} />
              </div>
            </>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent className="w-60 p-0 rounded-xl shadow-2xl border-slate-100 overflow-hidden" side="top" align="center">
        <div className="px-4 pt-3 pb-2 border-b border-slate-100 bg-slate-50/50">
          <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">
            {assignees.length > 0 ? `${assignees.length} Assigned` : "Assign Member"}
          </p>
          
          {assignees.length > 0 && (
            <>
              <div className="flex flex-col gap-0.5 max-h-32 overflow-y-auto">
                {assignees.map((sa) => {
                  const isSelected = selectedUsers.has(sa.employee_id)
                  const isThisRemoving = removingId === sa.employee_id
                  return (
                    <div 
                      key={sa.employee_id} 
                      onClick={() => !isThisRemoving && toggleUser(sa.employee_id)}
                      className={`group flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all select-none ${isThisRemoving ? "opacity-40 pointer-events-none" : "cursor-pointer"} ${isSelected ? "bg-slate-100" : "hover:bg-slate-50"}`}
                    >
                      <div className={`h-3 w-3 rounded border flex items-center justify-center shrink-0 transition-colors ${isSelected ? "bg-slate-700 border-slate-700" : "border-slate-200 group-hover:border-slate-400"}`}>
                        {isSelected && <Check className="h-2 w-2 text-white" strokeWidth={3} />}
                      </div>
                      <Avatar className="h-5 w-5 shrink-0">
                        <AvatarImage src={sa.employee.profilePic || undefined} />
                        <AvatarFallback className="bg-primary/5 text-primary text-[7px] font-bold">
                          {sa.employee.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-[10px] font-medium text-slate-700 truncate flex-1">{sa.employee.name}</span>
                      
                      {!hasSelection && (
                        <button 
                          disabled={isThisRemoving || isBulkRemoving}
                          onClick={(e) => { e.stopPropagation(); handleRemove(sa) }}
                          className={`flex items-center justify-center h-4 w-4 rounded-full transition-all shrink-0 ${isThisRemoving ? "opacity-100 text-slate-400" : "opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 hover:bg-red-50"}`}
                        >
                          {isThisRemoving ? <Loader2 size={10} className="animate-spin" /> : <X size={10} />}
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>

              {hasSelection && (
                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[9px] text-slate-400 font-medium">{selectedUsers.size} selected</span>
                  <button
                    onClick={handleBulkRemove}
                    disabled={isBulkRemoving}
                    className="flex items-center gap-1 text-[9px] font-bold text-red-500 hover:text-red-600 disabled:opacity-50 transition-colors"
                  >
                    {isBulkRemoving && <Loader2 size={10} className="animate-spin" />}
                    Remove {selectedUsers.size > 1 ? `(${selectedUsers.size})` : ""}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="p-2">
          <div className="relative mb-2">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
            <input
              className="w-full pl-7 pr-3 h-7 text-[10px] bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-300"
              placeholder="Search scope members..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="max-h-40 overflow-y-auto space-y-0.5">
            {filtered.length === 0 ? (
              <p className="text-[10px] text-slate-400 text-center py-4">No members available</p>
            ) : (
              filtered.map((m) => {
                const isAdding = addingId === m.employee_id
                return (
                  <button
                    key={m.employee_id}
                    disabled={isAdding}
                    className="w-full flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-lg transition-colors text-left disabled:opacity-50"
                    onClick={() => handleAdd(m)}
                  >
                    <Avatar className="h-5 w-5 shrink-0">
                      <AvatarImage src={m.employee.profilePic || undefined} />
                      <AvatarFallback className="bg-primary/5 text-primary text-[7px] font-bold">
                        {m.employee.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-slate-700 truncate">{m.employee.name}</p>
                      <p className="text-[8px] text-slate-400 uppercase tracking-tighter">{m.employee.role}</p>
                    </div>
                    {isAdding ? <Loader2 size={10} className="animate-spin text-slate-400" /> : <Plus size={10} className="text-slate-300" />}
                  </button>
                )
              })
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
