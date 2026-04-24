"use client"

import * as React from "react"
import { Search, Check, Loader2, X, UserPlus } from "lucide-react"
import { useVirtualizer } from "@tanstack/react-virtual"
import { useAppDispatch } from "@/store/hooks"
import { fetchEmployeeList } from "@/store/slices/employeeslice"
import { addAssignee, fetchProjectDetail } from "@/store/slices/projectSlice"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import type { Employee } from "@/pages/employees/employee-types"

interface AddAssigneeModalProps {
  isOpen: boolean
  onClose: () => void
  projectId: string | number
  existingAssigneeIds: number[]
}

const LIST_HEIGHT = 380
const ITEM_HEIGHT = 61 // p-3 (12px top+bottom) + avatar 36px + 1px gap
const FETCH_LIMIT = 1000

export default function AddAssigneeModal({
  isOpen,
  onClose,
  projectId,
  existingAssigneeIds,
}: AddAssigneeModalProps) {
  const dispatch = useAppDispatch()

  // Local list — decoupled from Redux so the slice's replace-on-fetch doesn't interfere
  const [displayedEmployees, setDisplayedEmployees] = React.useState<Employee[]>([])
  const [totalCount, setTotalCount] = React.useState(0)
  const [isFetching, setIsFetching] = React.useState(false)

  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedIds, setSelectedIds] = React.useState<number[]>([])
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const scrollContainerRef = React.useRef<HTMLDivElement>(null)

  // Fetch helper — used for both initial load and search
  const fetchEmployees = React.useCallback(
    async (search: string) => {
      setIsFetching(true)
      try {
        const result = await dispatch(
          fetchEmployeeList({ page: 1, limit: FETCH_LIMIT, search: search || undefined })
        ).unwrap()
        setDisplayedEmployees(result.employees || [])
        setTotalCount(result.total_employees ?? result.employees?.length ?? 0)
      } catch {
        toast.error("Failed to load employees")
      } finally {
        setIsFetching(false)
      }
    },
    [dispatch]
  )

  // Load all on open
  React.useEffect(() => {
    if (isOpen) fetchEmployees("")
  }, [isOpen, fetchEmployees])

  // Server-side search — debounced, dispatches thunk
  React.useEffect(() => {
    if (!isOpen) return
    const timer = setTimeout(() => fetchEmployees(searchQuery), 300)
    return () => clearTimeout(timer)
  }, [searchQuery, isOpen, fetchEmployees])

  // Reset UI state on close
  React.useEffect(() => {
    if (!isOpen) {
      setSelectedIds([])
      setSearchQuery("")
      setDisplayedEmployees([])
      setTotalCount(0)
    }
  }, [isOpen])

  // Virtualizer — only renders visible rows, O(1) DOM size regardless of list length
  const virtualizer = useVirtualizer({
    count: displayedEmployees.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => ITEM_HEIGHT,
    overscan: 5,
  })

  const toggleSelect = React.useCallback((id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }, [])

  const handleConfirmAdd = async () => {
    if (selectedIds.length === 0) return
    setIsSubmitting(true)
    try {
      await dispatch(addAssignee({ projectId, employee_ids: selectedIds })).unwrap()
      toast.success(
        `${selectedIds.length} assignee${selectedIds.length > 1 ? "s" : ""} added successfully`
      )
      dispatch(fetchProjectDetail({ id: projectId, silent: true }))
    } catch {
      toast.error("Failed to add assignees")
    } finally {
      setIsSubmitting(false)
      setSelectedIds([])
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-112.5 p-0 overflow-hidden border-none shadow-2xl bg-white rounded-2xl">

        {/* Header */}
        <DialogHeader className="px-5 pt-4 pb-3 bg-slate-50/50 border-b border-slate-100">
          <DialogTitle className="text-xl font-bold tracking-tight text-slate-900">
            Add Assignee
          </DialogTitle>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-xs text-slate-500">
              Select team members to add to this project.
            </p>
            {selectedIds.length > 0 && (
              <Badge className="shadow-none border-none py-0.5 px-2.5 bg-indigo-50 text-indigo-600/70 text-[10px] font-black uppercase tracking-widest shrink-0">
                {selectedIds.length} selected
              </Badge>
            )}
          </div>
        </DialogHeader>

        {/* Search */}
        <div className="px-3 pt-3 pb-2.5 border-b border-slate-50">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
            <Input
              placeholder="Search by name, ID or email..."
              className="pl-9 h-9 bg-white border-slate-200 focus:ring-2 focus:ring-slate-900/5 transition-all text-xs rounded-xl"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1  hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="h-3 w-3 text-slate-400" />
              </button>
            )}
          </div>
        </div>

        {/* List */}
        <div className="px-3 py-2">
          {isFetching ? (
            <div style={{ height: LIST_HEIGHT }} className="flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-6 w-6 text-slate-300 animate-spin" />
              <p className="text-xs text-slate-400 font-medium tracking-wide font-mono animate-pulse">
                {searchQuery ? "Searching..." : "Loading team members..."}
              </p>
            </div>
          ) : displayedEmployees.length === 0 ? (
            <div style={{ height: LIST_HEIGHT }} className="flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-1">
                <Search className="h-6 w-6 text-slate-200" />
              </div>
              <p className="text-sm font-semibold text-slate-900">No members found</p>
              <p className="text-xs text-slate-400 text-center px-10">
                {searchQuery ? `No employees match "${searchQuery}"` : "No employees available"}
              </p>
            </div>
          ) : (
            // Fixed-height scroll container — virtualizer controls inner height
            <div
              ref={scrollContainerRef}
              style={{ height: LIST_HEIGHT }}
              className="overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent"
            >
              <div style={{ height: virtualizer.getTotalSize() }} className="relative w-full">
                {virtualizer.getVirtualItems().map((virtualRow) => {
                  const emp = displayedEmployees[virtualRow.index]
                  const isAlreadyAdded = existingAssigneeIds.includes(emp.id)
                  const isSelected = selectedIds.includes(emp.id)

                  return (
                    <div
                      key={emp.id}
                      style={{
                        position: "absolute",
                        top: virtualRow.start,
                        left: 0,
                        right: 0,
                        height: virtualRow.size,
                        paddingBottom: 6,
                      }}
                    >
                      <div
                        onClick={() => !isAlreadyAdded && toggleSelect(emp.id)}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-xl border transition-all h-full",
                          isAlreadyAdded
                            ? "border-slate-100 bg-slate-50/50 opacity-60 cursor-not-allowed"
                            : isSelected
                              ? "border-indigo-200 bg-indigo-50/40 cursor-pointer"
                              : "border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 cursor-pointer"
                        )}
                      >
                        <Avatar className="h-9 w-9 border-2 border-white shadow-sm shrink-0">
                          <AvatarImage src={emp.profilePic} />
                          <AvatarFallback className="bg-slate-100 text-slate-600 text-xs font-bold">
                            {emp.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0 flex-1 leading-tight">
                          <div className="text-sm font-bold text-slate-900 truncate">
                            {emp.name}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded tracking-tighter">
                              {emp.employeeNo || `EMP-${emp.id}`}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest whitespace-nowrap">
                              {emp.role || "Team Member"}
                            </span>
                          </div>
                        </div>

                        {isAlreadyAdded ? (
                          <Badge className="shadow-none border border-emerald-100 py-0.5 px-2.5 bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase tracking-widest shrink-0">
                            Added
                          </Badge>
                        ) : (
                          <div
                            className={cn(
                              "shrink-0 h-4 w-4 rounded border-2 flex items-center justify-center transition-all",
                              isSelected
                                ? "border-slate-900 bg-slate-900"
                                : "border-slate-300 bg-white"
                            )}
                          >
                            {isSelected && (
                              <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center gap-3">
          {!isFetching && totalCount > 0 && (
            <p className="text-[10px] text-slate-400 font-mono">
              {searchQuery
                ? `${displayedEmployees.length} result${displayedEmployees.length !== 1 ? "s" : ""}`
                : `${totalCount} member${totalCount !== 1 ? "s" : ""}`}
            </p>
          )}
          <div className="ml-auto">
            <Button
              disabled={selectedIds.length === 0 || isSubmitting}
              onClick={handleConfirmAdd}
              className={cn(
                "h-8 rounded-lg text-xs font-bold gap-2 transition-all px-4",
                selectedIds.length > 0
                  ? "bg-slate-900 hover:bg-slate-800 text-white shadow-sm"
                  : "bg-slate-100 text-slate-400 cursor-not-allowed"
              )}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" />
                  {selectedIds.length > 0
                    ? `Add ${selectedIds.length} Assignee${selectedIds.length > 1 ? "s" : ""}`
                    : "Add Assignees"}
                </>
              )}
            </Button>
          </div>
        </div>

      </DialogContent>
    </Dialog>
  )
}
