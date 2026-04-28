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
  // Calculate a reasonable min-width based on data length to ensure bars are readable
  // Each bar + gap is roughly 60px
  const minWidth = Math.max(100, data.length * 60)

  return (
    <div className="h-[300px] w-full" style={{ minWidth: `${minWidth}px` }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 10, left: 0, bottom: 0 }}
          // This negative gap pulls the Used bar ON TOP of the Background bars
          barGap={-23.5}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf2f7" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />

          {/* --- LAYER 1: BACKGROUND --- */}
          <Bar dataKey="baseBudget" fill="#E5E7EB" barSize={32} isAnimationActive={false} strokeLinecap="square" />

          {/* --- LAYER 2: FOREGROUND --- */}
          <Bar dataKey="usedBudget" barSize={15} >
            {data.map((entry, index) => {
              const totalCap = entry.baseBudget
              const percentUsed = totalCap > 0 ? (entry.usedBudget / totalCap) * 100 : 0

              // Color Logic: > 70%: Red (#EF4444), Else: Teal (#14B8A6)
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
