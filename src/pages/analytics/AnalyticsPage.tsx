"use client"

import React, { useState, useEffect } from "react"

import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  ArrowUpRight,
  ChevronRight,
} from "lucide-react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts"

// ── Financial Year Revenue Data (Apr 2024 – Mar 2025) ──
const fyRevenueData = [
  { month: "Apr", revenue: 285000, expenses: 195000 },
  { month: "May", revenue: 320000, expenses: 210000 },
  { month: "Jun", revenue: 298000, expenses: 388000 },
  { month: "Jul", revenue: 410000, expenses: 545000 },
  { month: "Aug", revenue: 385000, expenses: 260000 },
  { month: "Sep", revenue: 450000, expenses: 268000 },
  { month: "Oct", revenue: 420000, expenses: 295000 },
  { month: "Nov", revenue: 208000, expenses: 280000 },
  { month: "Dec", revenue: 390000, expenses: 160000 },
  { month: "Jan", revenue: 445000, expenses: 272000 },
  { month: "Feb", revenue: 410000, expenses: 298000 },
  { month: "Mar", revenue: 260000, expenses: 310000 },
]

const fyMonthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const fyCurrentMonth = fyMonthNames[new Date().getMonth()]
const fyCurrentIdx = fyRevenueData.findIndex(d => d.month === fyCurrentMonth)
// Rotate so current month is last: e.g. Feb → [Mar, Apr, ..., Jan, Feb]
const fyRevenueDataFiltered = fyCurrentIdx >= 0
  ? [...fyRevenueData.slice(fyCurrentIdx + 1), ...fyRevenueData.slice(0, fyCurrentIdx + 1)]
  : fyRevenueData
const totalRevenue = fyRevenueDataFiltered.reduce((s, d) => s + d.revenue, 0)

// ── Vendor Spend Analysis ──
const vendorSpend = [
  { name: "Acme Global Solutions", spend: 1850000, pos: 14, color: "#94a3b8" },
  { name: "Tech Mahindra", spend: 1420000, pos: 11, color: "#a1a1aa" },
  { name: "Build-IT Corp", spend: 980000, pos: 8, color: "#b4c6d4" },
  { name: "Cloud House Technologies", spend: 720000, pos: 6, color: "#c4b5a0" },
  { name: "Wipro Infrastructure", spend: 540000, pos: 5, color: "#c7c7d1" },
  { name: "Infosys BPO", spend: 380000, pos: 3, color: "#d4d4d8" },
]

const maxSpend = Math.max(...vendorSpend.map(v => v.spend))

// ── Invoice Generation Heatmap ──
const heatmapPriceRanges = ["₹5L+", "₹2L–5L", "₹50K–2L", "₹10K–50K", "<₹10K"]
const heatmapMonths = [
  "Apr '23", "May '23", "Jun '23", "Jul '23", "Aug '23", "Sep '23", "Oct '23", "Nov '23", "Dec '23", "Jan '24", "Feb '24", "Mar '24",
  "Apr '24", "May '24", "Jun '24", "Jul '24", "Aug '24", "Sep '24", "Oct '24", "Nov '24", "Dec '24", "Jan '25", "Feb '25", "Mar '25"
]
// Each row = price range, each value = invoices generated that month in that range
const heatmapData = [
  [0, 1, 0, 0, 2, 1, 0, 1, 2, 0, 1, 0, 0, 1, 0, 2, 0, 1, 0, 0, 1, 2, 0, 1], // ₹5L+
  [1, 0, 2, 1, 1, 0, 2, 0, 1, 1, 2, 1, 1, 0, 2, 1, 3, 0, 1, 2, 0, 1, 3, 2], // ₹2L–5L
  [2, 3, 1, 2, 3, 4, 1, 2, 3, 2, 1, 2, 2, 3, 1, 4, 2, 5, 3, 1, 4, 3, 2, 1], // ₹50K–2L
  [3, 4, 2, 5, 4, 3, 5, 4, 2, 3, 3, 4, 4, 2, 5, 3, 3, 4, 5, 3, 2, 4, 4, 2], // ₹10K–50K
  [4, 5, 4, 4, 5, 5, 6, 4, 5, 6, 4, 5, 5, 5, 4, 2, 6, 4, 5, 5, 4, 4, 5, 6], // <₹10K
]

const getHeatColor = (value: number) => {
  if (value >= 5) return "bg-slate-600"
  if (value >= 4) return "bg-slate-400"
  if (value >= 3) return "bg-slate-300"
  if (value >= 2) return "bg-slate-200"
  if (value >= 1) return "bg-slate-100"
  return "bg-slate-50"
}

// ── Recent Activity ──
const recentActivity = [
  { name: "Prasad M G", action: "Invoice #INV-2025-042 generated", company: "RDS India", time: "2h ago", avatar: "PM", color: "bg-slate-100 text-slate-600" },
  { name: "Ahmed Al Maktoum", action: "PO RDS LPO 169_01 approved", company: "RDS UAE", time: "4h ago", avatar: "AA", color: "bg-teal-50 text-teal-600" },
  { name: "Arjun K V", action: "Asset audit report submitted", company: "RDS India", time: "6h ago", avatar: "AK", color: "bg-orange-50 text-orange-500" },
  { name: "James Mitchell", action: "Vendor payment processed", company: "RDS Australia", time: "1d ago", avatar: "JM", color: "bg-purple-50 text-[#9982ad]" },
  { name: "Rajesh Kumar", action: "New vendor onboarded", company: "Tech Mahindra", time: "1d ago", avatar: "RK", color: "bg-gray-100 text-gray-500" },
  { name: "John Doe", action: "Project scope finalized", company: "Acme Global", time: "2d ago", avatar: "JD", color: "bg-rose-50 text-rose-400" },
]

// ── Monthly Scope Breakdown Data ──
const scopeBreakdown = [
  { name: "Apr", completed: 4, active: 3, onHold: 1 },
  { name: "May", completed: 5, active: 2, onHold: 1 },
  { name: "Jun", completed: 3, active: 4, onHold: 2 },
  { name: "Jul", completed: 6, active: 5, onHold: 1 },
  { name: "Aug", completed: 5, active: 3, onHold: 0 },
  { name: "Sep", completed: 7, active: 4, onHold: 2 },
  { name: "Oct", completed: 8, active: 3, onHold: 1 },
  { name: "Nov", completed: 6, active: 5, onHold: 3 },
  { name: "Dec", completed: 4, active: 2, onHold: 1 },
  { name: "Jan", completed: 7, active: 4, onHold: 0 },
  { name: "Feb", completed: 9, active: 3, onHold: 2 },
  { name: "Mar", completed: 10, active: 5, onHold: 1 },
]

export default function AnalyticsPage() {
  const [is2xl, setIs2xl] = useState(false)
  const [selectedYear, setSelectedYear] = useState("2023-25")

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1536px)")
    setIs2xl(mq.matches)
    const handler = (e: MediaQueryListEvent) => setIs2xl(e.matches)
    mq.addEventListener("change", handler)
    return () => mq.removeEventListener("change", handler)
  }, [])

  const barRadius = is2xl ? [4, 4, 0, 0] as [number, number, number, number] : [2, 2, 0, 0] as [number, number, number, number]

  return (
    <SidebarInset className="bg-white">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
        <div className="flex w-full items-center gap-2">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
          <h1 className="text-base font-semibold">Analytics</h1>
        </div>
      </header>

      <div className="flex flex-col gap-6 p-6 lg:p-8 max-w-[1600px] mx-auto w-full">

        {/* ── Row 1: Full-Width Area Chart ── */}
        <Card className="border-slate-100 shadow-xs">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-3">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">Financial Year Revenue</p>
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger className="h-6 text-[10px] w-auto border-none bg-slate-100 shadow-none font-semibold px-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2023-25">FY 2023-25</SelectItem>
                    <SelectItem value="2022-24">FY 2022-24</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-slate-400">
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="text-2xl font-bold text-slate-900">₹{(totalRevenue / 100000).toFixed(1)}L</span>
                  <span className="text-xs text-teal-600 font-medium flex items-center">
                    <ArrowUpRight className="h-3 w-3 mr-0.5" /> +18.2% YoY
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-500 inline-block" /> Revenue</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-300 inline-block" /> Expenses</span>
              </div>
            </div>
            <div className="h-[260px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={fyRevenueDataFiltered} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#64748b" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#64748b" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#cbd5e1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#cbd5e1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} dx={-8} tickFormatter={(v) => `₹${v / 1000}K`} />
                  <Tooltip
                    contentStyle={{ borderRadius: "10px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgb(0 0 0 / 0.08)", fontSize: "12px" }}
                    formatter={(value: number) => [`₹${(value / 1000).toFixed(0)}K`, ""]}
                    labelStyle={{ fontWeight: 600 }}
                  />
                  <Area type="linear" dataKey="revenue" stroke="#64748b" strokeWidth={1} fill="url(#revGrad)" name="Revenue" />
                  <Area type="linear" dataKey="expenses" stroke="#cbd5e1" strokeWidth={0.8} fill="url(#expGrad)" name="Expenses" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* ── Row 2: KPI Strip — each card unique ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

          {/* Card 1: Active Projects — circular progress */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[13px] font-semibold text-slate-700">Active Projects</span>
                <ChevronRight className="h-4 w-4 text-slate-300" />
              </div>
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 shrink-0">
                  <svg className="h-16 w-16 -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="#f1f5f9" strokeWidth="3" />
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="#94a3b8" strokeWidth="3" strokeDasharray="97.4" strokeDashoffset="21.4" strokeLinecap="round" />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-900">78%</span>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">142</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    <span className="text-teal-600 font-semibold">+12</span> this month
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Total Invoices — stacked bar */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[13px] font-semibold text-slate-700">Total Invoices</span>
                <ChevronRight className="h-4 w-4 text-slate-300" />
              </div>
              <div className="flex h-2 rounded-full overflow-hidden bg-slate-100 mb-4">
                <div className="bg-[#99D9CF] h-full" style={{ width: '72%' }} />
                <div className="bg-orange-200 h-full" style={{ width: '28%' }} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#99D9CF] inline-block" /> Paid
                  </p>
                  <p className="text-lg font-bold text-slate-900">112</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-slate-400 flex items-center gap-1.5 justify-end">
                    <span className="h-2 w-2 rounded-full bg-orange-200 inline-block" /> Pending
                  </p>
                  <p className="text-lg font-bold text-slate-900">44</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Team Members — entity dots */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[13px] font-semibold text-slate-700">Team Members</span>
                <ChevronRight className="h-4 w-4 text-slate-300" />
              </div>
              <p className="text-2xl font-bold text-slate-900 mb-3">500+</p>
              <div className="space-y-2">
                {[
                  { entity: "RDS India", count: 320, color: "bg-slate-300", pct: 64 },
                  { entity: "RDS UAE", count: 112, color: "bg-teal-200", pct: 22 },
                  { entity: "RDS Australia", count: 68, color: "bg-orange-200", pct: 14 },
                ].map((e) => (
                  <div key={e.entity} className="flex items-center gap-2">
                    <span className={`h-1.5 w-1.5 rounded-full ${e.color} shrink-0`} />
                    <span className="text-[11px] text-slate-500 flex-1">{e.entity}</span>
                    <span className="text-[11px] font-semibold text-slate-600 tabular-nums">{e.count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Card 4: Revenue this Month — mini bar chart (dynamic) */}
          {(() => {
            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
            const currentMonthName = monthNames[new Date().getMonth()]
            const currentIdx = fyRevenueData.findIndex(d => d.month === currentMonthName)
            const startIdx = Math.max(0, currentIdx - 3)
            const last4 = fyRevenueData.slice(startIdx, currentIdx + 1)
            const current = last4[last4.length - 1]
            const prev = last4[last4.length - 2]
            const delta = current?.revenue - prev?.revenue
            const maxRev = Math.max(...last4.map(d => d.revenue))
            return (
              <Card className="border-slate-200 shadow-xs">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[13px] font-semibold text-slate-700">Revenue this Month</span>
                    <ChevronRight className="h-4 w-4 text-slate-300" />
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-bold text-slate-900">₹{(current.revenue / 100000).toFixed(1)}L</p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        <span className={`${delta >= 0 ? 'text-[#99D9CF]' : 'text-rose-400'} font-semibold`}>
                          {delta >= 0 ? '↑' : '↓'} ₹{(Math.abs(delta) / 100000).toFixed(1)}L
                        </span> vs last month
                      </p>
                    </div>
                    <div className="flex items-end gap-1 h-12">
                      {last4.map((d, i) => (
                        <div
                          key={d.month}
                          className={`w-3.5 rounded-sm ${i === last4.length - 1 ? (delta >= 0 ? 'bg-teal-200' : 'bg-rose-200') : 'bg-slate-200'}`}
                          style={{ height: `${(d?.revenue / maxRev) * 48}px` }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-end gap-1 mt-1">
                    {last4.map((d) => (
                      <span key={d.month} className="text-[8px] text-slate-400 w-3.5 text-center">{d.month}</span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          })()}

        </div>

        {/* ── Row 3: Three-Column Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Vendor Spend */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-sm font-semibold text-slate-800">Vendor Spend</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Top vendors by spend — FY 2024-25</p>
                </div>
              </div>
              <div className="space-y-4">
                {vendorSpend.map((vendor) => (
                  <div key={vendor.name}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div>
                        <p className="text-[13px] font-medium text-slate-700 truncate max-w-[160px]">{vendor.name}</p>
                        <p className="text-[10px] text-slate-400">{vendor.pos} POs</p>
                      </div>
                      <span className="text-xs font-bold text-slate-600 tabular-nums">₹{(vendor.spend / 100000).toFixed(1)}L</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(vendor.spend / maxSpend) * 100}%`,
                          backgroundColor: vendor.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Donut Chart: Invoice Distribution by Entity */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-6">
              <div className="mb-4">
                <p className="text-sm font-semibold text-slate-800">Invoice Distribution</p>
                <p className="text-[11px] text-slate-400 mt-0.5">By RDS entity — FY 2024-25</p>
              </div>
              <div className="flex items-center justify-center">
                <div className="relative">
                  <ResponsiveContainer width={180} height={180}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: "RDS India", value: 58, color: "#b4c6d4" },
                          { name: "RDS UAE", value: 27, color: "#99d9cf" },
                          { name: "RDS Australia", value: 15, color: "#fcd5b0" },
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                        strokeWidth={0}
                      >
                        <Cell fill="#b4c6d4" />
                        <Cell fill="#99d9cf" />
                        <Cell fill="#fcd5b0" />
                      </Pie>
                      <Tooltip
                        formatter={(value: number) => [`${value}%`, ""]}
                        contentStyle={{ borderRadius: "10px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgb(0 0 0 / 0.08)", fontSize: "12px" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-slate-900">156</span>
                    <span className="text-[10px] text-slate-400">Total</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2 mt-4">
                {[
                  { entity: "RDS India", pct: "58%", count: 91, color: "bg-[#b4c6d4]" },
                  { entity: "RDS UAE", pct: "27%", count: 42, color: "bg-[#99d9cf]" },
                  { entity: "RDS Australia", pct: "15%", count: 23, color: "bg-[#fcd5b0]" },
                ].map((item) => (
                  <div key={item.entity} className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${item.color} shrink-0`} />
                    <span className="text-[11px] text-slate-500 flex-1">{item.entity}</span>
                    <span className="text-[11px] font-semibold text-slate-600 tabular-nums">{item.count}</span>
                    <span className="text-[10px] text-slate-400 w-8 text-right">{item.pct}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-sm font-semibold text-slate-800">Recent Activity</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Latest actions across RDS</p>
                </div>
              </div>
              <div className="space-y-4">
                {recentActivity.map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${item.color}`}>
                      {item.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-[13px] font-medium text-slate-700 truncate">{item.name}</p>
                        <span className="text-[10px] text-slate-400 shrink-0 ml-2">{item.time}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">{item.action}</p>
                      <p className="text-[10px] text-slate-300 mt-0.5">{item.company}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

        </div>

        {/* ── Full-Width Invoice Heatmap ── */}
        <Card className="border-slate-200 shadow-xs">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-start gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-800">Invoice Generation Heatmap</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Invoices generated by price range — Months in FY</p>
                </div>
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger className="h-6 mt-0.5 text-[10px] w-auto border-none bg-slate-100 shadow-none font-semibold px-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2023-25">FY 2023-25</SelectItem>
                    <SelectItem value="2022-24">FY 2022-24</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-4 text-[10px] text-slate-400">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-50 border border-slate-200 inline-block" /> 0</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-200 inline-block" /> 1–2</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-400 inline-block" /> 3–4</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-800 inline-block" /> 5+</span>
              </div>
            </div>
            <div className="w-full pb-2 overflow-x-auto">
              <div className="grid w-full min-w-[800px] pb-4 px-2" style={{ gridTemplateColumns: `50px repeat(24, minmax(28px, 1fr))`, gap: '4px 0' }}>
                {/* Data Rows */}
                {heatmapPriceRanges.map((range, rowIdx) => (
                  <React.Fragment key={`range-${range}`}>
                    <div className="flex items-center justify-end w-full text-[10px] font-medium text-slate-400 h-5 pr-2 whitespace-nowrap">{range}</div>
                    {heatmapMonths.map((month, colIdx) => (
                      <div
                        key={`${range}-${month}`}
                        className={`mx-auto h-5 w-5 rounded-[4px] ${getHeatColor(heatmapData[rowIdx][colIdx])} cursor-default transition-transform hover:scale-105`}
                        title={`${range} · ${month} · ${heatmapData[rowIdx][colIdx]} invoices`}
                      />
                    ))}
                  </React.Fragment>
                ))}
                {/* Bottom row — month names */}
                <div />
                {heatmapMonths.map((month) => (
                  <div key={`month-${month}`} className="mx-auto flex items-center text-[9px] font-semibold text-slate-400 pt-2 whitespace-nowrap">{month}</div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── Monthly Project Breakdown + Donut Chart ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Projects by Company — Bubble Style */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-6">
              <div className="mb-2">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">Projects by Company</p>
                <div className="flex items-center gap-4 mt-2">
                  <span className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <span className="h-2 w-2 rounded-full bg-slate-200 inline-block" /> RDS India
                  </span>
                  <span className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <span className="h-2 w-2 rounded-full bg-teal-100  inline-block" /> RDS UAE
                  </span>
                  <span className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <span className="h-2 w-2 rounded-full bg-orange-100 inline-block" /> RDS Australia
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-center py-6">
                <div className="relative" style={{ height: '140px', width: '280px' }}>
                  {/* RDS UAE — left */}
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 h-[100px] w-[100px] rounded-full bg-teal-50 flex items-center justify-center z-10">
                    <span className="text-xl font-bold text-teal-600">84</span>
                  </div>
                  {/* RDS India — center, largest */}
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[130px] w-[130px] rounded-full  bg-slate-100/70 flex items-center justify-center z-20">
                    <span className="text-2xl font-bold  text-slate-500">229</span>
                  </div>
                  {/* RDS Australia — right */}
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 h-[90px] w-[90px] rounded-full bg-orange-50 flex items-center justify-center z-10">
                    <span className="text-lg font-bold text-orange-500">62</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Project Breakdown (spans 2 cols) */}
          <Card className="border-slate-200 shadow-xs lg:col-span-2">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-start gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Monthly Project Breakdown</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Completed, active, and on-hold projects per month</p>
                  </div>
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger className="h-6 mt-0.5 text-[10px] w-auto border-none bg-slate-100 shadow-none font-semibold px-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2023-25">FY 2023-25</SelectItem>
                      <SelectItem value="2022-24">FY 2022-24</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-teal-200 inline-block" /> Completed</span>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-300 inline-block" /> Active</span>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-orange-200 inline-block" /> On Hold</span>
                </div>
              </div>
              <div className="h-[220px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={scopeBreakdown} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} dy={8} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <Tooltip
                      cursor={{ fill: "#edf1f4" }}
                      contentStyle={{ borderRadius: "10px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgb(0 0 0 / 0.08)", fontSize: "12px" }}
                    />
                    <Bar dataKey="completed" fill="#99d9cf" radius={barRadius} name="Completed" maxBarSize={24} />
                    <Bar dataKey="active" fill="#cbd5e1" radius={barRadius} name="Active" maxBarSize={24} />
                    <Bar dataKey="onHold" fill="#fcd5b0" radius={barRadius} name="On Hold" maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>



        </div>

      </div>
    </SidebarInset>
  )
}
