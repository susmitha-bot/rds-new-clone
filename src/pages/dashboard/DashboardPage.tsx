// DashboardPage.tsx
import { useEffect, useMemo } from "react"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { DataTable } from "@/components/common/data-table"
import { SectionCards } from "@/components/dashboard/section-cards"
import { SiteHeader } from "@/components/layout/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchAdminDashboard } from "@/store/slices/dashboardSlice"

import RevenuGrapgh from "@/components/dashboard/RevenuGrapgh"
import ActivityCard from "@/components/dashboard/activityCard"
import ProjectBudgetWidget from "@/components/projects/project-budget-chart"

export default function DashboardPage() {
  const dispatch = useAppDispatch()
  const selectedCompanyId = useAppSelector((state) => state.dashboard.selectedCompanyId)
  const dashboardData = useAppSelector((state) => state.dashboard.data)

  useEffect(() => {
    const userId = localStorage.getItem("userId")
    if (!userId || !selectedCompanyId) return
    dispatch(fetchAdminDashboard({ userId: Number(userId), companyId: selectedCompanyId }))
  }, [selectedCompanyId, dispatch])

  const budgetData = useMemo(() =>
    (dashboardData?.budget_utilization ?? []).map((p: any) => ({
      name: (p.project_name as string).split(" ")[0],
      fullname: p.project_name,
      baseBudget: Number(p.total_budget) || 0,
      usedBudget: Number(p.used_amount) || 0,
    })),
    [dashboardData]
  )

  const tableData = useMemo(() =>
    (dashboardData?.project_time_metrics ?? []).map((p: any) => ({
      id: String(p.project_id),
      projectName: p.project_name,
      estimatedHours: p.est_hours ?? 0,
      progress: p.progress ?? 0,
      primaryTasks: p.primary_scope ?? "",
      subtasks: "",
      projectManager: p.project_manager ?? "",
    })),
    [dashboardData]
  )

  return (
    <SidebarProvider
      style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}
    >
      <AppSidebar variant="inset" />
      <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
        <SiteHeader />
        <div className="flex flex-1 flex-col h-[calc(100vh-3rem)] overflow-y-auto">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <SectionCards overview={dashboardData?.overview} />

              <div className="px-4 lg:px-6 grid grid-cols-1 xl:grid-cols-3 xl:grid-rows-[420px_480px] gap-6 pb-6">
                {/* Row 1 — fixed 420px, cards fill via h-full */}
                <div className="xl:col-span-2 h-full">
                  <ProjectBudgetWidget data={budgetData} />
                </div>
                <div className="xl:col-span-1 h-full">
                  <RevenuGrapgh statistic={dashboardData?.statistic} />
                </div>
                {/* Row 2 — fixed 480px */}
                <div className="hidden xl:block xl:col-span-2 h-full">
                  <DataTable data={tableData} />
                </div>
                <div className="hidden xl:block xl:col-span-1 h-full">
                  <ActivityCard activities={dashboardData?.project_activity} />
                </div>
                {/* Mobile fallback */}
                <div className="xl:hidden">
                  <DataTable data={tableData} />
                </div>
                <div className="xl:hidden">
                  <ActivityCard activities={dashboardData?.project_activity} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
