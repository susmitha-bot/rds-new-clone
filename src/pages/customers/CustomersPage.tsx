"use client"

import * as React from "react"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import CustomersList from "@/components/customer/CustomersList"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useNavigate } from "react-router-dom"

export default function CustomersPage() {
    const navigate = useNavigate();
    return (
        <SidebarProvider
            style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}
        >
            {/* Sidebar component */}
            <AppSidebar variant="inset" />

            <SidebarInset className="flex flex-col overflow-hidden">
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

                {/* Main Content Area */}
                <div className="flex flex-1 flex-col overflow-hidden p-4 md:p-6 lg:p-8 pt-0">
                    <div className="flex flex-col h-full gap-0">

                        <Card className="flex flex-col flex-1 border-0 shadow-none overflow-hidden">
                            <CardHeader className="shrink-0 border-b pb-2">
                                <div className=" flex justify-between">

                                    <div>
                                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                                            Customer Directory
                                        </h1>
                                        <p className="text-sm text-slate-500">
                                            Manage your client relationships and contact details.
                                        </p>
                                    </div>
                                    <Button
                                        onClick={() => navigate("/customers/add")}
                                        size="sm"
                                        className="h-8 text-[11px] px-3 gap-1.5"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        Add New Customer
                                    </Button>
                                </div>
                            </CardHeader>

                            <CardContent className="flex-1 flex flex-col  pb-4">
                                {/* Placeholder Content */}
                                <div className="flex-1 ">
                                    <CustomersList />
                                </div>
                            </CardContent>
                        </Card>

                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
