"use client"

import React from 'react';
import { useLocation } from 'react-router-dom';
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import RdsToRdsInvoice from '@/components/invoices/RdsToRdsInvoice';
import RdsToRdsCalculationTable from '@/components/invoices/RdsToRdsCalculationTable';

const CreateRdsToRds = () => {
    const { state } = useLocation();
    const selectedInvoices: any[] = state?.selectedInvoices ?? [];

    return (
        <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
            <AppSidebar variant="inset" />
            <SidebarInset className="bg-gray-200">
                <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4 bg-white">
                    <div className="flex w-full items-center gap-2">
                        <SidebarTrigger className="-ml-1" />
                        <Separator
                            orientation="vertical"
                            className="mx-2 data-[orientation=vertical]:h-4"
                        />
                        <h1 className="text-base font-semibold">Create RDS to RDS Invoice</h1>
                    </div>
                </header>
                <main className="py-10 flex flex-col items-center font-sans overflow-y-auto pb-32 gap-10">
                    <RdsToRdsInvoice selectedInvoiceIds={selectedInvoices.map((inv: any) => String(inv.id)).filter(Boolean)} />
                    <div className="w-[210mm] border-t border-slate-300 pt-8">
                        <RdsToRdsCalculationTable isEditable={true} initialInvoices={selectedInvoices} />
                    </div>
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
};

export default CreateRdsToRds;
