"use client"

import * as React from "react"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import CustomersList from "@/components/customer/CustomersList"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { PermissionGate } from "@/components/auth/PermissionGate"

export default function CustomersPage() {
    const navigate = useNavigate();
    return (
        <SidebarProvider
            style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}
        >
            {/* Sidebar component */}
            <AppSidebar variant="inset" />

            <SidebarInset className="bg-white max-h-[95vh]">
                {/* Top Header Bar */}
                <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                    <div className="flex w-full items-center gap-2">
                        <SidebarTrigger className="-ml-1" />
                        <Separator
                            orientation="vertical"
                            className="mx-2 data-[orientation=vertical]:h-4"
                        />
                        <h1 className="text-base font-semibold">Customers</h1>
                    </div>
                </header>

                <div className="flex flex-col gap-4 p-6 pb-0 max-w-400 mx-auto w-full h-[calc(100vh-3rem)] overflow-hidden">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-6 shrink-0">
                        <div className="flex items-center gap-4">
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-primary">Customers</h1>
                                <p className="text-muted-foreground text-sm hidden sm:block">Manage your client relationships and contact details.</p>
                            </div>
                        </div>
                        <PermissionGate module="Customer_Management" permissionKey="can_change_customer">
                            <Button size="sm" onClick={() => navigate("/customers/add")} className="gap-2 bg-primary hover:bg-primary/90 shadow-md font-bold h-10 px-5">
                                <Plus className="h-4 w-4" />
                                Add Customer
                            </Button>
                        </PermissionGate>
                    </div>

                    <main className="flex-1 min-h-0 pt-2 overflow-hidden relative">
                        <CustomersList />
                    </main>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
