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
    const totalCap = data.baseBudget + data.variationAmount
    const isOver = data.usedBudget > totalCap

    return (
      <div className="rounded-lg border bg-white p-3 shadow-xl text-xs">
        <p className="font-bold mb-1 text-gray-800">{data.fullname}</p>
        <div className="space-y-1">
          <p className="flex justify-between gap-4">Base: <span>${data.baseBudget.toLocaleString()}</span></p>
          <p className="flex justify-between gap-4 text-gray-400">Variation: <span>${data.variationAmount.toLocaleString()}</span></p>
          <p className="border-t pt-1 font-bold flex justify-between gap-4">
            Total Cap: <span>${totalCap.toLocaleString()}</span>
          </p>
          <p className={`mt-1 font-bold flex justify-between gap-4 ${isOver ? 'text-red-600' : 'text-teal-600'}`}>
            Used: <span>${data.usedBudget.toLocaleString()}</span>
          </p>
        </div>
      </div>
    )
  }
  return null
}

const ProjectAnalyticsChart = ({ data }: { data: any[] }) => {
  return (
    <div className="h-[300px] w-full">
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

          {/* --- LAYER 1: BACKGROUND (The Container) --- */}
          {/* Base Budget: Gray */}
          <Bar dataKey="baseBudget" stackId="bg" fill="#E5E7EB" barSize={32} isAnimationActive={false} strokeLinecap="square" minPointSize={6} />
          <Bar dataKey="variationAmount" stackId="bg" fill="#F5F5F5" strokeLinecap="square" barSize={32} isAnimationActive={false} />
          {/* Variation: Light Pink (as you requested) */}

          {/* --- LAYER 2: FOREGROUND (The Used Liquid) --- */}
          <Bar dataKey="usedBudget" barSize={15} >
            {data.map((entry, index) => {
              const totalCap = entry.baseBudget + entry.variationAmount
              const isOver = entry.usedBudget > totalCap

              // If 0 used, transparent.
              // If Over total, Red. If Under total, Teal.
              const fillColor = entry.usedBudget === 0
                ? "transparent"
                : (isOver ? "#EF4444" : "#14B8A6")

              return (
                <Cell
                  key={`cell-${index}`}
                  fill={fillColor}
                  // Opacity 0.6 lets the Gray/Pink background show through!
                  fillOpacity={entry.usedBudget === 0 ? 0 : 0.4}
                // stroke={fillColor}
                // strokeWidth={entry.usedBudget > 0 ? 1 : 0}
                />
              )
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default ProjectAnalyticsChart
