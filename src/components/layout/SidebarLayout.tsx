import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarProvider } from "@/components/ui/sidebar"
import { Outlet } from "react-router-dom"

export default function SidebarLayout() {
    return (
        <SidebarProvider>
            <AppSidebar variant="inset" />
            <Outlet />
        </SidebarProvider>
    )
}
