"use client"

import React from "react"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import CustomerCreationForm from "@/components/customer/CustomerCreationForm"

const ThemeStyle = () => (
  <style>{`
    :root{
      --page-bg: #f6f8fb;
      --card: #ffffff;
      --card-border: #e6ebf2;
      --card-shadow: 0 1px 2px rgba(16,24,40,.04);
      --text: #0f172a;
      --muted: #667085;
      --indigo-primary: #4f46e5;
    }
  `}</style>
)

const CustomerCreationPage = () => {
  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <ThemeStyle />
      <AppSidebar variant="inset" />

      <SidebarInset>
      <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                    <div className="flex w-full items-center gap-2">
                        <SidebarTrigger className="-ml-1" />
                        <Separator
                            orientation="vertical"
                            className="mx-2 data-[orientation=vertical]:h-4"
                        />
                        <h1 className="text-base font-semibold"> Add Customer</h1>
                    </div>
                </header>

        <div className="flex justify-center bg-white min-h-[calc(100vh-48px)]">
          <main className="flex flex-1 flex-col gap-8 p-4 lg:p-10 max-w-350 w-full">
            <CustomerCreationForm />
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default CustomerCreationPage
