"use client"

import * as React from "react"
import { Bar, BarChart, XAxis, YAxis, LabelList, CartesianGrid ,Cell } from "recharts"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

 const projectData = [
  { project: "High Street Preston", completedSheets: 100, totalSheets: 100 },
  { project: "Next DC M3S2", completedSheets: 45, totalSheets: 100 },
  { project: "Next DC M3S4", completedSheets: 65, totalSheets: 200 },
  { project: "511 SRC", completedSheets: 35, totalSheets: 100 },
  { project: "LINDRUM", completedSheets: 72, totalSheets: 100 },
  { project: "MLCSPR", completedSheets: 90, totalSheets: 100 },
  { project: "Hanwha", completedSheets: 65, totalSheets: 100 },
  { project: "Next DC D1S2", completedSheets: 40, totalSheets: 100 },
  { project: "Spark NEL MCC", completedSheets: 100, totalSheets: 100 },
  { project: "Chappel Street", completedSheets: 50, totalSheets: 100 },
  { project: "GreyStar", completedSheets: 30, totalSheets: 100 },
  { project: "District Living", completedSheets: 15, totalSheets: 100 },
  { project: "Wynn Rak", completedSheets: 12, totalSheets: 100 },
  { project: "RUH062", completedSheets: 40, totalSheets: 100 },
  { project: "SIAEP | Phase 3 | Phase 2", completedSheets: 55, totalSheets: 100 },
  { project: "DIFC Square | ID As-built", completedSheets: 60, totalSheets: 100 }
].map(item => {
  const progress = Math.round((item.completedSheets / item.totalSheets) * 100);
  return {
    ...item,
    progress,
    // We add a constant 'full' value of 100 for the background bar
    full: 100 
  };
});

const chartConfig = {
  progress: { label: "Progress", color: "var(--zinc-900)" },
  full: { label: "Total", color: "var(--zinc-100)" },
} satisfies ChartConfig

export function ChartAreaInteractive() {
  const [filter, setFilter] = React.useState("all")

  const filteredData = React.useMemo(() => {
    switch (filter) {
      case "completed": return projectData.filter(p => p.progress === 100);
      case "under50": return projectData.filter(p => p.progress < 50);
      case "ongoing": return projectData.filter(p => p.progress > 0 && p.progress < 100);
      default: return projectData;
    }
  }, [filter]);

  // Dynamic width logic


  return (
    <Card className="w-full">
      <CardHeader className="flex flex-col items-start gap-4 space-y-0 pb-6 sm:flex-row">
        <div className="grid flex-1 gap-1">
          <CardTitle className="text-xl font-bold">Construction Progress</CardTitle>
          <CardDescription>Project completion status</CardDescription>
        </div>
        <CardAction>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter Projects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Projects</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="ongoing">In Progress</SelectItem>
              <SelectItem value="under50">Critical ({'<'}50%)</SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      
      <CardContent className="px-6 overflow-x-auto">
        <div className=" min-w-300 xl:min-w-[80vw]">
          <ChartContainer config={chartConfig} className="h-80 w-full min-w-300 md:min-w-auto ">
            <BarChart
              data={filteredData}
              margin={{ top: 40, right: 5, left: 5, bottom: 20 }}
              barGap={-30} // This pulls the bars to overlap perfectly
            >
              <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#e4e4e7" />
              <XAxis dataKey="project" hide />
              <YAxis domain={[0, 100]}  />

              <ChartTooltip
                cursor={{ fill: "var(--zinc-100)", opacity: 0.4 }}
                content={<ChartTooltipContent />}
              />
              
              {/* LAYER 1: The Background Bar (Light Gray) */}
              <Bar 
                dataKey="full" 
                fill="var(--zinc-100)" 
                className="fill-[#eaeef1]"
                radius={[4, 4, 0, 0]} 
                barSize={30}
                // No stackId, so it sits behind
              />

              {/* LAYER 2: The Progress Bar (Black) */}
         {/* LAYER 2: The Progress Bar */}
<Bar 
  dataKey="progress" 
  radius={[0, 0, 0, 0]} 
  barSize={30}
>
  {filteredData.map((entry, index) => (
    <Cell 
      key={`cell-${index}`} 
      // If progress is greater than 70, use red, otherwise use teal
      fill={entry.progress > 75 ? "rgba(201, 106, 106, 0.75)" : "#79bdb8"} 
    />
  ))}
</Bar>

       
              <Bar 
                dataKey="full" 
                fill="transparent" 
                barSize={45} 
                legendType="none"
              >
       <LabelList
  dataKey="project"
  content={(props) => {
    const { x, y, width, height, value, index } = props as any;
    const cx = x + width / 3;
    const cy = y + height / 2;

    // 1. Get the progress value for this specific bar using the index
    const progress = filteredData[index]?.progress;

    // 2. Set the text color based on the condition
    // If progress is > 70, use a dark red, otherwise use the original dark teal
    const labelColor = progress > 70 ? "#8B4343" : "#187c75";

    return (
      <text
        x={cx}
        y={cy}
        fill={labelColor} // <--- Apply the conditional color here
        className="text-[12px] font-medium pointer-events-none"
        textAnchor="middle"
        dominantBaseline="middle"
        transform={`rotate(-90 ${cx} ${cy})`}
      //   style={{ mixBlendMode: "difference" }}
      >
        {value}
      </text>
    );
  }}
/>
              </Bar>

            </BarChart>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  )
}
