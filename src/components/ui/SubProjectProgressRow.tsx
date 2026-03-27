"use client"

interface SubProject {
  name: string
  progress: number
}

export default function SubProjectProgressRow({
  subProjects,
}: {
  subProjects: SubProject[]
}) {
  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-black">
        Sub-Project Progress
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {subProjects.map((sp) => (
          <div
            key={sp.name}
            className="rounded-xl border px-4 py-3 text-center"
          >
            <p className="text-xs text-gray-500">{sp.name}</p>
            <p className="mt-1 text-lg font-bold text-black">
              {sp.progress}%
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
