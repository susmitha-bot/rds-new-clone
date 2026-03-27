"use client"

import React from 'react';
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import RdsToRdsInvoice from '@/components/invoices/RdsToRdsInvoice';
import RdsToRdsCalculationTable from '@/components/invoices/RdsToRdsCalculationTable';

const CreateRdsToRds = () => {
    return (
        <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
            <AppSidebar variant="inset" />
            <SidebarInset>
                <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
                    <div className="flex w-full items-center gap-2">
                        <SidebarTrigger className="-ml-1" />
                        <Separator
                            orientation="vertical"
                            className="mx-2 data-[orientation=vertical]:h-4"
                        />
                        <h1 className="text-base font-semibold"> Create RDS to RDS Invoice</h1>
                    </div>
                </header>
                <main className="p-4 flex flex-col items-center overflow-y-auto">
                    <RdsToRdsInvoice />

                    {/* Editable Calculation Table */}
                    <div className="mt-8 w-full flex justify-center border-t border-slate-200 pt-8 relative">
                        <RdsToRdsCalculationTable isEditable={true} />
                    </div>
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
};

export default CreateRdsToRds;
