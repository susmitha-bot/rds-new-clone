"use client"

import { PieChart, Pie, Cell } from "recharts"

interface Props {
  completed: number
  remaining: number
}

const ProjectProgressWidget = ({ completed, remaining }: Props) => {
  const data = [
    { name: "Completed", value: completed },
    { name: "Remaining", value: remaining },
  ]

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition">
      {/* HEADER */}
      <div className="flex items-start justify-between">
        <h3 className="text-sm font-semibold text-gray-900">Project Progress</h3>
        <button
          className="h-8 w-8 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"
          aria-label="Add"
          type="button"
        >
          ＋
        </button>
      </div>

      {/* DONUT */}
      <div className="mt-4 relative flex justify-center">
        <PieChart width={200} height={200}>
          <Pie
            data={data}
            innerRadius={70}
            outerRadius={90}
            startAngle={90}
            endAngle={-270}
            dataKey="value"
          >
            <Cell fill="#111827" />
            <Cell fill="#e5e7eb" />
          </Pie>
        </PieChart>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-gray-900">{completed}%</span>
          <span className="text-xs text-gray-500">Completion</span>
        </div>
      </div>

      {/* LEGEND */}
      <div className="mt-3 flex justify-center gap-6 text-xs text-gray-700">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-gray-900" />
          Completed
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-gray-300" />
          Remaining
        </span>
      </div>
    </div>
  )
}

export default ProjectProgressWidget
