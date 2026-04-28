import { useState, useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Label,
} from "recharts";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

interface ProjectData {
  project: string;
  revenue: number;
  isOther?: boolean;
  isDummy?: boolean;
}

interface StatisticProject {
  project_id: number;
  project_name: string;
  revenue: number;
  percentage: number;
}

interface StatisticData {
  period?: string;
  projects: StatisticProject[];
  total_revenue: number;
}

const GRAY_COLORS = ["#79bdb8", "#588a86", "#8fb8b5", "#a3a3a3", "#d4d4d4", "#e6eae5"];

interface RevenueDashboardProps {
  statistic?: StatisticData | null;
}

const TimeRangeSelect = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger>
      <SelectValue placeholder="Select Month" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="this-month">This Month</SelectItem>
      <SelectItem value="past-3">Past 3 Months</SelectItem>
      <SelectItem value="past-6">Past 6 Months</SelectItem>
      <SelectItem value="past-year">Past Year</SelectItem>
    </SelectContent>
  </Select>
);

export default function RevenueDashboard({ statistic }: RevenueDashboardProps) {
  const [timeRange, setTimeRange] = useState("this-month");

  const rawData: ProjectData[] = useMemo(() =>
    (statistic?.projects ?? []).map((p) => ({ project: p.project_name, revenue: p.revenue })),
    [statistic]
  );

  const { donutData, othersData, totalRevenue, isZeroRevenue } = useMemo(() => {
    const sorted = [...rawData].sort((a, b) => b.revenue - a.revenue);
    const topFive = sorted.slice(0, 5);
    const others = sorted.slice(5);
    const othersSum = others.reduce((sum, item) => sum + item.revenue, 0);
    const total = sorted.reduce((sum, item) => sum + item.revenue, 0);

    const finalDonutData: ProjectData[] = others.length > 0
      ? [...topFive, { project: "Other Projects", revenue: othersSum, isOther: true }]
      : topFive;

    return {
      donutData: finalDonutData,
      othersData: others,
      totalRevenue: total,
      isZeroRevenue: total === 0 && sorted.length > 0,
    };
  }, [rawData]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data: ProjectData = payload[0].payload;
      if (data.isDummy) return null;
      if (data.isOther) {
        return (
          <div className="bg-white p-4 border rounded-xl shadow-2xl w-72">
            <p className="text-[10px] font-bold mb-2 uppercase text-gray-400">Other Projects</p>
            <div className="h-64 w-full">
              <ResponsiveContainer>
                <BarChart data={othersData} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis dataKey="project" type="category" fontSize={9} width={90} tickFormatter={(t) => t.slice(0,12) + '...'} />
                  <Bar dataKey="revenue" fill="#404040" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      }
      return (
        <div className="bg-black text-white p-2 rounded-lg text-xs">
          <p className="font-bold">{data.project}</p>
          <p>${(data.revenue / 1000000).toFixed(1)}M</p>
        </div>
      );
    }
    return null;
  };

  // State 1: API hasn't returned anything yet — no selector, minimal card
  if (!statistic) {
    return (
      <Card className="w-full mx-auto bg-white">
        <CardHeader className="flex flex-row items-center justify-between pb-6">
          <h2 className="text-xl font-bold text-gray-900">Statistic</h2>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-48 gap-3 text-gray-400">
          <svg className="h-10 w-10 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
          </svg>
          <p className="text-sm font-medium text-gray-400">No statistic data</p>
        </CardContent>
      </Card>
    );
  }

  // State 2: API responded but zero projects in this period — selector visible so user can switch
  if (donutData.length === 0) {
    return (
      <Card className="w-full mx-auto bg-white">
        <CardHeader className="flex flex-row items-center justify-between pb-6">
          <h2 className="text-xl font-bold text-gray-900">Statistic</h2>
          <TimeRangeSelect value={timeRange} onChange={setTimeRange} />
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-48 gap-3 text-gray-400">
          <svg className="h-10 w-10 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h12M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5H6m12.75-12.75v4.5m0 0h-4.5" />
          </svg>
          <p className="text-sm font-medium text-gray-400">No projects in this period</p>
          <p className="text-xs text-gray-300">Try selecting a different time range</p>
        </CardContent>
      </Card>
    );
  }

  // State 3: Projects exist but all revenue is 0 — inject a dummy ring so the chart is visible
  // Legend still renders accurately with 0% / $0M values
  const chartData: ProjectData[] = isZeroRevenue
    ? [{ project: "__dummy__", revenue: 1, isDummy: true }]
    : donutData;

  return (
    <Card className="w-full mx-auto bg-white">
      <CardHeader className="flex flex-row items-center justify-between pb-6">
        <h2 className="text-xl font-bold text-gray-900">Statistic</h2>
        <TimeRangeSelect value={timeRange} onChange={setTimeRange} />
      </CardHeader>

      <CardContent className="px-6">
        <div className="flex flex-col lg:flex-row xl:flex-col justify-center items-center gap-12">
          {/* Donut Chart */}
          <div className="h-60 w-60 lg:h-75 lg:w-75 xl:h-50 xl:w-50 shrink-0 flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={isZeroRevenue ? 0 : 3}
                  dataKey="revenue"
                  stroke="none"
                  isAnimationActive={!isZeroRevenue}
                >
                  {chartData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={isZeroRevenue ? "#e5e7eb" : GRAY_COLORS[index % GRAY_COLORS.length]}
                    />
                  ))}
                  <Label
                    position="center"
                    content={({ viewBox }: any) => (
                      <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                        <tspan x={viewBox.cx} dy="-0.5em" fill="#9ca3af" fontSize={10} fontWeight={500}>
                          Total Revenue
                        </tspan>
                        <tspan x={viewBox.cx} dy="1.2em" fill="#111827" fontSize={18} fontWeight={700}>
                          {isZeroRevenue ? "$0" : `$${(totalRevenue / 1000000000).toFixed(1)}B`}
                        </tspan>
                      </text>
                    )}
                  />
                </Pie>
                {!isZeroRevenue && <Tooltip content={<CustomTooltip />} />}
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend — always uses real donutData, never the dummy */}
          <div className="flex flex-wrap gap-x-4 gap-y-4 w-full">
            {donutData.map((entry, index) => {
              const percentage = totalRevenue > 0
                ? ((entry.revenue / totalRevenue) * 100).toFixed(0)
                : "0";
              return (
                <div
                  key={index}
                  className="flex items-center justify-between min-w-55 flex-1 bg-gray-50/50 p-3 rounded-2xl"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold"
                      style={{
                        backgroundColor: GRAY_COLORS[index % GRAY_COLORS.length],
                        color: index < 3 ? "white" : "black",
                      }}
                    >
                      {percentage}%
                    </div>
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-sm font-semibold text-gray-800 truncate max-w-32.5">
                        {entry.project}
                      </span>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-gray-900">
                    ${(entry.revenue / 1000000).toFixed(0)}M
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
