import React, { useState, useEffect, useMemo } from "react"
import { Play, Timer, Calendar, CheckCircle2, FileText, ChevronDown } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardAction } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { StaffSidebar } from "@/components/staff/staff-sidebar"
import { StaffHeader } from "@/components/staff/staff-header"
import { useNavigate } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchEmployeeDashboard, fetchOngoingTracker } from "@/store/slices/dashboardSlice"
import { format, isToday, isYesterday, parseISO } from "date-fns"

const formatTime12 = (timeStr: string) => {
  if (!timeStr) return ""
  const [h, m] = timeStr.split(":").map(Number)
  const ampm = h >= 12 ? "PM" : "AM"
  const h12 = h % 12 || 12
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`
}

const parseTotalLogged = (str: string) => {
  if (!str) return { days: 0, hours: 0, minutes: 0, seconds: 0 }
  return {
    days:    parseInt(str.match(/(\d+)d/)?.[1]   ?? "0"),
    hours:   parseInt(str.match(/(\d+)hr/)?.[1]  ?? "0"),
    minutes: parseInt(str.match(/(\d+)min/)?.[1] ?? "0"),
    seconds: parseInt(str.match(/(\d+)sec/)?.[1] ?? "0"),
  }
}

interface Session {
  id: number;
  scopeName: string;
  projectName: string;
  duration: string;
  time: string;
  status: string;
}

interface TransformedSheet {
  id: string;
  name: string;
  status: string;
}

interface TransformedSubscope {
  id: string;
  name: string;
  hasSheets: boolean;
  sheets: TransformedSheet[];
}

interface TransformedScope {
  id: string;
  name: string;
  totalHours: number;
  assignedHours: number;
  status: string;
  priority: string;
  type: string;
  assignedSheets: TransformedSheet[];
  subscopes: TransformedSubscope[];
}

interface TransformedProject {
  id: number;
  projectName: string;
  dueDate: string;
  members: { name: string; avatar: string | undefined }[];
  scopes: TransformedScope[];
}

export default function StaffDashboard() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  
  const { employeeData, employeeLoading, trackerData } = useAppSelector((state) => state.dashboard)
  const [activeScopeId, setActiveScopeId] = useState<string | null>(null)
  const [activeSubscopeId, setActiveSubscopeId] = useState<string | null>(null)
  const [activeScopeSheetId, setActiveScopeSheetId] = useState<string | null>(null)
  const [activeSubSheetId, setActiveSubSheetId] = useState<string | null>(null)
  const [startingKey, setStartingKey] = useState<string | null>(null)
  const [expandedScopes, setExpandedScopes] = useState<Set<string>>(new Set())
  const [expandedSubscopes, setExpandedSubscopes] = useState<Set<string>>(new Set())
  const [expandedProjects, setExpandedProjects] = useState<Set<number>>(new Set())

  const toggleScope = (id: string) => setExpandedScopes(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  const toggleSubscope = (id: string) => setExpandedSubscopes(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })
  const toggleProject = (id: number) => setExpandedProjects(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })

  useEffect(() => {
    const userId = localStorage.getItem("userId")
    if (userId) {
      dispatch(fetchEmployeeDashboard({ userId: Number(userId) }))
      dispatch(fetchOngoingTracker({ userId: Number(userId) }))
    }
  }, [dispatch])

  useEffect(() => {
    const tracker = trackerData
    if (!tracker) return
    const refType = tracker.task_ref_type
    
    const sId = refType === "scope" && tracker.scope_id ? String(tracker.scope_id) : null
    const subId = (refType === "subtask" || refType === "subtask_sheet") && tracker.subtask_id ? String(tracker.subtask_id) : null
    const sSheetId = refType === "scope_sheet" && tracker.sheet_id ? String(tracker.sheet_id) : null
    const subSheetId = refType === "subtask_sheet" && tracker.sheet_id ? String(tracker.sheet_id) : null

    setActiveScopeId(sId)
    setActiveSubscopeId(refType === "subtask" && tracker.subtask_id ? String(tracker.subtask_id) : null)
    setActiveScopeSheetId(sSheetId)
    setActiveSubSheetId(subSheetId)

    let expandScopeId: string | null = tracker.scope_id ? String(tracker.scope_id) : null
    let expandSubId: string | null = subId

    if (employeeData?.projects) {
      for (const p of employeeData.projects) {
        let foundProj = false
        const scopes = p.scopes || []
        for (const s of scopes) {
          let foundScope = false
          if (String(s.id) === String(tracker.scope_id)) {
            foundProj = true
            foundScope = true
          }
          if (sSheetId) {
            const sheets = s.model_2d?.sheet_details || s.model_custom?.sheet_details || []
            if (sheets.some((sh: any) => String(sh.id) === sSheetId)) {
               foundProj = true
               foundScope = true
               expandScopeId = String(s.id)
            }
          }
          
          const subtasks = s.sub_tasks || []
          for (const sub of subtasks) {
            if (String(sub.id) === subId) {
              foundProj = true
              foundScope = true
              expandScopeId = String(s.id)
              expandSubId = String(sub.id)
            }
            if (subSheetId) {
              const sheets = sub.model_2d?.sheet_details || sub.model_custom?.sheet_details || []
              if (sheets.some((sh: any) => String(sh.id) === subSheetId)) {
                foundProj = true
                foundScope = true
                expandScopeId = String(s.id)
                expandSubId = String(sub.id)
              }
            }
          }
          if (foundScope) {
            setExpandedScopes(prev => new Set(prev).add(String(s.id)))
          }
        }
        if (foundProj) {
          setExpandedProjects(prev => new Set(prev).add(p.id))
        }
      }
    } else {
      if (expandScopeId) setExpandedScopes(prev => new Set(prev).add(expandScopeId!))
    }
    
    if (expandSubId) {
      setExpandedSubscopes(prev => new Set(prev).add(expandSubId))
    }
  }, [trackerData, employeeData])

  const workedTodayData = useMemo(() => {
    const workedStr: string = trackerData?.worked_today || "0h 0m"
    const hoursMatch = workedStr.match(/(\d+)h/)
    const minsMatch = workedStr.match(/(\d+)m/)
    const hours = hoursMatch ? parseInt(hoursMatch[1]) : 0
    const minutes = minsMatch ? parseInt(minsMatch[1]) : 0
    const totalMinutes = hours * 60 + minutes
    const percentage = Math.min(Math.round((totalMinutes / 480) * 100), 100)

    // Punch-in = earliest start_time in today's session group (times are "HH:mm:ss")
    let punchIn = "--:-- --"
    const todayGroup = employeeData?.activity_sessions?.[0]
    if (todayGroup?.sessions?.length > 0) {
      const earliest = [...todayGroup.sessions]
        .sort((a: any, b: any) => a.start_time.localeCompare(b.start_time))[0]
      punchIn = formatTime12(earliest.start_time)
    }

    return { hours, minutes, punchIn, percentage }
  }, [trackerData, employeeData])

  const transformedProjects = useMemo((): TransformedProject[] => {
    if (!employeeData?.projects) return []
    
    return employeeData.projects.map((p: any) => ({
      id: p.id,
      projectName: p.projectTitle,
      dueDate: p.endDate ? format(parseISO(p.endDate), 'MMM dd, yyyy') : 'TBD',
      members: p.projectAssignees?.map((a: any) => ({
        name: a.employee.name,
        avatar: a.employee.profilePic
      })) || [],
      scopes: p.scopes?.map((s: any) => {
        const scopeSheets = s.model_2d?.sheet_details || s.model_custom?.sheet_details || []
        return {
          id: String(s.id),
          name: s.scope_title,
          totalHours: s.total_progress_percentage || 0,
          assignedHours: s.estimated_hours || 0,
          status: s.status,
          priority: p.priority,
          type: scopeSheets.length > 0 ? "Sheet" : "Standard",
          assignedSheets: scopeSheets.map((sh: any) => ({
            id: String(sh.id),
            name: sh.sheet_name,
            status: sh.current_status === "completed" || sh.current_status === "COMPLETED" ? "completed" : sh.current_status || "created"
          })),
          subscopes: (s.sub_tasks || []).map((sub: any) => {
            const subSheets = sub.model_2d?.sheet_details || sub.model_custom?.sheet_details || []
            return {
              id: String(sub.id),
              name: sub.subtask_title,
              hasSheets: subSheets.length > 0,
              sheets: subSheets.map((sh: any) => ({
                id: String(sh.id),
                name: sh.sheet_name,
                status: sh.current_status === "completed" || sh.current_status === "COMPLETED" ? "completed" : sh.current_status || "created"
              }))
            }
          })
        }
      }) || []
    }))
  }, [employeeData])

  const activityGroups = useMemo(() => {
    if (!employeeData?.activity_sessions || employeeData.activity_sessions.length === 0) return []

    return employeeData.activity_sessions.map((group: any) => {
      let label = group.date
      try {
        const d = parseISO(group.date)
        if (isToday(d)) label = "Today"
        else if (isYesterday(d)) label = "Yesterday"
        else label = format(d, "MMM dd, yyyy")
      } catch {}

      const sessions: Session[] = (group.sessions || []).map((s: any) => ({
        id: s.task_id,
        scopeName: s.scope_title || "Unknown Task",
        projectName: s.project_title || "Project",
        duration: s.duration || "0h 0m",
        time: s.start_time
          ? `${formatTime12(s.start_time)}${s.end_time ? ` - ${formatTime12(s.end_time)}` : " - Now"}`
          : "",
        status: s.is_active ? "Active" : "Completed",
      }))

      return { date: label, sessions }
    })
  }, [employeeData])

  const allScopes = useMemo(() => transformedProjects.flatMap(p =>
    p.scopes.map(s => ({ ...s, projectName: p.projectName }))
  ), [transformedProjects]);

  const activeScope = allScopes.find(s => s.id === activeScopeId);
  const totalAssignedScopes = employeeData?.overview?.assigned_scopes_count || 0;
  const totalOverdueScopes = employeeData?.overview?.total_overdue_scopes || 0;

  const handleStart = async (
    key: string,
    payload: { task_ref_type: string; project_id: number; scope_id: number | null; subtask_id: number | null; sheet_id: number | null },
    onSuccess: () => void
  ) => {
    const userId = Number(localStorage.getItem("userId"))
    setStartingKey(key)
    try {
      await fetch(`${import.meta.env.VITE_DEVURL}/api/v1/users/${userId}/agent/task`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ employee_id: userId, date: new Date().toISOString().split("T")[0], ...payload }),
      })
      dispatch(fetchOngoingTracker({
        userId,
        scopeId: payload.scope_id,
        sheetId: payload.sheet_id,
        subtaskId: payload.subtask_id,
        taskRefType: payload.task_ref_type,
      }))
    } catch {}
    finally {
      setStartingKey(null)
      onSuccess()
    }
  }

  const handleStartScope = (scopeId: string, projectId: number) =>
    handleStart(`scope-${scopeId}`, { task_ref_type: "scope", project_id: projectId, scope_id: Number(scopeId), subtask_id: null, sheet_id: null }, () => {
      setActiveScopeId(scopeId); setActiveSubscopeId(null); setActiveScopeSheetId(null); setActiveSubSheetId(null)
    })

  const handleStartSubscope = (subId: string, scopeId: string, projectId: number) =>
    handleStart(`sub-${subId}`, { task_ref_type: "subtask", project_id: projectId, scope_id: Number(scopeId), subtask_id: Number(subId), sheet_id: null }, () => {
      setActiveSubscopeId(subId); setActiveScopeId(null); setActiveScopeSheetId(null); setActiveSubSheetId(null)
    })

  const handleStartScopeSheet = (sheetId: string, scopeId: string, projectId: number) =>
    handleStart(`ssheet-${sheetId}`, { task_ref_type: "scope_sheet", project_id: projectId, scope_id: Number(scopeId), subtask_id: null, sheet_id: Number(sheetId) }, () => {
      setActiveScopeSheetId(sheetId); setActiveScopeId(null); setActiveSubscopeId(null); setActiveSubSheetId(null)
    })

  const handleStartSubSheet = (sheetId: string, scopeId: string, subId: string, projectId: number) =>
    handleStart(`sssheet-${sheetId}`, { task_ref_type: "subtask_sheet", project_id: projectId, scope_id: Number(scopeId), subtask_id: Number(subId), sheet_id: Number(sheetId) }, () => {
      setActiveSubSheetId(sheetId); setActiveScopeId(null); setActiveSubscopeId(null); setActiveScopeSheetId(null)
    })

  if (employeeLoading && !employeeData) {
    return (
      <div className="flex items-center justify-center h-screen bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 border-4 border-[#187c75] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Loading Dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <SidebarProvider style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
      <StaffSidebar variant="inset" />
      <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
        <StaffHeader />
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 h-[calc(100vh-3rem)] overflow-y-auto">

          {/* 1. TOP METRICS */}
          <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:shadow-xs lg:px-6 sm:grid-cols-2 xl:grid-cols-4">

            {/* Punch In */}
            <Card className="@container/card">
              <CardHeader className="pb-2">
                <CardDescription>Punch In</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{workedTodayData.punchIn}</CardTitle>
                <CardAction>
                  <Badge variant="outline">{workedTodayData.punchIn !== '--:-- --' ? 'On Time' : 'Waiting'}</Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex flex-row items-center gap-1.5 text-sm pt-0">
                <div className="text-muted-foreground">{workedTodayData.punchIn !== '--:-- --' ? 'Shift Started' : 'No sessions today'}</div>
              </CardFooter>
            </Card>

            {/* Worked Today */}
            <Card className="@container/card">
              <CardHeader className="pb-2">
                <CardDescription>Worked Today</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{workedTodayData.hours}h {workedTodayData.minutes}m</CardTitle>
                <CardAction>
                  <Badge variant="outline">{trackerData?.is_active ? 'Active' : 'Standby'}</Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex flex-row items-center gap-1.5 text-sm pt-0">
                <div className="text-muted-foreground">{workedTodayData.percentage}% of daily goal</div>
              </CardFooter>
            </Card>

            {/* Total Overdue */}
            <Card className="@container/card">
              <CardHeader className="pb-2">
                <CardDescription>Total Overdue Scopes</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl ">{totalOverdueScopes.toString().padStart(2, '0')}</CardTitle>
                <CardAction>
                  <Badge variant="outline" className="">Attention</Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex flex-row items-center gap-1.5 text-sm pt-0">
                <div className="text-muted-foreground">Requires immediate review</div>
              </CardFooter>
            </Card>

            {/* Assigned Scopes */}
            <Card className="@container/card">
              <CardHeader className="pb-2">
                <CardDescription>Assigned Scopes</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{totalAssignedScopes.toString().padStart(2, '0')}</CardTitle>
                <CardAction>
                  <Badge variant="outline">Active Tasks</Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className="flex flex-row items-center gap-1.5 text-sm pt-0">
                <div className="text-muted-foreground">Total workspace scopes</div>
              </CardFooter>
            </Card>
          </div>

          {/* 2. MAIN CONTENT GRID — FIX: items-stretch so both columns match height */}
          <div className="px-4 lg:px-6 grid grid-cols-1 lg:grid-cols-3 gap-6 pb-6 ">

            {/* Left Side: Assigned Workspaces — FIX: h-full on wrapper and Card */}
            <div className="lg:col-span-2  flex-col   ">
              <Card className="w-full flex flex-col max-h-[900px] overflow-hidden">
                <CardHeader className="flex flex-col items-start gap-4 space-y-0 pb-8 sm:flex-row shrink-0">
                  <div className="grid flex-1 gap-1">
                    <CardTitle className="text-xl font-bold pb-2">Assigned Workspaces</CardTitle>
                    <CardDescription>Manage your active projects and assigned scopes</CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="px-6 flex-1 min-h-0 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                  <div className="pr-2 pb-6">
                    <div className="flex flex-col gap-4">
                      {transformedProjects.map((project) => (
                        <Card key={project.id} className="overflow-hidden border-border/50 bg-card">
                          <CardHeader
                            className="flex flex-row items-center justify-between border-b border-border/10 py-2 2xl:py-0 bg-muted/5 cursor-pointer hover:bg-muted/10 transition-colors"
                            onClick={() => toggleProject(project.id)}
                          >
                            <div className="space-y-1">
                              <CardTitle className="text-sm font-bold uppercase tracking-tight">{project.projectName}</CardTitle>
                            </div>
                            <div className="flex gap-3 items-center">
                              <div className="flex items-center gap-2">
                                <div className="flex -space-x-1.5">
                                  {project.members.map((m: any, i: number) => (
                                    <Avatar key={i} className="h-7 w-7 border-2 border-background shadow-xs">
                                      {m.avatar ? <AvatarImage src={m.avatar} /> : null}
                                      <AvatarFallback className="text-[7px] font-bold bg-muted text-muted-foreground">{m.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                  ))}
                                </div>
                              </div>
                              <Badge variant="secondary" className="gap-1.5 py-1 px-2.5 font-normal bg-background/50 border-border/50">
                                <Calendar className="size-3 text-muted-foreground" />
                                <span className="text-[10px]">Due {project.dueDate}</span>
                              </Badge>
                              <ChevronDown className={`h-4 w-4 ml-1 text-muted-foreground transition-transform duration-200 ${expandedProjects.has(project.id) ? 'rotate-180' : ''}`} />
                            </div>
                          </CardHeader>
                          {expandedProjects.has(project.id) && (
                            <CardContent className="p-0">
                              {project.scopes.length === 0 ? (
                                <div className="p-6 text-center text-sm font-medium text-muted-foreground bg-muted/5">
                                  No scopes currently assigned under this project.
                                </div>
                              ) : (
                                <div className="divide-y divide-border/5">
                                  {project.scopes.map((scope) => {
                                const indicatorColor = scope.status === "Overdue" ? "rgba(201, 106, 106, 0.75)" : "#79bdb8";
                                const isActive =
                                  activeScopeId === scope.id ||
                                  (activeScopeSheetId !== null && scope.assignedSheets.some(sh => sh.id === activeScopeSheetId)) ||
                                  (activeSubscopeId !== null && scope.subscopes.some(sub => sub.id === activeSubscopeId)) ||
                                  (activeSubSheetId !== null && scope.subscopes.some(sub => sub.sheets.some(sh => sh.id === activeSubSheetId)));

                                return (
                                  <div key={scope.id} className={`transition-all duration-200 border-l-3 ${isActive ? 'bg-zinc-50 border-x-[#187c75] shadow-sm' : 'border-transparent hover:bg-muted/5'}`}>
                                    <div
                                      className={`2xl:grid grid-cols-4 flex justify-between items-center p-3.5 relative cursor-pointer hover:bg-muted/10 transition-colors border-b border-border/10`}
                                      onClick={() => toggleScope(scope.id)}
                                    >
                                      {/* Column 1: Scope Progress */}
                                      <div className="flex w-57.5 items-center col-span-1 gap-3">
                                        <div className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border border-border/10" style={{ backgroundColor: indicatorColor.includes('rgba') ? indicatorColor.replace('0.75', '0.1') : `${indicatorColor}15` }}>
                                          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: indicatorColor }} />
                                        </div>
                                        <div className="space-y-0.5">
                                          <p 
                                            className="text-sm font-semibold truncate max-w-37.5 cursor-pointer hover:underline hover:text-primary transition-all"
                                            onClick={(e) => { e.stopPropagation(); navigate(`/staff/scope/${scope.id}`); }}
                                          >
                                            {scope.name}
                                          </p>
                                          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                                            LOGGED: <span className="text-foreground font-black">{scope.totalHours}H</span>
                                          </p>
                                        </div>
                                      </div>

                                      {/* Column 2: Assigned Hours */}
                                      <div className="flex flex-col gap-0.5 items-center px-2">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">Assigned Hours</p>
                                        <p className="text-xs font-black text-zinc-900">{scope.assignedHours}h</p>
                                      </div>

                                      {/* Column 3: Priority */}
                                      <div className="flex items-center justify-center px-2">
                                        <Badge
                                          variant="outline"
                                          className={`text-[8px] px-2 py-0 h-4 font-black uppercase tracking-tighter ${scope.priority === 'High' ? 'border-[#e6a1a1] text-[#d48181] bg-[#d48181]/10' :
                                            scope.priority === 'Medium' ? 'border-amber-500/50 text-amber-600/50 bg-amber-300/10' :
                                              'border-[#79bdb8] text-[#79bdb8] bg-[#79bdb8]/10'
                                            }`}
                                        >
                                          {scope.priority}
                                        </Badge>
                                      </div>

                                      {/* Column 4: Actions */}
                                      <div className="flex justify-end gap-2 items-center">
                                        {scope.type === "Sheet" && (
                                          <Badge variant="outline" className="text-[8px] px-2 py-0 h-5 font-bold uppercase tracking-tighter border-muted-foreground/30 text-muted-foreground">
                                            <FileText className="size-2.5 mr-1" />
                                            {scope.assignedSheets?.length || 0} Sheets
                                          </Badge>
                                        )}
                                        
                                        {scope.status === "Reassigned" ? (
                                          <Badge variant="outline" className="h-7 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 px-4 bg-red-50 text-red-600 border-red-100 rounded-full">
                                            Reassigned
                                          </Badge>
                                        ) : scope.assignedSheets.length === 0 && scope.subscopes.length === 0 && (
                                          isActive ? (
                                            <Button
                                              onClick={(e) => e.stopPropagation()}
                                              size="sm"
                                              className="h-7 text-[9px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 px-4 bg-white text-[#187c75] border border-[#187c75]/30 hover:bg-zinc-50 shadow-sm rounded-full"
                                              variant="outline"
                                            >
                                              <span className="relative flex h-1.5 w-1.5">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#187c75] opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#187c75]"></span>
                                              </span>
                                              Ongoing
                                            </Button>
                                          ) : (
                                            <Button
                                              onClick={(e) => { e.stopPropagation(); handleStartScope(scope.id, project.id) }}
                                              size="sm"
                                              className="h-7 text-[9px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 px-4 bg-white border border-border/50 text-primary hover:border-primary hover:bg-white hover:text-primary rounded-full shadow-sm"
                                              variant="default"
                                            >
                                              {startingKey === `scope-${scope.id}` ? (
                                                <><span className="h-2 w-2 border-2 border-current border-t-transparent rounded-full animate-spin" />Starting...</>
                                              ) : (
                                                <><Play className="size-2.5 fill-current" />START</>
                                              )}
                                            </Button>
                                          )
                                        )}
                                        {(scope.assignedSheets.length > 0 || scope.subscopes.length > 0) && (
                                          <ChevronDown className={`h-4 w-4 ml-1 text-muted-foreground transition-transform duration-200 ${expandedScopes.has(scope.id) ? 'rotate-180' : ''}`} />
                                        )}
                                      </div>
                                    </div>

                                    {/* Scope sheets */}
                                    {expandedScopes.has(scope.id) && scope.assignedSheets.length > 0 && (
                                      <div className="border-t border-border/10 bg-muted/5">
                                        {scope.assignedSheets.map((sheet: any, si: number) => (
                                          <div key={sheet.id} className={`flex items-center justify-between px-4 py-2 ${si < scope.assignedSheets.length - 1 ? 'border-b border-border/5' : ''}`}>
                                            <div className="flex items-center gap-2.5 pl-11">
                                              <FileText className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                                              <p className="text-[11px] font-semibold text-foreground">{sheet.name}</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                              {sheet.status === "completed" ? (
                                                <Badge variant="outline" className="text-[8px] px-2 py-0 h-4 font-bold uppercase tracking-tighter border-[#79bdb8] text-[#79bdb8] bg-[#79bdb8]/10">Done</Badge>
                                              ) : activeScopeSheetId === sheet.id ? (
                                                <Button size="sm" variant="outline" onClick={(e) => e.stopPropagation()} className="h-6 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 px-3 bg-white text-[#187c75] border border-[#187c75]/30 hover:bg-zinc-50 shadow-sm rounded-full">
                                                  <span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#187c75] opacity-75" /><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#187c75]" /></span>
                                                  Ongoing
                                                </Button>
                                              ) : (
                                                <Button size="sm" variant="default" onClick={(e) => { e.stopPropagation(); handleStartScopeSheet(sheet.id, scope.id, project.id) }} className="h-6 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 px-3 bg-white border border-border/50 text-primary hover:border-primary hover:bg-white hover:text-primary rounded-full">
                                                  {startingKey === `ssheet-${sheet.id}` ? <><span className="h-1.5 w-1.5 border-2 border-current border-t-transparent rounded-full animate-spin" />Starting...</> : <><Play className="size-2.5 fill-current" />START</>}
                                                </Button>
                                              )}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}

                                    {/* Subscopes */}
                                    {expandedScopes.has(scope.id) && scope.subscopes.length > 0 && (
                                      <div className="border-t border-border/10">
                                        {scope.subscopes.map((sub, subi) => (
                                          <div key={sub.id} className={subi < scope.subscopes.length - 1 ? 'border-b border-border/5' : ''}>
                                            <div 
                                              className="flex items-center justify-between px-4 py-2 pl-8 hover:bg-muted/10 relative cursor-pointer transition-colors border-b border-border/10"
                                              onClick={() => toggleSubscope(sub.id)}
                                            >
                                              <div className="flex items-center gap-2.5">
                                                <div className="h-1.5 w-1.5 rounded-full bg-slate-300 shrink-0 ml-3" />
                                                <p 
                                                  className="text-[11px] font-semibold text-slate-600 cursor-pointer hover:underline hover:text-primary transition-all"
                                                  onClick={(e) => { e.stopPropagation(); navigate(`/staff/scope/${scope.id}/subscope/${sub.id}`); }}
                                                >
                                                  {sub.name}
                                                </p>
                                                {sub.hasSheets && (
                                                  <Badge variant="outline" className="text-[7px] px-1.5 py-0 h-3.5 font-bold uppercase tracking-tighter border-muted-foreground/20 text-muted-foreground">
                                                    <FileText className="size-2 mr-0.5" />{sub.sheets.length} Sheets
                                                  </Badge>
                                                )}
                                              </div>
                                              <div className="flex items-center gap-2">
                                                {sub.sheets.length === 0 ? (
                                                  activeSubscopeId === sub.id ? (
                                                    <Button size="sm" variant="outline" onClick={(e) => e.stopPropagation()} className="h-6 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 px-3 bg-white text-[#187c75] border border-[#187c75]/30 hover:bg-zinc-50 shadow-sm rounded-full">
                                                      <span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#187c75] opacity-75" /><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#187c75]" /></span>
                                                      Ongoing
                                                    </Button>
                                                  ) : (
                                                    <Button size="sm" variant="default" onClick={(e) => { e.stopPropagation(); handleStartSubscope(sub.id, scope.id, project.id) }} className="h-6 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 px-3 bg-white border border-border/50 text-primary hover:border-primary hover:bg-white hover:text-primary rounded-full">
                                                      {startingKey === `sub-${sub.id}` ? <><span className="h-1.5 w-1.5 border-2 border-current border-t-transparent rounded-full animate-spin" />Starting...</> : <><Play className="size-2.5 fill-current" />START</>}
                                                    </Button>
                                                  )
                                                ) : (
                                                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${expandedSubscopes.has(sub.id) ? 'rotate-180' : ''}`} />
                                                )}
                                              </div>
                                            </div>
                                            {/* Subscope sheets */}
                                            {expandedSubscopes.has(sub.id) && sub.sheets.length > 0 && (
                                              <div className="bg-slate-50/50">
                                                {sub.sheets.map((sh, shi) => (
                                                  <div key={sh.id} className={`flex items-center justify-between px-4 py-1.5 pl-16 ${shi < sub.sheets.length - 1 ? 'border-b border-border/5' : ''}`}>
                                                    <div className="flex items-center gap-2">
                                                      <FileText className="h-3 w-3 text-muted-foreground/40 shrink-0" />
                                                      <p className="text-[10px] font-medium text-slate-500">{sh.name}</p>
                                                    </div>
                                                    {sh.status === "completed" ? (
                                                      <Badge variant="outline" className="text-[7px] px-1.5 py-0 h-3.5 font-bold uppercase tracking-tighter border-[#79bdb8] text-[#79bdb8] bg-[#79bdb8]/10">Done</Badge>
                                                    ) : activeSubSheetId === sh.id ? (
                                                      <Button size="sm" variant="outline" onClick={(e) => e.stopPropagation()} className="h-5 text-[8px] font-bold uppercase tracking-wider flex items-center gap-1 px-2 bg-white text-[#187c75] border border-[#187c75]/30 hover:bg-zinc-50 shadow-sm rounded-full">
                                                        <span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#187c75] opacity-75" /><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#187c75]" /></span>
                                                        Ongoing
                                                      </Button>
                                                    ) : (
                                                      <Button size="sm" variant="default" onClick={(e) => { e.stopPropagation(); handleStartSubSheet(sh.id, scope.id, sub.id, project.id) }} className="h-5 text-[8px] font-bold uppercase tracking-wider flex items-center gap-1 px-2 bg-white border border-border/50 text-primary hover:border-primary hover:bg-white hover:text-primary rounded-full">
                                                        {startingKey === `sssheet-${sh.id}` ? <><span className="h-1.5 w-1.5 border-2 border-current border-t-transparent rounded-full animate-spin" />Starting...</> : <><Play className="size-2 fill-current" />START</>}
                                                      </Button>
                                                    )}
                                                  </div>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    )}

                                  </div>
                                )
                              })}
                            </div>
                            )}
                          </CardContent>
                          )}
                        </Card>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Side: Active Tracker & Activity Feed — FIX: h-full so it stretches to match left */}
            <div className="lg:col-span-1 flex flex-col gap-6  ">

              {/* Ongoing Scope Tracker */}
              <Card className="relative shrink-0 overflow-hidden border-border/50 @container/card">
                <CardHeader className="pb-2">
                  <CardDescription className="text-center">Ongoing Tracker</CardDescription>
                  <CardTitle className="text-center text-sm font-bold uppercase tracking-widest text-zinc-800 mt-1">
                    {trackerData?.is_active ? (trackerData.project_title || activeScope?.projectName) : 'Standby'}
                  </CardTitle>
                </CardHeader>

                <CardContent className="flex flex-col items-center justify-center p-8 space-y-6">
                  <div className="relative">
                    <div className={`w-48 h-48 rounded-full flex flex-col items-center justify-center transition-all duration-500 ${trackerData?.is_active ? 'bg-zinc-50 ring-4 ring-[#187c75]/20 shadow-xl border-12 border-[#187c75]/5' : 'bg-muted/30 ring-2 ring-border/50 border-12 border-zinc-100'
                      }`}>
                      {(() => {
                        const t = parseTotalLogged(trackerData?.total_logged_hours ?? "")
                        const isActive = !!trackerData?.is_active
                        const numColor = isActive ? "text-zinc-900" : "text-muted-foreground/30"
                        const unitColor = isActive ? "text-muted-foreground" : "text-muted-foreground/20"

                        // Build primary display segments — always show at least h + m
                        const primary: { v: number; u: string }[] = []
                        if (t.days > 0) primary.push({ v: t.days, u: "d" })
                        primary.push({ v: t.days > 0 ? t.hours : t.hours, u: "h" })
                        if (t.days === 0) primary.push({ v: t.minutes, u: "m" })

                        // Scale font down so 3 segments never overflow the circle
                        const numSize = primary.length >= 3 ? "text-3xl" : "text-5xl"
                        const unitSize = primary.length >= 3 ? "text-[9px]" : "text-sm"

                        return (
                          <div className="text-center px-1">
                            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-2">Total Logged</p>
                            <div className="flex items-end justify-center gap-1 leading-none flex-wrap">
                              {primary.map(({ v, u }) => (
                                <div key={u} className="flex items-end gap-0.5">
                                  <span className={`${numSize} font-black tabular-nums tracking-tighter transition-colors ${numColor}`}>
                                    {String(v).padStart(2, "0")}
                                  </span>
                                  <span className={`${unitSize} font-bold mb-1 transition-colors ${unitColor}`}>{u}</span>
                                </div>
                              ))}
                            </div>
                            {/* Secondary: minutes when days shown, always seconds */}
                            <div className="flex items-center justify-center gap-2 mt-1.5">
                              {t.days > 0 && (
                                <span className="text-[10px] font-mono font-bold text-muted-foreground/50 tabular-nums">
                                  {String(t.minutes).padStart(2, "0")}m
                                </span>
                              )}
                              <span className="text-[10px] font-mono font-bold text-muted-foreground/40 tabular-nums">
                                {String(t.seconds).padStart(2, "0")}s
                              </span>
                            </div>
                          </div>
                        )
                      })()}

                      {trackerData?.is_active && (
                        <div className="absolute -bottom-2 flex items-center gap-1.5 bg-zinc-900 text-white px-3 py-1 rounded-full shadow-lg">
                          <span className="h-1 w-1 rounded-full bg-zinc-100 animate-pulse" />
                          <span className="text-[8px] font-black uppercase tracking-widest">Active</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-center w-full">
                    <h4 className="text-sm font-bold text-foreground line-clamp-1">{trackerData?.is_active ? (trackerData.scope_title || trackerData.subtask_title || trackerData.sheet_title || activeScope?.name || 'No active scope') : 'No active scope'}</h4>
                    <p className="text-[10px] text-muted-foreground uppercase mt-1">Personnel Tracking Mode</p>
                  </div>
                </CardContent>
              </Card>

              {/* USER ACTIVITY SESSIONS */}
              <div className="flex flex-col min-h-0">
                <Card className="border-border/50 bg-card overflow-hidden flex flex-col max-h-[420px]">
                  <CardHeader className="border-b border-gray-100 flex flex-row items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-xl font-bold">My Activity Sessions</CardTitle>
                    </div>
                    <button className="text-gray-300 hover:text-black transition-colors cursor-pointer">
                      <span className="text-lg">⋮</span>
                    </button>
                  </CardHeader>
                  <CardContent className="p-0 flex-1 flex flex-col overflow-hidden">
                    <div className="flex-1 overflow-y-auto min-h-0 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                      <div className="divide-y divide-border/5">
                        {activityGroups.length > 0 ? activityGroups.map((group: { date: string; sessions: Session[] }) => (
                          <div key={group.date} className="p-4 space-y-3">
                            <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                              {group.date}
                              <div className="flex-1 h-px bg-border/10" />
                            </h4>
                            <div className="space-y-3">
                              {group.sessions.map((session: Session) => (
                                <div key={session.id} className="flex gap-3">
                                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border border-border/10 ${session.status === 'Active' ? 'bg-zinc-100 border-zinc-200' : 'bg-muted/20'}`}>
                                    {session.status === 'Active' ? (
                                      <Timer className="size-4 text-zinc-900 animate-pulse" />
                                    ) : (
                                      <CheckCircle2 className="size-4 text-muted-foreground/60" />
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-[12px] font-bold text-zinc-900 truncate">{session.scopeName}</p>
                                    <div className="flex items-center justify-between mt-0.5">
                                      <span className="text-[9px] font-medium text-muted-foreground uppercase">{session.projectName}</span>
                                      <span className="text-[10px] font-bold text-zinc-900 tabular-nums">{session.duration}</span>
                                    </div>
                                    <p className="text-[8px] font-medium text-muted-foreground/60 uppercase mt-0.5 tracking-tighter">{session.time}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )) : (
                          <div className="flex flex-col items-center justify-center py-10 gap-2 text-center">
                            <CheckCircle2 className="size-5 text-muted-foreground/30" />
                            <p className="text-[11px] font-semibold text-muted-foreground/50 uppercase tracking-wide">No activity yet</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Mobile Activity Card (Hidden on Desktop) */}
            <div className="lg:hidden col-span-1">
              <div className="p-4 bg-muted/10 rounded-xl border border-border/50 text-center">
                <p className="text-[10px] font-black text-muted-foreground uppercase">Activity logs are better viewed on Desktop</p>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

function CardFooter({ children, className }: { children: React.ReactNode, className?: string }) {
  return <div className={`flex px-6 pb-4 ${className}`}>{children}</div>
}