import React, { useState, useEffect, useMemo } from "react"
import { Play, Timer, Calendar, CheckCircle2, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardAction } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { StaffSidebar } from "@/components/staff/staff-sidebar"
import { StaffHeader } from "@/components/staff/staff-header"
import { useNavigate } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchEmployeeDashboard } from "@/store/slices/dashboardSlice"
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

interface TransformedScope {
  id: string;
  name: string;
  totalHours: number;
  assignedHours: number;
  status: string;
  priority: string;
  type: string;
  assignedSheets: TransformedSheet[];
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
  
  const { employeeData, employeeLoading } = useAppSelector((state) => state.dashboard)
  const [activeScopeId, setActiveScopeId] = useState<string | null>(null)
  const [activeSheetId, setActiveSheetId] = useState<string | null>(null)
  const [startingTaskId, setStartingTaskId] = useState<string | null>(null)

  useEffect(() => {
    const userId = localStorage.getItem("userId")
    if (userId) {
      dispatch(fetchEmployeeDashboard({ userId: Number(userId) }))
    }
  }, [dispatch])

  // Set default active scope if none selected and data loaded
  useEffect(() => {
    if (employeeData?.ongoing_tracker?.scope_id) {
      setActiveScopeId(String(employeeData.ongoing_tracker.scope_id))
    }
  }, [employeeData])

  const workedTodayData = useMemo(() => {
    const tracker = employeeData?.ongoing_tracker
    const workedStr: string = tracker?.worked_today || "0h 0m"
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
  }, [employeeData])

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
      scopes: p.scopes?.map((s: any) => ({
        id: String(s.id),
        name: s.scope_title,
        totalHours: s.total_progress_percentage || 0,
        assignedHours: s.estimated_hours || 0,
        status: s.status,
        priority: p.priority,
        type: s.model_2d ? "Sheet" : "Standard",
        assignedSheets: s.model_2d?.sheet_details?.map((sh: any) => ({
          id: String(sh.id),
          name: sh.sheet_name,
          status: sh.current_status === "COMPLETED" ? "Completed" : "Pending"
        })) || []
      })) || []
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

  const handleStartScope = async (scopeId: string, projectId: number) => {
    const userId = Number(localStorage.getItem("userId"))
    setStartingTaskId(scopeId)
    try {
      await fetch(`${import.meta.env.VITE_DEVURL}/api/v1/users/${userId}/agent/task`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          employee_id: userId,
          task_ref_type: "scope",
          project_id: projectId,
          scope_id: Number(scopeId),
          subtask_id: null,
          sheet_id: null,
          date: new Date().toISOString().split("T")[0],
        }),
      })
    } catch {
      // fail silently — UI still reflects the click
    } finally {
      setStartingTaskId(null)
      setActiveScopeId(scopeId)
      setActiveSheetId(null)
    }
  }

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
                  <Badge variant="outline">{activeScopeId ? 'Active' : 'Standby'}</Badge>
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
              <Card className="w-full flex flex-col min-h-[950px] overflow-y-auto   ">
                <CardHeader className="flex flex-col items-start gap-4 space-y-0 pb-8 sm:flex-row shrink-0">
                  <div className="grid flex-1 gap-1">
                    <CardTitle className="text-xl font-bold pb-2">Assigned Workspaces</CardTitle>
                    <CardDescription>Manage your active projects and assigned scopes</CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="px-6 flex-1 min-h-0">
                  <div className="pr-2 pb-6">
                    <div className="flex flex-col gap-4">
                      {transformedProjects.map((project) => (
                        <Card key={project.id} className="overflow-hidden border-border/50 bg-card">
                          <CardHeader className="flex flex-row items-center justify-between border-b border-border/10 py-2 2xl:py-0 bg-muted/5">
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
                            </div>
                          </CardHeader>
                          <CardContent className="p-0">
                            <div className="divide-y divide-border/5">
                              {project.scopes.map((scope) => {
                                const indicatorColor = scope.status === "Overdue" ? "rgba(201, 106, 106, 0.75)" : "#79bdb8";
                                const isActive = activeScopeId === scope.id;

                                return (
                                  <div key={scope.id} className={`transition-all duration-200 border-l-3 ${isActive ? 'bg-zinc-50 border-x-[#187c75] shadow-sm' : 'border-transparent hover:bg-muted/5'}`}>
                                    <div
                                      className={`2xl:grid grid-cols-4 flex justify-between items-center p-3.5 cursor-pointer`}
                                      onClick={() => navigate(`/staff/scope/${scope.id}`)}
                                    >
                                      {/* Column 1: Scope Progress */}
                                      <div className="flex w-57.5 items-center col-span-1 gap-3">
                                        <div className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border border-border/10" style={{ backgroundColor: indicatorColor.includes('rgba') ? indicatorColor.replace('0.75', '0.1') : `${indicatorColor}15` }}>
                                          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: indicatorColor }} />
                                        </div>
                                        <div className="space-y-0.5">
                                          <p className="text-sm font-semibold truncate max-w-37.5">{scope.name}</p>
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
                                        
                                        {isActive ? (
                                          <Button
                                            onClick={(e) => {
                                              e.stopPropagation()
                                            }}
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
                                        ) : scope.status === "Reassigned" ? (
                                          <Badge variant="outline" className="h-7 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 px-4 bg-red-50 text-red-600 border-red-100 rounded-full">
                                            Reassigned
                                          </Badge>
                                        ) : (
                                          <Button
                                            onClick={(e) => {
                                              e.stopPropagation()
                                              handleStartScope(scope.id, project.id)
                                            }}
                                            size="sm"
                                            className="h-7 text-[9px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 px-4 bg-white border border-border/50 text-primary hover:border-primary hover:bg-white hover:text-primary rounded-full shadow-sm"
                                            variant="default"
                                          >
                                            {startingTaskId === scope.id ? (
                                              <>
                                                <span className="h-2 w-2 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                                Starting...
                                              </>
                                            ) : (
                                              <>
                                                <Play className="size-2.5 fill-current" />
                                                START
                                              </>
                                            )}
                                          </Button>
                                        )}
                                      </div>
                                    </div>

                                    {/* Sheet list for sheet-type scopes */}
                                    {scope.type === "Sheet" && scope.assignedSheets && scope.assignedSheets.length > 0 && (
                                      <div className="border-t border-border/10 bg-muted/5 max-h-[250px] overflow-y-auto">
                                        {scope.assignedSheets.map((sheet: any, si: number) => (
                                          <div key={sheet.id} className={`flex items-center justify-between px-4 py-2 ${si < scope.assignedSheets!.length - 1 ? 'border-b border-border/5' : ''}`}>
                                            <div className="flex items-center gap-2.5 pl-11">
                                              <FileText className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                                              <div>
                                                <p className="text-[11px] font-semibold text-foreground">{sheet.name}</p>
                                              </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                              {sheet.status === "Completed" ? (
                                                <Badge variant="outline" className="text-[8px] px-2 py-0 h-4 font-bold uppercase tracking-tighter border-[#79bdb8] text-[#79bdb8] bg-[#79bdb8]/10">Done</Badge>
                                              ) : activeSheetId === sheet.id ? (
                                                <Button
                                                  onClick={(e) => { e.stopPropagation(); setActiveSheetId(null) }}
                                                  size="sm"
                                                  variant="outline"
                                                  className="h-6 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 px-3 bg-white text-[#187c75] border border-[#187c75]/30 hover:bg-zinc-50 shadow-sm rounded-full"
                                                >
                                                  <span className="relative flex h-1.5 w-1.5">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#187c75] opacity-75" />
                                                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#187c75]" />
                                                  </span>
                                                  Ongoing
                                                </Button>
                                              ) : (
                                                <Button
                                                  onClick={(e) => { e.stopPropagation(); handleStartScope(scope.id, project.id) }}
                                                  size="sm"
                                                  variant="default"
                                                  className="h-6 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 px-3 bg-white border border-border/50 text-primary hover:border-primary hover:bg-white hover:text-primary rounded-full"
                                                >
                                                  <Play className="size-2.5 fill-current" />
                                                  START
                                                </Button>
                                              )}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}

                                  </div>
                                )
                              })}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Side: Active Tracker & Activity Feed — FIX: h-full so it stretches to match left */}
            <div className="lg:col-span-1 flex flex-col gap-6 max-h-[950px] ">

              {/* Ongoing Scope Tracker */}
              <Card className="relative shrink-0 overflow-hidden border-border/50 @container/card">
                <CardHeader className="pb-2">
                  <CardDescription className="text-center">Ongoing Tracker</CardDescription>
                  <CardTitle className="text-center text-sm font-bold uppercase tracking-widest text-zinc-800 mt-1">
                    {activeScopeId ? activeScope?.projectName : 'Standby'}
                  </CardTitle>
                </CardHeader>

                <CardContent className="flex flex-col items-center justify-center p-8 space-y-6">
                  <div className="relative">
                    <div className={`w-48 h-48 rounded-full flex flex-col items-center justify-center transition-all duration-500 ${activeScopeId ? 'bg-zinc-50 ring-4 ring-[#187c75]/20 shadow-xl border-12 border-[#187c75]/5' : 'bg-muted/30 ring-2 ring-border/50 border-12 border-zinc-100'
                      }`}>
                      {(() => {
                        const t = parseTotalLogged(employeeData?.ongoing_tracker?.total_logged_hours ?? "")
                        const isActive = !!employeeData?.ongoing_tracker?.is_active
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

                      {activeScopeId && (
                        <div className="absolute -bottom-2 flex items-center gap-1.5 bg-zinc-900 text-white px-3 py-1 rounded-full shadow-lg">
                          <span className="h-1 w-1 rounded-full bg-zinc-100 animate-pulse" />
                          <span className="text-[8px] font-black uppercase tracking-widest">Active</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-center w-full">
                    <h4 className="text-sm font-bold text-foreground line-clamp-1">{activeScopeId ? activeScope?.name : 'No active scope'}</h4>
                    <p className="text-[10px] text-muted-foreground uppercase mt-1">Personnel Tracking Mode</p>
                  </div>
                </CardContent>
              </Card>

              {/* USER ACTIVITY SESSIONS — FIX: flex-1 + flex flex-col so it fills remaining height */}
              <div className="flex-1 flex flex-col min-h-0">
                <Card className="border-border/50 bg-card overflow-hidden flex flex-col flex-1">
                  <CardHeader className="border-b border-gray-100 flex flex-row items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-xl font-bold">My Activity Sessions</CardTitle>
                    </div>
                    <button className="text-gray-300 hover:text-black transition-colors cursor-pointer">
                      <span className="text-lg">⋮</span>
                    </button>
                  </CardHeader>
                  {/* FIX: flex-1 + overflow-y-auto replaces fixed max-h-[400px] */}
                  <CardContent className="p-0 flex-1 flex flex-col max-h-95">
                    <div className="flex-1 overflow-y-auto min-h-0">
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