"use client"

import { useState, useMemo } from "react"
import { User2, Calendar, Plus, MoreVertical, Upload, Search, Loader2, X, Check } from "lucide-react"
import ImportScopeModal from "@/components/scope/ImportScopeModal"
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
import { Input } from "./input"
import { Label } from "./label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import {
  deleteScope,
  fetchScopes,
  updateScopeStatus,
  fetchScopeStatuses,
  addScopeAssignees,
  removeScopeAssignees,
  type ScopeAssignee,
} from "@/store/slices/scopeSlice"
import { IconChevronsLeft, IconChevronLeft, IconChevronRight, IconChevronsRight } from "@tabler/icons-react"
import type { ProjectAssignee } from "@/types/project"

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
  total_progress_percentage: number
  type: string
}

const fmt = (val: number) =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(val)

const formatDate = (date: string | null | undefined) => {
  if (!date) return "N/A"
  const d = date.split("T")[0]
  if (!d || d === "0001-01-01") return "N/A"
  return d
}

/* ── ScopeAssigneesCell ─────────────────────────────────────────────────── */

function ScopeAssigneesCell({
  scopeId,
  projectId,
  projectAssignees,
}: {
  scopeId: number | string
  projectId: number | string
  projectAssignees: ProjectAssignee[]
}) {
  const dispatch = useAppDispatch()

  // Single source of truth: scope.assignees normalized from scope_assignees by fetchScopes
  const scopes = useAppSelector((state) => state.scope.scopes)

  // String coercion handles API string IDs vs number props
  const scopeAssignees = useMemo(
    () => (scopes.find((s) => String(s.id) === String(scopeId))?.assignees ?? []) as ScopeAssignee[],
    [scopes, scopeId]
  )

  // Selection pool: project.assignees MINUS users already in THIS scope.
  // Recomputes whenever scopes updates (e.g. after silent fetchScopes on add/remove).
  const available = useMemo(() => {
    const assignedToThisScope = new Set(scopeAssignees.map((a) => a.employee_id))
    return projectAssignees.filter((pa) => !assignedToThisScope.has(pa.employee_id))
  }, [scopeAssignees, projectAssignees])

  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [addingId, setAddingId] = useState<number | null>(null)
  const [removingId, setRemovingId] = useState<number | null>(null)
  const [selectedUsers, setSelectedUsers] = useState<Set<number>>(new Set())
  const [isBulkRemoving, setIsBulkRemoving] = useState(false)

  const filtered = useMemo(
    () =>
      search.trim()
        ? available.filter(
            (pa) =>
              pa.employee.name.toLowerCase().includes(search.toLowerCase()) ||
              pa.employee.employeeNo?.toLowerCase().includes(search.toLowerCase())
          )
        : available,
    [available, search]
  )

  const toggleUser = (id: number) => {
    setSelectedUsers((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleAdd = async (pa: ProjectAssignee) => {
    if (addingId !== null) return
    setAddingId(pa.employee_id)
    try {
      const result = await dispatch(
        addScopeAssignees({ projectId, scopeId, employee_ids: [pa.employee_id] })
      ).unwrap()
      toast.success(result?.data?.message || result?.data?.response?.message || "Assignee added")
      await dispatch(fetchScopes({ projectId, silent: true }))
    } catch (err: any) {
      toast.error(err?.message || "Failed to add assignee")
    } finally {
      setAddingId(null)
    }
  }

  const handleRemove = async (sa: ScopeAssignee) => {
    if (removingId !== null || isBulkRemoving) return
    setRemovingId(sa.employee_id)
    try {
      const result = await dispatch(
        removeScopeAssignees({ projectId, scopeId, employee_ids: [sa.employee_id] })
      ).unwrap()
      toast.success(result?.data?.message || result?.data?.response?.message || "Assignee removed")
      setSelectedUsers((prev) => { const n = new Set(prev); n.delete(sa.employee_id); return n })
      await dispatch(fetchScopes({ projectId, silent: true }))
    } catch (err: any) {
      toast.error(err?.message || "Failed to remove assignee")
    } finally {
      setRemovingId(null)
    }
  }

  const handleBulkRemove = async () => {
    if (selectedUsers.size === 0 || isBulkRemoving) return
    const ids = Array.from(selectedUsers)
    setIsBulkRemoving(true)
    try {
      const result = await dispatch(
        removeScopeAssignees({ projectId, scopeId, employee_ids: ids })
      ).unwrap()
      toast.success(result?.data?.message || result?.data?.response?.message || `${ids.length} assignee(s) removed`)
      setSelectedUsers(new Set())
      await dispatch(fetchScopes({ projectId, silent: true }))
    } catch (err: any) {
      toast.error(err?.message || "Failed to remove assignees")
    } finally {
      setIsBulkRemoving(false)
    }
  }

  const VISIBLE = 3
  const overflow = scopeAssignees.length - VISIBLE
  const hasSelection = selectedUsers.size > 0

  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setSearch(""); setSelectedUsers(new Set()) } }}>
      <PopoverTrigger asChild>
        <button className="flex items-center -space-x-2 hover:opacity-80 transition-opacity outline-none">
          {scopeAssignees.length === 0 ? (
            <div className="h-7 w-7 rounded-full border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-300 bg-white">
              <Plus size={11} />
            </div>
          ) : (
            <>
              {scopeAssignees.slice(0, VISIBLE).map((sa) => (
                <img
                  key={sa.employee_id}
                  src={sa.employee.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(sa.employee.name)}&size=28&bold=true`}
                  alt={sa.employee.name}
                  className="h-7 w-7 rounded-full border-2 border-white object-cover shadow-sm"
                />
              ))}
              {overflow > 0 && (
                <div className="h-7 w-7 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 shadow-sm">
                  +{overflow}
                </div>
              )}
              <div className="h-7 w-7 rounded-full border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-300 bg-white ml-1">
                <Plus size={11} />
              </div>
            </>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent className="w-68 p-0 rounded-xl shadow-2xl border-slate-100 overflow-hidden" side="top" align="start">
        {/* Assigned users section */}
        <div className="px-4 pt-3 pb-2 border-b border-slate-100">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">
            {scopeAssignees.length > 0 ? `${scopeAssignees.length} Assigned` : "Assign Team Member"}
          </p>

          {scopeAssignees.length > 0 && (
            <>
              <div className="flex flex-col gap-0.5">
                {scopeAssignees.map((sa) => {
                  const isSelected = selectedUsers.has(sa.employee_id)
                  const isThisRemoving = removingId === sa.employee_id
                  return (
                    <div
                      key={sa.employee_id}
                      onClick={() => !isThisRemoving && toggleUser(sa.employee_id)}
                      className={`group flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all select-none ${isThisRemoving ? "opacity-40 pointer-events-none" : "cursor-pointer"} ${isSelected ? "bg-slate-100" : "hover:bg-slate-50"}`}
                    >
                      {/* Checkbox */}
                      <div className={`h-3.5 w-3.5 rounded border flex items-center justify-center shrink-0 transition-colors ${isSelected ? "bg-slate-700 border-slate-700" : "border-slate-200 group-hover:border-slate-400"}`}>
                        {isSelected && <Check className="h-2 w-2 text-white" strokeWidth={3} />}
                      </div>
                      <img
                        src={sa.employee.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(sa.employee.name)}&size=20`}
                        className="h-5 w-5 rounded-full object-cover shrink-0"
                        alt={sa.employee.name}
                      />
                      <span className="text-[11px] font-medium text-slate-700 flex-1 truncate">{sa.employee.name}</span>
                      {/* Individual remove — hidden during bulk select or other remove in progress */}
                      {!hasSelection && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleRemove(sa) }}
                          disabled={isThisRemoving || isBulkRemoving}
                          className={`flex items-center justify-center h-4 w-4 rounded-full transition-all shrink-0 ${isThisRemoving ? "opacity-100 text-slate-400" : "opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 hover:bg-red-50"} disabled:opacity-60`}
                        >
                          {isThisRemoving
                            ? <Loader2 className="h-2.5 w-2.5 animate-spin" />
                            : <X className="h-2.5 w-2.5" />
                          }
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Bulk remove action bar */}
              {hasSelection && (
                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-medium">{selectedUsers.size} selected</span>
                  <button
                    onClick={handleBulkRemove}
                    disabled={isBulkRemoving}
                    className="flex items-center gap-1 text-[10px] font-bold text-red-500 hover:text-red-600 disabled:opacity-50 transition-colors"
                  >
                    {isBulkRemoving && <Loader2 className="h-2.5 w-2.5 animate-spin" />}
                    Remove {selectedUsers.size > 1 ? `(${selectedUsers.size})` : ""}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Search + add from project pool */}
        {available.length > 0 ? (
          <div>
            <div className="px-3 py-2 border-b border-slate-50">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
                <input
                  className="w-full pl-7 pr-3 h-7 text-xs bg-slate-50 border border-slate-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-300"
                  placeholder="Search project members..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  autoFocus
                />
              </div>
            </div>
            <div className="max-h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-100">
              {filtered.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No members match</p>
              ) : (
                filtered.map((pa) => (
                  <button
                    key={pa.employee_id}
                    disabled={addingId === pa.employee_id}
                    onClick={() => handleAdd(pa)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 transition-colors text-left disabled:opacity-60"
                  >
                    <img
                      src={pa.employee.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(pa.employee.name)}&size=28`}
                      className="h-7 w-7 rounded-full border border-slate-100 object-cover shrink-0"
                      alt={pa.employee.name}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 truncate">{pa.employee.name}</div>
                      <div className="text-[10px] text-slate-400 font-medium truncate">{pa.employee.role}</div>
                    </div>
                    {addingId === pa.employee_id ? (
                      <Loader2 className="h-3 w-3 animate-spin text-slate-400 ml-auto shrink-0" />
                    ) : (
                      <Plus className="h-3 w-3 text-slate-300 ml-auto shrink-0" />
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400 text-center py-4 px-3">
            {projectAssignees.length === 0 ? "No project assignees available" : "All project members already assigned"}
          </p>
        )}
      </PopoverContent>
    </Popover>
  )
}

/* ── Main Table ─────────────────────────────────────────────────────────── */

export default function ProjectTaskTable({
  tasks,
  admin,
  projectId,
  projectAssignees = [],
}: {
  tasks: Task[]
  admin: boolean
  projectId?: string | number
  projectAssignees?: ProjectAssignee[]
}) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [popoverId, setPopoverId] = useState<string | null>(null)
  const [deleteLoader, setDeleteLoader] = useState(false)
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
  const scopeStatuses = useAppSelector((state) => state.scope.scopeStatuses)
  const [statusPopoverId, setStatusPopoverId] = useState<string | null>(null)
  const [statusInput, setStatusInput] = useState("")
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null)

  const handleStatusUpdate = async (scopeId: string | number, status: string) => {
    if (!status.trim()) return
    setUpdatingStatusId(String(scopeId))
    try {
      await dispatch(updateScopeStatus({ projectId: projectId!, scopeId, status: status.trim() })).unwrap()
      toast.success("Status updated")
      setStatusPopoverId(null)
      setStatusInput("")
      await dispatch(fetchScopes({ projectId: projectId!, silent: true }))
    } catch (err: any) {
      toast.error(err || "Failed to update status")
    } finally {
      setUpdatingStatusId(null)
    }
  }

  const pageCount = Math.max(1, Math.ceil(tasks.length / pagination.pageSize))
  const paginatedTasks = tasks.slice(
    pagination.pageIndex * pagination.pageSize,
    (pagination.pageIndex + 1) * pagination.pageSize
  )

  const handleDelete = async (scopeId: string | number) => {
    try {
      setDeleteLoader(true)
      await dispatch(deleteScope({ projectId: projectId!, scopeId })).unwrap()
      toast.success("Scope deleted successfully")
      dispatch(fetchScopes({ projectId: projectId! }))
    } catch (error) {
      toast.error((error as string) || "Failed to delete scope")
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
        {admin && (
          <div className="flex items-center gap-2">
            <button
              className="flex items-center cursor-pointer gap-2 bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded text-[11px] font-bold hover:bg-slate-50 transition-colors shadow-sm"
              onClick={() => setIsImportOpen(true)}
            >
              <Upload size={14} />
              Import Scope
            </button>
            <button
              className="flex items-center cursor-pointer gap-2 bg-slate-900 text-white px-3 py-1.5 rounded text-[11px] font-bold hover:bg-slate-800 transition-colors shadow-sm"
              onClick={() => navigate(`/project/${projectId}/scope/create`)}
            >
              <Plus size={14} />
              Create Scope
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-12 gap-6 px-4 py-2 bg-slate-50/50 border-b border-slate-100 text-xs font-bold uppercase text-slate-400 tracking-widest">
        <div className="col-span-3">Scope Details</div>
        <div className="col-span-1 text-center">Scope type</div>
        <div className="col-span-2 text-center">Status</div>
        <div className="col-span-2 text-center">Progress</div>
        <div className="col-span-2 text-center">Assignees</div>
        <div className="col-span-1 text-right">Allocation</div>
        <div className="text-right">Action</div>
      </div>

      <div className="divide-y divide-slate-50">
        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8">
            <p className="text-sm text-gray-500 font-medium">No scopes found for this project.</p>
          </div>
        )}
        {paginatedTasks.map((t) => (
          <div key={t.id} className="grid grid-cols-12 gap-8 px-6 py-5 items-center hover:bg-slate-50/30 transition-colors">
            <div className="col-span-3 flex items-center gap-4 cursor-pointer" onClick={() => navigate(`/project/${projectId}/scope/${t.id}`)}>
              <span className="text-sm font-mono text-slate-300">{t.id.toString().padStart(2, "0")}</span>
              <div className="truncate">
                <div className="text-sm font-bold text-slate-700">{t.title}</div>
                <div className="flex items-center gap-2 mt-1 text-xs text-slate-400 font-medium">
                  <Calendar size={10} /> {formatDate(t.dueDate)}
                </div>
              </div>
            </div>

            <div className="col-span-1 flex justify-center">
              <div className="text-sm text-slate-500">{t.type}</div>
            </div>

            <div className="col-span-2 flex justify-center">
              <Popover
                open={statusPopoverId === String(t.id)}
                onOpenChange={(open) => {
                  if (open) {
                    setStatusPopoverId(String(t.id))
                    dispatch(fetchScopeStatuses({ projectId: projectId! }))
                  } else {
                    setStatusPopoverId(null)
                  }
                }}
              >
                <PopoverTrigger asChild>
                  <button
                    disabled={updatingStatusId === String(t.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase border bg-slate-100 text-slate-600 border-slate-200 whitespace-nowrap transition-colors hover:bg-slate-200 ${updatingStatusId === String(t.id) ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    {updatingStatusId === String(t.id) && <Loader2 size={10} className="animate-spin" />}
                    {t.status || "N/A"}
                  </button>
                </PopoverTrigger>
                <PopoverContent side="bottom" align="center" className="w-52 p-0 shadow-2xl border-slate-100 overflow-hidden rounded-xl">
                  <div className="px-3 py-2 border-b border-slate-100 bg-slate-50/50">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Set Status</p>
                  </div>
                  {scopeStatuses.length > 0 && (
                    <div className="py-1 max-h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent border-b border-slate-100">
                      {scopeStatuses.map((s) => {
                        const isActive = t.status === s
                        const isUpdating = updatingStatusId === String(t.id)
                        return (
                          <button
                            key={s}
                            disabled={isUpdating}
                            onClick={() => handleStatusUpdate(t.id, s)}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors disabled:opacity-40 ${isActive ? "bg-slate-50" : "hover:bg-slate-50"}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isActive ? "bg-indigo-500" : "bg-slate-200"}`} />
                            <span className={`text-[11px] font-medium truncate ${isActive ? "text-indigo-700 font-semibold" : "text-slate-600"}`}>{s}</span>
                            {isActive && <Check size={10} className="text-indigo-500 ml-auto shrink-0" />}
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

            <div className="col-span-2 justify-center px-auto">
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 bg-slate-100 rounded-full">
                  <div className="h-full bg-slate-400 rounded-full" style={{ width: `${t.total_progress_percentage}%` }} />
                </div>
                <span className="text-xs font-bold text-slate-500">{t.total_progress_percentage}%</span>
              </div>
            </div>

            <div className="col-span-2 flex justify-center">
              {projectId != null ? (
                <ScopeAssigneesCell
                  scopeId={t.id}
                  projectId={projectId}
                  projectAssignees={projectAssignees}
                />
              ) : (
                <div className="h-7 w-7 rounded-full border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-300">
                  <User2 size={12} />
                </div>
              )}
            </div>

            <div className="col-span-1 text-right">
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

      <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
        <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
          Displaying {paginatedTasks.length} of {tasks.length} records
        </div>
        <div className="flex items-center gap-6">
          <div className="items-center gap-3 lg:flex hidden">
            <Label className="text-[11px] font-bold text-muted-foreground/70 uppercase">Per page</Label>
            <Select
              value={`${pagination.pageSize}`}
              onValueChange={(value) => setPagination({ pageIndex: 0, pageSize: Number(value) })}
            >
              <SelectTrigger size="sm" className="h-8 w-16 text-[11px] font-semibold border-muted-foreground/10 shadow-none">
                <SelectValue placeholder={pagination.pageSize} />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 40, 50].map((size) => (
                  <SelectItem key={size} value={`${size}`} className="text-xs">{size}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-1.5">
            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => setPagination(p => ({ ...p, pageIndex: 0 }))} disabled={pagination.pageIndex === 0}>
              <IconChevronsLeft className="h-3.5 w-3.5" />
            </Button>
            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => setPagination(p => ({ ...p, pageIndex: p.pageIndex - 1 }))} disabled={pagination.pageIndex === 0}>
              <IconChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <div className="px-3 text-[11px] font-bold text-muted-foreground">
              {pagination.pageIndex + 1} / {pageCount}
            </div>
            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => setPagination(p => ({ ...p, pageIndex: p.pageIndex + 1 }))} disabled={pagination.pageIndex >= pageCount - 1}>
              <IconChevronRight className="h-3.5 w-3.5" />
            </Button>
            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => setPagination(p => ({ ...p, pageIndex: pageCount - 1 }))} disabled={pagination.pageIndex >= pageCount - 1}>
              <IconChevronsRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <ImportScopeModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        projectId={projectId!}
      />
    </div>
  )
}
