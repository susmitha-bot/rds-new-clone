"use client"

import React, { useState, useMemo, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { fetchScopeById, fetchSheets, deleteSheet, fetchSheetStatuses, updateSheetStatus, fetchTechnicalUpdates, fetchActivityClaims, updateActivityClaimStatus, addScopeAssignees, removeScopeAssignees, submitProgressUpdate, fetchScopeProgressUpdates, type ScopeAssignee, addScopeSheetAssignees, removeScopeSheetAssignees } from "@/store/slices/scopeSlice"
import { fetchProjectDetail, updateProgressUpdate, deleteProgressUpdate } from "@/store/slices/projectSlice"
import { fetchSubscopes } from "@/store/slices/subscopeSlice"
import CreateSheetModal from "@/components/scope/CreateSheetModal"
import ScopeStatusPanel from "@/components/scope/ScopeStatusPanel"
import EditSheetModal from "@/components/scope/EditSheetModal"
import ImportSheetModal from "@/components/scope/ImportSheetModal"
import { toast } from "sonner"
import {
  Calendar,
  Target,
  Plus,
  UserPlus,
  Layers,
  Clock,
  CheckCircle2,
  FileText,
  AlertCircle,
  Check,
  Upload,
  ChevronDown,
  Search,
  Star,
  Trash2,
} from "lucide-react"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { IconDotsVertical, IconPencil, IconTrash, IconChevronsLeft, IconChevronLeft, IconChevronRight, IconChevronsRight } from "@tabler/icons-react"


const formatSheetDate = (date: string | null | undefined) => {
  if (!date) return "N/A"
  const d = date.split("T")[0]
  if (d === "0001-01-01") return "N/A"
  return d
}



const ScopeDetailpage = () => {
  const { projectId, scopeId } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { selectedScope, scopeDetailLoading, sheets, sheetStatuses, technicalUpdates, technicalUpdatesLoading, technicalUpdatesMeta, activityClaims, activityClaimsLoading, activityClaimsMeta, progressUpdates, progressUpdatesLoading, progressUpdatesMeta } = useAppSelector((state) => state.scope)
  const PAGE_LIMIT = 5
  const [progressPage, setProgressPage] = useState(1)
  const [progressLimit, setProgressLimit] = useState(10)
  const [updatesPage, setUpdatesPage] = useState(1)
  const [claimsPage, setClaimsPage] = useState(1)
  const { project } = useAppSelector((state) => state.project)
  const subscopes = useAppSelector((state) => state.subscope?.subscopes ?? [])

  const [activeTab, setActiveTab] = useState("Pending")

  useEffect(() => {
    if (projectId && scopeId) {
      dispatch(fetchScopeById({ projectId, scopeId }))
    }
  }, [projectId, scopeId, dispatch])

  useEffect(() => {
    if (projectId) {
      dispatch(fetchSheetStatuses(projectId))
      dispatch(fetchProjectDetail({ id: projectId, silent: true }))
    }
  }, [projectId, dispatch])

  useEffect(() => {
    if (projectId && scopeId && selectedScope?.scope_type) {
      dispatch(fetchSheets({ projectId, scopeId, scopeType: selectedScope.scope_type as string }))
    }
  }, [projectId, scopeId, selectedScope?.scope_type, dispatch])

  useEffect(() => {
    const userId = localStorage.getItem("userId")
    if (userId && scopeId) {
      dispatch(fetchTechnicalUpdates({ userId, scopeId, page: updatesPage, limit: PAGE_LIMIT }))
    }
  }, [dispatch, scopeId, updatesPage])

  useEffect(() => {
    setClaimsPage(1)
  }, [activeTab])

  useEffect(() => {
    const params: Record<string, any> = { page: claimsPage, limit: PAGE_LIMIT }
    if (activeTab !== "All") params.status = activeTab.toLowerCase()
    if (scopeId) params.scope_id = scopeId
    dispatch(fetchActivityClaims(params))
  }, [dispatch, activeTab, scopeId, claimsPage])

  useEffect(() => {
    if (scopeId) {
      dispatch(fetchSubscopes({ scopeId }))
    }
  }, [dispatch, scopeId])

  useEffect(() => {
    if (projectId && scopeId) {
      dispatch(fetchScopeProgressUpdates({ projectId, scopeId, page: progressPage, limit: progressLimit }))
    }
  }, [projectId, scopeId, dispatch, progressPage, progressLimit])

  const scope = {
    title: (selectedScope?.scope_title as string) ?? "",
    category: (selectedScope?.scope_type as string) ?? "",
    pricingMode: "sheet" as "hourly" | "sheet",
    startDate: selectedScope?.start_date && !(selectedScope.start_date as string).startsWith("0001-01-01")
      ? new Date(selectedScope.start_date as string).toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" })
      : "N/A",
    deliveryDate: selectedScope?.end_date && !(selectedScope.end_date as string).startsWith("0001-01-01")
      ? new Date(selectedScope.end_date as string).toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" })
      : "N/A",
    description: (selectedScope?.description as string) ?? "",
    allowedFund: (selectedScope?.initial_fund as number) ?? 0,
    progress: (selectedScope?.total_progress_percentage as number) ?? 0,
  }

  const sheetDetails = sheets.length > 0
    ? sheets
    : (selectedScope as any)?.model_2d?.sheet_details?.length > 0
      ? (selectedScope as any).model_2d.sheet_details
      : (selectedScope as any)?.model_custom?.sheet_details?.length > 0
        ? (selectedScope as any).model_custom.sheet_details
        : null

  const [showFullDesc, setShowFullDesc] = useState(false)
  const [sheetDropdownId, setSheetDropdownId] = useState<string | number | null>(null)
  const [sheetDeleteId, setSheetDeleteId] = useState<string | number | null>(null)
  const [selectedSheet, setSelectedSheet] = useState<any>(null)
  const [statusPopoverId, setStatusPopoverId] = useState<string | number | null>(null)
  const [updatingStatusId, setUpdatingStatusId] = useState<string | number | null>(null)
  const [optimisticStatuses, setOptimisticStatuses] = useState<Record<string | number, string>>({})

  const [updatingAssigneeId, setUpdatingAssigneeId] = useState<string | number | null>(null)
  const [optimisticAssignees, setOptimisticAssignees] = useState<Record<string | number, string | null>>({})
  const [sheetRemoveAssigneeId, setSheetRemoveAssigneeId] = useState<string | number | null>(null)


  // Sheet Modal States
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false)
  const [isImportSheetOpen, setIsImportSheetOpen] = useState(false)
  const [editingSheet, setEditingSheet] = useState<any>(null)

  // Sheet Pagination
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
  const allSheets = sheetDetails ?? []
  const pageCount = Math.max(1, Math.ceil(allSheets.length / pagination.pageSize))
  const paginatedSheets = allSheets.slice(
    pagination.pageIndex * pagination.pageSize,
    (pagination.pageIndex + 1) * pagination.pageSize
  )

  // Assignees — derived from selectedScope, normalized by the slice
  const scopeAssignees = useMemo(
    () => ((selectedScope?.assignees as ScopeAssignee[]) ?? []),
    [selectedScope]
  )
  const [removingAssigneeId, setRemovingAssigneeId] = useState<number | null>(null)
  const [selectedAssignee, setSelectedAssignee] = useState<ScopeAssignee | null>(null)
  const [isAddAssigneeOpen, setIsAddAssigneeOpen] = useState(false)
  const [empList, setEmpList] = useState<any[]>([])
  const [empSearch, setEmpSearch] = useState("")
  const [empFetching] = useState(false)
  const [addingEmpId, setAddingEmpId] = useState<number | null>(null)
  const [confirmRemoveId, setConfirmRemoveId] = useState<number | null>(null)

  // 1. New Modal State
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)
  const [isSubmittingUpdate, setIsSubmittingUpdate] = useState(false)

  // 2. New Data for the Update Form
  const [updateData, setUpdateData] = useState({
    sheetList: "",
    addedPercentage: 0
  })
  const [editingProgress, setEditingProgress] = useState<any>(null)

  // 4. New Calculations (Auto-calculate Amount based on %)
  const totalClaimed = useMemo(() => progressUpdates.reduce((sum, c) => sum + (c.claim_amount ?? c.amount ?? 0), 0), [progressUpdates])
  const availableToClaim = scope.allowedFund - totalClaimed

  const previewCalculatedAmount = useMemo(() => {
    if (updateData.addedPercentage <= 0) return 0;
    // Formula: (Added % / 100) * Total Budget
    return (updateData.addedPercentage / 100) * scope.allowedFund;
  }, [updateData.addedPercentage, scope.allowedFund]);

  const projectedTotalProgress = scope.progress + (updateData.addedPercentage || 0);

  // 5. New Submit Handler
  const handleSubmitUpdate = async () => {
    if (!updateData.sheetList || updateData.addedPercentage <= 0) return
    if (projectedTotalProgress > 100) return

    setIsSubmittingUpdate(true)
    try {
      if (editingProgress) {
        await dispatch(updateProgressUpdate({
          id: editingProgress.id,
          payload: {
            progress_percentage: updateData.addedPercentage,
            note: updateData.sheetList
          }
        })).unwrap()
        toast.success("Progress update updated successfully")
      } else {
        await dispatch(submitProgressUpdate({
          projectId: projectId!,
          scopeId: scopeId!,
          progress: updateData.addedPercentage,
          notes: updateData.sheetList,
        })).unwrap()
        toast.success("Progress update submitted successfully")
      }
      setUpdateData({ sheetList: "", addedPercentage: 0 })
      setEditingProgress(null)
      setIsUpdateModalOpen(false)
      dispatch(fetchScopeById({ projectId: projectId!, scopeId: scopeId!, silent: true }))
      dispatch(fetchScopeProgressUpdates({ projectId: projectId!, scopeId: scopeId!, page: progressPage, limit: progressLimit }))
    } catch (err: any) {
      toast.error(err || "Failed to process progress update")
    } finally {
      setIsSubmittingUpdate(false)
    }
  }

  const handleDeleteProgress = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this progress update? This will revert the project progress percentage.")) return

    try {
      await dispatch(deleteProgressUpdate(id)).unwrap()
      toast.success("Progress update deleted")
      dispatch(fetchScopeById({ projectId: projectId!, scopeId: scopeId!, silent: true }))
      dispatch(fetchScopeProgressUpdates({ projectId: projectId!, scopeId: scopeId!, page: progressPage, limit: progressLimit }))
    } catch (err: any) {
      toast.error(err || "Failed to delete progress update")
    }
  }

  // Staff Content (Updates & Claims)
  const staffUpdates = technicalUpdates



  // Activity Claim Status State (optimistic like sheets)
  const [claimStatusPopoverId, setClaimStatusPopoverId] = useState<string | number | null>(null)
  const [updatingClaimStatusId, setUpdatingClaimStatusId] = useState<string | number | null>(null)
  const [optimisticClaimStatuses, setOptimisticClaimStatuses] = useState<Record<string | number, string>>({})

  const claimStatusOptions = ["pending", "approved", "rejected"]

  const handleClaimStatusChange = async (claimId: string | number, prevStatus: string, newStatus: string) => {
    if (prevStatus === newStatus) { setClaimStatusPopoverId(null); return }
    setOptimisticClaimStatuses(prev => ({ ...prev, [claimId]: newStatus }))
    setClaimStatusPopoverId(null)
    setUpdatingClaimStatusId(claimId)
    try {
      await dispatch(updateActivityClaimStatus({ claimId, status: newStatus })).unwrap()
    } catch (err: any) {
      setOptimisticClaimStatuses(prev => ({ ...prev, [claimId]: prevStatus }))
      toast.error(err || "Failed to update claim status")
    } finally {
      setUpdatingClaimStatusId(null)
    }
  }

  const handleRemoveAssignee = async (sa: ScopeAssignee, e: React.MouseEvent) => {
    e.stopPropagation()
    if (removingAssigneeId !== null) return
    setRemovingAssigneeId(sa.employee_id)
    try {
      const result = await dispatch(
        removeScopeAssignees({ projectId: projectId!, scopeId: scopeId!, employee_ids: [sa.employee_id] })
      ).unwrap()
      toast.success(result?.data?.message || result?.data?.response?.message || "Assignee removed")
      dispatch(fetchScopeById({ projectId: projectId!, scopeId: scopeId!, silent: true }))
    } catch (err: any) {
      toast.error(err?.message || "Failed to remove assignee")
    } finally {
      setRemovingAssigneeId(null)
    }
  }

  const handleStatusChange = async (sheetId: string | number, prevStatus: string | undefined, newStatus: string) => {
    if (prevStatus === newStatus) {
      setStatusPopoverId(null)
      return
    }
    setOptimisticStatuses(prev => ({ ...prev, [sheetId]: newStatus }))
    setStatusPopoverId(null)
    setUpdatingStatusId(sheetId)
    try {
      await dispatch(updateSheetStatus({
        projectId: projectId!,
        scopeId: scopeId!,
        sheetId,
        scopeType: selectedScope?.scope_type as string,
        status: newStatus,
      })).unwrap()
    } catch (err: any) {
      setOptimisticStatuses(prev => ({ ...prev, [sheetId]: prevStatus ?? "" }))
      toast.error(err || "Failed to update status")
    } finally {
      setUpdatingStatusId(null)
    }
  }

  const handleAssigneeChange = async (sheetId: string | number, prevAssignee: string | null | undefined, newAssignee: string) => {
    if (prevAssignee === newAssignee) return
    setOptimisticAssignees(prev => ({ ...prev, [sheetId]: newAssignee }))
    setUpdatingAssigneeId(sheetId)
    try {
      if (prevAssignee && prevAssignee !== "unassigned") {
        await dispatch(removeScopeSheetAssignees({
          projectId: projectId!,
          scopeId: scopeId!,
          sheetId,
          scopeType: selectedScope?.scope_type as string,
          employee_ids: [Number(prevAssignee)]
        })).unwrap()
      }
      if (newAssignee !== "unassigned") {
        await dispatch(addScopeSheetAssignees({
          projectId: projectId!,
          scopeId: scopeId!,
          sheetId,
          scopeType: selectedScope?.scope_type as string,
          employee_ids: [Number(newAssignee)]
        })).unwrap()
      }
      // Reducer has patched state.sheets directly — clear the optimistic override
      // so the display falls through to the now-correct Redux state.
      setOptimisticAssignees(prev => { const next = { ...prev }; delete next[sheetId]; return next })
    } catch (err: any) {
      setOptimisticAssignees(prev => ({ ...prev, [sheetId]: prevAssignee ?? "unassigned" }))
      toast.error(err || "Failed to update assignee")
    } finally {
      setUpdatingAssigneeId(null)
    }
  }

  if (scopeDetailLoading) {
    return (
      <SidebarProvider style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
        <AppSidebar variant="inset" />
        <SidebarInset className="bg-white max-h-[95vh] flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800" />
        </SidebarInset>
      </SidebarProvider>
    )
  }

  return (
    <SidebarProvider style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset className="bg-white max-h-[95vh]">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <div className="flex w-full items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink onClick={() => navigate("/projects")} className="cursor-pointer text-sm text-muted-foreground hover:text-primary transition-colors">
                    Projects
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink onClick={() => navigate(`/project/${projectId}`)} className="cursor-pointer text-sm text-muted-foreground hover:text-primary transition-colors">
                    {project?.projectTitle || "Project"}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-sm font-semibold text-foreground">
                    {scope.title || "Scope"}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <main className="flex-1 min-h-0 overflow-y-auto p-6 max-w-400 mx-auto w-full">
          <div className="space-y-12 pb-20">

            {/* SCOPE HEADER */}
            <section className="border-b border-slate-200 pb-8">
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="rounded-md bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-700 border border-teal-100">
                      {scope.category || "—"}
                    </span>
                    {projectId && scopeId && (
                      <PermissionGate module="Scope_Management" permissionKey="can_change_scope">
                        <button
                          onClick={() => navigate(`/project/${projectId}/scope/${scopeId}/edit`)}
                          className="flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 text-[10px] font-bold transition-colors shadow-sm"
                        >
                          <IconPencil className="h-3 w-3" />
                          Edit
                        </button>
                      </PermissionGate>
                    )}
                  </div>
                  <h2 className="text-2xl font-bold mt-4 tracking-tight text-slate-900 leading-tight">{scope.title || "—"}</h2>
                  <div className="mt-3 flex items-center gap-6 text-xs text-slate-500">
                    <div className="flex items-center gap-2"><Calendar className="h-4 w-4 opacity-70" /><span>Started: <b className="text-slate-700">{scope.startDate}</b></span></div>
                    <div className="h-4 w-px bg-slate-200" />
                    <div className="flex items-center gap-2"><Target className="h-4 w-4 opacity-70" /><span>Due: <b className="text-slate-700">{scope.deliveryDate}</b></span></div>
                  </div>
                </div>
                <div className="flex items-center gap-10 pr-4 flex-wrap">
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Allowed Fund</p>
                    <p className="text-xl font-bold text-slate-900">${scope.allowedFund.toLocaleString()}</p>
                  </div>
                  <div className="h-10 w-px bg-slate-200 self-center" />
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Available</p>
                    <p className="text-xl font-bold text-teal-600">${availableToClaim.toLocaleString()}</p>
                  </div>
                  {(selectedScope?.india_budget as number) > 0 && (
                    <>
                      <div className="h-10 w-px bg-slate-200 self-center" />
                      <div>
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">India Budget</p>
                        <p className="text-xl font-bold text-indigo-600">₹{(selectedScope?.india_budget as number).toLocaleString()}</p>
                      </div>
                    </>
                  )}
                  {((selectedScope?.estimated_hours as number) > 0 || (selectedScope?.proposal_estimated_hours as number) > 0) && (
                    <>
                      <div className="h-10 w-px bg-slate-200 self-center" />
                      <div>
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Est. Hours</p>
                        <p className="text-xl font-bold text-slate-700">
                          {(selectedScope?.estimated_hours as number) || (selectedScope?.proposal_estimated_hours as number)}h
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
              {scope.description && (
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <p className="text-sm leading-relaxed text-slate-600" style={{ display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: showFullDesc ? "unset" : 3, overflow: "hidden" }}>{scope.description}</p>
                  <button onClick={() => setShowFullDesc(!showFullDesc)} className="mt-2 text-[11px] font-black uppercase tracking-widest text-teal-700 cursor-pointer">
                    {showFullDesc ? "Read less" : "Read full brief"}
                  </button>
                </div>
              )}
              <div className="mt-6 space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] font-black uppercase text-slate-400">Scope Progress</span>
                  <span className="text-sm font-bold text-teal-700">{Number(scope.progress.toFixed(1))}%</span>
                </div>
                <Progress value={scope.progress} className="h-1.5" />
              </div>
            </section>

            {/* ASSIGNEES SECTION */}
            <section className="px-4 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Scope Assignees</h3>
                  <p className="text-xs text-slate-500">Team members active on this specific scope</p>
                </div>
                <Button
                  onClick={() => {
                    setIsAddAssigneeOpen(true)
                    // Only show employees assigned to the parent project
                    const projectMembers = project?.projectAssignees?.map(pa => pa.employee) || []
                    setEmpList(projectMembers)
                  }}
                  variant="outline"
                  className="border-slate-300 text-slate-700 font-bold text-xs uppercase tracking-wider h-9"
                >
                  <UserPlus className="h-3.5 w-3.5 mr-2" /> Assign Member
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {scopeAssignees.map((sa) => {
                  const isRemoving = removingAssigneeId === sa.employee_id
                  const initials = sa.employee.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2)
                  return (
                    <div
                      key={sa.employee_id}
                      onClick={() => setSelectedAssignee(sa)}
                      className="group relative p-5 rounded-2xl border border-slate-200 bg-white hover:border-teal-500 hover:shadow-md transition-all cursor-pointer"
                    >
                      {/* Top Row: Avatar & Info */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <Avatar className="h-14 w-14 border-2 border-white shadow-sm">
                              <AvatarImage src={sa.employee.profilePic || undefined} />
                              <AvatarFallback className="bg-primary/5 text-primary text-[10px] font-bold">{initials}</AvatarFallback>
                            </Avatar>
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-bold text-slate-900 leading-none">{sa.employee.name}</p>
                            </div>
                            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mt-1.5">
                              {sa.employee.role || "Team Member"}
                            </p>
                          </div>
                        </div>

                        <Popover
                          open={confirmRemoveId === sa.employee_id}
                          onOpenChange={(open) => setConfirmRemoveId(open ? sa.employee_id : null)}
                        >
                          <PopoverTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-full p-1 h-8 w-8"
                              disabled={isRemoving}
                              onClick={(e) => {
                                e.stopPropagation()
                                setConfirmRemoveId(sa.employee_id)
                              }}
                            >
                              {isRemoving
                                ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600 inline-block" />
                                : <IconTrash className="h-4 w-4" />}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent
                            side="left"
                            align="start"
                            className="w-56 p-4 shadow-xl border-muted-foreground/10 relative z-50 bg-white"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="space-y-3">
                              <div className="space-y-1">
                                <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Remove Assignee</h4>
                                <p className="text-[11px] text-muted-foreground leading-normal font-medium">Are you sure you want to remove this member from the scope?</p>
                              </div>
                              <div className="flex items-center gap-2 pt-1 justify-end">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-7 text-[10px] text-slate-600 font-bold px-3 border-slate-200"
                                  onClick={() => setConfirmRemoveId(null)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  className="h-7 text-[10px] bg-[#ea9697]! font-bold px-3 shadow-sm text-white"
                                  onClick={(e) => {
                                    handleRemoveAssignee(sa, e)
                                    setConfirmRemoveId(null)
                                  }}
                                >
                                  Remove
                                </Button>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>

                      {/* Bottom Row: Stats */}
                      <div className="mt-3 pt-4 border-t border-slate-50 grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Employee No.</p>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-slate-700 font-mono">
                              {sa.employee.employeeNo || "—"}
                            </span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Role</p>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-700">{sa.employee.role || "—"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}

                {scopeAssignees.length === 0 && (
                  <div className="col-span-3 flex flex-col items-center justify-center py-10 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50">
                    <UserPlus className="h-8 w-8 text-slate-300 mb-2" />
                    <p className="text-sm font-semibold text-slate-400">No assignees yet</p>
                    <p className="text-xs text-slate-400 mt-1">Click "Assign Member" to add team members.</p>
                  </div>
                )}
              </div>
            </section>

            {/* SHEETS BREAKDOWN — hidden for 3D model scopes */}
            {selectedScope?.scope_type !== "3d_model" && (
            <section className="px-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Sheets Breakdown</h3>
                  <p className="text-xs text-slate-500">
                    {(sheetDetails ?? []).length} sheets · Total value: <b className="text-slate-700">${(sheetDetails ?? []).reduce((s: number, d: any) => s + (d.price ?? 0), 0).toLocaleString()}</b>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <PermissionGate module="Scope_Management" permissionKey="can_change_scope">
                    <button
                      className="flex items-center cursor-pointer gap-2 bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded text-[11px] font-bold hover:bg-slate-50 transition-colors shadow-sm"
                      onClick={() => setIsImportSheetOpen(true)}
                    >
                      <Upload size={14} />
                      Import Sheets
                    </button>
                    <button
                      className="flex items-center cursor-pointer gap-2 bg-slate-900 text-white px-3 py-1.5 rounded text-[11px] font-bold hover:bg-slate-800 transition-colors shadow-sm"
                      onClick={() => setIsCreateSheetOpen(true)}
                    >
                      <Plus size={14} />
                      Create Sheet
                    </button>
                  </PermissionGate>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white shadow-sm">
                <Table className="min-w-275">
                  <TableHeader className="bg-slate-50/50">
                    <TableRow>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 whitespace-nowrap">ID</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 whitespace-nowrap">Sheet Name</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 whitespace-nowrap">Price</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 whitespace-nowrap">Drawing No.</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 whitespace-nowrap">Drawing Category</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 whitespace-nowrap">Drawing Desc.</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 whitespace-nowrap">Status</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 whitespace-nowrap">Target Sub. Date</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 whitespace-nowrap">Actual Sub. Date</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 whitespace-nowrap">Transmital Ref</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 whitespace-nowrap">Assigned To</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 whitespace-nowrap text-right sticky right-0 bg-slate-50">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allSheets.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={11} className="h-24 text-center text-muted-foreground text-sm">
                          No sheets found.
                        </TableCell>
                      </TableRow>
                    )}
                    {paginatedSheets.map((sheet: any, idx: number) => {
                      const rowKey = sheet.id ?? idx
                      const displayStatus = optimisticStatuses[sheet.id ?? idx] ?? sheet.current_status
                      const isUpdating = updatingStatusId === (sheet.id ?? idx)
                      return (
                        <TableRow
                          key={rowKey}
                          className="hover:bg-slate-50/50 cursor-pointer"
                          onClick={() => setSelectedSheet(sheet)}
                        >
                          <TableCell className="text-xs text-slate-500 font-mono whitespace-nowrap">{sheet.id ?? "N/A"}</TableCell>
                          <TableCell className="text-xs font-semibold text-slate-800 whitespace-nowrap max-w-[140px]">
                            <span className="block truncate">{sheet.sheet_name ?? sheet.name ?? "N/A"}</span>
                          </TableCell>
                          <TableCell className="text-xs font-bold text-slate-900 whitespace-nowrap">${(sheet.price ?? 0).toLocaleString()}</TableCell>
                          <TableCell className="text-xs text-slate-600 whitespace-nowrap">{sheet.drawing_number ?? "N/A"}</TableCell>
                          <TableCell className="text-xs text-slate-600 max-w-[120px]">
                            <span className="block truncate">{sheet.drawing_category ?? "N/A"}</span>
                          </TableCell>
                          <TableCell className="text-xs text-slate-600 max-w-[180px]">
                            <span className="block truncate">{sheet.drawing_description ?? "N/A"}</span>
                          </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <Popover
                              open={statusPopoverId === (sheet.id ?? idx)}
                              onOpenChange={(open) => setStatusPopoverId(open ? (sheet.id ?? idx) : null)}
                            >
                              <PopoverTrigger asChild>
                                <button
                                  disabled={isUpdating}
                                  className={`group inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase border-none shadow-none whitespace-nowrap transition-colors bg-slate-50 text-slate-500
                                      ${isUpdating ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:bg-slate-100"}`}
                                >
                                  <span className="h-1.5 w-1.5 rounded-full shrink-0 bg-slate-400" />
                                  {displayStatus ?? "N/A"}
                                  <ChevronDown className="h-3 w-3 opacity-0 group-hover:opacity-60 transition-opacity shrink-0 -mr-0.5" />
                                </button>
                              </PopoverTrigger>
                              <PopoverContent side="bottom" align="start" className="w-48 p-1.5 shadow-2xl">
                                <div className="flex flex-col gap-0.5">
                                  {sheetStatuses.length === 0 ? (
                                    <p className="text-[11px] text-slate-400 px-3 py-2">No statuses available</p>
                                  ) : (
                                    sheetStatuses.map((opt) => {
                                      const isCurrent = displayStatus === opt
                                      return (
                                        <button
                                          key={opt}
                                          onClick={() => handleStatusChange(sheet.id ?? idx, displayStatus, opt)}
                                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[11px] font-medium transition-colors w-full text-left cursor-pointer
                                              ${isCurrent ? "bg-slate-50 text-slate-900" : "text-slate-600 hover:bg-slate-50"}`}
                                        >
                                          <span className={`h-2 w-2 rounded-full shrink-0 ${isCurrent ? "bg-slate-800" : "border border-slate-300 bg-transparent"}`} />
                                          {opt}
                                          {isCurrent && <Check className="h-3 w-3 ml-auto" />}
                                        </button>
                                      )
                                    })
                                  )}
                                </div>
                              </PopoverContent>
                            </Popover>
                          </TableCell>
                          <TableCell className="text-xs text-slate-600 whitespace-nowrap">{formatSheetDate(sheet.target_submission_date)}</TableCell>
                          <TableCell className="text-xs text-slate-600 whitespace-nowrap">{formatSheetDate(sheet.actual_submission_date)}</TableCell>
                          <TableCell className="text-xs text-slate-600 max-w-[120px]">
                            <span className="block truncate">{sheet.transmital_ref || "N/A"}</span>
                          </TableCell>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            {(() => {
                              const sheetAssignees = (sheet.assignees as any[]) ?? []
                              const firstAssigneeId = sheetAssignees[0]?.employee_id
                              const displayAssignee = optimisticAssignees[sheet.id ?? idx] !== undefined
                                ? optimisticAssignees[sheet.id ?? idx]
                                : (firstAssigneeId ? String(firstAssigneeId) : "unassigned")
                              const isUpdatingAssignee = updatingAssigneeId === (sheet.id ?? idx)
                              
                              if (displayAssignee !== "unassigned" && displayAssignee !== null) {
                                const assignedUser = scopeAssignees.find(sa => String(sa.employee_id) === String(displayAssignee))
                                
                                return (
                                  <div className="flex items-center justify-between gap-2 max-w-[150px] bg-slate-50 border border-slate-200 rounded-md px-2 py-1 h-8">
                                    {isUpdatingAssignee ? (
                                      <div className="flex items-center gap-2 w-full justify-center text-slate-500">
                                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600 inline-block" />
                                      </div>
                                    ) : (
                                      <>
                                        {assignedUser ? (
                                          <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                            <Avatar className="h-5 w-5 border shadow-sm shrink-0">
                                              <AvatarImage src={assignedUser.employee.profilePic || undefined} />
                                              <AvatarFallback className="bg-primary/5 text-primary text-[8px] font-bold">
                                                {assignedUser.employee.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)}
                                              </AvatarFallback>
                                            </Avatar>
                                            <span className="text-[11px] font-bold text-slate-700 truncate">
                                              {assignedUser.employee.name}
                                            </span>
                                          </div>
                                        ) : (
                                          <span className="text-[11px] font-bold text-slate-700 truncate flex-1">Unknown</span>
                                        )}

                                        <Popover
                                          open={sheetRemoveAssigneeId === (sheet.id ?? idx)}
                                          onOpenChange={(open) => setSheetRemoveAssigneeId(open ? (sheet.id ?? idx) : null)}
                                        >
                                          <PopoverTrigger asChild>
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              className="text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-full p-1 h-6 w-6 shrink-0 ml-auto"
                                              onClick={(e) => { e.stopPropagation(); setSheetRemoveAssigneeId(sheet.id ?? idx); }}
                                            >
                                              <IconTrash className="h-3.5 w-3.5" />
                                            </Button>
                                          </PopoverTrigger>
                                          <PopoverContent side="left" align="center" className="w-56 p-4 shadow-xl border-slate-200 relative z-50 bg-white" onClick={(e) => e.stopPropagation()}>
                                            <div className="space-y-3">
                                              <div className="space-y-1">
                                                <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Remove Assignee</h4>
                                                <p className="text-[11px] text-muted-foreground leading-normal font-medium">Remove member from this sheet?</p>
                                              </div>
                                              <div className="flex items-center gap-2 pt-1 justify-end">
                                                <Button variant="outline" size="sm" className="h-7 text-[10px] uppercase font-bold" onClick={() => setSheetRemoveAssigneeId(null)}>Cancel</Button>
                                                <Button variant="destructive" size="sm" className="h-7 text-[10px] uppercase font-bold bg-[#ea9697]! px-3 shadow-sm" onClick={() => { setSheetRemoveAssigneeId(null); handleAssigneeChange(sheet.id ?? idx, displayAssignee, "unassigned"); }}>Remove</Button>
                                              </div>
                                            </div>
                                          </PopoverContent>
                                        </Popover>
                                      </>
                                    )}
                                  </div>
                                )
                              }

                              return (
                                <Select
                                  disabled={isUpdatingAssignee || !(sheet.id)}
                                  value="unassigned"
                                  onValueChange={(val) => sheet.id && handleAssigneeChange(sheet.id, "unassigned", val)}
                                >
                                  <SelectTrigger className="h-8 w-[140px] text-[11px] font-medium border-slate-200 bg-white shadow-sm hover:bg-slate-50 focus:ring-0">
                                    {isUpdatingAssignee ? (
                                      <div className="flex items-center gap-2 text-slate-500 w-full justify-center">
                                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600 inline-block" />
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-1.5 text-slate-400 font-semibold w-full">
                                        <UserPlus className="h-3 w-3 shrink-0" />
                                        <span className="truncate">Unassigned</span>
                                      </div>
                                    )}
                                  </SelectTrigger>
                                  <SelectContent>
                                    {scopeAssignees.map(sa => (
                                      <SelectItem key={sa.employee_id} value={String(sa.employee_id)} className="text-[11px] font-medium">
                                        {sa.employee.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              )
                            })()}
                          </TableCell>
                          <TableCell className="text-right sticky right-0 bg-white z-10" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu
                              open={sheetDropdownId === (sheet.id ?? idx)}
                              onOpenChange={(open) => {
                                if (!open && sheetDeleteId === (sheet.id ?? idx)) return
                                setSheetDropdownId(open ? (sheet.id ?? idx) : null)
                                if (!open) setSheetDeleteId(null)
                              }}
                            >
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700"
                                  onClick={() => setSheetDropdownId(sheet.id ?? idx)}
                                >
                                  <IconDotsVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-42">
                                <DropdownMenuItem
                                  className="gap-2.5 text-xs font-medium text-foreground/80 cursor-pointer"
                                  onClick={() => {
                                    setEditingSheet(sheet)
                                    setSheetDropdownId(null)
                                  }}
                                >
                                  <IconPencil className="h-4 w-4 text-slate-500" />
                                  Edit Sheet
                                </DropdownMenuItem>
                                <Popover
                                  open={sheetDeleteId === (sheet.id ?? idx)}
                                  onOpenChange={(open) => {
                                    setSheetDeleteId(open ? (sheet.id ?? idx) : null)
                                    if (!open) setSheetDropdownId(null)
                                  }}
                                >
                                  <PopoverTrigger asChild>
                                    <DropdownMenuItem
                                      className="text-[#dd8083] focus:text-[#dd8083] focus:bg-[#dd8083]/10 gap-2.5 text-xs font-medium cursor-pointer"
                                      onSelect={(e) => {
                                        e.preventDefault()
                                        setSheetDeleteId(sheet.id ?? idx)
                                      }}
                                    >
                                      <IconTrash className="h-4 w-4 text-[#dd8083]" />
                                      Delete Sheet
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
                                        <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Delete Sheet</h4>
                                        <p className="text-[11px] text-muted-foreground leading-normal font-medium">Are you sure? This action cannot be undone.</p>
                                      </div>
                                      <div className="flex items-center gap-2 pt-1 justify-end">
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                          onClick={() => { setSheetDeleteId(null); setSheetDropdownId(null) }}
                                        >
                                          Cancel
                                        </Button>
                                        <Button
                                          variant="destructive"
                                          size="sm"
                                          className="h-7 text-[10px] bg-[#ea9697]! font-bold px-3 shadow-sm"
                                          onClick={async () => {
                                            try {
                                              await dispatch(deleteSheet({ projectId: projectId!, scopeId: scopeId!, sheetId: sheet.id, scopeType: selectedScope?.scope_type as string })).unwrap()
                                              await dispatch(fetchSheets({ projectId: projectId!, scopeId: scopeId!, scopeType: selectedScope?.scope_type as string }))
                                              toast.success("Sheet deleted successfully.")
                                            } catch (err: any) {
                                              toast.error(err || "Failed to delete sheet.")
                                            } finally {
                                              setSheetDeleteId(null)
                                              setSheetDropdownId(null)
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
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="flex items-center justify-between px-4 mt-4">
                <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                  Displaying {paginatedSheets.length} of {allSheets.length} records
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
            </section>
            )}

            {/* --- INVOICING & PROGRESS SECTION --- */}
            <section className="px-4 space-y-4  ">
              <div className="flex items-center justify-between border-t border-slate-100 pt-10">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Progress History & Invoices</h3>
                  <p className="text-xs text-slate-500">Track incremental updates and sheet submissions</p>
                </div>
                <PermissionGate module="Project_Management" permissionKey="can_change_progress_update">
                  <Button
                    onClick={() => {
                      setEditingProgress(null);
                      setUpdateData({ sheetList: "", addedPercentage: 0 });
                      setIsUpdateModalOpen(true);
                    }}
                    className="bg-slate-900 text-white font-bold text-xs uppercase tracking-wider h-9 shadow-lg shadow-slate-200 hover:bg-slate-800"
                  >
                    <Plus className="h-3.5 w-3.5 mr-2" /> Add Progress Update
                  </Button>
                </PermissionGate>
              </div>

              <div className="border border-slate-200 rounded-lg bg-white shadow-sm flex flex-col h-[380px]">
                <div className="flex-1 overflow-y-auto">
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 w-30">Date</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400">Sheets / Description</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 w-30">Added Progress</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 w-37.5">Invoice ID</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 w-35 text-center ">Status</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 w-20 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {progressUpdatesLoading && (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                          <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-slate-700 inline-block" />
                        </TableCell>
                      </TableRow>
                    )}
                    {!progressUpdatesLoading && progressUpdates.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center text-sm text-muted-foreground">
                          No progress updates yet.
                        </TableCell>
                      </TableRow>
                    )}
                    {!progressUpdatesLoading && progressUpdates.map((claim, idx) => {
                      const date = claim.created_at ?? claim.date
                      const note = claim.note ?? claim.description ?? "—"
                      const addedPct = claim.progress_percentage ?? claim.addedProgress ?? 0
                      const invoiceId = claim.invoice_id ?? claim.invoiceId
                      const status = claim.status
                      return (
                        <TableRow key={claim.id ?? idx} className="hover:bg-slate-50/30">
                          <TableCell className="text-xs text-slate-500 font-medium whitespace-nowrap">
                            {date ? new Date(date).toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" }) : "N/A"}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col justify-center">
                              <span className="text-xs text-slate-700 font-semibold line-clamp-1">{note}</span>
                              {note.toLowerCase().includes("sheet") && (
                                <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                                  <Layers className="h-3 w-3" /> Sheets Submitted
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="relative inline-flex">
                                <span className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-100 px-2 py-1 rounded">
                                  +{addedPct}%
                                </span>
                                {claim.logs && (
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <button className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-amber-500 text-[8px] text-white shadow-sm hover:bg-amber-600 transition-colors cursor-pointer border border-white">
                                        <Star className="h-2 w-2 fill-current" />
                                      </button>
                                    </PopoverTrigger>
                                    <PopoverContent side="top" className="w-64 p-3 bg-white shadow-xl border border-slate-200 rounded-lg z-[100]">
                                      <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-1.5 mb-1">
                                          <AlertCircle className="h-3 w-3 text-amber-500" />
                                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Adjustment Log</span>
                                        </div>
                                        <span className="text-xs text-slate-600 font-medium leading-relaxed italic">
                                          "{claim.logs}"
                                        </span>
                                      </div>
                                    </PopoverContent>
                                  </Popover>
                                )}
                              </div>
                              {/* {totalPct != null && (
                                <span className="text-[10px] text-slate-400">(Total: {totalPct}%)</span>
                              )} */}
                            </div>
                          </TableCell>
                          <TableCell>
                            {invoiceId ? (
                              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                                <FileText className="h-3 w-3 text-slate-400" /> {invoiceId}
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400 italic pl-1">--</span>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {status === "Invoice Cleared" ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold uppercase text-teal-700 border border-teal-200">
                                <CheckCircle2 className="h-3 w-3 text-teal-600" /> Invoice Cleared
                              </span>
                            ) : status === "Invoiced" ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 border border-slate-200">
                                <FileText className="h-3 w-3 text-blue-600" /> Invoiced
                              </span>
                            ) : status === "Partially Cleared" || status === "Invoice Partially Cleared" ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase text-blue-700 border border-blue-200">
                                <Clock className="h-3 w-3 text-blue-600" /> Partially Cleared
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-700 border border-amber-100">
                                <Clock className="h-3 w-3" /> Pending Finance
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {!claim.invoice_generated && (
                              <PermissionGate module="Project_Management" permissionKey="can_change_progress_update">
                                <div className="flex justify-end gap-1">
                                  <Button
                                    variant="ghost"
                                    className="h-7 w-7 p-0 text-slate-400 hover:text-slate-900"
                                    onClick={() => {
                                      setEditingProgress(claim);
                                      setUpdateData({
                                        sheetList: claim.note || "",
                                        addedPercentage: claim.progress_percentage || 0
                                      });
                                      setIsUpdateModalOpen(true);
                                    }}
                                  >
                                    <IconPencil className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    className="h-7 w-7 p-0 text-red-400 hover:text-red-600"
                                    onClick={() => handleDeleteProgress(claim.id)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              </PermissionGate>
                            )}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
                </div>
                {/* Pagination */}
                <div className="flex items-center justify-between px-2 py-3 border-t border-slate-100 shrink-0">
                  <span className="text-[11px] text-slate-400 font-medium">
                    {progressUpdatesMeta.total_count} total record{progressUpdatesMeta.total_count !== 1 ? "s" : ""}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => setProgressPage(1)} disabled={progressPage <= 1} className="h-7 w-7 flex items-center justify-center rounded border border-slate-200 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed">
                      <IconChevronsLeft className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => setProgressPage(p => p - 1)} disabled={progressPage <= 1} className="h-7 w-7 flex items-center justify-center rounded border border-slate-200 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed">
                      <IconChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-[11px] font-bold text-slate-600 px-2">
                      {progressPage} / {progressUpdatesMeta.total_pages}
                    </span>
                    <button onClick={() => setProgressPage(p => p + 1)} disabled={progressPage >= progressUpdatesMeta.total_pages} className="h-7 w-7 flex items-center justify-center rounded border border-slate-200 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed">
                      <IconChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => setProgressPage(progressUpdatesMeta.total_pages)} disabled={progressPage >= progressUpdatesMeta.total_pages} className="h-7 w-7 flex items-center justify-center rounded border border-slate-200 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed">
                      <IconChevronsRight className="h-3.5 w-3.5" />
                    </button>
                    <span className="ml-3 text-[10px] font-bold uppercase text-slate-400 tracking-wider">Per page</span>
                    <select
                      value={progressLimit}
                      onChange={e => { setProgressLimit(Number(e.target.value)); setProgressPage(1); }}
                      className="h-7 text-[11px] font-semibold border border-slate-200 rounded px-1 text-slate-600 bg-white"
                    >
                      {[5, 10, 20, 50].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </section>

            {/* --- STAFF TECHNICAL UPDATES --- */}
            <section className="px-4 space-y-4 pt-10 border-t border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Staff Technical Updates</h3>
                <p className="text-xs text-slate-500">Detailed technical logs from the modeling team</p>
              </div>

              <div className="relative border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm min-h-[150px]">
                {technicalUpdatesLoading && (
                  <div className="absolute inset-0 z-20 bg-white/60 transition-all duration-300 rounded-lg">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                      <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-slate-600" />
                    </div>
                  </div>
                )}
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 w-30">Date</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400 w-40">Staff Member</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-slate-400">Update Description</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {!technicalUpdatesLoading && staffUpdates.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={3} className="h-24 text-center text-muted-foreground text-sm">
                          No technical updates found.
                        </TableCell>
                      </TableRow>
                    )}
                    {staffUpdates.map((update, idx) => (
                      <TableRow key={update.id ?? idx} className="hover:bg-slate-50/30">
                        <TableCell className="text-xs text-slate-500 font-medium whitespace-nowrap">
                          {update.date
                            ? new Date(update.date).toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" })
                            : "N/A"}
                        </TableCell>
                        <TableCell>
                          <span className="text-xs font-bold text-slate-700">{update.employee?.name ?? "—"}</span>
                        </TableCell>
                        <TableCell>
                          <p className="text-xs text-slate-600 leading-relaxed font-medium py-2">
                            {update.update_description}
                          </p>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="flex items-center justify-between px-4 py-4 bg-slate-50/50 border-t border-slate-100">
                  <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                    {technicalUpdatesMeta.total_count} records · page {updatesPage} of {technicalUpdatesMeta.total_pages}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setUpdatesPage(1)} disabled={updatesPage <= 1 || technicalUpdatesLoading}><IconChevronsLeft className="h-3.5 w-3.5" /></Button>
                    <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setUpdatesPage(p => p - 1)} disabled={updatesPage <= 1 || technicalUpdatesLoading}><IconChevronLeft className="h-3.5 w-3.5" /></Button>
                    <div className="px-3 text-[11px] font-bold text-muted-foreground">{updatesPage} / {technicalUpdatesMeta.total_pages}</div>
                    <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setUpdatesPage(p => p + 1)} disabled={updatesPage >= technicalUpdatesMeta.total_pages || technicalUpdatesLoading}><IconChevronRight className="h-3.5 w-3.5" /></Button>
                    <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setUpdatesPage(technicalUpdatesMeta.total_pages)} disabled={updatesPage >= technicalUpdatesMeta.total_pages || technicalUpdatesLoading}><IconChevronsRight className="h-3.5 w-3.5" /></Button>
                  </div>
                </div>
              </div>
            </section>

            {/* --- STAFF ACTIVITY CLAIMS --- */}
            <section className="px-4 space-y-4 pt-10 border-t border-slate-100 pb-20">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Staff Activity Claims</h3>
                <p className="text-xs text-slate-500">Hourly logs and activity claims pending approval</p>
              </div>

              <div className="space-y-4">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="bg-slate-100/70 p-1 h-9 inline-flex">
                    <TabsTrigger value="All" className="text-[10px] font-black uppercase tracking-wider px-4">All</TabsTrigger>
                    <TabsTrigger value="Pending" className="text-[10px] font-black uppercase tracking-wider px-4">Pending</TabsTrigger>
                    <TabsTrigger value="Approved" className="text-[10px] font-black uppercase tracking-wider px-4">Approved</TabsTrigger>
                    <TabsTrigger value="Rejected" className="text-[10px] font-black uppercase tracking-wider px-4">Rejected</TabsTrigger>
                  </TabsList>

                  <div className="relative mt-4 border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm overflow-x-auto min-h-37.5">
                    {activityClaimsLoading && (
                      <div className="absolute inset-0 z-20 bg-white/60 transition-all duration-300 rounded-lg">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                          <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-slate-600" />
                        </div>
                      </div>
                    )}
                    <Table>
                      <TableHeader className="bg-slate-50/50">
                        <TableRow>
                          <TableHead className="text-[10px] font-black uppercase text-slate-400 w-30">Date</TableHead>
                          <TableHead className="text-[10px] font-black uppercase text-slate-400 w-40">Staff</TableHead>
                          <TableHead className="text-[10px] font-black uppercase text-slate-400 w-30">Type</TableHead>
                          <TableHead className="text-[10px] font-black uppercase text-slate-400 w-24 text-center">Hours</TableHead>
                          <TableHead className="text-[10px] font-black uppercase text-slate-400">Description</TableHead>
                          <TableHead className="text-[10px] font-black uppercase text-slate-400 w-28">Status</TableHead>
                          <TableHead className="text-[10px] font-black uppercase text-slate-400 w-16 text-right sticky right-0 bg-slate-50">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {!activityClaimsLoading && activityClaims.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center text-muted-foreground text-sm">
                              No activity claims found.
                            </TableCell>
                          </TableRow>
                        )}
                        {activityClaims.map((claim, idx) => (
                          <TableRow key={claim.id ?? idx} className="hover:bg-slate-50/30">
                            <TableCell className="text-xs text-slate-500 font-medium whitespace-nowrap">
                              {claim.date
                                ? new Date(claim.date).toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" })
                                : "N/A"}
                            </TableCell>
                            <TableCell>
                              <span className="text-xs font-bold text-slate-700">{claim.employee?.name ?? "—"}</span>
                            </TableCell>
                            <TableCell>
                              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight bg-slate-100 px-1.5 py-0.5 rounded">
                                {claim.type ?? "—"}
                              </span>
                            </TableCell>
                            <TableCell className="text-center">
                              <span className="text-xs font-black text-slate-700">{claim.hours ?? 0}h</span>
                            </TableCell>
                            <TableCell>
                              <p className="text-xs text-slate-600 leading-relaxed font-medium py-2" title={claim.description}>
                                {claim.description}
                              </p>
                            </TableCell>
                            <TableCell onClick={(e) => e.stopPropagation()}>
                              {(() => {
                                const displayStatus = optimisticClaimStatuses[claim.id!] ?? claim.status ?? "pending"
                                const isUpdating = updatingClaimStatusId === (claim.id ?? idx)
                                const colorMap: Record<string, string> = {
                                  approved: "bg-teal-50 text-teal-700",
                                  rejected: "bg-red-50 text-red-700",
                                  pending: "bg-amber-50 text-amber-700",
                                }
                                const dotMap: Record<string, string> = {
                                  approved: "bg-teal-400",
                                  rejected: "bg-red-400",
                                  pending: "bg-amber-400",
                                }
                                return (
                                  <PermissionGate
                                    module="Employee_Management"
                                    permissionKey="can_approve_reject_claim"
                                    fallback={
                                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase whitespace-nowrap ${colorMap[displayStatus] ?? "bg-slate-50 text-slate-500"}`}>
                                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotMap[displayStatus] ?? "bg-slate-400"}`} />
                                        {displayStatus}
                                      </span>
                                    }
                                  >
                                    <Popover
                                      open={claimStatusPopoverId === (claim.id ?? idx)}
                                      onOpenChange={(open) => setClaimStatusPopoverId(open ? (claim.id ?? idx) : null)}
                                    >
                                      <PopoverTrigger asChild>
                                        <button
                                          disabled={isUpdating}
                                          className={`group inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase whitespace-nowrap transition-colors ${colorMap[displayStatus] ?? "bg-slate-50 text-slate-500"} ${isUpdating ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:opacity-80"}`}
                                        >
                                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotMap[displayStatus] ?? "bg-slate-400"}`} />
                                          {displayStatus}
                                          <ChevronDown className="h-3 w-3 opacity-0 group-hover:opacity-60 transition-opacity shrink-0 -mr-0.5" />
                                        </button>
                                      </PopoverTrigger>
                                      <PopoverContent side="bottom" align="start" className="w-40 p-1.5 shadow-2xl">
                                        <div className="flex flex-col gap-0.5">
                                          {claimStatusOptions.map((opt) => {
                                            const isCurrent = displayStatus === opt
                                            return (
                                              <button
                                                key={opt}
                                                onClick={() => handleClaimStatusChange(claim.id!, displayStatus, opt)}
                                                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[11px] font-medium transition-colors w-full text-left capitalize cursor-pointer ${isCurrent ? "bg-slate-50 text-slate-900" : "text-slate-600 hover:bg-slate-50"}`}
                                              >
                                                <span className={`h-2 w-2 rounded-full shrink-0 ${isCurrent ? "bg-slate-800" : "border border-slate-300 bg-transparent"}`} />
                                                {opt}
                                                {isCurrent && <Check className="h-3 w-3 ml-auto" />}
                                              </button>
                                            )
                                          })}
                                        </div>
                                      </PopoverContent>
                                    </Popover>
                                  </PermissionGate>
                                )
                              })()}
                            </TableCell>
                            <TableCell className="text-right sticky right-0 bg-white z-10">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700">
                                    <IconDotsVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-42">
                                  <PermissionGate module="Employee_Management" permissionKey="can_approve_reject_claim">
                                    <DropdownMenuItem
                                      className="gap-2.5 text-xs font-medium text-foreground/80 cursor-pointer"
                                      onClick={() => handleClaimStatusChange(claim.id!, optimisticClaimStatuses[claim.id!] ?? claim.status ?? "pending", "approved")}
                                    >
                                      Approve Claim
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      className="gap-2.5 text-xs font-medium text-foreground/80 cursor-pointer"
                                      onClick={() => handleClaimStatusChange(claim.id!, optimisticClaimStatuses[claim.id!] ?? claim.status ?? "pending", "rejected")}
                                    >
                                      Reject Claim
                                    </DropdownMenuItem>
                                  </PermissionGate>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <div className="flex items-center justify-between px-4 py-4 bg-slate-50/50 border-t border-slate-100">
                      <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                        {activityClaimsMeta.total_count} records · page {claimsPage} of {activityClaimsMeta.total_pages}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setClaimsPage(1)} disabled={claimsPage <= 1 || activityClaimsLoading}><IconChevronsLeft className="h-3.5 w-3.5" /></Button>
                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setClaimsPage(p => p - 1)} disabled={claimsPage <= 1 || activityClaimsLoading}><IconChevronLeft className="h-3.5 w-3.5" /></Button>
                        <div className="px-3 text-[11px] font-bold text-muted-foreground">{claimsPage} / {activityClaimsMeta.total_pages}</div>
                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setClaimsPage(p => p + 1)} disabled={claimsPage >= activityClaimsMeta.total_pages || activityClaimsLoading}><IconChevronRight className="h-3.5 w-3.5" /></Button>
                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all bg-white" onClick={() => setClaimsPage(activityClaimsMeta.total_pages)} disabled={claimsPage >= activityClaimsMeta.total_pages || activityClaimsLoading}><IconChevronsRight className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  </div>
                </Tabs>
              </div>
            </section>

            {/* SCOPE STATUS PANEL (SUBSCOPES) */}
            <section className="px-4">
              <ScopeStatusPanel
                subscopes={subscopes}
                scopeId={scopeId!}
                projectId={projectId!}
                scopeType={selectedScope?.scope_type as string}
              />
            </section>

            {/* --- MODALS --- */}


            {/* ADD SCOPE ASSIGNEE MODAL */}
            <Dialog open={isAddAssigneeOpen} onOpenChange={(o) => { setIsAddAssigneeOpen(o); if (!o) { setEmpSearch(""); setEmpList([]) } }}>
              <DialogContent className="sm:max-w-112.5 p-0 overflow-hidden border-none shadow-2xl bg-white rounded-2xl">
                <DialogHeader className="px-6 pt-6 pb-4 bg-slate-50/50 border-b border-slate-100 space-y-0">
                  <DialogTitle className="text-xl font-bold text-slate-800">Assign Member</DialogTitle>
                  <DialogDescription className="text-[11px] text-slate-400 font-medium uppercase tracking-widest mt-1">
                    Add team members to this scope
                  </DialogDescription>

                  <div className="relative mt-5 group">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
                    <Input
                      placeholder="Search by name or employee ID..."
                      className="pl-10 h-11 bg-white border-slate-200 focus:ring-slate-400 focus:border-slate-400 rounded-xl text-sm transition-all shadow-sm"
                      value={empSearch}
                      onChange={(e) => setEmpSearch(e.target.value)}
                    />
                  </div>
                </DialogHeader>

                <div className="px-3 py-2 max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                  {empFetching ? (
                    <div className="flex items-center justify-center py-10">
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-slate-700 inline-block" />
                    </div>
                  ) : empList
                    .filter((e) =>
                      !scopeAssignees.some((sa) => sa.employee_id === e.id) &&
                      (empSearch.trim() === "" ||
                        e.name?.toLowerCase().includes(empSearch.toLowerCase()) ||
                        e.employeeNo?.toLowerCase().includes(empSearch.toLowerCase()))
                    )
                    .length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-8">No available members</p>
                  ) : (
                    empList
                      .filter((e) =>
                        !scopeAssignees.some((sa) => sa.employee_id === e.id) &&
                        (empSearch.trim() === "" ||
                          e.name?.toLowerCase().includes(empSearch.toLowerCase()) ||
                          e.employeeNo?.toLowerCase().includes(empSearch.toLowerCase()))
                      )
                      .map((emp) => (
                        <button
                          key={emp.id}
                          disabled={addingEmpId === emp.id}
                          onClick={async () => {
                            setAddingEmpId(emp.id)
                            try {
                              await dispatch(addScopeAssignees({ projectId: projectId!, scopeId: scopeId!, employee_ids: [emp.id] })).unwrap()
                              toast.success(`${emp.name} added successfully`)
                              dispatch(fetchScopeById({ projectId: projectId!, scopeId: scopeId!, silent: true }))
                            } catch (err: any) {
                              toast.error(err?.message || "Failed to add assignee")
                            } finally {
                              setAddingEmpId(null)
                            }
                          }}
                          className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 transition-all mb-1.5 text-left disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Avatar className="h-9 w-9 border-2 border-white shadow-sm shrink-0">
                            <AvatarImage src={emp.profilePic || undefined} />
                            <AvatarFallback className="bg-primary/5 text-primary text-[10px] font-bold">
                              {emp.name?.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold text-slate-900 truncate">{emp.name}</div>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{emp.employeeNo || `EMP-${emp.id}`}</span>
                              <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest truncate">{emp.role}</span>
                            </div>
                          </div>
                          {addingEmpId === emp.id
                            ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700 shrink-0" />
                            : <Plus className="h-4 w-4 text-slate-300 shrink-0" />}
                        </button>
                      ))
                  )}
                </div>

                <div className="px-5 py-3 bg-slate-50/50 border-t border-slate-100 flex justify-end">
                  <Button variant="ghost" className="h-8 text-xs font-bold text-slate-600" onClick={() => setIsAddAssigneeOpen(false)}>Close</Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* 2. ASSIGNEE DETAIL MODAL */}
            <Dialog open={!!selectedAssignee} onOpenChange={() => setSelectedAssignee(null)}>
              <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-white">
                <DialogHeader className="p-8 pb-6 border-b bg-slate-50/50 flex-row gap-5 items-start space-y-0">
                  <Avatar className="h-20 w-20 border-4 border-white shadow-md shrink-0">
                    <AvatarImage
                      src={selectedAssignee?.employee.profilePic ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedAssignee?.employee.name ?? "")}&size=80&bold=true`}
                    />
                    <AvatarFallback className="bg-primary/5 text-primary text-[10px] font-bold">
                      {selectedAssignee?.employee.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="mt-1">
                    <DialogTitle className="text-2xl font-bold text-slate-900 leading-tight">
                      {selectedAssignee?.employee.name}
                    </DialogTitle>
                    <DialogDescription className="flex items-center gap-3 mt-2 text-sm text-slate-500 flex-wrap">
                      {selectedAssignee?.employee.employeeNo && (
                        <span className="font-mono bg-slate-200 px-1.5 py-0.5 rounded text-xs text-slate-600">
                          {selectedAssignee.employee.employeeNo}
                        </span>
                      )}
                      <span className="font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full text-xs uppercase tracking-wide">
                        {selectedAssignee?.employee.role || "Team Member"}
                      </span>
                    </DialogDescription>
                  </div>
                </DialogHeader>
                <div className="px-8 py-6">
                  <p className="text-xs text-slate-400 text-center">
                    Detailed work stats are available in the activity claims section below.
                  </p>
                </div>
              </DialogContent>
            </Dialog>

            {/* 3. SHEET DETAIL DIALOG */}
            <Dialog open={!!selectedSheet} onOpenChange={() => setSelectedSheet(null)}>
              <DialogContent className="sm:max-w-200 gap-0 p-0 overflow-hidden">
                <DialogHeader className="bg-slate-50 px-6 py-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <DialogTitle className="text-lg font-bold text-slate-800">{selectedSheet?.sheet_name ?? selectedSheet?.name ?? "Sheet Details"}</DialogTitle>
                    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase border-none shadow-none bg-slate-50 text-slate-500">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 inline-block shrink-0" />
                      {selectedSheet?.current_status ?? "N/A"}
                    </span>
                  </div>
                </DialogHeader>

                <div className="px-6 py-5 grid grid-cols-3 gap-x-8 gap-y-6 max-h-[60vh] overflow-y-auto">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Price</p>
                    <p className="text-sm font-medium text-slate-900">${(selectedSheet?.price ?? 0).toLocaleString()}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Transmital Ref</p>
                    <p className="text-sm font-medium text-slate-900">{selectedSheet?.transmital_ref || "N/A"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Drawing Number</p>
                    <p className="text-sm font-medium text-slate-900">{selectedSheet?.drawing_number ?? "N/A"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Drawing Category</p>
                    <p className="text-sm font-medium text-slate-900">{selectedSheet?.drawing_category ?? "N/A"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Target Submission</p>
                    <p className="text-sm font-medium text-slate-900">{formatSheetDate(selectedSheet?.target_submission_date)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Actual Submission</p>
                    <p className="text-sm font-medium text-slate-900">{formatSheetDate(selectedSheet?.actual_submission_date)}</p>
                  </div>
                  <div className="space-y-2 col-span-3">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Assigned To</p>
                    {(() => {
                      const sid = selectedSheet?.id;
                      const currentAssigneeId = sid && optimisticAssignees[sid] !== undefined 
                        ? optimisticAssignees[sid] 
                        : (selectedSheet?.assignee_id ? String(selectedSheet.assignee_id) : "unassigned");
                      
                      const assignedUser = currentAssigneeId !== "unassigned" && currentAssigneeId !== null
                        ? scopeAssignees.find(sa => String(sa.employee_id) === String(currentAssigneeId))
                        : null;

                      if (!assignedUser) {
                        return <p className="text-sm font-medium text-slate-500">Unassigned</p>;
                      }

                      const initials = assignedUser.employee.name
                        .split(" ")
                        .map((n: string) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2);

                      return (
                        <div className="flex items-center gap-3 mt-1">
                          <Avatar className="h-8 w-8 border shadow-sm">
                            <AvatarImage src={assignedUser.employee.profilePic || undefined} />
                            <AvatarFallback className="bg-primary/5 text-primary text-[10px] font-bold">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-bold text-slate-900 leading-none">{assignedUser.employee.name}</p>
                            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mt-1">
                              {assignedUser.employee.role || "Team Member"}
                            </p>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                  <div className="col-span-3 space-y-1">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Drawing Description</p>
                    <p className="text-sm font-medium text-slate-900 leading-relaxed">{selectedSheet?.drawing_description || "N/A"}</p>
                  </div>
                </div>

              </DialogContent>
            </Dialog>

            {/* 5. CREATE SHEET MODAL */}
            <CreateSheetModal
              open={isCreateSheetOpen}
              onOpenChange={setIsCreateSheetOpen}
              projectId={projectId!}
              scopeId={scopeId!}
              scopeType={selectedScope?.scope_type as string}
            />


            {/* 4. EDIT SHEET MODAL */}
            <EditSheetModal
              sheet={editingSheet}
              onClose={() => setEditingSheet(null)}
              projectId={projectId!}
              scopeId={scopeId!}
              scopeType={selectedScope?.scope_type as string}
            />

            <ImportSheetModal
              open={isImportSheetOpen}
              onOpenChange={setIsImportSheetOpen}
              projectId={projectId!}
              scopeId={scopeId!}
              scopeType={selectedScope?.scope_type as string}
            />

            {/* 5. ADD CLAIM MODAL (Already exists) */}

            {/* SIMPLIFIED & SPACIOUS PROGRESS UPDATE MODAL */}
            <Dialog open={isUpdateModalOpen} onOpenChange={setIsUpdateModalOpen}>
              <DialogContent className="sm:max-w-200 p-0 border-none shadow-2xl">
                <div className="p-8">
                  <DialogHeader className="mb-6">
                    <DialogTitle className="text-2xl font-semibold text-slate-800">
                      {editingProgress ? "Edit Progress Update" : "New Progress Update"}
                    </DialogTitle>
                    <DialogDescription className="text-slate-500">
                      Update the project completion and list the deliverables for this period.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-10">

                    {/* LEFT COLUMN: Controls (5/12) */}
                    <div className="md:col-span-5 space-y-8">

                      {/* Input Area */}
                      <div className="space-y-3">
                        <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                          Added Progress (%)
                        </Label>
                        <div className="relative">
                          <Input
                            type="number"
                            className="h-14 text-2xl font-medium border-slate-200 focus:ring-teal-500 focus:border-teal-500 rounded-xl"
                            placeholder="0"
                            value={updateData.addedPercentage || ""}
                            onChange={(e) => setUpdateData({ ...updateData, addedPercentage: parseFloat(e.target.value) })}
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 text-xl">%</span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Current project status is <b>{Number((scope.progress - (editingProgress?.progress_percentage || 0)).toFixed(1))}%</b>
                        </p>
                      </div>

                      {/* Calculation Summary */}
                      <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-slate-500">New Total Progress</span>
                          <span className="text-sm font-bold text-slate-900">{Number((scope.progress - (editingProgress?.progress_percentage || 0) + (updateData.addedPercentage || 0)).toFixed(1))}%</span>
                        </div>
                        <Separator className="bg-slate-200/60" />
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-slate-500">Estimated Claim</span>
                          <span className="text-lg font-bold text-teal-600">
                            ${previewCalculatedAmount.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 p-3 text-amber-600 bg-amber-50/50 rounded-lg border border-amber-100/50">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <p className="text-[10px] leading-tight">
                          The claim amount is automatically calculated as {updateData.addedPercentage || 0}% of the total budget (${scope.allowedFund.toLocaleString()}).
                        </p>
                      </div>
                    </div>

                    {/* RIGHT COLUMN: Data Entry (7/12) */}
                    <div className="md:col-span-7 space-y-3">
                      <div className="flex justify-between items-end">
                        <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                          Completed Sheets & Work Notes
                        </Label>
                      </div>

                      <Textarea
                        placeholder="Enter sheet numbers or work descriptions here...&#10;Example:&#10;- S-101 to S-105 submitted&#10;- Zone A columns finalized"
                        className="min-h-87.5 text-base border-slate-200 focus:ring-teal-500 rounded-xl bg-white shadow-sm resize-none p-4"
                        value={updateData.sheetList}
                        onChange={(e) => setUpdateData({ ...updateData, sheetList: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="mt-10 flex justify-end gap-3">
                    <Button
                      variant="ghost"
                      onClick={() => setIsUpdateModalOpen(false)}
                      className="text-slate-500 hover:text-slate-800"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSubmitUpdate}
                      disabled={!updateData.sheetList || updateData.addedPercentage <= 0 || (scope.progress - (editingProgress?.progress_percentage || 0) + (updateData.addedPercentage || 0)) > 100 || isSubmittingUpdate}
                      className="bg-slate-600 hover:bg-slate-700 text-white px-10 h-12 rounded-xl font-bold shadow-lg shadow-slate-100"
                    >
                      {isSubmittingUpdate ? (
                        <span className="flex items-center gap-2">
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white inline-block" />
                          Submitting...
                        </span>
                      ) : editingProgress ? "Update Progress" : "Submit Update"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default ScopeDetailpage
