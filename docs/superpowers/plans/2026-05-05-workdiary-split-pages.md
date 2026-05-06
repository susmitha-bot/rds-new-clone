# WorkDiary Split Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Split `WorkDairyPage.tsx` into two separate pages — a scope list page and a scope screenshots page — each with its own URL.

**Architecture:** The existing single-page state toggle (`selectedScope`) is replaced by React Router navigation. `WorkDairyPage` keeps the scope grid; a new `WorkDiaryScopePage` owns the team filter and screenshots. Navigation is `/project/:id/workdiary` → `/project/:id/workdiary/:scopeId`.

**Tech Stack:** React 19, TypeScript, React Router v6, `useNavigate`, `useParams`

---

## File Map

| Action | File | Responsibility |
|--------|------|---------------|
| Modify | `src/pages/projects/WorkDairyPage.tsx` | Scope cards grid only — no screenshot state |
| Create | `src/pages/projects/WorkDiaryScopePage.tsx` | Team filter + screenshots for a specific scope |
| Modify | `src/App.tsx` | Add lazy import + new route for `WorkDiaryScopePage` |

---

### Task 1: Trim WorkDairyPage.tsx to scope list only

**Files:**
- Modify: `src/pages/projects/WorkDairyPage.tsx`

- [ ] **Step 1: Replace the file contents**

Replace the full file with:

```tsx
import { useParams, useNavigate } from "react-router-dom"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ChevronRight } from "lucide-react"

const scopes = [
  { id: "inground", name: "Inground", fullname: "Inground Services modeling and plan", progress: 65, lastUpdate: "Reshma updated pipe layouts", time: "5m ago" },
  { id: "construction", name: "Construction", fullname: "Construction Tracker", progress: 40, lastUpdate: "Arjun synced model with site", time: "12m ago" },
  { id: "ev", name: "EV", fullname: "Early validation", progress: 90, lastUpdate: "Sarah finalized validation report", time: "1h ago" },
  { id: "concrete", name: "Concrete", fullname: "Concrete profile plans & Modelling", progress: 25, lastUpdate: "Alex started Section A-A", time: "22m ago" },
]

const WorkDairy = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset className="flex flex-col overflow-hidden">

        <header className="flex h-12 shrink-0 items-center border-b px-4 bg-white">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 h-4" />
            <span className="text-sm font-semibold text-slate-900">Work Diary</span>
          </div>
        </header>

        <main className="flex-1 overflow-hidden">
          <ScrollArea className="h-full bg-white">
            <div className="mx-auto p-6 lg:p-10 max-w-7xl">
              <div className="space-y-6 animate-in fade-in slide-in-from-left-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">High Street Preston</h1>
                  <p className="text-sm text-slate-500">Project monitoring and logs.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {scopes.map((scope) => (
                    <div
                      key={scope.id}
                      onClick={() => navigate(`/project/${id}/workdiary/${scope.id}`)}
                      className="group bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">{scope.fullname}</h3>
                          <Badge variant="secondary" className="mt-1 text-[10px]">{scope.name}</Badge>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-900" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-[11px] font-bold text-slate-400 uppercase">
                          <span>Progress</span>
                          <span className="text-slate-900">{scope.progress}%</span>
                        </div>
                        <Progress value={scope.progress} className="h-1.5" />
                      </div>
                      <div className="mt-6 pt-4 border-t text-[11px] text-slate-500 italic">
                        {scope.lastUpdate} • {scope.time}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollArea>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default WorkDairy
```

- [ ] **Step 2: Verify the dev server shows no TypeScript errors**

Check the terminal running `npm run dev` — no red errors should appear. The scope list page at `http://localhost:8084/project/1/workdiary` should render the four scope cards. Clicking a card will 404 for now (next task).

- [ ] **Step 3: Commit**

```bash
git add src/pages/projects/WorkDairyPage.tsx
git commit -m "refactor: trim WorkDairyPage to scope list only"
```

---

### Task 2: Create WorkDiaryScopePage.tsx

**Files:**
- Create: `src/pages/projects/WorkDiaryScopePage.tsx`

- [ ] **Step 1: Create the file**

```tsx
import { useState, useMemo } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  ChevronRight,
  Camera,
  Calendar as CalendarIcon,
  FilterX
} from "lucide-react"

const scopes = [
  { id: "inground", fullname: "Inground Services modeling and plan" },
  { id: "construction", fullname: "Construction Tracker" },
  { id: "ev", fullname: "Early validation" },
  { id: "concrete", fullname: "Concrete profile plans & Modelling" },
]

const TEAM_MEMBERS = [
  { id: "u1", name: "Reshma S.", role: "BIM Modeler", image: "https://github.com/shadcn.png" },
  { id: "u2", name: "Arjun K.", role: "Project Manager", image: "" },
  { id: "u3", name: "Sarah L.", role: "BIM Modeler", image: "" },
]

const MOCK_SCREENSHOTS = [
  { id: 1, userId: "u1", time: "10:15 AM", activity: "92%", date: new Date().toISOString().split('T')[0] },
  { id: 2, userId: "u2", time: "11:30 AM", activity: "85%", date: new Date().toISOString().split('T')[0] },
  { id: 3, userId: "u3", time: "01:45 PM", activity: "98%", date: new Date().toISOString().split('T')[0] },
  { id: 4, userId: "u1", time: "03:20 PM", activity: "70%", date: new Date().toISOString().split('T')[0] },
]

const WorkDairyScopePage = () => {
  const { id, scopeId } = useParams<{ id: string; scopeId: string }>()
  const navigate = useNavigate()

  const [filterUserId, setFilterUserId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  const scope = scopes.find(s => s.id === scopeId)

  const filteredScreenshots = useMemo(() => {
    return MOCK_SCREENSHOTS.filter(s => {
      const matchUser = filterUserId ? s.userId === filterUserId : true
      const matchDate = s.date === selectedDate
      return matchUser && matchDate
    })
  }, [filterUserId, selectedDate])

  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset className="flex flex-col overflow-hidden">

        <header className="flex h-12 shrink-0 items-center border-b px-4 bg-white">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 h-4" />
            <div className="flex items-center gap-2">
              <span
                onClick={() => navigate(`/project/${id}/workdiary`)}
                className="text-sm font-semibold text-slate-400 hover:text-slate-900 cursor-pointer"
              >
                Work Diary
              </span>
              <ChevronRight className="h-4 w-4 text-slate-300" />
              <span className="text-sm font-semibold text-slate-900">
                {scope?.fullname ?? scopeId}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-hidden">
          <ScrollArea className="h-full bg-white">
            <div className="mx-auto p-6 lg:p-10 max-w-7xl">
              <div className="animate-in fade-in slide-in-from-right-4">

                {/* Team Filter Section */}
                <section className="mb-8">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">Active Team Members</h2>
                    {filterUserId && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setFilterUserId(null)}
                        className="h-7 text-[10px] text-slate-500"
                      >
                        <FilterX className="w-3 h-3 mr-1" /> Clear Filter
                      </Button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-4">
                    {TEAM_MEMBERS.map((user) => (
                      <div
                        key={user.id}
                        onClick={() => setFilterUserId(user.id)}
                        className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer min-w-50
                          ${filterUserId === user.id ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900' : 'bg-white hover:border-slate-300'}`}
                      >
                        <div className="relative">
                          <Avatar className="h-10 w-10 border shadow-sm">
                            <AvatarImage src={user.image} alt={user.name} />
                            <AvatarFallback className="bg-slate-100 text-slate-600 text-xs">
                              {user.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 bg-emerald-500 border-2 border-white rounded-full" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{user.name}</p>
                          <p className="text-[10px] text-slate-500 font-medium">{user.role}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Date & Screenshot Section */}
                <section>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b pb-4">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">Work Evidence</h2>
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="w-4 h-4 text-slate-400" />
                      <Input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="h-9 text-xs w-37.5"
                      />
                    </div>
                  </div>

                  {filteredScreenshots.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredScreenshots.map((shot) => {
                        const user = TEAM_MEMBERS.find(u => u.id === shot.userId)
                        return (
                          <div key={shot.id} className="space-y-3 group">
                            <div className="aspect-video bg-slate-100 rounded-xl border border-slate-200 overflow-hidden relative shadow-sm group-hover:shadow-md transition-all">
                              <Badge className="absolute top-3 left-3 bg-black/50 backdrop-blur-sm border-none text-[9px] font-mono">
                                {shot.time}
                              </Badge>
                              <div className="w-full h-full flex items-center justify-center text-slate-300">
                                <Camera className="w-8 h-8 opacity-20" />
                              </div>
                            </div>
                            <div className="flex items-center justify-between px-1">
                              <div className="flex items-center gap-2">
                                <Avatar className="h-5 w-5 border">
                                  <AvatarImage src={user?.image} />
                                  <AvatarFallback className="text-[8px] bg-slate-100">{user?.name[0]}</AvatarFallback>
                                </Avatar>
                                <span className="text-xs font-bold text-slate-700">{user?.name}</span>
                              </div>
                              <Badge variant="outline" className="text-[10px] border-slate-200 text-slate-400 font-mono">
                                {shot.activity} Active
                              </Badge>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="py-20 text-center border-2 border-dashed rounded-2xl">
                      <Camera className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                      <p className="text-sm text-slate-500 font-medium">No screenshots found for this selection.</p>
                    </div>
                  )}
                </section>

              </div>
            </div>
          </ScrollArea>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default WorkDairyScopePage
```

- [ ] **Step 2: Verify no TypeScript errors in the terminal**

The dev server should still show no errors after the new file is saved.

- [ ] **Step 3: Commit**

```bash
git add src/pages/projects/WorkDiaryScopePage.tsx
git commit -m "feat: add WorkDiaryScopePage for team filter and screenshots"
```

---

### Task 3: Register the new route in App.tsx

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Add the lazy import** (after the existing `WorkDairyPage` import, around line 22)

```tsx
const WorkDairyScopePage = React.lazy(() => import("./pages/projects/WorkDairyScopePage"))
```

- [ ] **Step 2: Add the route** (immediately after line 134 — the existing workdiary route)

```tsx
<Route path="/project/:id/workdiary/:scopeId" element={<WorkDairyScopePage />} />
```

The surrounding context should look like:

```tsx
<Route path="/project/:id/workdiary" element={<WorkDairyPage />} />
<Route path="/project/:id/workdiary/:scopeId" element={<WorkDairyScopePage />} />
```

- [ ] **Step 3: Manual smoke test**

1. Open `http://localhost:8084/project/1/workdiary` — scope cards grid should render
2. Click any scope card — browser navigates to `/project/1/workdiary/inground` (or whichever id)
3. Screenshots page renders with breadcrumb: `Work Diary › Inground Services modeling and plan`
4. Click "Work Diary" in the breadcrumb — navigates back to the scope list
5. Browser back button also returns to scope list

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx
git commit -m "feat: register WorkDiaryScopePage route at /project/:id/workdiary/:scopeId"
```
