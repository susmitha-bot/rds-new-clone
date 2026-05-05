import { useEffect, useState } from "react"
import { useNavigate, useParams, useLocation } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchScopeById, type ScopeAssignee } from "@/store/slices/scopeSlice"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ChevronRight, ChevronLeft, Camera, Calendar as CalendarIcon } from "lucide-react"
import { api } from "@/services/EventService"

interface Activity {
  id: number
  screenshot: string
  start_time: string
  end_time: string
  last_active_time: string
}

interface OngoingTask {
  id: number
  scope_id: number
  scope_title: string
  subtask_id: number | null
  subtask_title: string | null
  sheet_id: number | null
  sheet_name: string | null
}

interface WorkTask {
  id: number
  start_time: string
  end_time: string
  total_hours: string
  ongoing_task: OngoingTask | null
  activities: Activity[]
}

interface WorkDiaryResponse {
  page: number
  limit: number
  total_pages: number
  total_count: number
  data: Array<{
    employee_id: number
    work_tasks: WorkTask[]
  }>
}

const LIMIT = 12

const getTaskLabel = (ot: OngoingTask | null): string => {
  if (!ot) return "Unknown Task"
  if (ot.subtask_title && ot.sheet_name) return `${ot.subtask_title} / ${ot.sheet_name}`
  if (ot.scope_title && ot.sheet_name) return `${ot.scope_title} / ${ot.sheet_name}`
  if (ot.scope_title && ot.subtask_title) return `${ot.scope_title} / ${ot.subtask_title}`
  return ot.scope_title ?? "Task"
}

const formatTime = (isoOrTime: string): string => {
  if (!isoOrTime) return ""
  if (isoOrTime.includes("T")) {
    return new Date(isoOrTime).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "UTC"
    }) 
  }
  return isoOrTime
}

const ScreenshotItem = ({ activity }: { activity: Activity }) => {
  const [error, setError] = useState(false)

  return (
    <div className="space-y-2 group">
      <div className="aspect-video bg-slate-100 rounded-xl border border-slate-200 overflow-hidden relative shadow-sm group-hover:shadow-md transition-all">
        {activity.screenshot && !error ? (
          <img
            src={activity.screenshot}
            alt={`Screenshot at ${formatTime(activity.start_time)}`}
            className="w-full h-full object-cover"
            onError={() => setError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Camera className="w-8 h-8 text-slate-200 opacity-60" />
          </div>
        )}
      </div>
      <div className="flex items-center justify-between px-1">
        <span className="text-xs text-slate-400 font-mono">{formatTime(activity.end_time)}</span>
        <span className="text-xs text-slate-400 font-mono">{formatTime(activity.start_time)}</span>
      </div>
    </div>
  )
}

const WorkDairyScreenshots = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()
  const { id, scopeId } = useParams()

  const project = useAppSelector((s) => s.project.project)
  const { selectedScope, scopeDetailLoading, scopes } = useAppSelector((s) => s.scope)

  const scopeTitle =
    location.state?.scopeTitle ??
    scopes.find((s) => String(s.id) === String(scopeId))?.scope_title ??
    selectedScope?.scope_title ??
    scopeId

  const currentScopeFromList = scopes.find((s) => String(s.id) === String(scopeId))
  const teamMembers: ScopeAssignee[] =
    (selectedScope?.assignees as ScopeAssignee[]) ?? (currentScopeFromList?.assignees as ScopeAssignee[]) ?? []

  const [filterEmployeeId, setFilterEmployeeId] = useState<number | null>(null)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [page, setPage] = useState(1)
  const [diaryData, setDiaryData] = useState<WorkDiaryResponse | null>(null)
  const [diaryLoading, setDiaryLoading] = useState(false)

  useEffect(() => {
    if (id && scopeId) {
      dispatch(fetchScopeById({ projectId: id, scopeId }))
    }
  }, [id, scopeId, dispatch])

  // Reset selection when scope changes
  useEffect(() => {
    setFilterEmployeeId(null)
    setPage(1)
    setDiaryData(null)
  }, [scopeId])

  // Auto-select first team member after a scope reset (filterEmployeeId === null)
  useEffect(() => {
    if (filterEmployeeId === null && teamMembers.length > 0) {
      setFilterEmployeeId(teamMembers[0].employee_id)
    }
  }, [teamMembers, filterEmployeeId])

  // Fetch work diary data
  useEffect(() => {
    if (!id || !scopeId || filterEmployeeId === null) return
    const userId = localStorage.getItem("userId")
    setDiaryLoading(true)
    api
      .getEvents(
        `/api/v1/users/${userId}/project/${id}/scope/${scopeId}/workdiary?date=${selectedDate}&employee_id=${filterEmployeeId}&page=${page}&limit=${LIMIT}`
      )
      .then((res) => {
        const raw: WorkDiaryResponse = res.data?.response ?? res.data
        setDiaryData(raw)
      })
      .catch(() => setDiaryData(null))
      .finally(() => setDiaryLoading(false))
  }, [id, scopeId, filterEmployeeId, selectedDate, page])

  const workTasks = diaryData?.data?.[0]?.work_tasks ?? []
  const totalPages = diaryData?.total_pages ?? 1

  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">

        <header className="flex h-12 shrink-0 items-center border-b px-4 bg-white">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 h-4" />
            <span
              onClick={() => navigate(`/project/${id}`)}
              className="text-sm font-semibold text-slate-400 hover:text-slate-900 cursor-pointer"
            >
              {project?.projectTitle ?? "Project"}
            </span>
            <ChevronRight className="h-4 w-4 text-slate-300" />
            <span
              onClick={() => navigate(`/project/${id}/workdiary`)}
              className="text-sm font-semibold text-slate-400 hover:text-slate-900 cursor-pointer"
            >
              Work Diary
            </span>
            <ChevronRight className="h-4 w-4 text-slate-300" />
            <span className="text-sm font-semibold text-slate-900">{scopeTitle}</span>
          </div>
        </header>

        <main className="flex-1 overflow-hidden">
          <div className="h-full bg-white">
            <div className="mx-auto pt-4 p-6 lg:p-10  max-w-7xl animate-in fade-in slide-in-from-right-4">

              {/* Team Members */}
              <section className="mb-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">Active Team Members</h2>
                {scopeDetailLoading ? (
                  <div className="flex gap-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-16 w-44 rounded-xl border bg-slate-50 animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-4">
                    {teamMembers.map((assignee) => {
                      const emp = assignee.employee
                      return (
                        <div
                          key={assignee.employee_id}
                          onClick={() => {
                            setFilterEmployeeId(assignee.employee_id)
                            setPage(1)
                          }}
                          className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer min-w-50
                            ${filterEmployeeId === assignee.employee_id
                              ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900"
                              : "bg-white hover:border-slate-300"}`}
                        >
                          <div className="relative">
                            <Avatar className="h-10 w-10 border shadow-sm">
                              <AvatarImage src={emp.profilePic} alt={emp.name} />
                              <AvatarFallback className="bg-slate-100 text-slate-600 text-xs">
                                {emp.name.split(" ").map((n: string) => n[0]).join("")}
                              </AvatarFallback>
                            </Avatar>
                            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 bg-emerald-500 border-2 border-white rounded-full" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{emp.name}</p>
                            <p className="text-[10px] text-slate-500 font-medium">{emp.role}</p>
                          </div>
                        </div>
                      )
                    })}
                    {teamMembers.length === 0 && (
                      <p className="text-sm text-slate-400">No team members assigned to this scope.</p>
                    )}
                  </div>
                )}
              </section>

              {/* Work Evidence */}
              <section>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b pb-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">Work Evidence</h2>
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-slate-400" />
                    <Input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => {
                        setSelectedDate(e.target.value)
                        setPage(1)
                      }}
                      className="h-9 text-xs w-37.5"
                    />
                  </div>
                </div>

                {diaryLoading ? (
                  <div className="space-y-10">
                    {[...Array(2)].map((_, i) => (
                      <div key={i} className="flex gap-6">
                        <div className="flex flex-col items-center">
                          <div className="h-3 w-3 rounded-full bg-slate-200 animate-pulse mt-1" />
                          <div className="w-px flex-1 bg-slate-100 mt-2" />
                        </div>
                        <div className="flex-1 pb-10">
                          <div className="h-4 w-48 bg-slate-100 rounded animate-pulse mb-2" />
                          <div className="h-3 w-32 bg-slate-50 rounded animate-pulse mb-5" />
                          <div className="grid grid-cols-3 gap-4">
                            {[...Array(3)].map((_, j) => (
                              <div key={j} className="aspect-video bg-slate-100 rounded-xl animate-pulse" />
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : workTasks.length > 0 ? (
                  <>
                    <div className="space-y-0 max-h-[60vh] overflow-y-auto">
                      {workTasks.map((task, idx) => (
                        <div key={task.id} className="flex gap-6">
                          {/* Timeline spine */}
                          <div className="flex flex-col items-center shrink-0 w-5">
                            <div className="h-3 w-3 rounded-full bg-slate-900 border-2 border-white ring-2 ring-slate-200 mt-1 shrink-0 z-10" />
                            {idx < workTasks.length - 1 && (
                              <div className="w-px flex-1 bg-slate-200 mt-1" />
                            )}
                          </div>

                          {/* Task block */}
                          <div className={`flex-1 ${idx < workTasks.length - 1 ? "pb-10" : "pb-0"}`}>
                            <div className="mb-4">
                              <p className="text-sm font-bold text-slate-900">
                                {getTaskLabel(task.ongoing_task)}
                              </p>
                              <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                                {formatTime(task.start_time)} — {formatTime(task.end_time)}
                                {task.total_hours && (
                                  <span className="ml-2 text-slate-300">({task.total_hours})</span>
                                )}
                              </p>
                            </div>

                            {(task.activities ?? []).length > 0 ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {(task.activities ?? []).map((activity) => (
                                  <ScreenshotItem key={activity.id} activity={activity} />
                                ))}
                              </div>
                            ) : (
                              <div className="py-8 text-center border-2 border-dashed rounded-xl">
                                <Camera className="w-6 h-6 text-slate-200 mx-auto mb-2" />
                                <p className="text-xs text-slate-400">No screenshots for this task.</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    
                  </>
                ) : (
                  <div className="py-20 text-center border-2 border-dashed rounded-2xl">
                    <Camera className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                    <p className="text-sm text-slate-500 font-medium">No work diary entries found for this selection.</p>
                  </div>
                  
                )}
                {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-center gap-3 mt-3 pt-3 border-t">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          disabled={page <= 1}
                          className="h-8 w-8 p-0 border-slate-200"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <span className="text-xs text-slate-500 font-mono">
                          Page {page} of {totalPages}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                          disabled={page >= totalPages}
                          className="h-8 w-8 p-0 border-slate-200"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
              </section>
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default WorkDairyScreenshots
