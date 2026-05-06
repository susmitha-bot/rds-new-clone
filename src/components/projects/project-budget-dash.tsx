"use client"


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

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    const totalCap = data.baseBudget
    const percentUsed = totalCap > 0 ? (data.usedBudget / totalCap) * 100 : 0
    const isOver = percentUsed > 70

    return (
      <div className="rounded-lg border bg-white p-3 shadow-xl text-xs">
        <p className="font-bold mb-1 text-gray-800">{data.fullname || data.name || data.projectName}</p>
        <div className="space-y-1">
          <p className="flex justify-between gap-4">
            Total Budget: <span>${totalCap.toLocaleString()}</span>
          </p>
          <p className={`mt-1 font-bold flex justify-between gap-4 ${isOver ? 'text-red-600' : 'text-teal-600'}`}>
            Used: <span>${data.usedBudget.toLocaleString()} ({percentUsed.toFixed(1)}%)</span>
          </p>
        </div>
      </div>
    )
  }
  return null
}

const ProjectBudgetDash = ({ data }: { data: any[] }) => {
  const minWidth = Math.max(100, data.length * 60)

  // Compute a floor so bars with tiny/zero budgets are still visible.
  // The tooltip reads baseBudget directly, so this only affects bar height.
  const maxBudget = Math.max(...data.map((d) => Number(d.baseBudget) || 0), 1)
  const floor = maxBudget * 0.03
  const chartData = data.map((d) => ({
    ...d,
    baseBudget: Number(d.baseBudget) || 0,
    usedBudget: Number(d.usedBudget) || 0,
    _displayBudget: Math.max(Number(d.baseBudget) || 0, floor),
  }))

  return (
    <div className="h-[300px] w-full" style={{ minWidth: `${minWidth}px` }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 10, left: 0, bottom: 0 }}
          barGap={-23.5}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf2f7" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />

          {/* --- LAYER 1: BACKGROUND --- */}
          <Bar dataKey="_displayBudget" fill="#E5E7EB" barSize={32} isAnimationActive={false} />

          {/* --- LAYER 2: FOREGROUND --- */}
          <Bar dataKey="usedBudget" barSize={15}>
            {chartData.map((entry, index) => {
              const totalCap = entry.baseBudget
              const percentUsed = totalCap > 0 ? (entry.usedBudget / totalCap) * 100 : 0
              const fillColor = percentUsed > 70 ? "#EF4444" : "#14B8A6"
              return (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.usedBudget === 0 ? "transparent" : fillColor}
                  fillOpacity={entry.usedBudget === 0 ? 0 : 0.4}
                />
              )
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default ProjectBudgetDash
