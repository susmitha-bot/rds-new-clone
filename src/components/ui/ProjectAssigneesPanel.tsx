"use client"

import { Plus, X } from "lucide-react"

const assignees = [
  "Rahul K",
  "Sneha P",
  "Aman Verma",
  "Neethu S",
]

export default function ProjectAssigneesPanel() {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-black">
          Project Assignees
        </h3>

        <button className="rounded-md border px-2 py-1 text-xs hover:bg-black hover:text-white">
          <Plus size={14} />
        </button>
      </div>

      <div className="space-y-2">
        {assignees.map((name) => (
          <div
            key={name}
            className="flex items-center justify-between rounded-lg border px-3 py-2"
          >
            <span className="text-sm text-black">{name}</span>

            <button className="text-gray-400 hover:text-red-500">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
