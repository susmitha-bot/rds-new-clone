"use client"

import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
} from "lucide-react"
import { api } from "@/services/EventService"
import {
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
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchAnalyticsDashboard } from "@/store/slices/analyticsSlice"
import { formatCurrency, getCurrencySymbol } from "@/utils/currencyUtils"

// ── Skeleton shimmer ──
const Shimmer = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <div className={`animate-pulse bg-slate-100 rounded ${className}`} style={style} />
)

const DONUT_COLORS = ["#b4c6d4", "#99d9cf", "#fcd5b0", "#c4b5a0", "#d4d4d8"]

// ── Venn-Style Overlapping Circles for Projects by Company ──
// Colors with semi-transparent fills so overlapping areas blend visually
const VENN_COLORS = [
  { bg: "rgba(148,163,184,0.50)", text: "text-slate-700" },   // slate/grey
  { bg: "rgba(94,209,186,0.45)",  text: "text-teal-700" },    // teal/green
  { bg: "rgba(251,191,136,0.45)", text: "text-amber-800" },   // warm peach
  { bg: "rgba(176,196,212,0.40)", text: "text-slate-600" },   // light steel blue
  { bg: "rgba(196,181,160,0.45)", text: "text-stone-700" },   // warm stone
]
const VENN_POPUP_COLORS = [
  "rgba(148,163,184,0.45)", "rgba(94,209,186,0.40)", "rgba(251,191,136,0.40)",
  "rgba(176,196,212,0.35)", "rgba(196,181,160,0.40)", "rgba(180,160,200,0.35)",
  "rgba(160,200,180,0.35)", "rgba(200,170,150,0.35)",
]

function VennBubbles({ data }: { data: { company_id: string | number; company_name: string; count: number }[] }) {
  const [hoveredId, setHoveredId] = React.useState<string | number | null>(null)
  const [moreOpen, setMoreOpen] = React.useState(false)

  const sorted = [...data].sort((a, b) => b.count - a.count)
  const topCompanies = sorted.slice(0, 5)
  const remaining = sorted.slice(5)
  const maxCount = topCompanies[0]?.count ?? 1

  // Size range: largest circle = 120px, minimum = 46px
  const getSize = (count: number) => Math.max(46, Math.round(120 * (count / maxCount)))

  // Pixel-based positions (cx, cy from top-left of the 300×210 container)
  const clusterLayouts: Record<number, { cx: number; cy: number; z: number }[]> = {
    1: [
      { cx: 150, cy: 105, z: 10 },
    ],
    2: [
      { cx: 120, cy: 95, z: 10 },
      { cx: 190, cy: 100, z: 9 },
    ],
    3: [
      { cx: 105, cy: 85, z: 10 },
      { cx: 185, cy: 78, z: 9 },
      { cx: 150, cy: 145, z: 8 },
    ],
    4: [
      { cx: 95,  cy: 80,  z: 10 },
      { cx: 175, cy: 72,  z: 9 },
      { cx: 240, cy: 95,  z: 7 },
      { cx: 140, cy: 148, z: 8 },
    ],
    5: [
      { cx: 90,  cy: 82,  z: 10 },
      { cx: 172, cy: 72,  z: 9 },
      { cx: 238, cy: 88,  z: 7 },
      { cx: 128, cy: 152, z: 8 },
      { cx: 200, cy: 150, z: 6 },
    ],
  }

  const layout = clusterLayouts[Math.min(topCompanies.length, 5)] || clusterLayouts[5]

  return (
    <div className="flex flex-col items-center gap-2 pt-2">
      {/* Venn cluster area — only top 5 */}
      <div className="relative mx-auto" style={{ width: 300, height: 210 }}>
        {topCompanies.map((c, i) => {
          const size = getSize(c.count)
          const pos = layout[i]
          const color = VENN_COLORS[i % VENN_COLORS.length]
          const isHovered = hoveredId === c.company_id
          return (
            <div
              key={c.company_id}
              className="absolute rounded-full flex items-center justify-center cursor-default transition-all duration-300"
              style={{
                width: size,
                height: size,
                left: pos.cx - size / 2,
                top: pos.cy - size / 2,
                zIndex: isHovered ? 50 : pos.z,
                background: color.bg,
                transform: isHovered ? 'scale(1.06)' : 'scale(1)',
              }}
              onMouseEnter={() => setHoveredId(c.company_id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <span className={`font-bold tabular-nums select-none ${size >= 70 ? 'text-xl' : 'text-sm'} ${color.text}`}>
                {c.count}
              </span>
              {isHovered && (
                <div
                  className="absolute -top-10 left-1/2 -translate-x-1/2 px-2.5 py-1.5 rounded-lg bg-slate-800 text-white shadow-lg whitespace-nowrap pointer-events-none"
                  style={{ zIndex: 100 }}
                >
                  <p className="text-[11px] font-semibold leading-none">{c.company_name}</p>
                  <p className="text-[10px] text-slate-300 mt-0.5">{c.count} project{c.count !== 1 ? 's' : ''}</p>
                  <div className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-2 h-2 bg-slate-800 rotate-45" />
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Legend + "+X more" popover */}
      <div className="flex items-center gap-3 flex-wrap justify-center">
        {topCompanies.map((c, i) => (
          <span key={c.company_id} className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <span
              className="h-2 w-2 rounded-full inline-block shrink-0"
              style={{ background: VENN_COLORS[i % VENN_COLORS.length].bg }}
            />
            {c.company_name.length > 16 ? c.company_name.slice(0, 14) + "…" : c.company_name}
          </span>
        ))}
        {remaining.length > 0 && (
          <Popover open={moreOpen} onOpenChange={setMoreOpen}>
            <PopoverTrigger asChild>
              <button className="text-[10px] text-primary/60 hover:text-primary font-semibold cursor-pointer transition-colors">
                +{remaining.length} more
              </button>
            </PopoverTrigger>
            <PopoverContent
              side="top"
              align="center"
              className="w-auto max-w-[260px] p-4 shadow-xl border-slate-200"
            >
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Other Companies</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {remaining.map((c, i) => (
                  <div key={c.company_id} className="relative group">
                    <div
                      className="rounded-full flex items-center justify-center cursor-default transition-transform duration-200 hover:scale-110"
                      style={{
                        width: 36,
                        height: 36,
                        background: VENN_POPUP_COLORS[i % VENN_POPUP_COLORS.length],
                      }}
                    >
                      <span className="text-[11px] font-bold text-slate-600 tabular-nums select-none">{c.count}</span>
                    </div>
                    {/* Small tooltip */}
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-slate-700 text-white text-[9px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" style={{ zIndex: 100 }}>
                      {c.company_name}
                    </div>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
    </div>
  )
}

export default function AnalyticsPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { data, loading } = useAppSelector((state) => state.analytics)
  const userId = useAppSelector((state) => state.auth.user?.id)

  const [is2xl, setIs2xl] = useState(false)
  const [selectedYear, setSelectedYear] = useState("")

  const handleEmployeeClick = async (employeeId: number) => {
    try {
      await api.getEvents(`/api/v1/users/${userId}/employees/${employeeId}`)
      navigate(`/employees/${employeeId}`)
    } catch (err: any) {
      if (err.response?.status === 403) {
        toast.error("You don't have permission to view this employee.")
      } else {
        navigate(`/employees/${employeeId}`)
      }
    }
  }

  useEffect(() => {
    dispatch(fetchAnalyticsDashboard())
  }, [dispatch])

  useEffect(() => {
    if (data?.fy) setSelectedYear(data.fy)
  }, [data?.fy])

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1536px)")
    setIs2xl(mq.matches)
    const handler = (e: MediaQueryListEvent) => setIs2xl(e.matches)
    mq.addEventListener("change", handler)
    return () => mq.removeEventListener("change", handler)
  }, [])

  const barRadius = is2xl ? [4, 4, 0, 0] as [number, number, number, number] : [2, 2, 0, 0] as [number, number, number, number]

  // ── Derived values ──
  const fyRevenue = data?.financial_year_revenue
  const summaryCards = data?.summary_cards
  const recentActivity = data?.recent_activity ?? []
  const projectsByCompany = data?.projects_by_company ?? []
  const vendorSpend = data?.vendor_spend ?? []
  const invoiceDistribution = data?.invoice_distribution ?? []
  const bankDetails = data?.bank_details
  const banks = bankDetails?.banks ?? []
  const totalExpensesFY = bankDetails?.total_expenses_fy ?? 0
  const totalReceivable = bankDetails?.total_receivable ?? 0

  const totalRevenue = fyRevenue?.total_revenue ?? 0
  const yoyGrowth = fyRevenue?.yoy_growth_percentage ?? 0

  const monthlyChart = fyRevenue?.monthly_chart ?? []

  const activeProjects = summaryCards?.active_projects
  const totalInvoices = summaryCards?.total_invoices
  const teamMembers = summaryCards?.team_members
  const revenueThisMonth = summaryCards?.revenue_this_month

  // Stacked bar widths for invoices
  const invoiceTotal = totalInvoices?.total ?? 0
  const paidPct = invoiceTotal > 0 ? Math.round(((totalInvoices?.paid ?? 0) / invoiceTotal) * 100) : 0
  const pendingPct = invoiceTotal > 0 ? 100 - paidPct : 0

  // Vendor spend max for bar widths
  const maxVendorSpend = vendorSpend.length > 0 ? Math.max(...vendorSpend.map((v: any) => v.spend ?? 0)) : 1

  // Invoice summary
  const invoiceSummary = data?.invoice_summary
  const received = invoiceSummary?.received_fy ?? 0
  const outstanding = invoiceSummary?.outstanding ?? 0
  const overdue = invoiceSummary?.overdue ?? 0
  const invoiceSummaryTotal = received + outstanding + overdue

  const fmt = (val: number) => formatCurrency(val, "INR")

  // Generate available FY options (current + 2 prior)
  const fyOptions = data?.fy
    ? (() => {
        const [startYear] = data.fy.split("-").map(Number)
        return [
          `${startYear}-${String(startYear + 1).slice(-2)}`,
          `${startYear - 1}-${String(startYear).slice(-2)}`,
          `${startYear - 2}-${String(startYear - 1).slice(-2)}`,
        ]
      })()
    : []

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

        {/* ── Row 1: FY Revenue Bar Chart ── */}
        <Card className="border-slate-100 shadow-xs">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-3">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">Financial Year Revenue</p>
                {fyOptions.length > 0 && (
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger className="h-6 text-[10px] w-auto border-none bg-slate-100 shadow-none font-semibold px-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {fyOptions.map(fy => (
                        <SelectItem key={fy} value={fy}>FY {fy}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              <div className="flex items-center gap-4 text-[11px] text-slate-400">
                <div className="flex items-baseline gap-3 mt-1">
                  {loading ? (
                    <Shimmer className="h-7 w-20" />
                  ) : (
                    <>
                      <span className="text-2xl font-bold text-slate-900">{fmt(totalRevenue)}</span>
                      <span className={`text-xs font-medium flex items-center ${yoyGrowth >= 0 ? "text-teal-600" : "text-rose-500"}`}>
                        {yoyGrowth >= 0
                          ? <ArrowUpRight className="h-3 w-3 mr-0.5" />
                          : <ArrowDownRight className="h-3 w-3 mr-0.5" />}
                        {yoyGrowth >= 0 ? "+" : ""}{yoyGrowth.toFixed(1)}% YoY
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4 text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-500 inline-block" /> Revenue</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-slate-300 inline-block" /> Expenses</span>
              </div>
            </div>
            <div className="h-[260px] w-full mt-4">
              {loading ? (
                <div className="flex items-end gap-2 h-full pb-8">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="flex-1 flex items-end gap-0.5">
                      <Shimmer className="flex-1" style={{ height: `${40 + Math.random() * 50}%` } as React.CSSProperties} />
                      <Shimmer className="flex-1" style={{ height: `${30 + Math.random() * 40}%` } as React.CSSProperties} />
                    </div>
                  ))}
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyChart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barGap={2} barCategoryGap="25%">
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} dy={8} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} dx={-8} tickFormatter={(v) => `${getCurrencySymbol('INR')}${v / 1000}K`} />
                    <Tooltip
                      contentStyle={{ borderRadius: "10px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgb(0 0 0 / 0.08)", fontSize: "12px" }}
                      formatter={(value: number) => [`${getCurrencySymbol('INR')}${(value / 1000).toFixed(0)}K`, ""]}
                      labelStyle={{ fontWeight: 600 }}
                    />
                    <Bar dataKey="revenue" fill="#64748b" radius={barRadius} name="Revenue" maxBarSize={20} />
                    <Bar dataKey="expenses" fill="#cbd5e1" radius={barRadius} name="Expenses" maxBarSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* ── Row 2: KPI Strip ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

          {/* Card 1: Active Projects */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[13px] font-semibold text-slate-700">Active Projects</span>
                <ChevronRight className="h-4 w-4 text-slate-300" />
              </div>
              {loading ? (
                <div className="flex items-center gap-4">
                  <Shimmer className="h-16 w-16 rounded-full" />
                  <div className="space-y-2"><Shimmer className="h-6 w-12" /><Shimmer className="h-3 w-20" /></div>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0">
                    <svg className="h-16 w-16 -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15.5" fill="none" stroke="#f1f5f9" strokeWidth="3" />
                      <circle
                        cx="18" cy="18" r="15.5" fill="none" stroke="#94a3b8" strokeWidth="3"
                        strokeDasharray="97.4"
                        strokeDashoffset={97.4 - (97.4 * (activeProjects?.active_percentage ?? 0)) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-900">
                      {activeProjects?.active_percentage ?? 0}%
                    </span>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{activeProjects?.total ?? 0}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      <span className="text-teal-600 font-semibold">+{activeProjects?.new_this_month ?? 0}</span> this month
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Card 2: Total Invoices */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[13px] font-semibold text-slate-700">Total Invoices</span>
                <ChevronRight className="h-4 w-4 text-slate-300" />
              </div>
              {loading ? (
                <div className="space-y-3">
                  <Shimmer className="h-2 w-full rounded-full" />
                  <div className="flex justify-between"><Shimmer className="h-5 w-10" /><Shimmer className="h-5 w-10" /></div>
                </div>
              ) : (
                <>
                  <div className="flex h-2 rounded-full overflow-hidden bg-slate-100 mb-4">
                    {invoiceTotal > 0 ? (
                      <>
                        <div className="bg-[#99D9CF] h-full transition-all duration-500" style={{ width: `${paidPct}%` }} />
                        <div className="bg-orange-200 h-full transition-all duration-500" style={{ width: `${pendingPct}%` }} />
                      </>
                    ) : (
                      <div className="bg-slate-100 h-full w-full" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#99D9CF] inline-block" /> Paid
                      </p>
                      <p className="text-lg font-bold text-slate-900">{totalInvoices?.paid ?? 0}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-slate-400 flex items-center gap-1.5 justify-end">
                        <span className="h-2 w-2 rounded-full bg-orange-200 inline-block" /> Pending
                      </p>
                      <p className="text-lg font-bold text-slate-900">{totalInvoices?.pending ?? 0}</p>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Card 3: Team Members */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[13px] font-semibold text-slate-700">Team Members</span>
                <ChevronRight className="h-4 w-4 text-slate-300" />
              </div>
              {loading ? (
                <div className="space-y-2"><Shimmer className="h-6 w-16 mb-2" />{[1,2,3].map(i => <Shimmer key={i} className="h-3 w-full" />)}</div>
              ) : (
                <>
                  <p className="text-2xl font-bold text-slate-900 mb-3">{teamMembers?.total ?? 0}</p>
                  <div className="space-y-2">
                    {(teamMembers?.by_company ?? []).slice(0, 3).map((c, i) => (
                      <div key={c.company_id} className="flex items-center gap-2">
                        <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${i === 0 ? "bg-slate-300" : i === 1 ? "bg-teal-200" : "bg-orange-200"}`} />
                        <span className="text-[11px] text-slate-500 flex-1 truncate">{c.company_name}</span>
                        <span className="text-[11px] font-semibold text-slate-600 tabular-nums">{c.count}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Card 4: Revenue this Month */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[13px] font-semibold text-slate-700">Revenue this Month</span>
                <ChevronRight className="h-4 w-4 text-slate-300" />
              </div>
              {loading ? (
                <div className="flex items-end justify-between">
                  <div className="space-y-2"><Shimmer className="h-6 w-20" /><Shimmer className="h-3 w-28" /></div>
                  <div className="flex items-end gap-1 h-12">{[1,2,3,4].map(i => <Shimmer key={i} className="w-3.5" style={{ height: `${30 + i * 8}px` } as React.CSSProperties} />)}</div>
                </div>
              ) : (
                <>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-bold text-slate-900">{fmt(revenueThisMonth?.amount ?? 0)}</p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        <span className={`font-semibold ${(revenueThisMonth?.change_amount ?? 0) >= 0 ? "text-[#99D9CF]" : "text-rose-400"}`}>
                          {(revenueThisMonth?.change_amount ?? 0) >= 0 ? "↑" : "↓"} {fmt(Math.abs(revenueThisMonth?.change_amount ?? 0))}
                        </span> vs last month
                      </p>
                    </div>
                    <div className="flex items-end gap-1 h-12">
                      {[revenueThisMonth?.previous_month ?? 0, revenueThisMonth?.amount ?? 0].map((val, i) => {
                        const maxVal = Math.max(revenueThisMonth?.previous_month ?? 0, revenueThisMonth?.amount ?? 0, 1)
                        return (
                          <div
                            key={i}
                            className={`w-3.5 rounded-sm ${i === 1 ? ((revenueThisMonth?.change_amount ?? 0) >= 0 ? "bg-teal-200" : "bg-rose-200") : "bg-slate-200"}`}
                            style={{ height: `${(val / maxVal) * 48}px` }}
                          />
                        )
                      })}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

        </div>

        {/* ── Row 3: Three-Column Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Vendor Spend */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-sm font-semibold text-slate-800">Vendor Spend</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Top vendors by spend — FY {data?.fy ?? ""}</p>
                </div>
              </div>
              {loading ? (
                <div className="space-y-4">{[1,2,3,4].map(i => <div key={i} className="space-y-1.5"><Shimmer className="h-3 w-3/4" /><Shimmer className="h-2 w-full rounded-full" /></div>)}</div>
              ) : vendorSpend.length === 0 ? (
                <div className="flex items-center justify-center h-32 text-[12px] text-slate-400">No vendor spend data available</div>
              ) : (
                <div className="space-y-4">
                  {vendorSpend.map((vendor: any) => (
                    <div key={vendor.name ?? vendor.vendor_id}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div>
                          <p className="text-[13px] font-medium text-slate-700 truncate max-w-[160px]">{vendor.name}</p>
                          <p className="text-[10px] text-slate-400">{vendor.pos ?? vendor.po_count ?? 0} POs</p>
                        </div>
                        <span className="text-xs font-bold text-slate-600 tabular-nums">{fmt(vendorSpend.find((v: any) => (v.name ?? v.vendor_id) === (vendor.name || vendor.vendor_id))?.spend ?? 0)}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500 bg-slate-300"
                          style={{ width: `${((vendor.spend ?? 0) / maxVendorSpend) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Invoice Distribution Donut */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-6">
              <div className="mb-4">
                <p className="text-sm font-semibold text-slate-800">Invoice Distribution</p>
                <p className="text-[11px] text-slate-400 mt-0.5">By entity — FY {data?.fy ?? ""}</p>
              </div>
              {loading ? (
                <div className="flex flex-col items-center gap-4">
                  <Shimmer className="h-[180px] w-[180px] rounded-full" />
                  <div className="space-y-2 w-full">{[1,2,3].map(i => <Shimmer key={i} className="h-3 w-full" />)}</div>
                </div>
              ) : invoiceDistribution.length === 0 ? (
                <div className="flex items-center justify-center h-32 text-[12px] text-slate-400">No invoice distribution data</div>
              ) : (
                <>
                  <div className="flex items-center justify-center">
                    <div className="relative">
                      <ResponsiveContainer width={180} height={180}>
                        <PieChart>
                          <Pie
                            data={invoiceDistribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={80}
                            paddingAngle={3}
                            dataKey="value"
                            strokeWidth={0}
                          >
                            {invoiceDistribution.map((_: any, idx: number) => (
                              <Cell key={idx} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value: number) => [`${value}%`, ""]}
                            contentStyle={{ borderRadius: "10px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgb(0 0 0 / 0.08)", fontSize: "12px" }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-xl font-bold text-slate-900">{invoiceDistribution.reduce((s: number, d: any) => s + (d.count ?? d.value ?? 0), 0)}</span>
                        <span className="text-[10px] text-slate-400">Total</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 mt-4">
                    {invoiceDistribution.map((item: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full shrink-0" style={{ background: DONUT_COLORS[idx % DONUT_COLORS.length] }} />
                        <span className="text-[11px] text-slate-500 flex-1 truncate">{item.entity ?? item.name}</span>
                        <span className="text-[11px] font-semibold text-slate-600 tabular-nums">{item.count ?? 0}</span>
                        <span className="text-[10px] text-slate-400 w-8 text-right">{item.value ?? 0}%</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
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
              {loading ? (
                <div className="space-y-4">{[1,2,3,4,5].map(i => (
                  <div key={i} className="flex items-start gap-3">
                    <Shimmer className="h-8 w-8 rounded-full shrink-0" />
                    <div className="flex-1 space-y-1.5"><Shimmer className="h-3 w-3/4" /><Shimmer className="h-3 w-full" /></div>
                  </div>
                ))}</div>
              ) : recentActivity.length === 0 ? (
                <div className="flex items-center justify-center h-32 text-[12px] text-slate-400">No recent activity</div>
              ) : (
                <div className="overflow-y-auto max-h-[360px] space-y-4 pr-1">
                  {recentActivity.map((item) => {
                    const initials = item.employee.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()
                    const timeDiff = (() => {
                      const diff = Date.now() - new Date(item.created_at).getTime()
                      const hrs = Math.floor(diff / 3600000)
                      if (hrs < 1) return `${Math.floor(diff / 60000)}m ago`
                      if (hrs < 24) return `${hrs}h ago`
                      return `${Math.floor(hrs / 24)}d ago`
                    })()
                    return (
                      <div key={item.id} className="flex items-start gap-3">
                        <button
                          onClick={() => handleEmployeeClick(item.employee.id)}
                          className="shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
                          title={`View ${item.employee.name}`}
                        >
                          {item.employee.profile_pic ? (
                            <img src={item.employee.profile_pic} alt={item.employee.name} className="h-8 w-8 cursor-pointer rounded-full object-cover hover:opacity-80 transition-opacity" />
                          ) : (
                            <div className="h-8 w-8 rounded-full flex items-center justify-center text-[10px] font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors">
                              {initials}
                            </div>
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <button
                              onClick={() => handleEmployeeClick(item.employee.id)}
                              className="text-[13px] font-medium text-slate-700 cursor-pointer truncate hover:text-slate-900 hover:underline focus:outline-none"
                            >
                              {item.employee.name}
                            </button>
                            <span className="text-[10px] text-slate-400 shrink-0 ml-2">{timeDiff}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate">
                            {item.action} {item.module} · {item.resource_name}
                          </p>
                          <p className="text-[10px] text-slate-300 mt-0.5">{item.employee.role}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

        </div>

        {/* ── Bank Details (full-width) ── */}
        <Card className="border-slate-200 shadow-xs">
          <CardContent className="p-6">

            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-sm font-semibold text-slate-800">Bank Details</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Registered bank accounts & financial summary — FY {data?.fy ?? ""}</p>
              </div>
            </div>

            {/* Two summary stats */}
            <div className="grid grid-cols-2 gap-4 mb-5">
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Total Receivable</p>
                {loading ? <Shimmer className="h-7 w-28" /> : (
                  <p className="text-2xl font-bold text-slate-900 tabular-nums">{fmt(totalReceivable)}</p>
                )}
              </div>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Total Expenses FY</p>
                {loading ? <Shimmer className="h-7 w-28" /> : (
                  <p className="text-2xl font-bold text-slate-900 tabular-nums">{fmt(totalExpensesFY)}</p>
                )}
              </div>
            </div>

            {/* Bank list */}
            {loading ? (
              <div className="space-y-2.5">
                {[1, 2, 3, 4].map(i => <Shimmer key={i} className="h-14 rounded-xl" />)}
              </div>
            ) : banks.length === 0 ? (
              <div className="flex items-center justify-center h-20 text-[12px] text-slate-400">No bank accounts found</div>
            ) : (
              <div className="space-y-2 max-h-[220px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent pr-1">
                {banks.map((bank) => {
                  const masked = "•••• " + bank.accountNumber.slice(-4)
                  const initials = bank.name.slice(0, 2).toUpperCase()
                  return (
                    <div key={bank.id} className="flex items-center gap-4 py-2.5 px-3 rounded-xl hover:bg-slate-50 transition-colors border border-slate-100">

                      {/* Bank avatar */}
                      <div className="h-9 w-9 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                        <span className="text-[11px] font-bold text-indigo-400">{initials}</span>
                      </div>

                      {/* Bank name + branch */}
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-slate-800 truncate">{bank.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{bank.branch}</p>
                      </div>

                      {/* Company */}
                      <div className="w-36 min-w-0">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-0.5">Company</p>
                        <div className="flex items-center gap-1.5">
                          {bank.company.logo ? (
                            <img src={bank.company.logo} alt={bank.company.name} className="h-4 w-4 rounded-full object-cover shrink-0" />
                          ) : (
                            <span className="h-4 w-4 rounded-full bg-slate-200 shrink-0 inline-block" />
                          )}
                          <p className="text-[11px] text-slate-600 font-medium truncate">{bank.company.name}</p>
                        </div>
                      </div>

                      {/* Account name */}
                      <div className="w-36 min-w-0">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-0.5">Account Name</p>
                        <p className="text-[11px] text-slate-600 font-medium truncate">{bank.accountName}</p>
                      </div>

                      {/* Account number */}
                      <div className="w-28 shrink-0">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-0.5">Account No.</p>
                        <p className="text-[11px] font-mono font-bold text-slate-700 tracking-wider">{masked}</p>
                      </div>

                      {/* IFSC */}
                      <div className="w-28 shrink-0">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-0.5">IFSC</p>
                        <p className="text-[11px] font-mono text-slate-500">{bank.ifscCode || "—"}</p>
                      </div>

                      {/* Received Amount */}
                      <div className="w-28 shrink-0">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-0.5">Received</p>
                        <p className="text-[12px] font-bold text-emerald-600 tabular-nums">{fmt(bank.received_amount ?? 0)}</p>
                      </div>

                    </div>
                  )
                })}
              </div>
            )}

          </CardContent>
        </Card>

        {/* ── Projects by Company + Invoice Summary ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Projects by Company — Venn-Style Bubbles */}
          <Card className="border-slate-200 shadow-xs">
            <CardContent className="p-6">
              <div className="mb-2">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">Projects by Company</p>
              </div>
              {loading ? (
                <div className="flex items-center justify-center py-10 gap-[-16px]">
                  {[110, 90, 70, 55, 40].map((s, i) => <Shimmer key={i} className="rounded-full" style={{ width: s, height: s, marginLeft: i > 0 ? -16 : 0 } as React.CSSProperties} />)}
                </div>
              ) : projectsByCompany.length === 0 ? (
                <div className="flex items-center justify-center h-32 text-[12px] text-slate-400">No project data</div>
              ) : (
                <VennBubbles data={projectsByCompany} />
              )}
            </CardContent>
          </Card>

          {/* Invoice Summary */}
          <Card className="border-slate-200 shadow-xs lg:col-span-2">
            <CardContent className="p-6 flex flex-col h-full">

              {/* Header — top */}
              <div className="flex items-center justify-between mb-6">
                <p className="text-sm font-semibold text-slate-800">Invoice Summary</p>
                <p className="text-[11px] text-slate-400 font-medium">FY {data?.fy ?? ""}</p>
              </div>

              {loading ? (
                <>
                  <div className="flex-1 flex flex-col justify-center space-y-6">
                    <div className="grid grid-cols-3 gap-6">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="space-y-2">
                          <Shimmer className="h-3 w-20" />
                          <Shimmer className="h-8 w-28" />
                          <Shimmer className="h-3 w-16" />
                        </div>
                      ))}
                    </div>
                    <Shimmer className="h-8 w-full rounded-lg" />
                  </div>
                  <Shimmer className="h-3 w-full mt-4" />
                </>
              ) : (
                <>
                  {/* Three stat numbers — middle */}
                  <div className="flex-1 flex flex-col justify-center space-y-6">
                    <div className="grid grid-cols-3 gap-6">
                      <div>
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Received FY</p>
                        <p className="text-2xl font-bold text-slate-900 tabular-nums">{formatCurrency(received)}</p>
                        <p className="text-[11px] text-indigo-400 font-medium mt-1">{invoiceSummaryTotal > 0 ? Math.round((received / invoiceSummaryTotal) * 100) : 0}% of total</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Outstanding</p>
                        <p className="text-2xl font-bold text-slate-900 tabular-nums">{formatCurrency(outstanding)}</p>
                        <p className="text-[11px] text-violet-400 font-medium mt-1">{invoiceSummaryTotal > 0 ? Math.round((outstanding / invoiceSummaryTotal) * 100) : 0}% of total</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Overdue</p>
                        <p className="text-2xl font-bold text-rose-500 tabular-nums">{formatCurrency(overdue)}</p>
                        <p className="text-[11px] text-rose-400 font-medium mt-1">{invoiceSummaryTotal > 0 ? Math.round((overdue / invoiceSummaryTotal) * 100) : 0}% of total</p>
                      </div>
                    </div>

                    {/* Stacked comparison bar */}
                    <div className="flex h-8 rounded-lg overflow-hidden bg-slate-100">
                      {invoiceSummaryTotal > 0 ? (
                        <>
                          <div className="h-full bg-indigo-300 flex items-center justify-center transition-all duration-700" style={{ width: `${(received / invoiceSummaryTotal) * 100}%` }} title={`Received: ${formatCurrency(received)}`}>
                            {received / invoiceSummaryTotal > 0.12 && <span className="text-[10px] font-bold text-indigo-900 select-none">{formatCurrency(received)}</span>}
                          </div>
                          <div className="h-full bg-violet-200 flex items-center justify-center transition-all duration-700" style={{ width: `${(outstanding / invoiceSummaryTotal) * 100}%` }} title={`Outstanding: ${formatCurrency(outstanding)}`}>
                            {outstanding / invoiceSummaryTotal > 0.12 && <span className="text-[10px] font-bold text-violet-900 select-none">{formatCurrency(outstanding)}</span>}
                          </div>
                          <div className="h-full bg-rose-300 flex items-center justify-center transition-all duration-700" style={{ width: `${(overdue / invoiceSummaryTotal) * 100}%` }} title={`Overdue: ${formatCurrency(overdue)}`}>
                            {overdue / invoiceSummaryTotal > 0.12 && <span className="text-[10px] font-bold text-rose-900 select-none">{formatCurrency(overdue)}</span>}
                          </div>
                        </>
                      ) : (
                        <div className="h-full w-full" />
                      )}
                    </div>
                  </div>

                  {/* Footer — bottom */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-[10px] text-slate-400 mt-4">
                    <span>Total billed: <span className="font-bold text-slate-600 tabular-nums">{formatCurrency(invoiceSummaryTotal)}</span></span>
                    {invoiceSummaryTotal === 0 && <span>No invoice data for this period</span>}
                    <span>Collection rate: <span className="font-bold text-indigo-500 tabular-nums">{invoiceSummaryTotal > 0 ? Math.round((received / invoiceSummaryTotal) * 100) : 0}%</span></span>
                  </div>
                </>
              )}

            </CardContent>
          </Card>

        </div>

      </div>
    </SidebarInset>
  )
}