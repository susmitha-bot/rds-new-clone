"use client"



type Card = {
  title: string
  value: string
  meta: string
  footer: string
  tone?: "default" | "ok" | "warn" | "danger"
}

const toneClass: Record<string, string> = {
  default: "bg-white",
  ok: "bg-white",
  warn: "bg-white",
  danger: "bg-white",
}

const badgeTone: Record<string, string> = {
  default: "bg-gray-100 text-gray-700",
  ok: "bg-emerald-100 text-emerald-700",
  warn: "bg-amber-100 text-amber-700",
  danger: "bg-rose-100 text-rose-700",
}

const ProjectFinancialCards = ({ cards }: { cards: Card[] }) => {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
      {cards.map((c) => (
        <div
          key={c.title}
          className={`rounded-2xl border border-gray-200 ${toneClass[c.tone ?? "default"]} p-6 shadow-sm`}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900">{c.title}</p>
              <p className="mt-2 text-2xl font-extrabold text-gray-900">{c.value}</p>
            </div>

            <span className={`rounded-xl px-3 py-1 text-xs font-semibold ${badgeTone[c.tone ?? "default"]}`}>
              {c.meta}
            </span>
          </div>

          <p className="mt-3 text-xs text-gray-500">{c.footer}</p>
        </div>
      ))}
    </section>
  )
}

export default ProjectFinancialCards
