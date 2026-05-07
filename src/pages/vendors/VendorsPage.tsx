


import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Loader2, Plus } from "lucide-react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { PermissionGate } from "@/components/auth/PermissionGate"
// import type { Vendor } from "@/components/vendors/vendor-types"
import { VendorTable } from "@/components/vendors/VendorTable"
// import { VendorDialog } from "@/components/vendors/VendorDialog"
import { useAppSelector } from "@/store/hooks"

export default function VendorsPage() {
    const loading = useAppSelector(state => state.vendor.loading)
    // const [dialogOpen, setDialogOpen] = useState(false)
    // const [editingVendor, setEditingVendor] = useState<Vendor | null>(null)
    const navigate = useNavigate()


    const handleAdd = () => {
        navigate("/vendor-create")
    }

    // const handleEdit = (vendor: Vendor) => {
    //     setEditingVendor(vendor)
    //     setDialogOpen(true)
    // }





    return (
        <SidebarInset className="bg-white max-h-[95vh]">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                <div className="flex w-full items-center gap-2">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
                    <span className="font-semibold text-foreground text-sm">Vendors</span>
                </div>
            </header>

            <div className="flex flex-col gap-2 p-6 pb-0 max-w-400 mx-auto w-full h-[calc(100vh-3rem)] overflow-y-auto scrollbar-hide">
                <div className="flex flex-col pb-2 sm:flex-row items-center justify-between gap-2 border-b shrink-0">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-primary">Vendors</h1>
                        <p className="text-muted-foreground text-sm hidden sm:block">Manage partner organizations, address details, and contact profiles.</p>
                    </div>
                    <PermissionGate module="Vendor_Management" permissionKey="can_change_vendor">
                        <Button size="sm" onClick={handleAdd} className="gap-2 font-bold shadow-sm">
                            <Plus className="h-4 w-4" />
                            Create Vendor
                        </Button>
                    </PermissionGate>
                </div>

                <main className="flex-1 min-h-0 pt-1 overflow-hidden relative">
                    {loading && (
                         <div className="absolute inset-0 z-20 bg-white/60 transition-all duration-300">
                           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2">
                                <Loader2 className="h-8 w-8 animate-spin text-slate-800" />
                                <p className="text-sm font-medium text-slate-600">Syncing Vendors...</p>
                            </div>
                        </div>
                    )}
                    <VendorTable
                    />
                </main>

                {/* <VendorDialog
                    open={dialogOpen}
                    onOpenChange={setDialogOpen}
                    onSave={handleSave}
                    editingVendor={editingVendor}
                /> */}
            </div>
        </SidebarInset>
    )
}
