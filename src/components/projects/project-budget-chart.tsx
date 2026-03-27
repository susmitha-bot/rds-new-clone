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
    <Card className="w-full">
      <CardHeader className="flex flex-col items-start gap-1 pb-6">
        <CardTitle className="text-xl font-bold">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent className="px-6">
        {/* Horizontal scroll container for the chart */}
        <div className="overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-200">
          <ProjectBudgetDash data={data} />
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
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
