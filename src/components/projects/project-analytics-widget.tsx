"use client"


import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import ProjectAnalyticsChart from "@/components/ui/project-analytics-chart"

type SubProject = {
  name: string
  baseBudget: number
  variationAmount: number
  usedBudget: number
}

const ProjectAnalyticsWidget = ({
  subProjects,
  setIsFinancial
}: {
  subProjects: SubProject[]
  setIsFinancial: (value: boolean) => void
}) => {

  return (
    <div
      className="rounded-2xl border p-5 shadow-sm"
      style={{
        background: "var(--card)",
        borderColor: "var(--card-border)",
        boxShadow: "var(--card-shadow)",
      }}
    >
      <div className="mb-1 flex items-center justify-between">
        <h3 className="text-xl font-semibold" style={{ color: "var(--text)" }}>
          Budget Utilization per Scope
        </h3>
        <Tabs defaultValue="financial" onValueChange={(val) => setIsFinancial(val === "financial" ? true : false)}>
          <TabsList className="grid bg-slate-100 rounded! transition-all duration-500 h-7 w-full grid-cols-2">
            <TabsTrigger className="text-[10px]! h-5 rounded! transition-all duration-500" value="financial">Financial</TabsTrigger>
            <TabsTrigger className="text-[10px]! h-5 rounded! transition-all duration-500" value="hourly">Hourly</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <p className="mb-4 text-xs" style={{ color: "var(--muted)" }}>
        Comparison of Used Budget vs. Total Capacity (Base + Variation)
      </p>

      {/* Passing the raw data directly */}
      <ProjectAnalyticsChart data={subProjects} />

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-4 text-xs" style={{ color: "var(--muted)" }}>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: "#E5E7EB", border: "1px solid #d1d5db" }} />
          Base Budget
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: "#F5F5F5", border: "1px solid #FCA5A5" }} />
          Variation
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: "rgba(20, 184, 166, 0.6)", border: "1px solid #14B8A6" }} />
          Used (Safe)
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: "rgba(239, 68, 68, 0.6)", border: "1px solid #EF4444" }} />
          Over Budget
        </span>
      </div>
    </div>
  )
}

export default ProjectAnalyticsWidget
