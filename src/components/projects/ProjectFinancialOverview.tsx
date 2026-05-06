import { useSelector } from "react-redux"
import type { RootState } from "@/store/store"

const fmtMoney = (value: number, currencyCode: string) => {
  if (value >= 1000) {
    const formatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 1,
      notation: "compact",
    }).format(value)
    return { display: formatted, suffix: null }
  }
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(value)
  return { display: formatted, suffix: null }
}

const ProjectFinancialOverview = ({ admin = false }: { admin?: boolean }) => {
  const { project: projectDetail } = useSelector((state: RootState) => state.project)
  const totalBudget = projectDetail?.contractAmount || 0
  const currencyCode = projectDetail?.currency?.currencyCode || "USD"

  const metrics = [
    { label: "Total Budget",    value: admin ? totalBudget + 900000 : totalBudget },
    { label: "Claimed Funds",   value: 0 },
    { label: "Pending Claims",  value: 0 },
    { label: "Overdue Claims",  value: 0 },
  ]

  return (
    <div className="w-full mb-4">
      <div
        className="relative overflow-hidden rounded-2xl border bg-white p-1 shadow-sm"
        style={{ borderColor: "var(--card-border)" }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(248,250,252,1)_0%,rgba(255,255,255,1)_50%,rgba(248,250,252,1)_100%)] opacity-50" />

        <div className="relative grid grid-cols-2 md:grid-cols-4 divide-x divide-slate-100">
          {metrics.map((m, idx) => {
            const { display } = fmtMoney(m.value, currencyCode)
            return (
              <div key={idx} className="flex flex-col p-5 group hover:bg-slate-50/50 transition-colors">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black tracking-tight text-slate-900">
                    {display}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
                    {m.label}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default ProjectFinancialOverview
