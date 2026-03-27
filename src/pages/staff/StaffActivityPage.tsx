import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { StaffSidebar } from "@/components/staff/staff-sidebar"
import { StaffHeader } from "@/components/staff/staff-header"
import { UserActivity } from "@/components/dashboard/UserActivity"

export default function StaffActivityPage() {
    return (
        <SidebarProvider style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
            <StaffSidebar variant="inset" />
            <SidebarInset>
                <StaffHeader />
                <div className="flex flex-1 flex-col">
                    <div className="@container/main  flex flex-1 flex-col gap-2 p-4 md:p-6 pb-12">
                        <div className="space-y-6 w-full">
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-primary">Activity Sessions</h1>
                                <p className="text-muted-foreground text-sm mt-1">View your complete activity timeline and logged hours.</p>
                            </div>

                            <UserActivity variant="plain" paginate={true} itemsPerPage={5} />
                        </div>
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
