import { useNavigate } from "react-router-dom"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { ChevronLeft } from "lucide-react"
import { POApprovalSettings } from "@/components/settings/POApprovalSettings"

export default function POApprovalSettingsPage() {
    const navigate = useNavigate()

    return (
        <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate("/settings")}
                        className="gap-1 text-muted-foreground hover:text-foreground font-medium text-xs h-7 px-2"
                    >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Settings
                    </Button>
                    <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-4" />
                    <span className="font-semibold text-foreground text-sm">PO Approval</span>
                </div>
            </header>

            <div className="flex flex-col gap-4 p-6 pb-0 max-w-350 mx-auto w-full h-[calc(100vh-3rem)] overflow-y-auto">
                <div className="shrink-0">
                    <h1 className="text-2xl font-bold tracking-tight text-primary">PO Approval</h1>
                    <p className="text-muted-foreground text-sm hidden sm:block">
                        Configure the multi-stage approval workflow for purchase orders.
                    </p>
                </div>

                <POApprovalSettings />
            </div>
        </SidebarInset>
    )
}
