"use client"


import { Mail, Pencil, UserRound, X } from "lucide-react"

export type Assignee = {
  id: string
  name: string
  email: string
  role: string
  avatarUrl?: string
}

type Props = {
  title?: string
  subtitle?: string
  assignees: Assignee[]
  onRemove?: (id: string) => void
  onEdit?: () => void
}

function Avatar({ name, avatarUrl }: { name: string; avatarUrl?: string }) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className="h-10 w-10 rounded-full object-cover ring-1 ring-black/5"
        loading="lazy"
      />
    )
  }

  // fallback initials
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("")

  return (
    <div className="h-10 w-10 rounded-full bg-slate-100 ring-1 ring-black/5 flex items-center justify-center">
      <span className="text-xs font-semibold text-slate-700">{initials || "U"}</span>
    </div>
  )
}

export default function ProjectAssigneesPanel({
  title = "Task Assignees",
  subtitle = "Add/remove assignees",
  assignees,
  onRemove,
  onEdit,
}: Props) {
  return (
    <section className="rounded-2xl border bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-5 py-4 border-b">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 transition"
        >
          <Pencil className="h-4 w-4" />
          Edit
        </button>
      </div>

      {/* List */}
      <div className="p-2">
        {assignees.length === 0 ? (
          <div className="px-4 py-6 text-center text-sm text-slate-500">
            No assignees added.
          </div>
        ) : (
          <ul className="divide-y">
            {assignees.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-4 px-3 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={a.name} avatarUrl={a.avatarUrl} />

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {a.name}
                      </p>

                      {/* Role pill */}
                      <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                        <UserRound className="h-3.5 w-3.5" />
                        {a.role}
                      </span>
                    </div>

                    <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 min-w-0">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{a.email}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRemove?.(a.id)}
                  className="shrink-0 inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 transition"
                >
                  <X className="h-4 w-4" />
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
