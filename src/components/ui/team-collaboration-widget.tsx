"use client"

const team = [
  { name: "Steve Wuckert", status: "Complete" },
  { name: "Carlton Littel", status: "In Progress" },
  { name: "Ricky Auer", status: "Pending" },
  { name: "Terrence Marvin", status: "Complete" },
  { name: "Kenneth Donnelly", status: "In Progress" },
]

const TeamCollaborationWidget = () => {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm hover:shadow-md transition">
      <div className="mb-4 flex justify-between">
        <h3 className="text-sm font-semibold">Team Collaboration</h3>
        <span className="text-gray-400">＋</span>
      </div>

      <div className="space-y-3">
        {team.map((m, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span>{m.name}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium
                ${
                  m.status === "Complete"
                    ? "bg-green-100 text-green-700"
                    : m.status === "In Progress"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-red-100 text-red-700"
                }`}
            >
              {m.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default TeamCollaborationWidget
