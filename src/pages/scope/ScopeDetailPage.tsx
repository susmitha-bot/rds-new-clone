"use client"

import React, { useState, useMemo, useEffect } from "react"
import { useParams } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchScopeById, fetchSheets, deleteSheet, fetchSheetStatuses, updateSheetStatus, createTechnicalUpdate, fetchTechnicalUpdates, deleteTechnicalUpdate, updateTechnicalUpdate, fetchActivityClaims, createActivityClaim, deleteActivityClaim, updateActivityClaim, updateActivityClaimStatus, type TechnicalUpdate, type ActivityClaim } from "@/store/slices/scopeSlice"
import CreateSheetModal from "@/components/scope/CreateSheetModal"
import EditSheetModal from "@/components/scope/EditSheetModal"
import ImportSheetModal from "@/components/scope/ImportSheetModal"
import { toast } from "sonner"
import {
  Calendar,
  Target,
  Plus,
  UserPlus,
  BadgeCheck,
  Trash2,
  Activity,
  Briefcase,
  Layers,
  Clock,
  CheckCircle2,
  FileText,
  AlertCircle,
  MoreVertical,
  Check,
  X,
  Upload,
  ChevronDown,
} from "lucide-react"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { ScrollArea } from "@/components/ui/scroll-area"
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

// Mock data for avatars
const avatarImgs: Record<string, string> = {
  "MV": "https://i.pravatar.cc/150?u=a042581f4e29026704d",
  "SC": "https://i.pravatar.cc/150?u=a042581f4e29026704e",
  "AT": "https://i.pravatar.cc/150?u=a042581f4e29026704f",
  "AN": "https://i.pravatar.cc/150?u=a042581f4e29026704g",
  "JD": "https://i.pravatar.cc/150?u=a042581f4e29026704h",
  "RK": "https://i.pravatar.cc/150?u=a042581f4e29026704i",
}

// Pool of users available to assign
const availableUsers = [
  { id: 101, name: "John Doe", code: "RDS0200", defaultRole: "BIM Coordinator", avatar: "JD" },
  { id: 102, name: "Rahul Kumar", code: "RDS0201", defaultRole: "Junior Modeler", avatar: "RK" },
]

const ScopeDetailpage = () => {
  const { projectId, scopeId } = useParams()
  const dispatch = useAppDispatch()
  const { selectedScope, scopeDetailLoading, sheets, sheetStatuses, technicalUpdates, technicalUpdatesLoading, activityClaims, activityClaimsLoading } = useAppSelector((state) => state.scope)

  const [activeTab, setActiveTab] = useState("Pending")

  useEffect(() => {
    if (projectId && scopeId) {
      dispatch(fetchScopeById({ projectId, scopeId }))
    }
  }, [projectId, scopeId, dispatch])

  useEffect(() => {
    if (projectId) {
      dispatch(fetchSheetStatuses(projectId))
    }
  }, [projectId, dispatch])

  useEffect(() => {
    if (projectId && scopeId && selectedScope?.scope_type) {
      dispatch(fetchSheets({ projectId, scopeId, scopeType: selectedScope.scope_type as string }))
    }
  }, [projectId, scopeId, selectedScope?.scope_type, dispatch])

  useEffect(() => {
    const userId = localStorage.getItem("userId")
    if (userId) {
      dispatch(fetchTechnicalUpdates({ employeeId: 1 }))
    }
  }, [dispatch])

  useEffect(() => {
    const params = activeTab !== "All" ? { status: activeTab.toLowerCase() } : {}
    dispatch(fetchActivityClaims(params))
  }, [dispatch, activeTab])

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
    progress: (selectedScope?.progress as number) ?? 0,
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

  // Modal States
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<any>(null)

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

  // Assignees State
  const [assignees, setAssignees] = useState([
    {
      id: 1,
      name: "Michael Vance",
      id_code: "RDS0141",
      role: "Team Lead",
      isFreelancer: false,
      avatar: "MV",
      personalProgress: 35,
      hourlyRate: 85,
      hoursSpent: 120,
      contribution: "Overall coordination, structural logic validation, and final model QA/QC.",
      updates: [
        { date: "2025-06-28", action: "Approved waterproofing coordination set." },
        { date: "2025-06-15", action: "Validated initial pile cap layout." },
      ]
    },
    {
      id: 2,
      name: "Sarah Chen",
      id_code: "RDS0155",
      role: "BIM Modeler",
      avatar: "SC",
      isFreelancer: true,
      personalProgress: 25,
      hourlyRate: 55,
      hoursSpent: 240,
      contribution: "Detailed modeling of pile caps, grade beams, and diaphragm walls.",
      updates: [
        { date: "2025-06-25", action: "Completed modeling of diaphragm walls." },
      ]
    },
  ])

  // New Assignee Form State
  const [newAssigneeData, setNewAssigneeData] = useState({
    userId: "",
    role: "",
    hourlyRate: ""
  })

  // Claims State
  // --- REPLACE YOUR OLD CLAIMS STATE WITH THIS ---

  // Technical Update Modal State
  const [isTechUpdateModalOpen, setIsTechUpdateModalOpen] = useState(false)
  const [techUpdateData, setTechUpdateData] = useState({ date: "", update_description: "" })
  const [isTechUpdateSubmitting, setIsTechUpdateSubmitting] = useState(false)

  // Technical Update Actions State
  const [techUpdateDropdownId, setTechUpdateDropdownId] = useState<string | number | null>(null)
  const [techUpdateDeleteId, setTechUpdateDeleteId] = useState<string | number | null>(null)
  const [editingTechUpdate, setEditingTechUpdate] = useState<TechnicalUpdate | null>(null)
  const [editTechUpdateData, setEditTechUpdateData] = useState({ date: "", update_description: "" })
  const [isEditTechUpdateSubmitting, setIsEditTechUpdateSubmitting] = useState(false)

  const handleSubmitTechUpdate = async () => {
    if (!techUpdateData.date || !techUpdateData.update_description.trim()) return
    setIsTechUpdateSubmitting(true)
    try {
      
      await dispatch(createTechnicalUpdate({
        payload: {
          date: new Date(techUpdateData.date).toISOString(),
          update_description: techUpdateData.update_description.trim(),
        },
      })).unwrap()
      await  dispatch(fetchTechnicalUpdates({ employeeId: 1 }))
      toast.success("Technical update submitted successfully.")
      setTechUpdateData({ date: "", update_description: "" })
      setIsTechUpdateModalOpen(false)
    } catch (err: any) {
      toast.error(err || "Failed to submit technical update.")
    } finally {
      setIsTechUpdateSubmitting(false)
    }
  }

  const handleDeleteTechUpdate = async (updateId: string | number) => {
  
    try {
      await dispatch(deleteTechnicalUpdate({ employeeId:1, updateId })).unwrap()
     await  dispatch(fetchTechnicalUpdates({ employeeId: 1 }))

      toast.success("Technical update deleted successfully.")
    } catch (err: any) {
      toast.error(err || "Failed to delete technical update.")
    } finally {
      setTechUpdateDeleteId(null)
      setTechUpdateDropdownId(null)
    }
  }

  const handleUpdateTechUpdate = async () => {
    if (!editingTechUpdate?.id || !editTechUpdateData.date || !editTechUpdateData.update_description.trim()) return
   
    setIsEditTechUpdateSubmitting(true)
    try {
      await dispatch(updateTechnicalUpdate({
        employeeId: 1,
        updateId: editingTechUpdate.id,
        payload: {
          date: new Date(editTechUpdateData.date).toISOString(),
          update_description: editTechUpdateData.update_description.trim(),
        },
      })).unwrap()
      toast.success("Technical update saved successfully.")
      dispatch(fetchTechnicalUpdates({ employeeId: 1 }))
      setEditingTechUpdate(null)
    } catch (err: any) {
      toast.error(err || "Failed to update technical update.")
    } finally {
      setIsEditTechUpdateSubmitting(false)
    }
  }

  // 1. New Modal State
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)

  // 2. New Data for the Update Form
  const [updateData, setUpdateData] = useState({
    sheetList: "",
    addedPercentage: 0
  })

  // 3. Updated Claims History (Includes Invoice Status & Progress)
  const [claims, setClaims] = useState([
    {
      id: 1,
      date: "2025-05-10",
      description: "Concept Design & Site Analysis",
      invoiceId: "INV-25-000",
      amount: 12000,
      status: "Invoice Cleared", // Added this status
      addedProgress: 10,
      totalProgressSnapshot: 10
    },
    {
      id: 2,
      date: "2025-06-15",
      description: "Initial Pile Cap Layout (Sheets S-001 to S-005)",
      invoiceId: "INV-25-001",
      amount: 18000,
      status: "Invoiced",
      addedProgress: 15,
      totalProgressSnapshot: 25
    },
    {
      id: 3,
      date: "2025-06-25",
      description: "Grade Beams & Raft Foundation",
      invoiceId: null,
      amount: 30000,
      status: "Pending Finance",
      addedProgress: 25,
      totalProgressSnapshot: 50
    },
  ])

  // 4. New Calculations (Auto-calculate Amount based on %)
  const totalClaimed = useMemo(() => claims.reduce((sum, c) => sum + c.amount, 0), [claims])
  const availableToClaim = scope.allowedFund - totalClaimed

  const previewCalculatedAmount = useMemo(() => {
    if (updateData.addedPercentage <= 0) return 0;
    // Formula: (Added % / 100) * Total Budget
    return (updateData.addedPercentage / 100) * scope.allowedFund;
  }, [updateData.addedPercentage, scope.allowedFund]);

  const projectedTotalProgress = scope.progress + (updateData.addedPercentage || 0);

  // 5. New Submit Handler
  const handleSubmitUpdate = () => {
    if (!updateData.sheetList || updateData.addedPercentage <= 0) return
    if (projectedTotalProgress > 100) return

    const calculatedAmount = previewCalculatedAmount;

    // Add to history
    setClaims([...claims, {
      id: Date.now(),
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      description: updateData.sheetList,
      invoiceId: null, // Always null initially
      amount: calculatedAmount,
      status: "Pending Finance",
      addedProgress: updateData.addedPercentage,
      totalProgressSnapshot: projectedTotalProgress
    }])


    setUpdateData({ sheetList: "", addedPercentage: 0 })
    setIsUpdateModalOpen(false)
  }

  // Staff Content (Updates & Claims)
  const staffUpdates = technicalUpdates

  

  // Activity Claim Modal State
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false)
  const [claimData, setClaimData] = useState({ date: "", type: "", hours: "", description: "" })
  const [isClaimSubmitting, setIsClaimSubmitting] = useState(false)

  // Activity Claim Actions State
  const [claimDropdownId, setClaimDropdownId] = useState<string | number | null>(null)
  const [claimDeleteId, setClaimDeleteId] = useState<string | number | null>(null)
  const [editingClaim, setEditingClaim] = useState<ActivityClaim | null>(null)
  const [editClaimData, setEditClaimData] = useState({ date: "", type: "", hours: "", description: "" })
  const [isEditClaimSubmitting, setIsEditClaimSubmitting] = useState(false)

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

  const handleSubmitClaim = async () => {
    if (!claimData.date || !claimData.type || !claimData.hours || !claimData.description.trim()) return
    setIsClaimSubmitting(true)
    try {
      await dispatch(createActivityClaim({
        date: new Date(claimData.date).toISOString(),
        type: claimData.type,
        hours: parseFloat(claimData.hours),
        description: claimData.description.trim(),
      })).unwrap()
      toast.success("Activity claim submitted successfully.")
       const params = activeTab !== "All" ? { status: activeTab.toLowerCase() } : {}
      dispatch(fetchActivityClaims(params))
      setClaimData({ date: "", type: "", hours: "", description: "" })
      setIsClaimModalOpen(false)
    } catch (err: any) {
      toast.error(err || "Failed to submit activity claim.")
    } finally {
      setIsClaimSubmitting(false)
    }
  }

  const handleDeleteClaim = async (claimId: string | number) => {
    try {
      await dispatch(deleteActivityClaim(claimId)).unwrap()
      toast.success("Activity claim deleted successfully.")
    } catch (err: any) {
      toast.error(err || "Failed to delete activity claim.")
    } finally {
      setClaimDeleteId(null)
      setClaimDropdownId(null)
    }
  }

  const handleUpdateClaim = async () => {
    if (!editingClaim?.id || !editClaimData.date || !editClaimData.type || !editClaimData.hours || !editClaimData.description.trim()) return
    setIsEditClaimSubmitting(true)
    try {
      await dispatch(updateActivityClaim({
        claimId: editingClaim.id,
        payload: {
          date: new Date(editClaimData.date).toISOString(),
          type: editClaimData.type,
          hours: parseFloat(editClaimData.hours),
          description: editClaimData.description.trim(),
        },
      })).unwrap()
      toast.success("Activity claim updated successfully.")
      dispatch(fetchActivityClaims())
      setEditingClaim(null)
    } catch (err: any) {
      toast.error(err || "Failed to update activity claim.")
    } finally {
      setIsEditClaimSubmitting(false)
    }
  }

  const handleRemoveAssignee = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setAssignees(assignees.filter(user => user.id !== id));
  }

  const handleAddAssignee = () => {
    if (!newAssigneeData.userId || !newAssigneeData.role) return;

    const userObj = availableUsers.find(u => u.id.toString() === newAssigneeData.userId);
    if (!userObj) return;

    const newAssignee = {
      id: Date.now(),
      name: userObj.name,
      id_code: userObj.code,
      role: newAssigneeData.role, // Custom role from input
      avatar: userObj.avatar,
      isFreelancer: false, // Default to false, can be extended
      personalProgress: 0,
      hourlyRate: parseFloat(newAssigneeData.hourlyRate),
      hoursSpent: 0,
      contribution: "Newly assigned to project.",
      updates: [{ date: new Date().toLocaleDateString(), action: "Assigned to scope." }]
    };

    setAssignees([...assignees, newAssignee]);
    setIsAddUserModalOpen(false);
    setNewAssigneeData({ userId: "", role: "", hourlyRate: "" });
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
            <h1 className="text-base font-semibold">Scope Details</h1>
          </div>
        </header>

        <main className="flex-1 min-h-0 overflow-y-auto p-6 max-w-400 mx-auto w-full">
          <div className="space-y-12 pb-20">

          {/* SCOPE HEADER */}
          <section className="border-b border-slate-200 pb-8">
            <div className="flex flex-col md:flex-row justify-between gap-6">
              <div className="flex-1">
                <span className="rounded-md bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-700 border border-teal-100">
                  {scope.category || "—"}
                </span>
                <h2 className="text-2xl font-bold mt-4 tracking-tight text-slate-900 leading-tight">{scope.title || "—"}</h2>
                <div className="mt-3 flex items-center gap-6 text-xs text-slate-500">
                  <div className="flex items-center gap-2"><Calendar className="h-4 w-4 opacity-70" /><span>Started: <b className="text-slate-700">{scope.startDate}</b></span></div>
                  <div className="h-4 w-px bg-slate-200" />
                  <div className="flex items-center gap-2"><Target className="h-4 w-4 opacity-70" /><span>Due: <b className="text-slate-700">{scope.deliveryDate}</b></span></div>
                </div>
              </div>
              <div className="flex items-center gap-10 pr-4">
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Allowed Fund</p>
                  <p className="text-xl font-bold text-slate-900">${scope.allowedFund.toLocaleString()}</p>
                </div>
                <div className="h-10 w-px bg-slate-200 self-center" />
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Available</p>
                  <p className="text-xl font-bold text-teal-600">${availableToClaim.toLocaleString()}</p>
                </div>
              </div>
            </div>
            {scope.description && (
              <div className="mt-6 pt-4 border-t border-slate-100">
                <p className="text-sm leading-relaxed text-slate-600" style={{ display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: showFullDesc ? "unset" : 3, overflow: "hidden" }}>{scope.description}</p>
                <button onClick={() => setShowFullDesc(!showFullDesc)} className="mt-2 text-[11px] font-black uppercase tracking-widest text-teal-700">
                  {showFullDesc ? "Read less" : "Read full brief"}
                </button>
              </div>
            )}
            <div className="mt-6 space-y-2">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-black uppercase text-slate-400">Scope Progress</span>
                <span className="text-sm font-bold text-teal-700">{scope.progress}%</span>
              </div>
              <Progress value={scope.progress} className="h-1.5" />
            </div>
          </section>

          {/* ASSIGNEES SECTION */}
          <section className="px-4 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Project Assignees</h3>
                <p className="text-xs text-slate-500">Team members active on this specific scope</p>
              </div>
              <Button onClick={() => setIsAddUserModalOpen(true)} variant="outline" className="border-slate-300 text-slate-700 font-bold text-xs uppercase tracking-wider h-9">
                <UserPlus className="h-3.5 w-3.5 mr-2" /> Assign Member
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assignees.map((user) => (
                <div
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className="group relative p-5 rounded-2xl border border-slate-200 bg-white hover:border-teal-500 hover:shadow-md transition-all cursor-pointer"
                >
                  {/* Top Row: Avatar & Info */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <Avatar className="h-14 w-14 border-2 border-white shadow-sm">
                          <AvatarImage src={avatarImgs[user.avatar]} />
                          <AvatarFallback className="bg-slate-100 text-slate-600 font-bold">{user.avatar}</AvatarFallback>
                        </Avatar>
                        {/* Freelancer Badge Icon */}
                        {user.isFreelancer && (
                          <div className="absolute -top-1 -right-1 bg-amber-100 text-amber-700 p-1 rounded-full border border-white" title="Freelancer">
                            <Briefcase className="h-3 w-3" />
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-bold text-slate-900 leading-none">{user.name}</p>
                          {user.role === "Team Lead" && <BadgeCheck className="h-4 w-4 text-teal-600" />}
                        </div>
                        <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mt-1.5">
                          {user.role}
                          {user.isFreelancer && <span className="ml-2 text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded text-[9px] border border-amber-100">EXT</span>}
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-full p-1 h-8 w-8"
                      onClick={(e) => handleRemoveAssignee(user.id, e)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Bottom Row: Stats Dashboard */}
                  <div className="mt-3 pt-4 border-t border-slate-50 grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Logged Time</p>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-sm font-bold text-slate-700">{user.hoursSpent}h</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Work Progress</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-teal-500 rounded-full"
                            style={{ width: `${user.personalProgress}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-teal-700">{user.personalProgress}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SHEETS BREAKDOWN */}
          <section className="px-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Sheets Breakdown</h3>
                  <p className="text-xs text-slate-500">
                    {(sheetDetails ?? []).length} sheets · Total value: <b className="text-slate-700">${(sheetDetails ?? []).reduce((s: number, d: any) => s + (d.price ?? 0), 0).toLocaleString()}</b>
                  </p>
                </div>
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
                                            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[11px] font-medium transition-colors w-full text-left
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

          {/* --- INVOICING & PROGRESS SECTION --- */}
          <section className="px-4 space-y-4  ">
            <div className="flex items-center justify-between border-t border-slate-100 pt-10">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Progress History & Invoices</h3>
                <p className="text-xs text-slate-500">Track incremental updates and sheet submissions</p>
              </div>
              <Button
                onClick={() => {
                  setUpdateData({ sheetList: "", addedPercentage: 0 });
                  setIsUpdateModalOpen(true);
                }}
                className="bg-slate-900 text-white font-bold text-xs uppercase tracking-wider h-9 shadow-lg shadow-slate-200 hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5 mr-2" /> Add Progress Update
              </Button>
            </div>

            <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow>
                    <TableHead className="text-[10px] font-black uppercase text-slate-400 w-30">Date</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-slate-400">Sheets / Description</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-slate-400 w-30">Added Progress</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-slate-400 w-37.5">Invoice ID</TableHead>
                    <TableHead className="text-[10px] font-black uppercase text-slate-400 w-35 text-right ">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {claims.map((claim) => (
                    <TableRow key={claim.id} className="hover:bg-slate-50/30">
                      <TableCell className="text-xs text-slate-500 font-medium whitespace-nowrap">
                        {claim.date
                          ? new Date(claim.date).toLocaleDateString("en-AU", { day: "2-digit", month: "short", year: "numeric" })
                          : "N/A"}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col justify-center">
                          <span className="text-xs text-slate-700 font-semibold line-clamp-1">{claim.description}</span>
                          {claim.description.toLowerCase().includes("sheet") && (
                            <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <Layers className="h-3 w-3" /> Sheets Submitted
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-teal-700 bg-teal-50 border border-teal-100 px-2 py-1 rounded">
                            +{claim.addedProgress}%
                          </span>
                          <span className="text-[10px] text-slate-400">
                            (Total: {claim.totalProgressSnapshot}%)
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {claim.invoiceId ? (
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                            <FileText className="h-3 w-3 text-slate-400" /> {claim.invoiceId}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic pl-1">--</span>
                        )}
                      </TableCell>
                      <TableCell className="flex justify-end">
                        {claim.status === "Invoice Cleared" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold uppercase text-teal-700 border border-teal-200">
                            <CheckCircle2 className="h-3 w-3 text-teal-600" /> Invoice Cleared
                          </span>
                        ) : claim.status === "Invoiced" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 border border-slate-200">
                            <FileText className="h-3 w-3 text-blue-600" /> Invoiced
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-700 border border-amber-100">
                            <Clock className="h-3 w-3" /> Pending Finance
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>

          {/* --- STAFF TECHNICAL UPDATES --- */}
          <section className="px-4 space-y-4 pt-10 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Staff Technical Updates</h3>
                <p className="text-xs text-slate-500">Detailed technical logs from the modeling team</p>
              </div>
              <Button
                onClick={() => {
                  setTechUpdateData({ date: "", update_description: "" })
                  setIsTechUpdateModalOpen(true)
                }}
                className="bg-slate-900 text-white font-bold text-xs uppercase tracking-wider h-9 shadow-lg shadow-slate-200 hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5 mr-2" /> Add Technical Update
              </Button>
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
                    <TableHead className="text-[10px] font-black uppercase text-slate-400 w-16 text-right sticky right-0 bg-slate-50">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!technicalUpdatesLoading && staffUpdates.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-muted-foreground text-sm">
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
                      <TableCell className="text-right sticky right-0 bg-white z-10">
                        <DropdownMenu
                          open={techUpdateDropdownId === (update.id ?? idx)}
                          onOpenChange={(open) => {
                            if (!open && techUpdateDeleteId === (update.id ?? idx)) return
                            setTechUpdateDropdownId(open ? (update.id ?? idx) : null)
                            if (!open) setTechUpdateDeleteId(null)
                          }}
                        >
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700"
                              onClick={() => setTechUpdateDropdownId(update.id ?? idx)}
                            >
                              <IconDotsVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-42">
                            <DropdownMenuItem
                              className="gap-2.5 text-xs font-medium text-foreground/80 cursor-pointer"
                              onClick={() => {
                                setEditingTechUpdate(update)
                                setEditTechUpdateData({
                                  date: update.date ? update.date.split("T")[0] : "",
                                  update_description: update.update_description,
                                })
                                setTechUpdateDropdownId(null)
                              }}
                            >
                              <IconPencil className="h-4 w-4 text-slate-500" />
                              Edit Update
                            </DropdownMenuItem>
                            <Popover
                              open={techUpdateDeleteId === (update.id ?? idx)}
                              onOpenChange={(open) => {
                                setTechUpdateDeleteId(open ? (update.id ?? idx) : null)
                                if (!open) setTechUpdateDropdownId(null)
                              }}
                            >
                              <PopoverTrigger asChild>
                                <DropdownMenuItem
                                  className="text-[#dd8083] focus:text-[#dd8083] focus:bg-[#dd8083]/10 gap-2.5 text-xs font-medium cursor-pointer"
                                  onSelect={(e) => {
                                    e.preventDefault()
                                    setTechUpdateDeleteId(update.id ?? idx)
                                  }}
                                >
                                  <IconTrash className="h-4 w-4 text-[#dd8083]" />
                                  Delete Update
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
                                    <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Delete Update</h4>
                                    <p className="text-[11px] text-muted-foreground leading-normal font-medium">Are you sure? This action cannot be undone.</p>
                                  </div>
                                  <div className="flex items-center gap-2 pt-1 justify-end">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                      onClick={() => { setTechUpdateDeleteId(null); setTechUpdateDropdownId(null) }}
                                    >
                                      Cancel
                                    </Button>
                                    <Button
                                      variant="destructive"
                                      size="sm"
                                      className="h-7 text-[10px] bg-[#ea9697]! font-bold px-3 shadow-sm"
                                      onClick={() => handleDeleteTechUpdate(update.id!)}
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
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>

          {/* --- STAFF ACTIVITY CLAIMS --- */}
          <section className="px-4 space-y-4 pt-10 border-t border-slate-100 pb-20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Staff Activity Claims</h3>
                <p className="text-xs text-slate-500">Hourly logs and activity claims pending approval</p>
              </div>
              <Button
                onClick={() => {
                  setClaimData({ date: "", type: "", hours: "", description: "" })
                  setIsClaimModalOpen(true)
                }}
                className="bg-slate-900 text-white font-bold text-xs uppercase tracking-wider h-9 shadow-lg shadow-slate-200 hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5 mr-2" /> Add Claim
              </Button>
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
                                              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[11px] font-medium transition-colors w-full text-left capitalize ${isCurrent ? "bg-slate-50 text-slate-900" : "text-slate-600 hover:bg-slate-50"}`}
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
                                )
                              })()}
                            </TableCell>
                            <TableCell className="text-right sticky right-0 bg-white z-10">
                              <DropdownMenu
                                open={claimDropdownId === (claim.id ?? idx)}
                                onOpenChange={(open) => {
                                  if (!open && claimDeleteId === (claim.id ?? idx)) return
                                  setClaimDropdownId(open ? (claim.id ?? idx) : null)
                                  if (!open) setClaimDeleteId(null)
                                }}
                              >
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700"
                                    onClick={() => setClaimDropdownId(claim.id ?? idx)}
                                  >
                                    <IconDotsVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-42">
                                  <DropdownMenuItem
                                    className="gap-2.5 text-xs font-medium text-foreground/80 cursor-pointer"
                                    onClick={() => {
                                      setEditingClaim(claim)
                                      setEditClaimData({
                                        date: claim.date ? claim.date.split("T")[0] : "",
                                        type: claim.type ?? "",
                                        hours: String(claim.hours ?? ""),
                                        description: claim.description ?? "",
                                      })
                                      setClaimDropdownId(null)
                                    }}
                                  >
                                    <IconPencil className="h-4 w-4 text-slate-500" />
                                    Edit Claim
                                  </DropdownMenuItem>
                                  <Popover
                                    open={claimDeleteId === (claim.id ?? idx)}
                                    onOpenChange={(open) => {
                                      setClaimDeleteId(open ? (claim.id ?? idx) : null)
                                      if (!open) setClaimDropdownId(null)
                                    }}
                                  >
                                    <PopoverTrigger asChild>
                                      <DropdownMenuItem
                                        className="text-[#dd8083] focus:text-[#dd8083] focus:bg-[#dd8083]/10 gap-2.5 text-xs font-medium cursor-pointer"
                                        onSelect={(e) => {
                                          e.preventDefault()
                                          setClaimDeleteId(claim.id ?? idx)
                                        }}
                                      >
                                        <IconTrash className="h-4 w-4 text-[#dd8083]" />
                                        Delete Claim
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
                                          <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Delete Claim</h4>
                                          <p className="text-[11px] text-muted-foreground leading-normal font-medium">Are you sure? This action cannot be undone.</p>
                                        </div>
                                        <div className="flex items-center gap-2 pt-1 justify-end">
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                            onClick={() => { setClaimDeleteId(null); setClaimDropdownId(null) }}
                                          >
                                            Cancel
                                          </Button>
                                          <Button
                                            variant="destructive"
                                            size="sm"
                                            className="h-7 text-[10px] bg-[#ea9697]! font-bold px-3 shadow-sm"
                                            onClick={() => handleDeleteClaim(claim.id!)}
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
                        ))}
                    </TableBody>
                  </Table>
                </div>
              </Tabs>
            </div>
          </section>

          {/* --- MODALS --- */}

          {/* 1. ADD ASSIGNEE MODAL */}
          <Dialog open={isAddUserModalOpen} onOpenChange={setIsAddUserModalOpen}>
            <DialogContent className="sm:max-w-106.25">
              <DialogHeader>
                <DialogTitle>Assign New Member</DialogTitle>
                <DialogDescription>Select a user to add to this scope.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-5 py-4">
                {/* User Selection */}
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase text-slate-500">Select User</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                    value={newAssigneeData.userId}
                    onChange={(e) => {
                      const user = availableUsers.find(u => u.id.toString() === e.target.value);
                      setNewAssigneeData({
                        ...newAssigneeData,
                        userId: e.target.value,
                        role: user ? user.defaultRole : ""
                      })
                    }}
                  >
                    <option value="">-- Select a User --</option>
                    {availableUsers.map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.code})</option>
                    ))}
                  </select>
                </div>

                {/* Role Input */}
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase text-slate-500">Assign Role / Tag</Label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Input
                      className="pl-9"
                      placeholder="e.g. Structural Modeler"
                      value={newAssigneeData.role}
                      onChange={(e) => setNewAssigneeData({ ...newAssigneeData, role: e.target.value })}
                    />
                  </div>
                </div>

                {/* Hourly Rate Input */}

              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddUserModalOpen(false)}>Cancel</Button>
                <Button
                  className="bg-slate-800 hover:bg-slate-900"
                  onClick={handleAddAssignee}
                  disabled={!newAssigneeData.userId}
                >
                  Confirm Assignment
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>


          {/* TECHNICAL UPDATE MODAL */}
          <Dialog open={isTechUpdateModalOpen} onOpenChange={setIsTechUpdateModalOpen}>
            <DialogContent className="sm:max-w-106.25 gap-0 p-0 overflow-hidden">
              <DialogHeader className="bg-slate-50 px-6 py-4 border-b border-slate-100">
                <DialogTitle className="text-lg font-bold text-slate-800">Add Technical Update</DialogTitle>
                <DialogDescription className="text-xs text-slate-500 font-medium">
                  Log a technical update for this scope.
                </DialogDescription>
              </DialogHeader>
              <div className="px-6 py-5 space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Date</Label>
                  <Input
                    type="date"
                    value={techUpdateData.date}
                    onChange={(e) => setTechUpdateData({ ...techUpdateData, date: e.target.value })}
                    className="h-10 border-slate-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Update Description</Label>
                  <Textarea
                    placeholder="Describe the technical update..."
                    value={techUpdateData.update_description}
                    onChange={(e) => setTechUpdateData({ ...techUpdateData, update_description: e.target.value })}
                    className="min-h-30 border-slate-200 resize-none"
                  />
                </div>
              </div>
              <DialogFooter className="py-4 px-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  className="h-9 text-xs font-bold text-slate-600 hover:text-slate-900"
                  onClick={() => setIsTechUpdateModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitTechUpdate}
                  disabled={!techUpdateData.date || !techUpdateData.update_description.trim() || isTechUpdateSubmitting}
                  className="h-9 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 px-6"
                >
                  {isTechUpdateSubmitting ? "Submitting..." : "Submit Update"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* EDIT TECHNICAL UPDATE MODAL */}
          <Dialog open={!!editingTechUpdate} onOpenChange={(open) => { if (!open) setEditingTechUpdate(null) }}>
            <DialogContent className="sm:max-w-106.25 gap-0 p-0 overflow-hidden">
              <DialogHeader className="bg-slate-50 px-6 py-4 border-b border-slate-100">
                <DialogTitle className="text-lg font-bold text-slate-800">Edit Technical Update</DialogTitle>
                <DialogDescription className="text-xs text-slate-500 font-medium">
                  Update the technical log entry.
                </DialogDescription>
              </DialogHeader>
              <div className="px-6 py-5 space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Date</Label>
                  <Input
                    type="date"
                    value={editTechUpdateData.date}
                    onChange={(e) => setEditTechUpdateData({ ...editTechUpdateData, date: e.target.value })}
                    className="h-10 border-slate-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Update Description</Label>
                  <Textarea
                    placeholder="Describe the technical update..."
                    value={editTechUpdateData.update_description}
                    onChange={(e) => setEditTechUpdateData({ ...editTechUpdateData, update_description: e.target.value })}
                    className="min-h-30 border-slate-200 resize-none"
                  />
                </div>
              </div>
              <DialogFooter className="py-4 px-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  className="h-9 text-xs font-bold text-slate-600 hover:text-slate-900"
                  onClick={() => setEditingTechUpdate(null)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpdateTechUpdate}
                  disabled={!editTechUpdateData.date || !editTechUpdateData.update_description.trim() || isEditTechUpdateSubmitting}
                  className="h-9 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 px-6"
                >
                  {isEditTechUpdateSubmitting ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* EDIT ACTIVITY CLAIM MODAL */}
          <Dialog open={!!editingClaim} onOpenChange={(open) => { if (!open) setEditingClaim(null) }}>
            <DialogContent className="sm:max-w-106.25 gap-0 p-0 overflow-hidden">
              <DialogHeader className="bg-slate-50 px-6 py-4 border-b border-slate-100">
                <DialogTitle className="text-lg font-bold text-slate-800">Edit Activity Claim</DialogTitle>
                <DialogDescription className="text-xs text-slate-500 font-medium">
                  Update the activity claim details.
                </DialogDescription>
              </DialogHeader>
              <div className="px-6 py-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Date</Label>
                    <Input
                      type="date"
                      value={editClaimData.date}
                      onChange={(e) => setEditClaimData({ ...editClaimData, date: e.target.value })}
                      className="h-10 border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Hours</Label>
                    <Input
                      type="number"
                      min="0.5"
                      step="0.5"
                      placeholder="e.g. 3.5"
                      value={editClaimData.hours}
                      onChange={(e) => setEditClaimData({ ...editClaimData, hours: e.target.value })}
                      className="h-10 border-slate-200"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Type</Label>
                  <Input
                    placeholder="e.g. Modeling, Meeting, Review..."
                    value={editClaimData.type}
                    onChange={(e) => setEditClaimData({ ...editClaimData, type: e.target.value })}
                    className="h-10 border-slate-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Description</Label>
                  <Textarea
                    placeholder="Describe the work done..."
                    value={editClaimData.description}
                    onChange={(e) => setEditClaimData({ ...editClaimData, description: e.target.value })}
                    className="min-h-30 border-slate-200 resize-none"
                  />
                </div>
              </div>
              <DialogFooter className="py-4 px-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  className="h-9 text-xs font-bold text-slate-600 hover:text-slate-900"
                  onClick={() => setEditingClaim(null)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpdateClaim}
                  disabled={!editClaimData.date || !editClaimData.type || !editClaimData.hours || !editClaimData.description.trim() || isEditClaimSubmitting}
                  className="h-9 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 px-6"
                >
                  {isEditClaimSubmitting ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* ADD ACTIVITY CLAIM MODAL */}
          <Dialog open={isClaimModalOpen} onOpenChange={setIsClaimModalOpen}>
            <DialogContent className="sm:max-w-106.25 gap-0 p-0 overflow-hidden">
              <DialogHeader className="bg-slate-50 px-6 py-4 border-b border-slate-100">
                <DialogTitle className="text-lg font-bold text-slate-800">Add Activity Claim</DialogTitle>
                <DialogDescription className="text-xs text-slate-500 font-medium">
                  Log hours or activity for approval.
                </DialogDescription>
              </DialogHeader>
              <div className="px-6 py-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Date</Label>
                    <Input
                      type="date"
                      value={claimData.date}
                      onChange={(e) => setClaimData({ ...claimData, date: e.target.value })}
                      className="h-10 border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Hours</Label>
                    <Input
                      type="number"
                      min="0.5"
                      step="0.5"
                      placeholder="e.g. 3.5"
                      value={claimData.hours}
                      onChange={(e) => setClaimData({ ...claimData, hours: e.target.value })}
                      className="h-10 border-slate-200"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Type</Label>
                  <Input
                    placeholder="e.g. Modeling, Meeting, Review..."
                    value={claimData.type}
                    onChange={(e) => setClaimData({ ...claimData, type: e.target.value })}
                    className="h-10 border-slate-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">Description</Label>
                  <Textarea
                    placeholder="Describe the work done..."
                    value={claimData.description}
                    onChange={(e) => setClaimData({ ...claimData, description: e.target.value })}
                    className="min-h-30 border-slate-200 resize-none"
                  />
                </div>
              </div>
              <DialogFooter className="py-4 px-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  className="h-9 text-xs font-bold text-slate-600 hover:text-slate-900"
                  onClick={() => setIsClaimModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitClaim}
                  disabled={!claimData.date || !claimData.type || !claimData.hours || !claimData.description.trim() || isClaimSubmitting}
                  className="h-9 text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 px-6"
                >
                  {isClaimSubmitting ? "Submitting..." : "Submit Claim"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* 2. USER DETAILS MODAL (Updated Spacing) */}
          <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
            <DialogContent className="sm:max-w-150 p-0 overflow-hidden bg-white">
              {/* Header */}
              <div className="p-8 pb-6 border-b bg-slate-50/50">
                <div className="flex items-start gap-5">
                  <Avatar className="h-20 w-20 border-4 border-white shadow-md">
                    <AvatarImage src={avatarImgs[selectedUser?.avatar]} />
                    <AvatarFallback className="text-xl bg-teal-700 text-white">{selectedUser?.avatar}</AvatarFallback>
                  </Avatar>
                  <div className="mt-1">
                    <h2 className="text-2xl font-bold text-slate-900">{selectedUser?.name}</h2>
                    <div className="flex items-center gap-3 mt-2 text-sm text-slate-500">
                      <span className="font-mono bg-slate-200 px-1.5 py-0.5 rounded text-xs text-slate-600">{selectedUser?.id_code}</span>
                      <Separator orientation="vertical" className="h-4" />
                      <span className="font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full text-xs uppercase tracking-wide">{selectedUser?.role}</span>
                    </div>
                  </div>
                </div>
              </div>

              <ScrollArea className="max-h-[75vh]">
                <div className="p-8 space-y-8">

                  {/* Financial Stats Grid */}
                  <div className="grid grid-cols-2 gap-6">
                    {/* <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Hourly Rate</p>
                            <p className="text-xl font-bold text-slate-900">${selectedUser?.hourlyRate}</p>
                        </div> */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Hours Logged</p>
                      <p className="text-xl font-bold text-slate-900">{selectedUser?.hoursSpent}h</p>
                    </div>
                    <div className="bg-teal-50 p-4 rounded-xl border border-teal-100 text-center">
                      <p className="text-[10px] font-black text-teal-600 uppercase tracking-wider mb-1">Total Cost</p>
                      <p className="text-xl font-bold text-teal-800">${(selectedUser?.hourlyRate * selectedUser?.hoursSpent).toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Progress Section */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-end">
                      <span className="text-xs font-bold uppercase text-slate-500 flex items-center gap-2">
                        <Target className="h-4 w-4" /> Contribution to Scope
                      </span>
                      <span className="text-lg font-bold text-slate-900">{selectedUser?.personalProgress}%</span>
                    </div>
                    <Progress value={selectedUser?.personalProgress} className="h-2.5 bg-slate-100" />
                    <p className="text-xs text-slate-400 italic">Based on assigned task completion.</p>
                  </div>

                  <Separator />

                  {/* Contribution Details */}
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-wide">Work Summary</h4>
                    <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-100">
                      "{selectedUser?.contribution}"
                    </p>
                  </div>

                  {/* Activity Feed */}
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2 uppercase tracking-wide">
                      <Activity className="h-4 w-4 text-slate-400" /> Recent Activity
                    </h4>
                    <div className="space-y-0 relative border-l-2 border-slate-100 ml-2">
                      {selectedUser?.updates?.map((update: any, index: number) => (
                        <div key={index} className="pl-6 pb-6 relative last:pb-0">
                          <div className="absolute -left-1.75 top-1.5 h-3.5 w-3.5 rounded-full bg-white border-2 border-teal-500" />
                          <p className="text-xs font-bold text-slate-400 mb-1">{update.date}</p>
                          <p className="text-sm text-slate-700 font-medium">{update.action}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </ScrollArea>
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
                  <DialogTitle className="text-2xl font-semibold text-slate-800">New Progress Update</DialogTitle>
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
                        Current project status is <b>{scope.progress}%</b>
                      </p>
                    </div>

                    {/* Calculation Summary */}
                    <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-500">New Total Progress</span>
                        <span className="text-sm font-bold text-slate-900">{projectedTotalProgress}%</span>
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
                    disabled={!updateData.sheetList || updateData.addedPercentage <= 0 || projectedTotalProgress > 100}
                    className="bg-slate-600 hover:bg-slate-700 text-white px-10 h-12 rounded-xl font-bold shadow-lg shadow-slate-100"
                  >
                    Submit Update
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
