"use client"


import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import ProjectBudgetDash from "./project-budget-dash"

type ProjectData = {
  name: string
  baseBudget: number
  usedBudget: number
  fullname?: string
}

const ProjectBudgetWidget = ({
  data,
  title = "Budget Utilization per Project",
  description = "Comparison of Used Budget vs. Total Allocation",
}: {
  data: ProjectData[]
  title?: string
  description?: string
}) => {
  return (
    <Card className="w-full h-full flex flex-col">
      <CardHeader className="flex flex-col items-start gap-1 pb-4 shrink-0">
        <CardTitle className="text-xl font-bold">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent className="flex-1 min-h-0 px-6 pb-6 flex flex-col">
        {/* Horizontally scrollable chart — never grows the card height */}
        <div className="flex-1 min-h-0 overflow-x-auto overflow-y-hidden scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
          <ProjectBudgetDash data={data} />
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground shrink-0">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: "#E5E7EB", border: "1px solid #d1d5db" }} />
            Total Budget
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: "rgba(20, 184, 166, 0.4)", border: "1px solid #14B8A6" }} />
            Used (Safe)
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: "rgba(239, 68, 68, 0.4)", border: "1px solid #EF4444" }} />
            At Risk (&gt;70%)
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

export default ProjectBudgetWidget
