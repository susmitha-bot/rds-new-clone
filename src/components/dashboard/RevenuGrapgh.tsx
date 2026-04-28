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

const PROJECT_COLORS = ["#3d9e97", "#5bb8b1", "#8fd2cc", "#a8ddd9", "#c5e8e5", "#dff2f0"];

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

  // Shared empty-state card — fills grid cell height
  const EmptyCard = ({ showSelector }: { showSelector: boolean }) => (
    <Card className="w-full h-full flex flex-col bg-white">
      <CardHeader className="flex flex-row items-center justify-between pb-4 shrink-0">
        <h2 className="text-xl font-bold text-gray-900">Statistic</h2>
        {showSelector && <TimeRangeSelect value={timeRange} onChange={setTimeRange} />}
      </CardHeader>
      <CardContent className="flex-1 flex flex-col items-center justify-center gap-3 text-gray-400">
        <svg className="h-10 w-10 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
        </svg>
        <p className="text-sm font-medium text-gray-400">
          {showSelector ? "No projects in this period" : "No statistic data"}
        </p>
        {showSelector && <p className="text-xs text-gray-300">Try selecting a different time range</p>}
      </CardContent>
    </Card>
  );

  // State 1: API hasn't returned yet
  if (!statistic) return <EmptyCard showSelector={false} />;

  // State 2: API responded but no projects
  if (donutData.length === 0) return <EmptyCard showSelector={true} />;

  // State 3: Projects exist — inject dummy ring only when all revenue is 0
  const chartData: ProjectData[] = isZeroRevenue
    ? [{ project: "__dummy__", revenue: 1, isDummy: true }]
    : donutData;

  return (
    <Card className="w-full h-full flex flex-col bg-white">
      <CardHeader className="flex flex-row items-center justify-between pb-4 shrink-0">
        <h2 className="text-xl font-bold text-gray-900">Statistic</h2>
        <TimeRangeSelect value={timeRange} onChange={setTimeRange} />
      </CardHeader>

      <CardContent className="flex-1 min-h-0 px-6 pb-6 flex flex-col gap-4">
        {/* Donut Chart — fixed height, never grows */}
        <div className="h-44 w-full shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                innerRadius={55}
                outerRadius={85}
                paddingAngle={isZeroRevenue ? 0 : 3}
                dataKey="revenue"
                stroke="none"
                isAnimationActive={!isZeroRevenue}
              >
                {chartData.map((_, index) => (
                  <Cell
                    key={index}
                    fill={isZeroRevenue ? "#e5e7eb" : PROJECT_COLORS[index % PROJECT_COLORS.length]}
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

        {/* Legend — scrollable so more projects never break the card height */}
        <div className="flex-1 min-h-0 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
          <div className="flex flex-col gap-2">
            {donutData.map((entry, index) => {
              const color = PROJECT_COLORS[index % PROJECT_COLORS.length];
              const percentage = totalRevenue > 0
                ? ((entry.revenue / totalRevenue) * 100).toFixed(0)
                : "0";
              // Darker shades (0,1) get white text; lighter shades get dark text
              const textColor = index < 2 ? "white" : "#111827";
              return (
                <div
                  key={index}
                  className="flex items-center justify-between bg-gray-50/50 px-3 py-2 rounded-xl"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-7 rounded-lg shrink-0 flex items-center justify-center text-[10px] font-bold"
                      style={{ backgroundColor: color, color: textColor }}
                    >
                      {percentage}%
                    </div>
                    <span className="text-sm font-semibold text-gray-800 truncate">
                      {entry.project}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-gray-900 shrink-0 ml-2">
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
