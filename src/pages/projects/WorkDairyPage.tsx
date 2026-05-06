import { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchScopes } from "@/store/slices/scopeSlice"
import { fetchProjectDetail } from "@/store/slices/projectSlice"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ChevronRight } from "lucide-react"

const SCOPE_TYPE_LABELS: Record<string, string> = {
  "2d_model": "2D Model",
  "3d_model": "3D Model",
  "custom": "Custom",
}

const WorkDairy = () => {
  const navigate = useNavigate()
  const { id: projectId } = useParams()
  const dispatch = useAppDispatch()
  const { scopes, scopesLoading } = useAppSelector((s) => s.scope)
  const project = useAppSelector((s) => s.project.project)

  useEffect(() => {
    if (projectId) {
      dispatch(fetchScopes({ projectId }))
      if (!project || String(project.id) !== String(projectId)) {
        dispatch(fetchProjectDetail({ id: projectId }))
      }
    }
  }, [projectId, dispatch])

  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset className="flex flex-col overflow-hidden">

        <header className="flex h-12 shrink-0 items-center border-b px-4 bg-white">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 h-4" />
            <span
              onClick={() => navigate(`/project/${projectId}`)}
              className="text-sm font-semibold text-slate-400 hover:text-slate-900 cursor-pointer"
            >
              {project?.projectTitle ?? "Project"}
            </span>
            <ChevronRight className="h-4 w-4 text-slate-300" />
            <span className="text-sm font-semibold text-slate-900">Work Diary</span>
          </div>
        </header>

        <main className="flex-1 overflow-hidden">
          <ScrollArea className="h-full bg-white">
            <div className="mx-auto p-6 lg:p-10 max-w-7xl">
              <div className="space-y-6 animate-in fade-in slide-in-from-left-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Work Diary</h1>
                  <p className="text-sm text-slate-500">Project monitoring and logs.</p>
                </div>

                {scopesLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="bg-white border rounded-xl p-5 shadow-sm animate-pulse h-40" />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {scopes.map((scope) => {
                      const typeLabel = scope.scope_type === "custom"
                        ? (scope.custom_type_name || "Custom")
                        : (SCOPE_TYPE_LABELS[scope.scope_type] ?? scope.scope_type)
                      const assignees = (scope.assignees ?? scope.scope_assignees ?? []) as any[]

                      return (
                        <div
                          key={scope.id}
                          onClick={() => navigate(
                            `/project/${projectId}/workdiary/${scope.id}`,
                            { state: { scopeTitle: scope.scope_title } }
                          )}
                          className="group bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer"
                        >
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1 min-w-0 pr-2">
                              <h3 className="text-base font-bold text-slate-900 truncate">{scope.scope_title}</h3>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="secondary" className="text-[10px]">{typeLabel}</Badge>
                                {scope.status && (
                                  <Badge variant="outline" className="text-[10px] capitalize">{scope.status}</Badge>
                                )}
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-slate-900" />
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between text-[11px] font-bold text-slate-400 uppercase">
                              <span>Progress</span>
                              <span className="text-slate-900">{Number(scope.total_progress_percentage ?? 0)}%</span>
                            </div>
                            <Progress value={Number(scope.total_progress_percentage ?? 0)} className="h-1.5" />
                          </div>

                          {assignees.length > 0 && (
                            <div className="mt-4 pt-3 border-t flex items-center gap-1">
                              {assignees.slice(0, 4).map((a: any) => (
                                <Avatar key={a.employee_id} className="h-6 w-6 border-2 border-white -ml-1 first:ml-0">
                                  <AvatarImage src={a.employee?.profilePic} />
                                  <AvatarFallback className="text-[8px] bg-slate-200">
                                    {a.employee?.name?.[0] ?? "?"}
                                  </AvatarFallback>
                                </Avatar>
                              ))}
                              {assignees.length > 4 && (
                                <span className="text-[10px] text-slate-400 ml-1">+{assignees.length - 4}</span>
                              )}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}

                {!scopesLoading && scopes.length === 0 && (
                  <div className="py-20 text-center border-2 border-dashed rounded-2xl">
                    <p className="text-sm text-slate-500 font-medium">No scopes found for this project.</p>
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default WorkDairy
