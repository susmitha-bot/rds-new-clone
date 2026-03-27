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

const ProjectProgressBox = ({ progress }: Props) => {
  const data = [
    { month: "Jan", progress: 10, claimed: 8, pending: 2 },
    { month: "Feb", progress: 25, claimed: 20, pending: 5 },
    { month: "Mar", progress: 45, claimed: 35, pending: 10 },
    { month: "Apr", progress: 65, claimed: 50, pending: 15 },
    { month: "May", progress, claimed: 60, pending: 20 },
  ]

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-black">
            Project Progress
          </h3>
          <p className="text-xs text-gray-500">
            Task & claim-based progress
          </p>
        </div>
        <span className="text-3xl font-bold text-black">
          {progress}%
        </span>
      </div>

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

            {/* Overall Progress */}
            <Area
              dataKey="progress"
              stroke="#000"
              fill="url(#progressFill)"
              strokeWidth={3}
            />

            {/* Claimed */}
            <Line
              dataKey="claimed"
              stroke="#6b7280"
              strokeWidth={2}
            />

            {/* Pending */}
            <Line
              dataKey="pending"
              stroke="#9ca3af"
              strokeDasharray="4 4"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex gap-6 text-xs text-gray-600">
        <span>■ Progress</span>
        <span>— Claimed</span>
        <span>⋯ Pending</span>
      </div>
    </div>
  )
}

export default ProjectProgressBox
