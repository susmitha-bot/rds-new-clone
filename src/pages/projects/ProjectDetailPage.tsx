"use client"

import React, { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import {
  Calendar,
  Target,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Maximize,
  X,
  Building2,
  Plus,
  Pencil,
} from "lucide-react"





import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { ProjectGauge } from "@/components/projects/project-gauge"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { useIsAdmin } from "@/hooks/use-permission"
import {
  fetchProjectDetail,
  deleteAssignee,
  removeAssigneeOptimistic,
  rollbackAssignees,
  updateProjectStatus,
} from "@/store/slices/projectSlice"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import { fetchScopes } from "@/store/slices/scopeSlice"


import ProjectAnalyticsWidget from "@/components/projects/project-analytics-widget"
import ProjectStatusPanel from "@/components/ui/project-status-panel"
import ProjectFinancialOverview from "@/components/projects/ProjectFinancialOverview"
import InvoiceTable from "@/components/invoices/InvoiceTable"

const MemoizedProjectAnalyticsWidget = React.memo(ProjectAnalyticsWidget)
const MemoizedProjectStatusPanel = React.memo(ProjectStatusPanel)
const MemoizedProjectFinancialOverview = React.memo(ProjectFinancialOverview)
const MemoizedInvoiceTable = React.memo(InvoiceTable)

import AddAssigneeModal from "@/components/projects/AddAssigneeModal"
import type { ProjectAssignee } from "@/types/project"




/* -------------------------------------------------------------------------- */
/* THEME TOKENS (KEEP COLORS CONSISTENT WITH DASHBOARD)                        */
/* -------------------------------------------------------------------------- */

const ThemeStyle = () => (
  <style>{`
    :root{
      --page-bg: #f6f8fb;
      --card: #ffffff;
      --card-border: #e6ebf2;
      --card-shadow: 0 1px 2px rgba(16,24,40,.04);

      --text: #0f172a;
      --muted: #667085;

      --teal: #74bdb6;
      --teal-dark: #2f7d78;
      --red-muted: #d69494;

      --chart-grid: #edf2f7;
    }
  `}</style>
)

interface AssigneesCardProps {
  onAddClick: () => void
  projectId: string | number
}


/* -------------------------------------------------------------------------- */
/* MOCK PROJECT DATA                                                           */
/* ONLY CHANGE REQUESTED: add clientName, location, assigneeStrength           */
/* Keep startDate/deliveryDate because UI uses them (no layout change)         */
/* -------------------------------------------------------------------------- */

// const projects = [
//   {
//     id: "p1",
//     title: "High Street Preston",
//     category: "Construction",
//     description:
//       "This comprehensive large-scale infrastructure development initiative represents a multi-phase construction lifecycle, specifically engineered to integrate high-density structural frameworks with sophisticated mechanical, electrical, and plumbing (MEP) systems across a diverse urban site. The project delivery model utilizes a state-of-the-art Building Information Modeling (BIM) workflow to facilitate real-time coordination between architectural design intent and on-site engineering execution. Throughout the construction duration, our team manages rigorous milestone-based claim cycles, ensuring that every monthly budget allocation is directly cross-referenced against validated physical progress and sheet-based task completion. This specific implementation phase involves complex foundational stabilization and sub-grade waterproofing, followed by the rapid deployment of a reinforced concrete skeleton and a high-performance curtain wall facade system. By centralizing all stakeholder communications and resource distribution through this digital dashboard, the project remains aligned with strict compliance standards while maintaining the agility required to navigate the logistical challenges of a highly constrained metropolitan environment.",
//     startDate: "Jan 10, 2024",
//     deliveryDate: "Oct 15, 2025",
//     projectManager: "Akhil Kunjumon",
//     teamLead: "Anita Thomas",
//     progress: 80,

//     // ✅ added
//     clientName: "Preston City Developments",
//     location: "High Street, Preston, UK",
//     assigneeStrength: 7,
//     shortCode: "MLC",
//     image: "https://libraryrevit.com/wp-content/webp-express/webp-images/uploads/2025/08/Multi-Story-Office-Building.png.webp",
//   },

// ]

/* -------------------------------------------------------------------------- */
/* INVOICE DATE RULE (completed <= invoiceDate => claimed)                     */
/* -------------------------------------------------------------------------- */

// const invoiceDate = "2024-04-06" // YYYY-MM-DD

/* -------------------------------------------------------------------------- */
/* TASKS (STATUS PANEL)                                                        */
/* -------------------------------------------------------------------------- */

// const tasks = [
//   { id: 1, title: "Inground Services modeling and plan", baseBudget: 500000, variationAmount: 50000, status: "To Do", assignee: "-" },
//   { id: 2, title: "Construction Tracker", baseBudget: 800000, variationAmount: 100000,status: "In Progress", assignee: "Rahul K" },
//   { id: 3, title: "Early validation", baseBudget: 400000, variationAmount: 0, usedBudget: 451000, status: "On Hold", assignee: "Sneha P" },
//   { id: 4, title: "Temporary Works", baseBudget: 300000, variationAmount: 80000,status: "Completed", assignee: "Aman Verma" },
//   { id: 5, title: "Bulk Excavation Level Modelling",baseBudget: 600000, variationAmount: 120002, status: "Optional", assignee: "-" },
//   { id: 6, title: "Concrete profile plans & Modelling", baseBudget: 255555, variationAmount: 155555, status: "Optional", assignee: "-" },
//   { id: 7, title: "Partition plans and modelling", baseBudget: 150000, variationAmount: 20000,status: "Optional", assignee: "-" },
//   { id: 8, title: "Reflected Ceiling plans and modelling",baseBudget: 450000, variationAmount: 0, status: "Optional", assignee: "-" }
// ]

/* -------------------------------------------------------------------------- */
/* ASSIGNEES (RIGHT CARD)                                                      */
/* -------------------------------------------------------------------------- */




/* -------------------------------------------------------------------------- */
/* FINANCIAL KPI CARDS                                                         */
/* -------------------------------------------------------------------------- */

// const financialCards = [
//   {
//     title: "Total Project Budget",
//     value: "$4,250,000",
//     pill: "FY2024",
//     meta: "Overall Allocation",
//     footer: "Total funds authorized",
//   },
//   {
//     title: "Claimed Funds",
//     value: "$2,125,000",
//     pill: "50%",
//     meta: "Verified disbursements",
//     footer: `Claimed via invoices (≤ ${invoiceDate})`,
//     progress: 50,
//   },
//   {
//     title: "Pending Claims",
//     value: "$840,000",
//     pill: "18%",
//     meta: "Currently under review",
//     footer: "Eligible but not invoiced yet",
//     progress: 18,
//   },
//   {
//     title: "Overdue Claims",
//     value: "142",
//     pill: "Active",
//     meta: "12 New this month",
//     footer: "Invoice date exceeded",
//   },
// ]

// function downloadJson(filename: string, data: unknown) {
//   const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" })
//   const url = URL.createObjectURL(blob)
//   const a = document.createElement("a")
//   a.href = url
//   a.download = filename
//   document.body.appendChild(a)
//   a.click()
//   a.remove()
//   URL.revokeObjectURL(url)
// }


/* ---- AssigneeCard ---- */
function AssigneeCard({
  assignee,
  onRemove,
}: {
  assignee: ProjectAssignee
  onRemove: () => void
}) {
  const { employee } = assignee
  return (
    <div className="flex items-center justify-between gap-3 bg-white border border-slate-100 rounded-xl p-3 shadow-sm hover:bg-slate-50/80 transition-all duration-200">
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={
            employee.profilePic ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(employee.name)}&size=32`
          }
          alt={employee.name}
          className="h-8 w-8 rounded-full object-cover border border-slate-100 shadow-sm"
        />
        <div className="min-w-0 leading-tight">
          <div className="text-sm font-bold text-slate-900 truncate">{employee.name}</div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded tracking-tighter">
              {employee.employeeNo}
            </span>
            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest whitespace-nowrap">
              {employee.role}
            </span>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Mark ${employee.name} for removal`}
        className="shrink-0 h-7 px-2.5 rounded-full border border-slate-200 bg-white text-[10px] font-bold text-slate-600 hover:bg-[#f06569]/10 hover:border-[#f06569]/30 hover:text-[#f06569] transition-all duration-150 cursor-pointer"
      >
        Remove
      </button>
    </div>
  )
}

/* ---- PendingRemovalCard ---- */
function PendingRemovalCard({
  assignee,
  onUndo,
}: {
  assignee: ProjectAssignee
  onUndo: () => void
}) {
  const { employee } = assignee
  return (
    <div className="flex items-center justify-between gap-3 bg-[#f06569]/8 border border-[#f06569]/20 rounded-xl p-3 transition-all duration-200">
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={
            employee.profilePic ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(employee.name)}&size=32`
          }
          alt={employee.name}
          className="h-8 w-8 rounded-full object-cover border border-[#f06569]/20 shadow-sm opacity-60"
        />
        <div className="min-w-0 leading-tight">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-500 truncate line-through">
              {employee.name}
            </span>
            <span className="shrink-0 text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-full bg-[#f06569]/10 text-[#f06569] border border-[#f06569]/25">
              Pending
            </span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] font-mono bg-[#f06569]/10 text-slate-400 px-1.5 py-0.5 rounded tracking-tighter">
              {employee.employeeNo}
            </span>
            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest whitespace-nowrap">
              {employee.role}
            </span>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={onUndo}
        aria-label={`Restore ${employee.name}`}
        className="shrink-0 h-7 px-2.5 rounded-full border border-slate-200 bg-white text-[10px] font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-all duration-150 cursor-pointer"
      >
        Undo
      </button>
    </div>
  )
}

/* ---- ActionBar ---- */
function ActionBar({
  count,
  onUndoAll,
  onConfirm,
  isConfirming,
}: {
  count: number
  onUndoAll: () => void
  onConfirm: () => void
  isConfirming: boolean
}) {
  return (
    <div className="mt-2 bg-white border border-[#f06569]/25 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
      <span className="text-[10px] font-black uppercase tracking-widest text-[#f06569]">
        {count} assignee{count !== 1 ? "s" : ""} pending removal
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onUndoAll}
          aria-label="Undo all pending removals"
          className="h-7 px-3 rounded-lg border border-slate-200 bg-transparent text-[10px] cursor-pointer font-bold text-slate-600 hover:bg-slate-50 transition-all"
        >
          Undo All
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isConfirming}
          aria-label="Confirm removal of pending assignees"
          className="h-7 px-3 rounded-lg bg-[#f06569] text-white text-[10px] font-bold cursor-pointer hover:bg-[#d94a55] disabled:opacity-60 transition-all flex items-center gap-1.5"
        >
          {isConfirming ? (
            <>
              <span className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />
              Removing...
            </>
          ) : (
            "Confirm Removal"
          )}
        </button>
      </div>
    </div>
  )
}

/* ---- AssigneesCard ---- */
const AssigneesCard = React.memo(({ onAddClick, projectId }: AssigneesCardProps) => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { id } = useParams()

  // Fine-grained selectors — this component re-renders ONLY when assignees or
  // the remove-loading flag change, not on any other project state update
  const manager = useAppSelector((state) => state.project.project?.projectManager?.[0] ?? null)
  const allAssignees = useAppSelector((state) => state.project.project?.projectAssignees ?? [])
  const isRemoving = useAppSelector((state) => state.project.loading.removeAssignee)

  // Local staging — IDs only; full objects are derived from Redux
  const [pendingRemovalIds, setPendingRemovalIds] = React.useState<number[]>([])

  const activeAssignees = React.useMemo(
    () => allAssignees.filter((a) => !pendingRemovalIds.includes(a.employee_id)),
    [allAssignees, pendingRemovalIds]
  )
  const pendingAssignees = React.useMemo(
    () => allAssignees.filter((a) => pendingRemovalIds.includes(a.employee_id)),
    [allAssignees, pendingRemovalIds]
  )
  const hasPending = pendingRemovalIds.length > 0

  const handleRemove = React.useCallback((employeeId: number) => {
    setPendingRemovalIds((prev) => [...prev, employeeId])
  }, [])

  const handleUndo = React.useCallback((employeeId: number) => {
    setPendingRemovalIds((prev) => prev.filter((x) => x !== employeeId))
  }, [])

  const handleUndoAll = React.useCallback(() => setPendingRemovalIds([]), [])

  const handleConfirmRemoval = async () => {
    if (pendingRemovalIds.length === 0) return
    const idsToRemove = [...pendingRemovalIds]
    const snapshot = [...allAssignees] // capture before optimistic removal for rollback

    // Optimistic: remove from Redux immediately, clear staging
    dispatch(removeAssigneeOptimistic(idsToRemove))
    setPendingRemovalIds([])

    try {
      await dispatch(deleteAssignee({ projectId, employee_ids: idsToRemove })).unwrap()
      toast.success(
        `${idsToRemove.length} assignee${idsToRemove.length !== 1 ? "s" : ""} removed successfully`
      )
    } catch {
      // Rollback Redux to pre-removal state
      dispatch(rollbackAssignees(snapshot))
      toast.error("Failed to remove assignees. Changes reverted.")
    }
  }

  return (
    <div className="border border-slate-100 shadow-sm rounded-2xl p-5 h-full flex flex-col">
      <div className="flex flex-col gap-2 border-b pb-4">
        <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Project Assignees</h3>
        <div className="flex items-center justify-between">
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Add/remove assignees</p>
          <div className="flex items-center gap-2">
            <button
              onClick={onAddClick}
              className="h-8 bg-slate-900 text-white hover:bg-slate-800 px-3 rounded-lg cursor-pointer text-[10px] font-bold gap-1.5 inline-flex items-center transition-colors shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Assignee
            </button>
            <button
              onClick={() => navigate(`/project/${id}/workdiary`)}
              className="h-8 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 px-3 rounded-lg cursor-pointer text-[10px] font-bold transition-colors shadow-sm"
            >
              View Work Diary
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 flex-1 flex flex-col min-h-0">
        <div
          className="overflow-y-auto scrollbar-thin pr-2 space-y-4"
          style={{ maxHeight: hasPending ? 360 : 430 }}
        >
          {/* Project Manager — always on top */}
          {manager && (
            <div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 block">
                Project Manager
              </p>
              <div className="flex items-center gap-3 bg-white border border-slate-100 rounded-xl p-3 shadow-sm">
                <img
                  src={
                    manager.profilePic ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(manager.name)}&size=32`
                  }
                  alt={manager.name}
                  className="h-8 w-8 rounded-full object-cover border border-slate-100 shadow-sm"
                />
                <div className="min-w-0 leading-tight flex-1">
                  <div className="text-sm font-bold text-slate-900 truncate">{manager.name}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded tracking-tighter">
                      {`EMP-${manager.id}`}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest whitespace-nowrap">
                      {manager.role}
                    </span>
                  </div>
                </div>
                <span className="shrink-0 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-500 border border-indigo-100">
                  Manager
                </span>
              </div>
            </div>
          )}

          {/* Active Assignees */}
          <div className="flex flex-col min-h-0">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 block">
              Assignees
            </p>
            <div className="space-y-2">
              {activeAssignees.length === 0 ? (
                <p className="text-xs py-4 text-center text-slate-400">No assignees yet.</p>
              ) : (
                activeAssignees.map((a) => (
                  <AssigneeCard
                    key={a.employee_id}
                    assignee={a}
                    onRemove={() => handleRemove(a.employee_id)}
                  />
                ))
              )}
            </div>
          </div>

          {/* Pending Removals — derived from Redux, staged locally by ID */}
          {hasPending && (
            <div>
              <p className="text-[10px] font-black uppercase text-[#f06569] tracking-widest mb-2 block">
                Pending Removals
              </p>
              <div className="space-y-2">
                {pendingAssignees.map((a) => (
                  <PendingRemovalCard
                    key={a.employee_id}
                    assignee={a}
                    onUndo={() => handleUndo(a.employee_id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Scroll hint — outside scroll container so it never scrolls away */}
        {(activeAssignees.length > 5 || (manager && activeAssignees.length > 4)) && (
          <p className="mt-2 text-[10px] text-slate-400 uppercase tracking-widest font-bold text-left">
            SCROLL TO VIEW ALL TEAM MEMBERS
          </p>
        )}

        {/* ActionBar — uses Redux loading.removeAssignee for the spinner */}
        {hasPending && (
          <div className="mt-auto pt-2">
            <ActionBar
              count={pendingRemovalIds.length}
              onUndoAll={handleUndoAll}
              onConfirm={handleConfirmRemoval}
              isConfirming={isRemoving}
            />
          </div>
        )}
      </div>
    </div>
  )
})

/* -------------------------------------------------------------------------- */
/* PAGE                                                                        */
/* -------------------------------------------------------------------------- */

const statusConfig = {
  "in progress": { container: "bg-emerald-50 text-emerald-600", dot: "bg-emerald-400", label: "In Progress" },
  "completed": { container: "bg-blue-50 text-blue-600", dot: "bg-blue-400", label: "Completed" },
  "need review": { container: "bg-amber-50 text-amber-600", dot: "bg-amber-400", label: "Need Review" },
  "on hold": { container: "bg-slate-100 text-slate-600", dot: "bg-slate-400", label: "On Hold" },
}

const ProjectDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const projectDetail = useAppSelector((state) => state.project.project)
  const detailLoading = useAppSelector((state) => state.project.loading.project)
  const { scopes } = useAppSelector((state) => state.scope)

  React.useEffect(() => {
    if (id) {
      dispatch(fetchProjectDetail({ id }))
      dispatch(fetchScopes({ projectId: id }))
    }
  }, [id, dispatch])

  const [isAddAssigneeModalOpen, setIsAddAssigneeModalOpen] = useState(false)
  const [showFullDesc, setShowFullDesc] = React.useState(false)
  const admin = useIsAdmin();
  const [_isFinancial, setIsFinancial] = useState(true)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [isImagePreviewOpen, setIsImagePreviewOpen] = useState(false)
  const [imageError, setImageError] = useState(false)

  // Drag State
  const [imagePos, setImagePos] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  const handleUpdateStatus = async (status: string) => {
    if (!id) return
    try {
      await dispatch(updateProjectStatus({ projectId: id, status })).unwrap()
      toast.success("Status updated successfully")
    } catch (error) {
      toast.error(error as string)
    }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
    setDragStart({ x: e.clientX - imagePos.x, y: e.clientY - imagePos.y })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    e.preventDefault()
    setImagePos({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const openPreview = () => {
    setIsImagePreviewOpen(true);
    setZoomLevel(1);
    setImagePos({ x: 0, y: 0 });
  }

  // Must be declared before any early returns — Rules of Hooks
  const toScopeTaskList = (list: typeof scopes) => list.map((s) => ({
    id: s.id as number,
    title: s.scope_title,
    status: s.status || "N/A",
    assignees: [],
    baseBudget: s.initial_fund ?? 0,
    variationAmount: s.variation ?? 0,
    dueDate: s.end_date || "",
    priority: "Medium" as const,
    total_progress_percentage: s.total_progress_percentage ?? 0,
    type: s.scope_type || "N/A",
  }))

  const scopesBySection = React.useMemo(() => ({
    main:      scopes.filter((s: any) => !s.section_type || s.section_type === "main"),
    lod500:    scopes.filter((s: any) => s.section_type === "lod500"),
    variation: scopes.filter((s: any) => s.section_type === "variation"),
  }), [scopes])

  // scopeTasks is referenced via toScopeTaskList in the JSX section panels

  const subProjectsData = React.useMemo(() => scopes.map((s: any) => ({
    name: s.scope_title ?? "—",
    baseBudget: s.initial_fund ?? 0,
    variationAmount: s.variation ?? 0,
    usedBudget: s.used_budget ?? s.usedBudget ?? 0,
  })), [scopes])

  if (detailLoading && !projectDetail) {
    return (
      <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
        <div className="overflow-y-auto flex-1 w-full bg-slate-50/20">
          <div className="flex justify-center w-full min-h-full">
            <main className="flex flex-1 flex-col gap-8 p-4 lg:p-6 max-w-400 items-center justify-center min-h-[80vh]">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
            </main>
          </div>
        </div>
      </SidebarInset>
    )
  }

  if (!projectDetail) {
    return (
      <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
        <div className="overflow-y-auto flex-1 w-full bg-slate-50/20">
          <div className="flex justify-center w-full min-h-full">
            <main className="flex flex-1 flex-col gap-8 p-4 lg:p-6 max-w-400 items-center justify-center min-h-[80vh]">
              <p className="text-slate-500">Project Not Found</p>
              <button onClick={() => window.history.back()} className="text-teal-600 font-bold uppercase text-xs hover:underline cursor-pointer">Go Back</button>
            </main>
          </div>
        </div>
      </SidebarInset>
    )
  }

  // const mockProject = projects.find((p) => p.id === id) || projects[0]
  const project = {
    // ...mockProj ect,
    title: projectDetail.projectTitle,
    category: projectDetail.industryType,
    description: projectDetail.projectDescription,
    startDate: projectDetail.startDate ? new Date(projectDetail.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "-",
    deliveryDate: projectDetail.endDate ? new Date(projectDetail.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : "-",
    projectManager: projectDetail.projectManager?.map((m: { name: string }) => m.name).join(', ') || "Unassigned",
    clientName: projectDetail.customer?.orgName || "-",
    location: projectDetail.address || null,
    assigneeStrength: projectDetail.projectAssignees?.length || 0,
    shortCode: projectDetail.projectShortWord,
    image: projectDetail.projectImage && projectDetail.projectImage !== 'erp.png' ? projectDetail.projectImage : null,
    progress: projectDetail.projectProgress || 0,
    priority: projectDetail.priority,
    status: projectDetail.status,
    totalBudget: projectDetail.contractAmount
  }

  return (
    <>
      <ThemeStyle />

      <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
        {/* HEADER */}
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4 bg-white z-10 w-full relative">
          <div className="flex w-full items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mx-2 data-[orientation=vertical]:h-4"
            />
            <div className="flex flex-1 items-center gap-2 text-sm text-muted-foreground">
              <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => navigate("/projects")}>Projects</span>
              <Separator orientation="vertical" className="h-3">/</Separator>
              <span className="font-semibold text-foreground">{project?.title || "Loading..."}</span>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="overflow-y-auto flex-1 w-full bg-slate-50/20">
          <div className="flex justify-center w-full min-h-full pb-10">

            <main className="flex flex-1 flex-col  gap-8 p-4 lg:p-6 max-w-400">
              {/* OVERVIEW */}
              {/* PROJECT OVERVIEW */}

              {/* PROJECT OVERVIEW */}
              {/* <section
              className="rounded-2xl border drop-shadow-sm overflow-hidden"
              style={{
                background: "var(--card)",
                borderColor: "var(--card-border)",
                boxShadow: "var(--card-shadow)",
              }}
            >
              <div className="relative h-48 md:h-64 bg-slate-200 overflow-hidden">
                <img
                  src={"https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=2531&auto=format&fit=crop"}
                  alt="Cover"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>

              <div className="relative px-6 lg:px-10 -mt-26">
                <div
                  className="p-6 lg:p-10 rounded-xl shadow-xl backdrop-blur-md"
                  style={{
                    background: "rgba(255, 255, 255, 0.85)",
                    border: "1px solid rgba(255, 255, 255, 0.3)",
                  }}
                >
                  <div className="flex flex-col md:flex-row justify-between gap-10">
                    <div className="flex-1">
                      <span className="rounded-md bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-700 border border-teal-100">
                        {displayProject.category}
                      </span>

                      <div className="flex items-center gap-3 mt-5">
                          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 leading-tight">
                            {displayProject.title}
                          </h2>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-slate-100 text-slate-600 border border-slate-200">
                            {displayProject.shortCode}
                          </span>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider ${
                            displayProject.priority === 'High' ? 'bg-red-50 text-red-600 border-red-100' : 
                            displayProject.priority === 'Medium' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                            'bg-blue-50 text-blue-600 border-blue-100'
                          } border`}>
                            {displayProject.priority} Priority
                          </span>
                      </div>

                      <div className="mt-5 space-y-3">
                        <div className="flex items-center gap-6 text-xs text-slate-500">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 opacity-70" />
                            <span>Started: <b className="text-slate-700">{project.startDate}</b></span>
                          </div>
                          <div className="h-4 w-px bg-slate-200" />
                          <div className="flex items-center gap-2">
                            <Target className="h-4 w-4 text-orange-500" />
                            <span className="font-medium text-orange-600">Due: {project.deliveryDate}</span>
                          </div>
                        </div>

                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((project as any).location ?? "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-start gap-2 text-xs text-teal-700 hover:text-teal-800 transition-colors max-w-xl"
                        >
                          <svg className="h-4 w-4 mt-0.5 opacity-70 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="font-bold underline underline-offset-4 leading-relaxed">
                            {(project as any).location ?? "Set Project Location"}
                          </span>
                        </a>
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center lg:min-w-50">
                      <ProjectGauge value={project.progress} />
                    </div>
                  </div>

                  <div className="mt-6">
                    <p
                      className="text-sm leading-relaxed text-slate-600"
                      style={{
                        display: "-webkit-box",
                        WebkitBoxOrient: "vertical",
                        WebkitLineClamp: showFullDesc ? "unset" : 2,
                        overflow: "hidden",
                      }}
                    >
                      {project.description}
                    </p>
                    <button
                      onClick={() => setShowFullDesc(!showFullDesc)}
                      className="mt-2 text-[11px] font-black uppercase tracking-widest text-teal-700 hover:underline"
                    >
                      {showFullDesc ? "Read less" : "Read full brief"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="relative z-20 bg-slate-50/80 backdrop-blur-sm border-t border-slate-100 px-6 py-5 lg:px-10 -mt-2 [box-shadow:0_-2px_25px_-5px_rgba(0,0,0,0.1),0_-8px_10px_-6px_rgba(0,0,0,0.1)]">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Project Manager</p>
                    <p className="text-[13px] font-bold text-slate-800 mt-1">{project.projectManager}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Client Partner</p>
                    <p className="text-[13px] font-bold text-slate-800 mt-1">{(project as any).clientName ?? "-"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Project Structure</p>
                    <p className="text-[13px] font-bold text-slate-800 mt-1">{scopes.length} Scopes</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Team Strength</p>
                    <p className="text-[13px] font-bold text-slate-800 mt-1">{(project as any).assigneeStrength ?? 0} Members</p>
                  </div>
                </div>
              </div>
            </section> */}
              <section
                className="rounded-2xl border drop-shadow-xs overflow-hidden"
                style={{
                  background: "var(--card)",
                  borderColor: "var(--card-border)",
                  boxShadow: "var(--card-shadow)",
                }}
              >
                <div className="p-6 lg:p-10">
                  <div className="flex flex-col md:flex-row justify-between gap-10">

                    {/* LEFT: Project Brief */}
                    <div className="flex-1 flex flex-col sm:flex-row gap-6">

                      <div className="shrink-0">
                        <div
                          className={`relative group p-0.5 overflow-hidden rounded shadow-md border border-slate-200 w-32 h-32 md:w-40 md:h-40 bg-slate-100 ${project.image && !imageError ? "cursor-pointer" : ""
                            }`}
                          onClick={() => project.image && !imageError && openPreview()}
                        >
                          {project.image && !imageError ? (
                            <img
                              src={project.image}
                              alt={project.title}
                              className="w-full h-full rounded object-cover transition-transform duration-500 group-hover:scale-110"
                              onError={() => setImageError(true)}
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded">
                              <Building2 className="w-12 h-12 text-slate-300 opacity-60 mb-1" />
                            </div>
                          )}
                          {project.image && !imageError && (
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                              <Maximize2 className="text-white opacity-0 group-hover:opacity-100 w-6 h-6 drop-shadow-md transition-all duration-300 transform scale-75 group-hover:scale-100" />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {project.category && (
                            <span className="rounded-md bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#2f7d78] border border-teal-100">
                              {project.category}
                            </span>
                          )}
                          {project.priority && (() => {
                            const getPriorityStyles = (priority: string) => {
                              switch (priority.toLowerCase()) {
                                case 'high':
                                  return "bg-red-50 text-[#cf7676ff] border-red-100";
                                case 'medium':
                                  return "bg-amber-50 text-amber-600/80 border-amber-1 00";
                                case 'low':
                                  return "bg-slate-100 text-slate-600 border-slate-200";
                                default:
                                  return "bg-teal-50 text-[#74bdb6] border-teal-100";
                              }
                            };
                            return (
                              <span className={`rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border ${getPriorityStyles(project.priority)}`}>
                                {project.priority}
                              </span>
                            );
                          })()}
                          {project.status && (() => {
                            const cfg = statusConfig[project.status as keyof typeof statusConfig] ?? statusConfig["in progress"]
                            return (
                              <DropdownMenu>
                                <DropdownMenuTrigger className="cursor-pointer outline-none">
                                  <Badge className={`shadow-none border-none py-0.5 px-2.5 flex items-center transition-colors ${cfg.container}`}>
                                    <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${cfg.dot}`} />
                                    {cfg.label}
                                  </Badge>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start" className="w-40">
                                  {Object.entries(statusConfig).map(([key, value]) => (
                                    <DropdownMenuItem
                                      key={key}
                                      className="capitalize cursor-pointer"
                                      onClick={() => handleUpdateStatus(key)}
                                    >
                                      {value.label}
                                    </DropdownMenuItem>
                                  ))}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )
                          })()}
                          {admin && (
                            <button
                              onClick={() => navigate(`/create/newproject?editProject=${id}`)}
                              className="flex items-center gap-1.5 h-7 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 text-[10px] font-bold transition-colors shadow-sm"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>
                          )}
                        </div>


                        <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 leading-tight">
                          {project.title}
                          {project.shortCode ? (
                            <span className="ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-slate-100 text-slate-600 border border-slate-200">
                              {(project as any).shortCode}
                            </span>
                          ) : null}
                        </h2>

                        {/* LOGISTICS SECTION */}
                        <div className="mt-5 space-y-3">
                          {/* Row 1: Dates */}
                          <div className="flex items-center gap-6 text-xs text-slate-500">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 opacity-70" />
                              <span>Started: <b className="text-slate-700">{project.startDate}</b></span>
                            </div>
                            <div className="h-4 w-px bg-slate-200" />
                            <div className="flex items-center gap-2">
                              <Target className="h-4 w-4 text-[#cf7676ff]" />
                              <span className="font-medium text-[#cf7676ff]">Due: {project.deliveryDate}</span>
                            </div>
                          </div>

                          {/* Row 2: Location (Own line for long addresses) */}
                          {project.location && (
                            console.log(project.location),
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((project as any).location ?? "")}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group inline-flex items-start gap-2 text-xs text-[#459e98ff] transition-colors max-w-xl"

                            >
                              <svg className="h-4 w-4 mt-0.5 opacity-70 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              <span className="font-bold underline underline-offset-4 leading-relaxed">
                                {(project as any).location ?? "Set Project Location"}
                              </span>
                              <svg className="h-3 w-3 mt-1 opacity-40 group-hover:opacity-100 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                            </a>
                          )}
                        </div>
                      </div>

                    </div>

                    {/* RIGHT: Progress Circle */}
                    <div className="flex flex-col items-center justify-center lg:min-w-50">
                      {/* <div className="relative flex items-center justify-center">
          <svg className="h-32 w-32 transform -rotate-90">
            <circle cx="64" cy="64" r="58" stroke="#f1f5f9" strokeWidth="10" fill="transparent" />
            <circle
              cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="10" fill="transparent"
              strokeDasharray={364.4}
              strokeDashoffset={364.4 - (364.4 * project.progress) / 100}
              strokeLinecap="round"
              className="text-teal-500 transition-all duration-1000"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-2xl font-black text-slate-900">{project.progress}%</span>
            <span className="text-[9px] font-bold uppercase text-slate-400 tracking-tighter">Completed</span>
          </div>
        </div> */}
                      <ProjectGauge value={project.progress} />
                      {/* <button className="mt-6 text-[11px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors">
          Edit Project
        </button> */}
                    </div>
                  </div>
                  <div className="mt-6">
                    <p
                      className="text-sm leading-relaxed text-slate-600 "
                      style={{
                        display: "-webkit-box",
                        WebkitBoxOrient: "vertical",
                        WebkitLineClamp: showFullDesc ? "unset" : 2,
                        overflow: "hidden",
                      }}
                    >
                      {project.description}
                    </p>
                    {project.description && project.description.length > 180 && (
                      <button
                        onClick={() => setShowFullDesc(!showFullDesc)}
                        className="mt-2 text-[11px] font-black uppercase tracking-widest text-[#459e98ff] hover:underline"
                      >
                        {showFullDesc ? "Read less" : "Read full brief"}
                      </button>
                    )}
                  </div>
                </div>

                {/* BOTTOM FULL-WIDTH INFO BAR */}
                <div className="bg-slate-50 border-t border-slate-100 px-6 py-5 lg:px-10">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Project Manager</p>
                      <p className="text-[13px] font-bold text-slate-800 mt-1">{project.projectManager}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Client Partner</p>
                      <p className="text-[13px] font-bold text-slate-800 mt-1">{project.clientName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Project Structure</p>
                      <p className="text-[13px] font-bold text-slate-800 mt-1">{scopes.length} Scopes Included</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Team Strength</p>
                      <p className="text-[13px] font-bold text-slate-800 mt-1">{project.assigneeStrength} Members Assigned</p>
                    </div>
                  </div>
                </div>
              </section>

              <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-4">
                <div className="lg:col-span-1 xl:col-span-2 flex flex-col gap-4">
                  <MemoizedProjectFinancialOverview admin={admin} />
                  <MemoizedProjectAnalyticsWidget
                    subProjects={subProjectsData}
                    setIsFinancial={setIsFinancial}
                  />
                </div>
                <AssigneesCard
                  onAddClick={() => setIsAddAssigneeModalOpen(true)}
                  projectId={id!}
                />
              </div>
              {/* ANALYTICS + TOTAL GROWTH */}
              {/* <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-3">
              <ProjectAnalyticsWidget subProjects={subProjects as any}  />
              
            </div> */}

              {/* <div
              className="rounded-2xl border p-5"
              style={{
                background: "var(--card)",
                borderColor: "var(--card-border)",
                boxShadow: "var(--card-shadow)",
              }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-semibold" style={{ color: "var(--text)" }}>
                    Total Growth
                  </h3>
                  <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
                    Claims trend over months
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs" style={{ color: "var(--muted)" }}>
                  <span>⟳</span>
                  <span>⤓</span>
                  <span>⋯</span>
                </div>
              </div>

              <div className="mt-4 h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={totalGrowthData}>
                    <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                    <XAxis
                      dataKey="m"
                      tick={{ fontSize: 11, fill: "var(--muted)" }}
                      axisLine={{ stroke: "var(--card-border)" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 24]}
                      ticks={[0, 6, 12, 18, 24]}
                      tick={{ fontSize: 11, fill: "var(--muted)" }}
                      axisLine={{ stroke: "var(--card-border)" }}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "var(--card)",
                        border: `1px solid var(--card-border)`,
                        borderRadius: 12,
                        fontSize: 12,
                        boxShadow: "0 12px 30px rgba(0,0,0,0.10)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="v"
                      stroke="var(--teal-dark)"
                      strokeWidth={3}
                      dot={{ r: 3, strokeWidth: 2, fill: "#ffffff" }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 text-[11px]" style={{ color: "var(--muted)" }}>
                Invoice rule: tasks completed on/before{" "}
                <span className="font-semibold" style={{ color: "var(--text)" }}>
                  {invoiceDate}
                </span>{" "}
                are considered claimed.
              </div>
            </div> */}
              {/* </section> */}
              {
                admin && id &&
                <MemoizedInvoiceTable projectId={id} />
              }

              {scopesBySection.main.length > 0 && (
                <MemoizedProjectStatusPanel tasks={toScopeTaskList(scopesBySection.main)} admin={admin} projectId={id} projectAssignees={projectDetail?.projectAssignees ?? []} />
              )}
              {scopesBySection.lod500.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1 mb-2 mt-4">LOD 500</h3>
                  <MemoizedProjectStatusPanel tasks={toScopeTaskList(scopesBySection.lod500)} admin={admin} projectId={id} projectAssignees={projectDetail?.projectAssignees ?? []} />
                </div>
              )}
              {scopesBySection.variation.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1 mb-2 mt-4">Variation (Optional)</h3>
                  <MemoizedProjectStatusPanel tasks={toScopeTaskList(scopesBySection.variation)} admin={admin} projectId={id} projectAssignees={projectDetail?.projectAssignees ?? []} />
                </div>
              )}
              {scopes.length === 0 && (
                <MemoizedProjectStatusPanel tasks={[]} admin={admin} projectId={id} projectAssignees={projectDetail?.projectAssignees ?? []} />
              )}
              {/* <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
            </div>

            <div className="lg:col-span-1">
              <AssigneesCard initial={assigneesSeed} />
            </div>
          </section> */}
            </main>
          </div>
        </div>
      </SidebarInset>
      {/* CUSTOM FULLSCREEN IMAGE PREVIEW MODAL */}
      {isImagePreviewOpen && (
        <div className="fixed inset-0 z-100 flex flex-col bg-slate-900/10 backdrop-blur-sm animate-in fade-in duration-200 overflow-hidden">

          {/* MODAL HEADER */}
          <nav className="flex h-16 items-center justify-between px-6 bg-white border-b shadow-sm shrink-0">
            <div className="flex items-center gap-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 leading-none">{project.title}</h2>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Project Image Preview</p>
              </div>
            </div>

            {/* VIEW CONTROLS */}
            <div className="flex items-center bg-slate-100 rounded-full px-2 py-1 border">
              <button
                onClick={() => setZoomLevel(prev => Math.max(0.4, prev - 0.1))}
                className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-white transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4 text-slate-600" />
              </button>
              <span className="text-[11px] font-mono font-bold w-12 text-center text-slate-600">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                onClick={() => setZoomLevel(prev => Math.min(3, prev + 0.1))}
                className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-white transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4 text-slate-600" />
              </button>
              <Separator orientation="vertical" className="mx-2 h-4" />
              <button
                onClick={() => { setZoomLevel(1); setImagePos({ x: 0, y: 0 }); }}
                className="text-[10px] font-bold uppercase h-8 px-2 flex items-center hover:bg-white rounded transition-colors"
                title="Reset Zoom"
              >
                <Maximize className="h-3 w-3 mr-1" /> Fit
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsImagePreviewOpen(false)}
                className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 transition-colors"
                title="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </nav>

          {/* VIEWPORT AREA */}
          <div
            className={`flex-1 flex overflow-hidden justify-center items-center bg-transparent p-8 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setIsImagePreviewOpen(false);
                setImagePos({ x: 0, y: 0 });
              }
            }}
          >
            <div
              className="relative transition-transform duration-75 ease-out shadow-2xl bg-white p-4 inline-block select-none"
              style={{
                transform: `translate(${imagePos.x}px, ${imagePos.y}px) scale(${zoomLevel})`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={(project as any).image}
                alt={project.title}
                className="max-h-[calc(100vh-12rem)] max-w-[calc(100vw-8rem)] object-contain block pointer-events-none"
              />
            </div>
          </div>
        </div>
      )}

      {projectDetail && (
        <AddAssigneeModal
          isOpen={isAddAssigneeModalOpen}
          onClose={() => setIsAddAssigneeModalOpen(false)}
          projectId={id!}
          existingAssigneeIds={(projectDetail.projectAssignees ?? []).map((a: ProjectAssignee) => a.employee_id)}
        />
      )}

    </>
  )
}

export default ProjectDetails
