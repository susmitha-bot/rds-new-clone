

const ProjectFinancialOverview = ({
  totalBudget = 4250000,
  claimedFunds = 2125000,
  pendingClaims = 840000,
  overdueClaims = 142000,
  admin = false
}) => {
  const metrics = [
    {
      label: "Total Budget",
      value: admin ? totalBudget + 900000 : totalBudget,
      change: "+2.04% for month", // Example trend like your image
      responsibility: "Finance Dir.",
    },
    {
      label: "Claimed Funds",
      value: admin ? claimedFunds + 900000 : claimedFunds,
      change: "+50% of total",
      responsibility: "Project Mgr.",
    },
    {
      label: "Pending Claims",
      value: admin ? pendingClaims + 900000 : pendingClaims,
      change: "+2,54% for month",
      responsibility: "Accounts",
    },
    {
      label: "Overdue Claims",
      value: overdueClaims,
      change: "12 new this month",
      responsibility: "Contractor",
    },
  ]

  return (
    <div className="w-full   mb-4">
      <div
        className="relative overflow-hidden rounded-2xl border bg-white p-1 shadow-sm"
        style={{ borderColor: "var(--card-border)" }}
      >
        {/* Subtle Background Shading Layer */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(248,250,252,1)_0%,rgba(255,255,255,1)_50%,rgba(248,250,252,1)_100%)] opacity-50" />

        <div className="relative grid grid-cols-2 md:grid-cols-4 divide-x divide-slate-100">
          {metrics.map((m, idx) => (
            <div key={idx} className="flex flex-col p-5 group hover:bg-slate-50/50 transition-colors">
              {/* Trend/Change Label - Like your shared image */}
              {/* <span className="text-[10px] font-bold text-gray-400 mb-2">
                {m.change}
              </span> */}

              {/* Value */}
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black tracking-tight text-slate-900">
                  {idx === 3 ? "$" : "$"}{idx === 3 ? m.value.toLocaleString() : (m.value / 1000).toLocaleString()}
                </span>
                {idx !== 3 && <span className="text-sm font-bold text-slate-400">k</span>}
              </div>

              {/* Bottom Label and Responsibility */}
              <div className="mt-1 flex items-center justify-between">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
                  {m.label}
                </p>
                {/* <span className="opacity-0 group-hover:opacity-100 text-[8px] font-black bg-slate-900 text-white px-1.5 py-0.5 rounded transition-opacity uppercase">
                  {m.responsibility}
                </span> */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ProjectFinancialOverview
