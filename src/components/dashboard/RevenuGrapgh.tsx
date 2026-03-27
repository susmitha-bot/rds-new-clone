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

// 1. DEFINE THE TYPE to solve the "isOther" error
interface ProjectData {
  project: string;
  revenue: number;
  isOther?: boolean; // The '?' makes it optional
}

const rawData: ProjectData[] = [
  { project: "High Street Preston", revenue: 2999990000 },
  { project: "Next DC M3S2", revenue: 1350000000 },
  { project: "Next DC M3S4", revenue: 1299000000 },
  { project: "511 SRC", revenue: 999000000 },
  { project: "LINDRUM", revenue: 98000000 },
  { project: "MLCSPR", revenue: 90000000 },
  { project: "Hanwha", revenue: 83000000 },
  { project: "Next DC D1S2", revenue: 78000000 },
  { project: "Spark NEL MCC", revenue: 74000000 },
  { project: "Chappel Street", revenue: 69000000 },
  { project: "GreyStar", revenue: 68500000 },
  { project: "District Living", revenue: 61000000 },
  { project: "Wynn Rak", revenue: 56000000 },
  { project: "RUH062", revenue: 54000000 },
  { project: "SIAEP | Phase 3 | Phase 2", revenue: 52000000 },
  { project: "DIFC Square | ID As-built", revenue: 49000000 }
];

const GRAY_COLORS = ["#79bdb8", "#588a86", "#8fb8b5", "#a3a3a3", "#d4d4d4", "#e6eae5"];

export default function RevenueDashboard() {
  const [timeRange, setTimeRange] = useState("this-month");

  const { donutData, othersData, totalRevenue } = useMemo(() => {
    const sorted = [...rawData].sort((a, b) => b.revenue - a.revenue);
    const topFive = sorted.slice(0, 5);
    const others = sorted.slice(5);
    const othersSum = others.reduce((sum, item) => sum + item.revenue, 0);
    
    // Explicitly typing this array as ProjectData[]
    const finalDonutData: ProjectData[] = [
      ...topFive, 
      { project: "Other Projects", revenue: othersSum, isOther: true }
    ];

    return {
      donutData: finalDonutData,
      othersData: others,
      totalRevenue: sorted.reduce((sum, item) => sum + item.revenue, 0)
    };
  }, []);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data: ProjectData = payload[0].payload;
      if (data.isOther) {
        return (
          <div className="bg-white p-4 border rounded-xl shadow-2xl w-72">
            <p className="text-[10px] font-bold mb-2 uppercase text-gray-400">22 Other Projects</p>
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

  return (
    <Card className="w-full mx-auto bg-white  ">
      <CardHeader className="flex flex-row items-center justify-between pb-6">
        <h2 className="text-xl font-bold text-gray-900">Statistic</h2>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger >
            <SelectValue placeholder="Select Month" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="this-month">This Month</SelectItem>
            <SelectItem value="past-3">Past 3 Months</SelectItem>
            <SelectItem value="past-6">Past 6 Months</SelectItem>
            <SelectItem value="past-year">Past Year</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className="px-6">
        {/* Toggle Style Tabs */}
        {/* <div className="flex gap-10 mb-8 border-b border-gray-100 relative">
          <button className="pb-3 text-sm font-bold border-b-2 border-gray-500 text-gray-900">
            Revenue <span className="text-gray-400 font-normal ml-1">(${(totalRevenue/1000000000).toFixed(1)}B)</span>
          </button>
          <button className="pb-3 text-sm font-medium text-gray-400">
            Expense <span className="ml-1">($0.8B)</span>
          </button>
        </div> */}

        <div className="flex flex-col lg:flex-row xl:flex-col  justify-center items-center gap-12">
          {/* Donut Chart Section */}
       <div className="h-[240px] w-[240px] lg:h-[300px] lg:w-[300px] xl:h-[200px] xl:w-[200px] flex-shrink-0 flex justify-center items-center">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={donutData}
          innerRadius={65}   // Slightly reduced radius for smaller size
          outerRadius={100}  // Slightly reduced radius for smaller size
          paddingAngle={3}
          dataKey="revenue"
          stroke="none"
        >
          {donutData.map((_, index) => (
            <Cell key={index} fill={GRAY_COLORS[index % GRAY_COLORS.length]} />
          ))}
          <Label
            position="center"
            content={({ viewBox }: any) => (
              <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                <tspan x={viewBox.cx} dy="-0.5em" className="fill-gray-400 text-[10px] font-medium uppercase tracking-wider">Total Revenue</tspan>
                <tspan x={viewBox.cx} dy="1.2em" className="fill-gray-900 text-xl font-bold">
                  ${(totalRevenue / 1000000000).toFixed(1)}B
                </tspan>
              </text>
            )}
          />
        </Pie>
        <Tooltip content={<CustomTooltip />} />
      </PieChart>
    </ResponsiveContainer>
  </div>
          {/* Legend Grid - Side by Side using Flex Wrap */}
          <div className="flex flex-wrap gap-x-4 gap-y-4 w-full">
            {donutData.map((entry, index) => {
              const percentage = ((entry.revenue / totalRevenue) * 100).toFixed(0);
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
                        color: index < 3 ? 'white' : 'black' 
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
