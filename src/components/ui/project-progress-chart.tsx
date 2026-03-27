"use client"

import {
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

interface Props {
  progress: number
}

const ProjectProgressChart = ({ progress }: Props) => {
  const data = [
    { month: "Jan", progress: 10, claimed: 8, pending: 2 },
    { month: "Feb", progress: 25, claimed: 20, pending: 5 },
    { month: "Mar", progress: 45, claimed: 35, pending: 10 },
    { month: "Apr", progress: 65, claimed: 50, pending: 15 },
    { month: "May", progress, claimed: 60, pending: 20 },
  ]

  return (
    <div className="h-[220px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="progressFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#000" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#000" stopOpacity={0.05} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="month" />
          <YAxis domain={[0, 100]} unit="%" />
          <Tooltip />

          <Area
            dataKey="progress"
            stroke="#000"
            fill="url(#progressFill)"
            strokeWidth={3}
          />
          <Line dataKey="claimed" stroke="#6b7280" strokeWidth={2} />
          <Line dataKey="pending" stroke="#9ca3af" strokeDasharray="4 4" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export default ProjectProgressChart
