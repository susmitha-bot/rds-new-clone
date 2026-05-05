"use client"

import React, { useState, useEffect, useMemo } from "react"
import { useParams, useSearchParams } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchStaffProjectById } from "@/store/slices/staffProjectSlice"
import { fetchStaffScopes } from "@/store/slices/staffScopeSlice"
import { Calendar, Target, } from "lucide-react"


import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import InvoiceTable from "@/components/invoices/InvoiceTable"
import CreateScopeModal from "@/components/projects/CreateScopeModal"
import { StaffSidebar } from "@/components/staff/staff-sidebar"
import StaffProjectTaskTable from "@/components/staff/projects/ProjectTaskTable"
import { projectData } from "@/data/staff-dashboard-data"




/* -------------------------------------------------------------------------- */
/* SUB-PROJECTS (Used for counter)                                             */
/* -------------------------------------------------------------------------- */
const subProjects = [
  { name: "Inground" },
  { name: "Construction" },
  { name: "EV" },
  { name: "Temp Works" },
  { name: "BELM" },
  { name: "Concrete" },
  { name: "Partition" },
  { name: "Reflected ceiling" },
];

/* -------------------------------------------------------------------------- */
/* ASSIGNEES (RIGHT CARD)                                                      */
/* -------------------------------------------------------------------------- */

// type Assignee = {
//   id: string
//   name: string
//   email: string
//   role: string
//   avatarUrl: string
// }

// const assigneesSeed: Assignee[] = [
//   {
//     id: "a1",
//     name: "Anjana Shaji",
//     email: "RDS0141", // using Emp ID as username
//     role: "BIM Engineer",
//     avatarUrl: "https://i.pravatar.cc/100?img=21",
//   },
//   {
//     id: "a2",
//     name: "Anoop S Kumar",
//     email: "RDS0146",
//     role: "Senior BIM Modeler",
//     avatarUrl: "https://i.pravatar.cc/100?img=11",
//   },
//   {
//     id: "a3",
//     name: "Anju T",
//     email: "RDS0155",
//     role: "BIM Engineer",
//     avatarUrl: "https://i.pravatar.cc/100?img=32",
//   },
//   {
//     id: "a4",
//     name: "Thinkal Joy",
//     email: "RDS0174",
//     role: "BIM Modeler",
//     avatarUrl: "https://i.pravatar.cc/100?img=47",
//   },
//   {
//     id: "a5",
//     name: "Aziya Nazar",
//     email: "RDS0196",
//     role: "Junior BIM Modeler",
//     avatarUrl: "https://i.pravatar.cc/100?img=18",
//   },
//   {
//     id: "a6",
//     name: "Anugrahith T M",
//     email: "RDS0198",
//     role: "Team Lead",
//     avatarUrl: "https://i.pravatar.cc/100?img=29",
//   },
//   {
//     id: "a7",
//     name: "Reshma Kumar S",
//     email: "RDS0200",
//     role: "BIM Modeler",
//     avatarUrl: "https://i.pravatar.cc/100?img=56",
//   },
//   {
//     id: "a8",
//     name: "Aswini S U",
//     email: "RDS0203",
//     role: "BIM Modeler",
//     avatarUrl: "https://i.pravatar.cc/100?img=64",
//   },
// ];


/* -------------------------------------------------------------------------- */
/* FINANCIAL KPI CARDS                                                         */
/* -------------------------------------------------------------------------- */

// const financialCards = [
//   {
//     title: "Total Project Budget",
//     value: "$4,250,000",
//     pill: "FY2024",
//     meta: "Overall Allocation",
//     footer: "Total funds authorized",
//   },
//   {
//     title: "Claimed Funds",
//     value: "$2,125,000",
//     pill: "50%",
//     meta: "Verified disbursements",
//     footer: `Claimed via invoices (≤ ${invoiceDate})`,
//     progress: 50,
//   },
//   {
//     title: "Pending Claims",
//     value: "$840,000",
//     pill: "18%",
//     meta: "Currently under review",
//     footer: "Eligible but not invoiced yet",
//     progress: 18,
//   },
//   {
//     title: "Overdue Claims",
//     value: "142",
//     pill: "Active",
//     meta: "12 New this month",
//     footer: "Invoice date exceeded",
//   },
// ]

// function downloadJson(filename: string, data: unknown) {
//   const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" })
//   const url = URL.createObjectURL(blob)
//   const a = document.createElement("a")
//   a.href = url
//   a.download = filename
//   document.body.appendChild(a)
//   a.click()
//   a.remove()
//   URL.revokeObjectURL(url)
// }


// function AssigneesCard({ initial }: { initial: Assignee[] }) {
//   const [list, setList] = React.useState<Assignee[]>(initial)

//   return (
//     <div
//       className="rounded-2xl h-full border p-5"
//       style={{
//         background: "var(--card)",
//         borderColor: "var(--card-border)",
//         boxShadow: "var(--card-shadow)",
//       }}
//     >
//       <div className="flex items-center justify-between">
//         <div>
//           <h3 className="text-xl font-semibold" style={{ color: "var(--text)" }}>
//             Project Assignees
//           </h3>
//           <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
//             Add/remove assignees
//           </p>
//         </div>

//         <button
//           className="h-9 rounded-xl border px-4 text-xs font-semibold transition hover:opacity-80"
//           style={{
//             background: "var(--card)",
//             borderColor: "var(--card-border)",
//             color: "var(--text)",
//           }}
//         >
//           Edit
//         </button>
//       </div>

//       <div
//         className="mt-4 space-y-2 pr-2"
//         style={{
//           maxHeight: 8 * 53,
//           overflowY: list.length > 6 ? "auto" : "visible",
//         }}
//       >
//         {list.map((a) => (
//           <div
//             key={a.id}
//             className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2"
//             style={{ borderColor: "var(--card-border)", background: "#fff" }}
//           >
//             <div className="flex items-center gap-3 min-w-0">
//               <img
//                 src={a.avatarUrl}
//                 alt={a.name}
//                 className="h-10 w-10 rounded-full object-cover border"
//                 style={{ borderColor: "var(--card-border)" }}
//               />

//               <div className="min-w-0 leading-tight">
//                 <div className="truncate text-sm font-semibold" style={{ color: "var(--text)" }}>
//                   {a.name}
//                 </div>
//                 <div className="truncate text-xs mt-0.5" style={{ color: "var(--muted)" }}>
//                   {a.email}
//                 </div>
//                 <div className="truncate text-[11px] mt-1" style={{ color: "rgba(15,23,42,0.65)" }}>
//                   {a.role}
//                 </div>
//               </div>
//             </div>

//             <button
//               type="button"
//               onClick={() => setList((prev) => prev.filter((x) => x.id !== a.id))}
//               className="shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold hover:opacity-80"
//               style={{
//                 borderColor: "var(--card-border)",
//                 background: "#fff",
//                 color: "var(--text)",
//               }}
//             >
//               Remove
//             </button>
//           </div>
//         ))}
//       </div>

//       {list.length > 4 && (
//         <div className="mt-3 text-[11px]" style={{ color: "var(--muted)" }}>
//           Showing {Math.min(4, list.length)} of {list.length}. Scroll to view more.
//         </div>
//       )}
//     </div>
//   )
// }

/* -------------------------------------------------------------------------- */
/* PAGE                                                                        */
/* -------------------------------------------------------------------------- */

const StaffProjectDetails = () => {
  const { id } = useParams()
  const dispatch = useAppDispatch()
  const { selectedProject } = useAppSelector(s => s.staffProject)
  const { scopes } = useAppSelector(s => s.staffScope)

  useEffect(() => {
    if (id) {
      dispatch(fetchStaffProjectById({ id }))
      dispatch(fetchStaffScopes({ projectId: id }))
    }
  }, [dispatch, id])

  const mockProject = useMemo(
    () => projectData.find((p) => p.id.toString() === id) || projectData.find(p => p.projectName === "High Street Preston") || projectData[0],
    [id]
  )

  const project = useMemo(() => {
    if (!selectedProject) return mockProject
    const p = selectedProject as any
    return {
      ...mockProject,
      id: p.id,
      projectName: p.project_title ?? p.projectTitle ?? p.title ?? mockProject.projectName,
      category: p.project_category ?? p.category ?? mockProject.category,
      startDate: p.start_date ?? p.startDate ?? mockProject.startDate,
      dueDate: p.end_date ?? p.endDate ?? p.due_date ?? mockProject.dueDate,
      location: p.location ?? (mockProject as any).location,
      description: p.description ?? mockProject.description,
      projectManager: p.project_manager?.name ?? p.projectManager ?? mockProject.projectManager,
      clientName: p.client_name ?? p.clientName ?? (mockProject as any).clientName,
      assigneeStrength: p.assignee_count ?? p.assigneeStrength ?? 0,
    }
  }, [selectedProject, mockProject])

  const [showFullDesc, setShowFullDesc] = React.useState(false)
  const [searchParams] = useSearchParams();
  const admin = searchParams.get("admin") === "true";
  const [isModalOpen, setIsModalOpen] = useState(false)

  const projectTasks = useMemo(() => {
    const scopeList = scopes.length > 0 ? scopes : mockProject.scopes
    return scopeList.map((s: any) => ({
      id: s.id,
      title: s.name ?? s.scope_name ?? s.title ?? "—",
      description: s.description ?? "",
      status: s.status ?? "—",
      assignees: [],
      baseBudget: 0,
      variationAmount: 0,
      dueDate: s.end_date ?? s.endDate ?? s.due_date ?? "Dec 31, 2026",
      startDate: s.startDate ?? s.start_date,
      priority: s.priority ?? "Medium",
      progress: s.totalHours && s.assignedHours
        ? Math.round((parseFloat(s.totalHours) / parseFloat(s.assignedHours)) * 100) || 0
        : s.progress ?? 0,
      type: s.type ?? "—"
    }))
  }, [scopes, mockProject.scopes])

  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <StaffSidebar variant="inset" />

      <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
        {/* HEADER */}
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <div className="flex w-full items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mx-2 data-[orientation=vertical]:h-4"
            />
            <h1 className="text-base font-semibold"> {project.projectName}</h1>
          </div>
        </header>

        {/* CONTENT */}
        <div className="h-[calc(100vh-3rem)] overflow-y-auto">
          <div className="p-4 lg:p-6 max-w-400 mx-auto w-full flex flex-col gap-8">
            {/* OVERVIEW */}
            {/* PROJECT OVERVIEW */}

            {/* PROJECT OVERVIEW */}
            <section className="rounded-2xl overflow-hidden bg-white shadow-sm">
              <div className="p-6 lg:p-10">
                <div className="flex flex-col md:flex-row justify-between gap-10">

                  {/* LEFT: Project Brief */}
                  <div className="flex-1">
                    <span className="rounded-md bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-700 border border-teal-100">
                      {project.category}
                    </span>

                    <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 leading-tight">
                      {project.projectName}
                    </h2>

                    {/* LOGISTICS SECTION */}
                    <div className="mt-5 space-y-3">
                      {/* Row 1: Dates */}
                      <div className="flex items-center gap-6 text-xs text-slate-500">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 opacity-70" />
                          <span>Started: <b className="text-slate-700">{project.startDate}</b></span>
                        </div>
                        <div className="h-4 w-px bg-slate-200" />
                        <div className="flex items-center gap-2">
                          <Target className="h-4 w-4 text-orange-500" />
                          <span className="font-medium text-orange-600">Due: {project.dueDate}</span>
                        </div>
                      </div>

                      {/* Row 2: Location (Own line for long addresses) */}
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((project as any).location ?? "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-start gap-2 text-xs text-teal-700 hover:text-teal-800 transition-colors max-w-xl"
                      >
                        <svg className="h-4 w-4 mt-0.5 opacity-70 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="font-bold underline underline-offset-4 leading-relaxed">
                          {(project as any).location ?? "Set Project Location"}
                        </span>
                        <svg className="h-3 w-3 mt-1 opacity-40 group-hover:opacity-100 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    </div>


                  </div>

                  {/* RIGHT: Progress Circle */}
                  <div className="flex flex-col items-center justify-center lg:min-w-50">
                    {/* <div className="relative flex items-center justify-center">
          <svg className="h-32 w-32 transform -rotate-90">
            <circle cx="64" cy="64" r="58" stroke="#f1f5f9" strokeWidth="10" fill="transparent" />
            <circle
              cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="10" fill="transparent"
              strokeDasharray={364.4}
              strokeDashoffset={364.4 - (364.4 * project.progress) / 100}
              strokeLinecap="round"
              className="text-teal-500 transition-all duration-1000"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-2xl font-black text-slate-900">{project.progress}%</span>
            <span className="text-[9px] font-bold uppercase text-slate-400 tracking-tighter">Completed</span>
          </div>
        </div> */}
                    {/* <ProjectGauge value={project.progress} /> */}
                    {/* <button className="mt-6 text-[11px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors">
          Edit Project
        </button> */}
                  </div>
                </div>
                <div className="mt-6">
                  <p
                    className="text-sm leading-relaxed text-slate-600 "
                    style={{
                      display: "-webkit-box",
                      WebkitBoxOrient: "vertical",
                      WebkitLineClamp: showFullDesc ? "unset" : 2,
                      overflow: "hidden",
                    }}
                  >
                    {project.description}
                  </p>
                  <button
                    onClick={() => setShowFullDesc(!showFullDesc)}
                    className="mt-2 text-[11px] font-black uppercase tracking-widest text-teal-700 hover:underline cursor-pointer"
                  >
                    {showFullDesc ? "Read less" : "Read full brief"}
                  </button>
                </div>
              </div>

              {/* BOTTOM FULL-WIDTH INFO BAR */}
              <div className="bg-slate-50 border-t border-slate-100 px-6 py-5 lg:px-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Project Manager</p>
                    <p className="text-[13px] font-bold text-slate-800 mt-1">{project.projectManager}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Client Partner</p>
                    <p className="text-[13px] font-bold text-slate-800 mt-1">{(project as any).clientName ?? "-"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Project Structure</p>
                    <p className="text-[13px] font-bold text-slate-800 mt-1">{subProjects.length} Scopes Included</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Team Strength</p>
                    <p className="text-[13px] font-bold text-slate-800 mt-1">{(project as any).assigneeStrength ?? 0} Members Assigned</p>
                  </div>
                </div>
              </div>
            </section>


            {/* ANALYTICS + TOTAL GROWTH */}
            {/* <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-3">
              <ProjectAnalyticsWidget subProjects={subProjects as any}  />
              
            </div> */}

            {/* <div
              className="rounded-2xl border p-5"
              style={{
                background: "var(--card)",
                borderColor: "var(--card-border)",
                boxShadow: "var(--card-shadow)",
              }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-semibold" style={{ color: "var(--text)" }}>
                    Total Growth
                  </h3>
                  <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
                    Claims trend over months
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs" style={{ color: "var(--muted)" }}>
                  <span>⟳</span>
                  <span>⤓</span>
                  <span>⋯</span>
                </div>
              </div>

              <div className="mt-4 h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={totalGrowthData}>
                    <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                    <XAxis
                      dataKey="m"
                      tick={{ fontSize: 11, fill: "var(--muted)" }}
                      axisLine={{ stroke: "var(--card-border)" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 24]}
                      ticks={[0, 6, 12, 18, 24]}
                      tick={{ fontSize: 11, fill: "var(--muted)" }}
                      axisLine={{ stroke: "var(--card-border)" }}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "var(--card)",
                        border: `1px solid var(--card-border)`,
                        borderRadius: 12,
                        fontSize: 12,
                        boxShadow: "0 12px 30px rgba(0,0,0,0.10)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="v"
                      stroke="var(--teal-dark)"
                      strokeWidth={3}
                      dot={{ r: 3, strokeWidth: 2, fill: "#ffffff" }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 text-[11px]" style={{ color: "var(--muted)" }}>
                Invoice rule: tasks completed on/before{" "}
                <span className="font-semibold" style={{ color: "var(--text)" }}>
                  {invoiceDate}
                </span>{" "}
                are considered claimed.
              </div>
            </div> */}
            {/* </section> */}
            {
              admin &&
              <InvoiceTable />
            }

            <StaffProjectTaskTable setIsOpen={setIsModalOpen} tasks={projectTasks as any} admin={admin} projectId={id} />
            {/* <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
            </div>

            <div className="lg:col-span-1">
              <AssigneesCard initial={assigneesSeed} />
            </div>
          </section> */}
          </div>
        </div>
      </SidebarInset>
      <CreateScopeModal
        isOpen={isModalOpen}
        setIsOpen={setIsModalOpen}
        projectId={id ?? ""}
        totalProjectBudget={90000}
        alreadyAllocated={900}
      />
    </SidebarProvider>
  )
}

export default StaffProjectDetails
