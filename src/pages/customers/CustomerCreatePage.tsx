"use client"

import React from "react"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import CustomerCreationForm from "@/components/customer/CustomerCreationForm"

const CustomerCreationPage = () => {
  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <div className="flex w-full items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mx-2 data-[orientation=vertical]:h-4"
            />
            <h1 className="text-base font-semibold">Add Customer</h1>
          </div>
        </header>
        <div className="overflow-y-auto">
          <div className="flex flex-1 flex-col p-8 lg:p-12 max-w-350 w-full mx-auto">
            <CustomerCreationForm />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default CustomerCreationPage
