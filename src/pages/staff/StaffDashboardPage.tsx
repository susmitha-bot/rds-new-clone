"use client"

import React, { useState } from "react"
import { Play, Timer, Calendar, CheckCircle2, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardAction } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { StaffSidebar } from "@/components/staff/staff-sidebar"
import { StaffHeader } from "@/components/staff/staff-header"
import { projectData } from "@/data/staff-dashboard-data"
import { useNavigate } from "react-router-dom"

interface Session {
  id: number;
  scopeName: string;
  projectName: string;
  duration: string;
  time: string;
  status: string;
}

interface ActivityGroup {
  date: string;
  sessions: Session[];
}

const userActivitySessions: ActivityGroup[] = [
  {
    date: "Today",
    sessions: [
      { id: 1, scopeName: "Electrical Load Analysis", projectName: "Next DC", duration: "2h 15m", time: "09:30 AM - 11:45 AM", status: "Completed" },
      { id: 2, scopeName: "Cable Tray Routing", projectName: "Next DC", duration: "1h 30m", time: "01:00 PM - 02:30 PM", status: "Active" }
    ]
  },
  {
    date: "Yesterday",
    sessions: [
      { id: 3, scopeName: "Steel Detailing", projectName: "High Street", duration: "4h 00m", time: "10:00 AM - 02:00 PM", status: "Completed" },
      { id: 4, scopeName: "Project Consultation", projectName: "RDS Design", duration: "0h 45m", time: "03:00 PM - 03:45 PM", status: "Completed" },
      { id: 5, scopeName: "Site Inspection", projectName: "Next DC", duration: "1h 15m", time: "04:30 PM - 05:45 PM", status: "Completed" }
    ]
  },
  {
    date: "Feb 01, 2026",
    sessions: [
      { id: 6, scopeName: "Documentation Review", projectName: "High Street", duration: "2h 30m", time: "09:00 AM - 11:30 AM", status: "Completed" },
      { id: 7, scopeName: "BIM Coordination", projectName: "Next DC", duration: "3h 15m", time: "01:00 PM - 04:15 PM", status: "Completed" }
    ]
  }

]


export default function StaffDashboard() {
  const navigate = useNavigate()
  const [activeScopeId, setActiveScopeId] = useState<string | null>("s1")
  const [activeSheetId, setActiveSheetId] = useState<string | null>(null)



  const allScopes = projectData.flatMap(p =>
    p.scopes.map(s => ({ ...s, projectName: p.projectName }))
  );

  const activeScope = allScopes.find(s => s.id === activeScopeId);
  const totalAssignedScopes = allScopes.length;
  const totalOverdueScopes = allScopes.filter(s => s.status === "Overdue").length;

  const handleStartScope = (id: string) => {
    setActiveScopeId(id)
    setActiveSheetId(null)
  }

  return (
    <SidebarProvider style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
      <StaffSidebar variant="inset" />
      <SidebarInset>
        <StaffHeader />
        <div className="flex flex-1 flex-col lg:h-[calc(100vh-var(--header-height))]">
          <div className="@container/main flex flex-1 flex-col gap-2 min-h-0">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 flex-1 min-h-0">

              {/* 1. TOP METRICS (Aligned with SectionCards) */}
              <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">

                {/* Punch In */}
                <Card className="@container/card">
                  <CardHeader>
                    <CardDescription>Punch In</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">08:12 AM</CardTitle>
                    <CardAction>
                      <Badge variant="outline">On Time</Badge>
                    </CardAction>
                  </CardHeader>
                  <CardFooter className="flex-row items-center gap-1.5 text-sm pt-0">
                    <div className="text-muted-foreground">Shift Started</div>
                  </CardFooter>
                </Card>

                {/* Worked Today */}
                <Card className="@container/card">
                  <CardHeader>
                    <CardDescription>Worked Today</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">6h 42m</CardTitle>
                    <CardAction>
                      <Badge variant="outline">Active</Badge>
                    </CardAction>
                  </CardHeader>
                  <CardFooter className="flex-row items-center gap-1.5 text-sm pt-0">
                    <div className="text-muted-foreground">80% of daily goal</div>
                  </CardFooter>
                </Card>

                {/* Total Overdue */}
                <Card className="@container/card">
                  <CardHeader>
                    <CardDescription>Total Overdue Scopes</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl ">{totalOverdueScopes.toString().padStart(2, '0')}</CardTitle>
                    <CardAction>
                      <Badge variant="outline" className="">Attention</Badge>
                    </CardAction>
                  </CardHeader>
                  <CardFooter className="flex-row items-center gap-1.5 text-sm pt-0">
                    <div className="text-muted-foreground">Requires immediate review</div>
                  </CardFooter>
                </Card>

                {/* Assigned Scopes */}
                <Card className="@container/card">
                  <CardHeader>
                    <CardDescription>Assigned Scopes</CardDescription>
                    <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{totalAssignedScopes.toString().padStart(2, '0')}</CardTitle>
                    <CardAction>
                      <Badge variant="outline">Active Tasks</Badge>
                    </CardAction>
                  </CardHeader>
                  <CardFooter className="flex-row items-center gap-1.5 text-sm pt-0">
                    <div className="text-muted-foreground">Total workspace scopes</div>
                  </CardFooter>
                </Card>
              </div>

              {/* 2. MAIN CONTENT GRID (Aligned with Main Dashboard) */}
              <div className="px-4 lg:px-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch flex-1 min-h-0 pb-6 lg:pb-0">

                {/* Left Side: Assigned Workspaces */}
                <div className="lg:col-span-2 flex flex-col min-h-0 h-full">
                  <Card className="w-full flex-1 flex flex-col min-h-0 h-full">
                    <CardHeader className="flex flex-col items-start gap-4 space-y-0 pb-8 sm:flex-row shrink-0">
                      <div className="grid flex-1 gap-1">
                        <CardTitle className="text-xl font-bold pb-2">Assigned Workspaces</CardTitle>
                        <CardDescription>Manage your active projects and assigned scopes</CardDescription>
                      </div>
                      <CardAction>

                      </CardAction>
                    </CardHeader>

                    <CardContent className="px-6 flex-1 overflow-hidden flex flex-col min-h-0">
                      <div className="flex-1 overflow-y-auto pr-2 pb-6 max-h-[80vh] lg:max-h-none">


                        <div className="flex flex-col gap-4">
                          {projectData.map((project) => (
                            <Card key={project.id} className="overflow-hidden border-border/50 bg-card">
                              <CardHeader className="flex flex-row items-center justify-between border-b border-border/10 py-2 2xl:py-0 bg-muted/5">
                                <div className="space-y-1">
                                  <CardTitle className="text-sm font-bold uppercase tracking-tight">{project.projectName}</CardTitle>

                                </div>
                                <div className="flex gap-3 items-center">
                                  <div className="flex items-center gap-2">
                                    <div className="flex -space-x-1.5">
                                      {project.members.map((m, i) => (
                                        <Avatar key={i} className="h-7 w-7 border-2 border-background shadow-xs">
                                          <AvatarFallback className="text-[7px] font-bold bg-muted text-muted-foreground">{m}</AvatarFallback>
                                        </Avatar>
                                      ))}
                                    </div>
                                    {/* <span className="text-[9px] font-medium text-muted-foreground uppercase">Team</span> */}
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
                                          <div className="flex w-57.5 items-center col-spa gap-3">
                                            <div className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border border-border/10" style={{ backgroundColor: indicatorColor.includes('rgba') ? indicatorColor.replace('0.75', '0.1') : `${indicatorColor}15` }}>
                                              <div className="h-2 w-2 rounded-full" style={{ backgroundColor: indicatorColor }} />
                                            </div>
                                            <div className="space-y-0.5">
                                              <p className="text-sm font-semibold truncate max-w-37.5">{scope.name}</p>
                                              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                                                Logged: <span className="text-foreground font-black">{scope.totalHours}h</span>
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
                                              className={`text-[8px] px-2 py-0 h-4 font-black uppercase tracking-tighter ${scope.priority === 'High' ? 'border-[#e6a1a1] text-[#d48181] bg-red-[#d48181]/50' :
                                                scope.priority === 'Medium' ? 'border-amber-500/50 text-amber-600/50 bg-amber-300/10' :
                                                  'border-[#79bdb8] text-[#79bdb8] bg-[#79bdb8]/10'
                                                }`}
                                            >
                                              {scope.priority}
                                            </Badge>
                                          </div>

                                          {/* Column 4: Actions — only for non-sheet scopes */}
                                          {scope.type !== "Sheet" && (
                                            <div className="flex justify-end">
                                              {isActive ? (
                                                <Button
                                                  onClick={(e) => {
                                                    e.stopPropagation()
                                                    handleStartScope(scope.id)
                                                  }}
                                                  size="sm"
                                                  className="h-6 text-[9px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 px-3 bg-white text-[#187c75]/60 border border-[#187c75]/30 hover:bg-zinc-50 shadow-sm"
                                                  variant="outline"
                                                >
                                                  <span className="relative flex h-1.5 w-1.5">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#187c75]/60 opacity-75"></span>
                                                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#187c75]/70"></span>
                                                  </span>
                                                  Ongoing
                                                </Button>
                                              ) : scope.status === "Reassigned" ? (
                                                <Button
                                                  disabled
                                                  size="sm"
                                                  className="h-6 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 px-3 bg-red-100 text-red-600 border border-red-200 opacity-80 cursor-not-allowed hover:bg-red-100"
                                                  variant="outline"
                                                >
                                                  Reassigned
                                                </Button>
                                              ) : (
                                                <Button
                                                  onClick={(e) => {
                                                    e.stopPropagation()
                                                    handleStartScope(scope.id)
                                                  }}
                                                  size="sm"
                                                  className="h-6 text-[9px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 px-3 bg-white border border-border/50 text-primary hover:border-primary hover:bg-white hover:text-primary"
                                                  variant="default"
                                                >
                                                  <Play className="size-2.5 fill-current" />
                                                  Start
                                                </Button>
                                              )}
                                            </div>
                                          )}

                                          {/* Column 4: Sheet badge for sheet scopes */}
                                          {scope.type === "Sheet" && (
                                            <div className="flex justify-end">
                                              <Badge variant="outline" className="text-[8px] px-2 py-0 h-5 font-bold uppercase tracking-tighter border-muted-foreground/30 text-muted-foreground">
                                                <FileText className="size-2.5 mr-1" />
                                                {scope.assignedSheets?.length || 0} Sheets
                                              </Badge>
                                            </div>
                                          )}
                                        </div>

                                        {/* Sheet list for sheet-type scopes */}
                                        {scope.type === "Sheet" && scope.assignedSheets && scope.assignedSheets.length > 0 && (
                                          <div className="border-t border-border/10 bg-muted/5">
                                            {scope.assignedSheets.map((sheet, si) => (
                                              <div key={sheet.id} className={`flex items-center justify-between px-4 py-2 ${si < scope.assignedSheets!.length - 1 ? 'border-b border-border/5' : ''}`}>
                                                <div className="flex items-center gap-2.5 pl-11">
                                                  <FileText className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                                                  <div>
                                                    <p className="text-[11px] font-semibold text-foreground">{sheet.name}</p>
                                                    {/* <p className="text-[9px] font-medium text-muted-foreground uppercase tracking-wider">${sheet.price.toLocaleString()}</p> */}
                                                  </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                  {sheet.status === "Completed" ? (
                                                    <Badge variant="outline" className="text-[8px] px-2 py-0 h-4 font-bold uppercase tracking-tighter border-[#79bdb8] text-[#79bdb8] bg-[#79bdb8]/10">Done</Badge>
                                                  ) : activeSheetId === sheet.id ? (
                                                    <Button
                                                      onClick={(e) => { e.stopPropagation(); setActiveSheetId(sheet.id) }}
                                                      size="sm"
                                                      variant="outline"
                                                      className="h-6 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 px-3 bg-white text-[#187c75]/60 border border-[#187c75]/30 hover:bg-zinc-50 shadow-sm"
                                                    >
                                                      <span className="relative flex h-1.5 w-1.5">
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#187c75]/60 opacity-75" />
                                                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#187c75]/70" />
                                                      </span>
                                                      Ongoing
                                                    </Button>
                                                  ) : (
                                                    <Button
                                                      onClick={(e) => { e.stopPropagation(); setActiveSheetId(sheet.id); setActiveScopeId(scope.id) }}
                                                      size="sm"
                                                      variant="default"
                                                      className="h-6 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 px-3 bg-white border border-border/50 text-primary hover:border-primary hover:bg-white hover:text-primary"
                                                    >
                                                      <Play className="size-2.5 fill-current" />
                                                      Start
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

                  {/* Project Hours Bar Graph */}
                  {/* <Card className="w-full">
                    <CardHeader className="flex flex-col items-start gap-4 space-y-0 pb-6 sm:flex-row">
                      <div className="grid flex-1 gap-1">
                        <CardTitle className="text-xl font-bold">Project Hours Overview</CardTitle>
                        <CardDescription>Total logged hours per project</CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent className="px-6 overflow-x-auto">
                      <div className="min-w-[500px]">
                        <ChartContainer config={chartConfig} className="h-64 w-full">
                          <BarChart
                            data={projectHoursData}
                            margin={{ top: 40, right: 30, left: 20, bottom: 20 }}
                          >
                            <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#e4e4e7" />
                            <XAxis
                              dataKey="project"
                              tickLine={false}
                              axisLine={false}
                              tick={{ fontSize: 10, fontWeight: 600 }}
                              dy={10}
                            />
                            <YAxis
                              tickLine={false}
                              axisLine={false}
                              tick={{ fontSize: 10, fontWeight: 600 }}
                            />
                            <ChartTooltip
                              cursor={{ fill: "var(--zinc-100)", opacity: 0.4 }}
                              content={<ChartTooltipContent />}
                            />
                            <Bar
                              dataKey="hours"
                              radius={[4, 4, 0, 0]}
                              barSize={40}
                            >
                              {projectHoursData.map((_, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={index % 2 === 0 ? "#79bdb8b7" : "#8fb8b5"}
                                />
                              ))}
                              <LabelList
                                dataKey="hours"
                                position="top"
                                offset={12}
                                className="fill-foreground font-bold text-[10px]"
                                formatter={(value: number) => `${value}h`}
                              />
                            </Bar>
                          </BarChart>
                        </ChartContainer>
                      </div>
                    </CardContent>
                  </Card> */}
                </div>

                {/* Right Side: Active Tracker & Activity Feed */}
                <div className="lg:col-span-1 flex flex-col gap-6 min-h-0 h-full">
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
                        {/* {activeScopeId && (
                          <div className="absolute inset-0 rounded-full ring-2 ring-primary/20 animate-ping" />
                        )} */}
                        <div className={`w-48 h-48 rounded-full flex flex-col items-center justify-center transition-all duration-500 ${activeScopeId ? 'bg-zinc-50 ring-4 ring-[#187c75]/20 shadow-xl' : 'bg-muted/30 ring-2 ring-border/50'
                          }`}>
                          <div className="text-center">
                            <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-1">Total Logged</p>
                            <div className="flex items-baseline justify-center">
                              <span className={`text-6xl font-black tabular-nums tracking-tighter transition-colors ${activeScopeId ? 'text-zinc-900' : 'text-muted-foreground/30'}`}>
                                {activeScopeId ? activeScope?.totalHours : '0.0'}
                              </span>
                              <span className="text-xs font-bold text-muted-foreground ml-1 uppercase">Hrs</span>
                            </div>
                          </div>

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

                  {/* USER ACTIVITY SESSIONS */}
                  <div className="space-y-4 flex-1 flex flex-col min-h-0 h-full">


                    <Card className="border-border/50 bg-card overflow-hidden flex-1 flex flex-col min-h-0 h-full">
                      <CardHeader className="border-b border-gray-100 flex flex-row items-center justify-between  shrink-0">
                        <div className="flex items-center gap-2">


                          <CardTitle className="text-xl font-bold">My Activity Sessions</CardTitle>
                        </div>
                        <button className="text-gray-300 hover:text-black transition-colors">
                          <span className="text-lg">⋮</span>
                        </button>
                      </CardHeader>
                      <CardContent className="p-0 flex-1 overflow-hidden flex flex-col min-h-0">
                        <div className="flex-1 overflow-y-auto">
                          <div className="divide-y divide-border/5">
                            {userActivitySessions.map((group) => (
                              <div key={group.date} className="p-4 space-y-3">
                                <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                                  {group.date}
                                  <div className="flex-1 h-px bg-border/10" />
                                </h4>
                                <div className="space-y-3">
                                  {group.sessions.map((session) => (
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
                            ))}
                          </div>
                        </div>
                        {/* <div className="px-3 bg-muted/5 border-t border-border/5">
                          <Button variant="ghost" className="w-full py-0 text-[9px] font-bold uppercase tracking-widest text-muted-foreground h-8 hover:bg-zinc-50">
                            Full Session Log <RotateCcw className="ml-2 size-3" />
                          </Button>
                        </div> */}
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
          </div>
        </div >
      </SidebarInset >
    </SidebarProvider >
  )
}

function CardFooter({ children, className }: { children: React.ReactNode, className?: string }) {
  return <div className={`p-4 ${className}`}>{children}</div>
}
