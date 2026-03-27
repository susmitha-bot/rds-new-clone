"use client"

import React from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"

type Task = {
  id: number
  title: string
  type: "Sheet Based" | "Modelling"
  cost: number
  dueDate: string // YYYY-MM-DD
  completedDate?: string // YYYY-MM-DD | undefined
  status: "To Do" | "In Progress" | "On Hold" | "Completed" | "Optional"
}

function toDate(s: string) {
  const d = new Date(s)
  d.setHours(0, 0, 0, 0)
  return d
}

function isOverdue(task: Task, today: Date) {
  if (task.status === "Completed") return false
  return toDate(task.dueDate).getTime() < today.getTime()
}

function isOnTimeCompleted(task: Task) {
  if (task.status !== "Completed" || !task.completedDate) return false
  return toDate(task.completedDate).getTime() <= toDate(task.dueDate).getTime()
}

function progressForTask(task: Task, today: Date) {
  // Simple deterministic progress so chart looks meaningful:
  // Completed -> 100
  // In Progress -> 60
  // On Hold -> 40
  // To Do -> 15
  // Optional -> 0 (proposal only, not active)
  if (task.status === "Optional") return 0
  if (task.status === "Completed") return 100
  if (isOverdue(task, today)) return 85 // overdue but not complete, show high urgency bar
  if (task.status === "In Progress") return 60
  if (task.status === "On Hold") return 40
  return 15
}

const ProjectTaskWiseChartCard = ({
  title = "Construction Progress",
  subtitle = "Task-wise progress status",
  tasks,
}: {
  title?: string
  subtitle?: string
  tasks: Task[]
}) => {
  const today = React.useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])

  const data = tasks.map((t) => {
    const p = progressForTask(t, today)
    const overdue = isOverdue(t, today)
    const ontime = isOnTimeCompleted(t)
    const color = t.status === "Optional"
      ? "#e5e7eb"
      : ontime
        ? "#22c55e" // green
        : overdue
          ? "#ef4444" // red
          : "#14b8a6" // teal (dashboard-like)
    return {
      name: t.title,
      progress: p,
      fill: color,
      status: t.status,
      dueDate: t.dueDate,
      completedDate: t.completedDate ?? "-",
      cost: t.cost,
      type: t.type,
    }
  })

  // make chart horizontally scrollable like your dashboard screenshot
  const minWidth = Math.max(900, data.length * 130)

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="flex items-start justify-between px-6 pt-5">
        <div>
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
          <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          <select className="h-10 rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 outline-none">
            <option>All Tasks</option>
            <option>Sheet Based</option>
            <option>Modelling</option>
          </select>
        </div>
      </div>

      <div className="mt-4 px-3 pb-5">
        <div className="overflow-x-auto">
          <div style={{ minWidth }}>
            <div className="h-[320px] px-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ left: 10, right: 10, top: 10, bottom: 20 }}>
                  <CartesianGrid stroke="#eef2f7" vertical={false} />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 25, 50, 75, 100]}
                    tick={{ fontSize: 12, fill: "#6b7280" }}
                    axisLine={{ stroke: "#e5e7eb" }}
                    tickLine={false}
                  />
                  <XAxis
                    dataKey="name"
                    interval={0}
                    tick={{ fontSize: 11, fill: "#6b7280" }}
                    axisLine={{ stroke: "#e5e7eb" }}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(0,0,0,0.03)" }}
                    contentStyle={{
                      background: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: 12,
                      boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
                      fontSize: 12,
                    }}
                    formatter={(v: any, key: any, ) => {
                      if (key === "progress") return [`${v}%`, "Progress"]
                      return [v, key]
                    }}
                    labelFormatter={(label) => `Task: ${label}`}
                  />
                  <Bar dataKey="progress" radius={[10, 10, 0, 0]} maxBarSize={44}>
                    {data.map((row, idx) => (
                      <Cell key={idx} fill={row.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* legend like dashboard */}
        <div className="mt-3 flex flex-wrap gap-4 px-3 text-xs text-gray-600">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: "#22c55e" }} />
            Completed on time (Green)
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: "#ef4444" }} />
            Overdue not completed (Red)
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: "#14b8a6" }} />
            Active (Teal)
          </span>
        </div>
      </div>
    </div>
  )
}

export default ProjectTaskWiseChartCard
