"use client"

import React, { useState, useMemo, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { PermissionGate } from "@/components/auth/PermissionGate"
import { fetchScopeById, fetchTechnicalUpdates, fetchActivityClaims, updateActivityClaimStatus, submitProgressUpdate, fetchSubtaskProgressUpdates } from "@/store/slices/scopeSlice"
import { fetchProjectDetail, updateProgressUpdate, deleteProgressUpdate } from "@/store/slices/projectSlice"
import { fetchSubscopeById, addSubscopeAssignees, removeSubscopeAssignees, fetchSubscopeSheets, deleteSubscopeSheet, updateSubscopeSheetStatus, fetchSubscopeSheetStatuses, addSubscopeSheetAssignees, removeSubscopeSheetAssignees } from "@/store/slices/subscopeSlice"
import CreateSheetModal from "@/components/scope/CreateSheetModal"
import EditSheetModal from "@/components/scope/EditSheetModal"
import ImportSheetModal from "@/components/scope/ImportSheetModal"
import { toast } from "sonner"
import {
  Calendar,
  Target,
  Plus,
  UserPlus,
  Trash2,
  Layers,
  Clock,
  CheckCircle2,
  FileText,
  Check,
  Upload,
  ChevronDown,
  Search,
  BadgeCheck,
  AlertCircle,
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  IconDotsVertical,
  IconPencil,
  IconTrash,
  IconChevronsLeft,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsRight,
} from "@tabler/icons-react"
const formatSheetDate = (date: string | null | undefined) => {
  if (!date) return "N/A"
  const d = date.split("T")[0]
  if (d === "0001-01-01") return "N/A"
  return d
}


export default function SubscopeDetailPage() {
  const { projectId, scopeId, subscopeId } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const [activeTab, setActiveTab] = useState("Pending")

  const { selectedSubscope: currentSubscope, sheets, subscopeSheetStatuses } = useAppSelector((state) => state.subscope)
  const { selectedScope, technicalUpdates, technicalUpdatesLoading, technicalUpdatesMeta, activityClaims, activityClaimsLoading, activityClaimsMeta, progressUpdates, progressUpdatesLoading, progressUpdatesMeta } = useAppSelector(
    (state) => state.scope
  )
  const { project } = useAppSelector((state) => state.project)
  const PAGE_LIMIT = 5
  const [progressPage, setProgressPage] = useState(1)
  const [progressLimit, setProgressLimit] = useState(10)
  const [updatesPage, setUpdatesPage] = useState(1)
  const [claimsPage, setClaimsPage] = useState(1)

  const subscopeType = (currentSubscope?.subtask_type as string) ?? ""
  const is2D = subscopeType === "2d_model"
  const isCustom = subscopeType === "custom"

  // ── Dynamic Assignees ──────────────────────────────────────────────────
  const subscopeAssignees = useMemo(() => (currentSubscope?.assignees || []), [currentSubscope])
  const [empList, setEmpList] = useState<any[]>([])
  const [empSearch, setEmpSearch] = useState("")
  const [addingEmpId, setAddingEmpId] = useState<number | null>(null)
  const [removingAssigneeId, setRemovingAssigneeId] = useState<number | null>(null)
  const [confirmRemoveId, setConfirmRemoveId] = useState<number | null>(null)
  const [addMemberOpen, setAddMemberOpen] = useState(false)
  const [selectedSheet, setSelectedSheet] = useState<any>(null)

  // ── On mount fetches ─────────────────────────────────────────────────────
  useEffect(() => {
    if (scopeId && subscopeId) dispatch(fetchSubscopeById({ scopeId, subscopeId }))
  }, [scopeId, subscopeId, dispatch])

  useEffect(() => {
    if (projectId && scopeId) dispatch(fetchScopeById({ projectId, scopeId }))
  }, [projectId, scopeId, dispatch])

  useEffect(() => {
    if (projectId) dispatch(fetchProjectDetail({ id: projectId, silent: true }))
  }, [projectId, dispatch])

  useEffect(() => {
    if (subscopeId && subscopeType && (is2D || isCustom)) {
      dispatch(fetchSubscopeSheetStatuses({ subtaskId: subscopeId, scopeType: subscopeType }))
    }
  }, [subscopeId, subscopeType, is2D, isCustom, dispatch])

  useEffect(() => {
    if (subscopeId) {
      dispatch(fetchSubscopeSheets({ subtaskId: subscopeId, scopeType: subscopeType }))
    }
  }, [subscopeId, subscopeType, dispatch])

  useEffect(() => {
    const userId = localStorage.getItem("userId")
    if (userId && subscopeId) {
      dispatch(fetchTechnicalUpdates({ userId, subtaskId: subscopeId, page: updatesPage, limit: PAGE_LIMIT }))
    }
  }, [dispatch, subscopeId, updatesPage])

  useEffect(() => {
    setClaimsPage(1)
  }, [activeTab])

  useEffect(() => {
    const params: any = { page: claimsPage, limit: PAGE_LIMIT }
    if (activeTab !== "All") params.status = activeTab.toLowerCase()
    if (subscopeId) params.subtask_id = subscopeId
    dispatch(fetchActivityClaims(params))
  }, [dispatch, activeTab, subscopeId, claimsPage])

  useEffect(() => {
    if (subscopeId) {
      dispatch(fetchSubtaskProgressUpdates({ scopeId: scopeId!, subtaskId: subscopeId, page: progressPage, limit: progressLimit }))
    }
  }, [subscopeId, scopeId, dispatch, progressPage, progressLimit])

  useEffect(() => {
    if (selectedScope?.assignees) {
      setEmpList(selectedScope.assignees.map((a: any) => a.employee))
    }
  }, [selectedScope?.assignees])

  // ── Derived subscope data ────────────────────────────────────────────────
  const subscope = {
    title: (currentSubscope?.subtask_title as string) ?? "",
    subtask_type: subscopeType,
    status: (currentSubscope?.status as string) ?? "",
    startDate:
      currentSubscope?.start_date && !(currentSubscope.start_date as string).startsWith("0001-01-01")
        ? new Date(currentSubscope.start_date as string).toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" })
        : "N/A",
    deliveryDate:
      currentSubscope?.end_date && !(currentSubscope.end_date as string).startsWith("0001-01-01")
        ? new Date(currentSubscope.end_date as string).toLocaleDateString("en-AU", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
        : "N/A",
    description: (currentSubscope?.description as string) ?? "",
    custom_type_name: (currentSubscope?.custom_type_name as string) ?? "",
    allowedFund: (currentSubscope?.initial_fund as number) ?? 0,
    progress: (currentSubscope?.total_progress_percentage as number) ?? (currentSubscope?.progress as number) ?? 0,
    pmVisibility: (currentSubscope?.pm_visibility as number) ?? 0,
    visibleAmount: (currentSubscope?.visible_amount as number) ?? 0,
    variation: (currentSubscope?.variation as number) ?? 0,
  }

  // ── Sheets state ─────────────────────────────────────────────────────────
  const sheetDetails = sheets.length > 0
    ? sheets
    : (currentSubscope as any)?.model_2d?.sheet_details?.length > 0
      ? (currentSubscope as any).model_2d.sheet_details
      : (currentSubscope as any)?.model_custom?.sheet_details?.length > 0
        ? (currentSubscope as any).model_custom.sheet_details
        : []

  const [showFullDesc, setShowFullDesc] = useState(false)
  const [sheetDropdownId, setSheetDropdownId] = useState<string | number | null>(null)
  const [sheetDeleteId, setSheetDeleteId] = useState<string | number | null>(null)
  const [statusPopoverId, setStatusPopoverId] = useState<string | number | null>(null)
  const [updatingStatusId, setUpdatingStatusId] = useState<string | number | null>(null)
  const [optimisticStatuses, setOptimisticStatuses] = useState<Record<string | number, string>>({})
  const [optimisticAssignees, setOptimisticAssignees] = useState<Record<string | number, string>>({})
  const [updatingAssigneeId, setUpdatingAssigneeId] = useState<string | number | null>(null)
  const [sheetRemoveAssigneeId, setSheetRemoveAssigneeId] = useState<string | number | null>(null)
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false)
  const [isImportSheetOpen, setIsImportSheetOpen] = useState(false)
  const [editingSheet, setEditingSheet] = useState<any>(null)

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
  const allSheets = sheetDetails ?? []
  const pageCount = Math.max(1, Math.ceil(allSheets.length / pagination.pageSize))
  const paginatedSheets = allSheets.slice(
    pagination.pageIndex * pagination.pageSize,
    (pagination.pageIndex + 1) * pagination.pageSize
  )

  // ── New Assignee Data ────────────────────────────────────────────────────

  // Claims are now handled by activityClaims from the store
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)
  const [isSubmittingUpdate, setIsSubmittingUpdate] = useState(false)
  const [updateData, setUpdateData] = useState({ sheetList: "", addedPercentage: 0 })
  const [editingProgress, setEditingProgress] = useState<any>(null)

  const totalClaimed = useMemo(() => progressUpdates.reduce((sum, c) => sum + (c.claim_amount ?? c.amount ?? 0), 0), [progressUpdates])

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

  const availableToClaim = subscope.allowedFund - totalClaimed

  const previewCalculatedAmount = useMemo(() => {
    if (updateData.addedPercentage <= 0) return 0
    return (updateData.addedPercentage / 100) * subscope.allowedFund
  }, [updateData.addedPercentage, subscope.allowedFund])

  const projectedTotalProgress = subscope.progress + (updateData.addedPercentage || 0)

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
          subtaskId: subscopeId!,
          progress: updateData.addedPercentage,
          notes: updateData.sheetList,
        })).unwrap()
        toast.success("Progress update submitted successfully")
      }
      setUpdateData({ sheetList: "", addedPercentage: 0 })
      setEditingProgress(null)
      setIsUpdateModalOpen(false)
      dispatch(fetchSubscopeById({ scopeId: scopeId!, subscopeId: subscopeId! }))
      dispatch(fetchSubtaskProgressUpdates({ scopeId: scopeId!, subtaskId: subscopeId!, page: progressPage, limit: progressLimit }))
    } catch (err: any) {
      toast.error(err || "Failed to process progress update")
    } finally {
      setIsSubmittingUpdate(false)
    }
  }

  const handleDeleteProgress = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this progress update? This will revert the subtask progress percentage.")) return

    try {
      await dispatch(deleteProgressUpdate(id)).unwrap()
      toast.success("Progress update deleted")
      dispatch(fetchSubscopeById({ scopeId: scopeId!, subscopeId: subscopeId! }))
      dispatch(fetchSubtaskProgressUpdates({ scopeId: scopeId!, subtaskId: subscopeId!, page: progressPage, limit: progressLimit }))
    } catch (err: any) {
      toast.error(err || "Failed to delete progress update")
    }
  }

  // ── Sheet handlers ────────────────────────────────────────────────────────
  const handleAssigneeChange = async (
    sheetId: string | number,
    prevAssigneeId: string,
    newAssigneeId: string
  ) => {
    if (prevAssigneeId === newAssigneeId) return;
    setOptimisticAssignees((prev) => ({ ...prev, [sheetId]: newAssigneeId }));
    setUpdatingAssigneeId(sheetId);
    try {
      if (prevAssigneeId && prevAssigneeId !== "unassigned") {
        await dispatch(removeSubscopeSheetAssignees({
          subtaskId: subscopeId!,
          sheetId,
          scopeType: subscopeType,
          employee_ids: [Number(prevAssigneeId)],
        })).unwrap();
      }
      if (newAssigneeId !== "unassigned") {
        await dispatch(addSubscopeSheetAssignees({
          subtaskId: subscopeId!,
          sheetId,
          scopeType: subscopeType,
          employee_ids: [Number(newAssigneeId)],
        })).unwrap();
      }
      await dispatch(fetchSubscopeSheets({ subtaskId: subscopeId!, scopeType: subscopeType }));
    } catch (err: any) {
      setOptimisticAssignees((prev) => ({ ...prev, [sheetId]: prevAssigneeId }));
      toast.error(err || "Failed to update assignee");
    } finally {
      setUpdatingAssigneeId(null);
    }
  };

  const handleStatusChange = async (
    sheetId: string | number,
    prevStatus: string | undefined,
    newStatus: string
  ) => {
    if (prevStatus === newStatus) { setStatusPopoverId(null); return }
    setOptimisticStatuses((prev) => ({ ...prev, [sheetId]: newStatus }))
    setStatusPopoverId(null)
    setUpdatingStatusId(sheetId)
    try {
      await dispatch(
        updateSubscopeSheetStatus({
          subtaskId: subscopeId!,
          sheetId,
          scopeType: subscopeType,
          status: newStatus,
        })
      ).unwrap()
      await dispatch(fetchSubscopeSheets({ subtaskId: subscopeId!, scopeType: subscopeType }))
    } catch (err: any) {
      setOptimisticStatuses((prev) => ({ ...prev, [sheetId]: prevStatus ?? "" }))
      toast.error(err || "Failed to update status")
    } finally {
      setUpdatingStatusId(null)
    }
  }

  // ── Assignee handlers ────────────────────────────────────────────────────
  const handleRemoveAssignee = async (sa: any, e: React.MouseEvent) => {
    e.stopPropagation()
    if (removingAssigneeId !== null) return
    setRemovingAssigneeId(sa.employee_id)
    try {
      await dispatch(
        removeSubscopeAssignees({ scopeId: scopeId!, subtaskId: subscopeId!, employee_ids: [sa.employee_id] })
      ).unwrap()
      toast.success("Assignee removed successfully")
      await dispatch(fetchSubscopeById({ scopeId: scopeId!, subscopeId: subscopeId! }))
    } catch (err: any) {
      toast.error(err || "Failed to remove assignee")
    } finally {
      setRemovingAssigneeId(null)
    }
  }

  if (!currentSubscope) {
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
                  <BreadcrumbLink onClick={() => navigate(`/project/${projectId}/scope/${scopeId}`)} className="cursor-pointer text-sm text-muted-foreground hover:text-primary transition-colors">
                    {(selectedScope?.scope_title as string) || "Scope"}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-sm font-semibold text-foreground">
                    {subscope.title || "Subscope"}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <main className="flex-1 min-h-0 overflow-y-auto p-6 max-w-400 mx-auto w-full">
          <div className="space-y-12 pb-20">

            {/* ── SUBSCOPE HEADER ─────────────────────────────────────────────── */}
            <section className="border-b border-slate-200 pb-8">
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="rounded-md bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-700 border border-teal-100">
                      {subscope.custom_type_name || subscope.subtask_type || "—"}
                    </span>
                    {subscope.status && (
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 border border-slate-200">
                        {subscope.status}
                      </span>
                    )}
                    {projectId && scopeId && subscopeId && (
                      <PermissionGate module="Subscope_Management" permissionKey="can_change_subscope">
                        <button
                          onClick={() => navigate(`/project/${projectId}/scope/${scopeId}/subscope/${subscopeId}/edit`)}
                          className="flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 text-[10px] font-bold transition-colors shadow-sm"
                        >
                          <IconPencil className="h-3 w-3" />
                          Edit
                        </button>
                      </PermissionGate>
                    )}
                  </div>
                  {selectedScope && (
                    <p className="mt-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
                      {(selectedScope.scope_title as string) ?? ""}
                    </p>
                  )}
                  <h2 className="text-2xl font-bold mt-1 tracking-tight text-slate-900 leading-tight">
                    {subscope.title || "—"}
                  </h2>
                  <div className="mt-3 flex items-center gap-6 text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 opacity-70" />
                      <span>Started: <b className="text-slate-700">{subscope.startDate}</b></span>
                    </div>
                    <div className="h-4 w-px bg-slate-200" />
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 opacity-70" />
                      <span>Due: <b className="text-slate-700">{subscope.deliveryDate}</b></span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-10 pr-4">
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Allowed Fund</p>
                    <p className="text-xl font-bold text-slate-900">${subscope.allowedFund.toLocaleString()}</p>
                  </div>
                  <div className="h-10 w-px bg-slate-200 self-center" />
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Available</p>
                    <p className="text-xl font-bold text-teal-600">${availableToClaim.toLocaleString()}</p>
                  </div>
                  <div className="h-10 w-px bg-slate-200 self-center" />
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">PM Visibility</p>
                    <p className="text-xl font-bold text-slate-700">{subscope.pmVisibility}%</p>
                  </div>
                </div>
              </div>
              {subscope.description && (
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <p
                    className="text-sm leading-relaxed text-slate-600"
                    style={{
                      display: "-webkit-box",
                      WebkitBoxOrient: "vertical",
                      WebkitLineClamp: showFullDesc ? "unset" : 3,
                      overflow: "hidden",
                    }}
                  >
                    {subscope.description}
                  </p>
                  <button
                    onClick={() => setShowFullDesc(!showFullDesc)}
                    className="mt-2 text-[11px] font-black uppercase tracking-widest text-teal-700 cursor-pointer"
                  >
                    {showFullDesc ? "Read less" : "Read full brief"}
                  </button>
                </div>
              )}
              <div className="mt-6 space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] font-black uppercase text-slate-400">Subscope Progress</span>
                  <span className="text-sm font-bold text-teal-700">{subscope.progress}%</span>
                </div>
                <Progress value={subscope.progress} className="h-1.5" />
              </div>
            </section>

            {/* ── ASSIGNEES ───────────────────────────────────────────────────── */}
            <section className="px-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-base font-bold text-slate-900">Assignees</h3>
                  {subscopeAssignees.length > 0 && (
                    <span className="inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
                      {subscopeAssignees.length}
                    </span>
                  )}
                </div>
                <Popover open={addMemberOpen} onOpenChange={(open) => {
                  setAddMemberOpen(open)
                  if (open) {
                    const scopeMembers = selectedScope?.assignees?.map((sa: any) => sa.employee) || []
                    setEmpList(scopeMembers)
                    setEmpSearch("")
                  }
                }}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8 text-xs font-bold border-slate-200 text-slate-600 gap-1.5 hover:bg-slate-50">
                      <Plus className="h-3.5 w-3.5" /> Add Member
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent side="bottom" align="end" className="w-72 p-0 shadow-2xl border-slate-100 rounded-xl overflow-hidden">
                    <div className="px-3 py-2.5 border-b border-slate-100 bg-slate-50/60">
                      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Add from scope team</p>
                    </div>
                    <div className="p-2 border-b border-slate-100">
                      <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
                        <Input
                          className="pl-8 h-8 text-xs border-slate-200 focus-visible:ring-1 focus-visible:ring-primary/20"
                          placeholder="Search by name or ID..."
                          value={empSearch}
                          onChange={(e) => setEmpSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="max-h-56 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent py-1">
                      {empList.filter((e) =>
                        !subscopeAssignees.some((sa: any) => sa.employee_id === e.id) &&
                        (empSearch.trim() === "" || e.name?.toLowerCase().includes(empSearch.toLowerCase()) || e.employeeNo?.toLowerCase().includes(empSearch.toLowerCase()))
                      ).length === 0 ? (
                        <p className="text-[11px] text-slate-400 text-center py-6">
                          {empList.length === 0 ? "No scope members available" : "All scope members assigned"}
                        </p>
                      ) : (
                        empList
                          .filter((e) =>
                            !subscopeAssignees.some((sa: any) => sa.employee_id === e.id) &&
                            (empSearch.trim() === "" || e.name?.toLowerCase().includes(empSearch.toLowerCase()) || e.employeeNo?.toLowerCase().includes(empSearch.toLowerCase()))
                          )
                          .map((emp) => (
                            <button
                              key={emp.id}
                              disabled={addingEmpId === emp.id}
                              onClick={async () => {
                                setAddingEmpId(emp.id)
                                try {
                                  await dispatch(addSubscopeAssignees({ scopeId: scopeId!, subtaskId: subscopeId!, employee_ids: [emp.id] })).unwrap()
                                  toast.success(`${emp.name} added`)
                                  await dispatch(fetchSubscopeById({ scopeId: scopeId!, subscopeId: subscopeId! }))
                                } catch (err: any) {
                                  toast.error(err || "Failed to add")
                                } finally {
                                  setAddingEmpId(null)
                                }
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 transition-colors text-left disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <Avatar className="h-7 w-7 border shrink-0">
                                <AvatarImage src={emp.profilePic || undefined} />
                                <AvatarFallback className="bg-primary/5 text-primary text-[8px] font-bold">
                                  {emp.name?.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <p className="text-[11px] font-bold text-slate-800 truncate">{emp.name}</p>
                                <p className="text-[9px] font-mono text-slate-400 uppercase tracking-tight">{emp.employeeNo || `EMP-${emp.id}`}</p>
                              </div>
                              {addingEmpId === emp.id
                                ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700 shrink-0" />
                                : <Plus className="h-3.5 w-3.5 text-slate-300 shrink-0" />}
                            </button>
                          ))
                      )}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              {subscopeAssignees.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 rounded-xl border border-dashed border-slate-200 bg-slate-50/30">
                  <UserPlus className="h-7 w-7 text-slate-300 mb-2" />
                  <p className="text-sm font-semibold text-slate-400">No assignees yet</p>
                  <p className="text-xs text-slate-400 mt-1">Click "Add Member" to assign team members from this scope.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden bg-white shadow-sm">
                  {subscopeAssignees.map((sa: any) => {
                    const isRemoving = removingAssigneeId === sa.employee_id
                    const initials = sa.employee.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
                    return (
                      <div key={sa.employee_id} className="flex items-center gap-4 px-4 py-3 hover:bg-slate-50/60 transition-colors group">
                        <Avatar className="h-8 w-8 border shadow-sm shrink-0">
                          <AvatarImage src={sa.employee.profilePic || undefined} />
                          <AvatarFallback className="bg-primary/5 text-primary text-[9px] font-bold">{initials}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-bold text-slate-900 truncate">{sa.employee.name}</p>
                            {sa.employee.roleId === 2 && <BadgeCheck className="h-3.5 w-3.5 text-teal-600 shrink-0" />}
                          </div>
                          <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider mt-0.5">{sa.employee.role || "Team Member"}</p>
                        </div>
                        <span className="font-mono text-[10px] text-slate-400 bg-slate-100/60 px-2 py-0.5 rounded hidden sm:block shrink-0">
                          {sa.employee.employeeNo || "—"}
                        </span>
                        <Popover
                          open={confirmRemoveId === sa.employee_id}
                          onOpenChange={(open) => setConfirmRemoveId(open ? sa.employee_id : null)}
                        >
                          <PopoverTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={isRemoving}
                              className="h-7 w-7 text-slate-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                              onClick={(e) => { e.stopPropagation(); setConfirmRemoveId(sa.employee_id) }}
                            >
                              {isRemoving
                                ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600 inline-block" />
                                : <Trash2 className="h-3.5 w-3.5" />}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent side="left" align="center" className="w-52 p-4 shadow-xl border-slate-100" onClick={(e) => e.stopPropagation()}>
                            <div className="space-y-3">
                              <div>
                                <p className="text-[11px] font-bold text-slate-900">Remove {sa.employee.name}?</p>
                                <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">They will lose access to this subscope.</p>
                              </div>
                              <div className="flex items-center gap-2 justify-end">
                                <Button variant="outline" size="sm" className="h-7 text-[10px] font-bold px-3 border-slate-200" onClick={() => setConfirmRemoveId(null)}>Cancel</Button>
                                <Button variant="destructive" size="sm" className="h-7 text-[10px] font-bold px-3 bg-[#ea9697]! shadow-sm text-white"
                                  onClick={(e) => { handleRemoveAssignee(sa, e); setConfirmRemoveId(null) }}>Remove</Button>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>

            {/* ── SHEETS BREAKDOWN ─────────────────────────────────────────────── */}
            {(is2D || isCustom) && (
              <section className="px-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Sheets Breakdown</h3>
                    <p className="text-xs text-slate-500">
                      {allSheets.length} sheets · Total value:{" "}
                      <b className="text-slate-700">
                        ${allSheets.reduce((s: number, d: any) => s + (d.price ?? 0), 0).toLocaleString()}
                      </b>
                    </p>
                  </div>
                  <PermissionGate module="Subscope_Management" permissionKey="can_change_subscope">
                    <div className="flex items-center gap-2">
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
                    </div>
                  </PermissionGate>
                </div>

                <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white shadow-sm">
                  <Table className="min-w-[1100px]">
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
                          <TableCell colSpan={12} className="h-24 text-center text-muted-foreground text-sm">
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
                                    {subscopeSheetStatuses.length === 0 ? (
                                      <p className="text-[11px] text-slate-400 px-3 py-2">No statuses available</p>
                                    ) : (
                                      subscopeSheetStatuses.map((opt) => {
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
                                const displayAssignee = optimisticAssignees[sheet.id ?? idx] !== undefined
                                  ? optimisticAssignees[sheet.id ?? idx]
                                  : (sheet.assignee_id ? String(sheet.assignee_id) : "unassigned")
                                const isUpdatingAssignee = updatingAssigneeId === (sheet.id ?? idx)

                                if (displayAssignee !== "unassigned" && displayAssignee !== null) {
                                  const assignedUser = subscopeAssignees.find((sa: any) => String(sa.employee_id) === String(displayAssignee))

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
                                      {subscopeAssignees.map((sa: any) => (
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
                                                await dispatch(
                                                  deleteSubscopeSheet({
                                                    subtaskId: subscopeId!,
                                                    sheetId: sheet.id,
                                                    scopeType: subscopeType,
                                                  })
                                                ).unwrap()
                                                toast.success("Sheet deleted successfully.")
                                                dispatch(fetchSubscopeSheets({ subtaskId: subscopeId!, scopeType: subscopeType }))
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

                {/* Sheet pagination */}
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
                      <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => setPagination((p) => ({ ...p, pageIndex: 0 }))} disabled={pagination.pageIndex === 0}>
                        <IconChevronsLeft className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => setPagination((p) => ({ ...p, pageIndex: p.pageIndex - 1 }))} disabled={pagination.pageIndex === 0}>
                        <IconChevronLeft className="h-3.5 w-3.5" />
                      </Button>
                      <div className="px-3 text-[11px] font-bold text-muted-foreground">
                        {pagination.pageIndex + 1} / {pageCount}
                      </div>
                      <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => setPagination((p) => ({ ...p, pageIndex: p.pageIndex + 1 }))} disabled={pagination.pageIndex >= pageCount - 1}>
                        <IconChevronRight className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => setPagination((p) => ({ ...p, pageIndex: pageCount - 1 }))} disabled={pagination.pageIndex >= pageCount - 1}>
                        <IconChevronsRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* ── PROGRESS HISTORY & INVOICES ──────────────────────────────────── */}
            <section className="px-4 space-y-4">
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
                        <TableHead className="text-[10px] font-black uppercase text-slate-400 w-35 text-center">Status</TableHead>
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
                        const totalPct = claim.total_progress ?? claim.totalProgressSnapshot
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
                                <span className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-100 px-2 py-1 rounded">
                                  +{addedPct}%
                                </span>
                                {totalPct != null && (
                                  <span className="text-[10px] text-slate-400">(Total: {totalPct}%)</span>
                                )}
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

            {/* ── STAFF TECHNICAL UPDATES ──────────────────────────────────────── */}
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
                    {!technicalUpdatesLoading && technicalUpdates.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={3} className="h-24 text-center text-muted-foreground text-sm">
                          No technical updates found.
                        </TableCell>
                      </TableRow>
                    )}
                    {technicalUpdates.map((update, idx) => (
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
                          <p className="text-xs text-slate-600 leading-relaxed font-medium py-2">{update.update_description}</p>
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

            {/* ── STAFF ACTIVITY CLAIMS ────────────────────────────────────────── */}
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


            {/* ── MODALS ───────────────────────────────────────────────────────── */}

            {/* SHEET DETAIL DIALOG */}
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
                      const sid = selectedSheet?.id
                      const currentAssigneeId = sid && optimisticAssignees[sid] !== undefined
                        ? optimisticAssignees[sid]
                        : (selectedSheet?.assignee_id ? String(selectedSheet.assignee_id) : "unassigned")
                      const assignedUser = currentAssigneeId !== "unassigned" && currentAssigneeId !== null
                        ? subscopeAssignees.find((sa: any) => String(sa.employee_id) === String(currentAssigneeId))
                        : null
                      if (!assignedUser) return <p className="text-sm font-medium text-slate-500">Unassigned</p>
                      const initials = (assignedUser as any).employee.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
                      return (
                        <div className="flex items-center gap-3 mt-1">
                          <Avatar className="h-8 w-8 border shadow-sm">
                            <AvatarImage src={(assignedUser as any).employee.profilePic || undefined} />
                            <AvatarFallback className="bg-primary/5 text-primary text-[10px] font-bold">{initials}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-bold text-slate-900 leading-none">{(assignedUser as any).employee.name}</p>
                            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mt-1">{(assignedUser as any).employee.role || "Team Member"}</p>
                          </div>
                        </div>
                      )
                    })()}
                  </div>
                  <div className="col-span-3 space-y-1">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Drawing Description</p>
                    <p className="text-sm font-medium text-slate-900 leading-relaxed">{selectedSheet?.drawing_description || "N/A"}</p>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Add Progress Update */}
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

                      <div className="space-y-3">
                        <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                          Added Progress (%)
                        </Label>
                        <div className="relative">
                          <Input
                            type="number"
                            min={1}
                            max={100 - subscope.progress}
                            className="h-14 text-2xl font-medium border-slate-200 focus:ring-teal-500 focus:border-teal-500 rounded-xl"
                            placeholder="0"
                            value={updateData.addedPercentage || ""}
                            onChange={(e) => setUpdateData({ ...updateData, addedPercentage: parseFloat(e.target.value) || 0 })}
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 text-xl">%</span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Current subtask status is <b>{Number((subscope.progress - (editingProgress?.progress_percentage || 0)).toFixed(1))}%</b>
                        </p>
                      </div>

                      <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                         <div className="flex justify-between items-center">
                           <span className="text-sm text-slate-500">New Total Progress</span>
                           <span className="text-sm font-bold text-slate-900">{Number((subscope.progress - (editingProgress?.progress_percentage || 0) + (updateData.addedPercentage || 0)).toFixed(1))}%</span>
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
                          The claim amount is automatically calculated as {updateData.addedPercentage || 0}% of the total budget (${subscope.allowedFund.toLocaleString()}).
                        </p>
                      </div>

                      {projectedTotalProgress > 100 && (
                        <p className="text-[11px] text-red-500 font-bold">Total progress cannot exceed 100%.</p>
                      )}
                    </div>

                    {/* RIGHT COLUMN: Data Entry (7/12) */}
                    <div className="md:col-span-7 space-y-3">
                      <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                        Completed Sheets & Work Notes
                      </Label>
                      <Textarea
                        placeholder={"Enter sheet numbers or work descriptions here...\nExample:\n- S-101 to S-105 submitted\n- Zone A columns finalised"}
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
                       disabled={!updateData.sheetList || updateData.addedPercentage <= 0 || (subscope.progress - (editingProgress?.progress_percentage || 0) + (updateData.addedPercentage || 0)) > 100 || isSubmittingUpdate}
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

        {/* Sheet modals */}
        {(is2D || isCustom) && (
          <>
            <CreateSheetModal
              open={isCreateSheetOpen}
              onOpenChange={setIsCreateSheetOpen}
              projectId={projectId!}
              scopeId={subscopeId!}
              scopeType={subscopeType}
              context="subscope"
            />
            <ImportSheetModal
              open={isImportSheetOpen}
              onOpenChange={setIsImportSheetOpen}
              projectId={projectId!}
              scopeId={subscopeId!}
              scopeType={subscopeType}
              context="subscope"
            />
            {editingSheet && (
              <EditSheetModal
                sheet={editingSheet}
                onClose={() => setEditingSheet(null)}
                projectId={projectId!}
                scopeId={subscopeId!}
                scopeType={subscopeType}
                context="subscope"
              />
            )}
          </>
        )}

      </SidebarInset>
    </SidebarProvider>
  )
}

