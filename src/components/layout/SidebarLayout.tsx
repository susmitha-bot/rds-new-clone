import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarProvider } from "@/components/ui/sidebar"
import { Outlet } from "react-router-dom"
import { Suspense } from "react"

function PageLoader() {
  return (
    <div className="flex items-center justify-center h-[100vh] w-full">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800" />
        <p className="text-sm text-slate-500 font-medium">Loading Page…</p>
      </div>
    </div>
  )
}

export default function SidebarLayout() {
    return (
        <SidebarProvider>
            <AppSidebar variant="inset" />
            <Suspense fallback={<PageLoader />}>
                <Outlet />
            </Suspense>
        </SidebarProvider>
    )
}
