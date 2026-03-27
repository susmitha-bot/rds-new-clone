// DashboardPage.tsx
import { AppSidebar } from "@/components/layout/app-sidebar"
import { DataTable } from "@/components/common/data-table"
import { SectionCards } from "@/components/dashboard/section-cards"
import { SiteHeader } from "@/components/layout/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

import data from "./data.json"
import RevenuGrapgh from "@/components/dashboard/RevenuGrapgh"
import ActivityCard from "@/components/dashboard/activityCard"
import ProjectBudgetWidget from "@/components/projects/project-budget-chart"

const projectsWithBudgets = data.map((p: any) => {
  // Generate some realistic mock financial data for each project
  const baseBudget = Math.floor(Math.random() * 5000000) + 1000000
  // Random utilized budget to show different states (<70% or >70%)
  const stateRandom = Math.random()
  let usedBudget
  if (stateRandom < 0.6) {
    usedBudget = Math.floor(baseBudget * (0.3 + Math.random() * 0.35)) // Safe (<65%)
  } else {
    usedBudget = Math.floor(baseBudget * (0.75 + Math.random() * 0.3)) // At Risk (>75%)
  }

  return {
    ...p,
    name: p.projectName.split(' ')[0], // Short name for chart
    fullname: p.projectName,
    baseBudget,
    usedBudget,
  }
})

export default function DashboardPage() {
  return (
    <SidebarProvider
      style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <SectionCards />

              {/* grid items-stretch ensures the right column matches the total height of the left column */}
              <div className="px-4 lg:px-6 grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">

                {/* Left Side: Defines the height of the row */}
                <div className="xl:col-span-2 flex flex-col gap-6">
                  {/* <ChartAreaInteractive /> */}
                  <ProjectBudgetWidget data={projectsWithBudgets} />
                  <div className=" hidden xl:block h-full">

                    <DataTable data={data} />
                  </div>
                </div>

                {/* Right Side: Must fit into the height defined by the left side */}
                <div className="xl:col-span-1 flex flex-col gap-6 min-h-0">
                  <RevenuGrapgh />
                  {/* flex-1 + min-h-0 is the secret to making the child scroll instead of expand */}
                  <div className=" hidden xl:flex flex-1 min-h-0">
                    <ActivityCard />
                  </div>
                </div>

                <div className="xl:hidden col-span-1">
                  <DataTable data={data} />

                </div>
                <div className="xl:hidden col-span-1">
                  <ActivityCard />
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
