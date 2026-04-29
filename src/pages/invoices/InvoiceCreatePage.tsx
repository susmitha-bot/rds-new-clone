"use client"

import React from 'react';
import { useParams } from 'react-router-dom';
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"


// Specific Invoice Templates
import IndiaInvoice from '../../components/invoices/IndiaInvoice';
import UaeInvoice from '../../components/invoices/UaeInvoice';
import MonthlyInvoiceCalculation from '@/components/invoices/MonthlyInvoiceCalculation';

const CreateInvoice = () => {
  const { project_id } = useParams();


  // Mock Database - Replace with your actual data fetching logic
  const projectDatabase: any = {
    "p27": {
      id: "INV-RDS-BYD-0573",
      branch: "IND",
      client: "BYD Automotive GmbH",
      project: "BYD Car Showroom",
      amount: 2000,
      currency: "EUR",
      date: "2025-10-30",
      dueDate: "2025-11-13",
      period: "01-10-2025 to 29-10-2025",
      address: "Albert-Dulk-Str. 9, 70327 Stuttgart, Germany",
      attn: "Mr. Erkan Sonmez",
      ref: "DE-RM-20251016-001"
    },
  };

  const project = projectDatabase["p27"];

  if (!project) return <div>Project Not Found</div>;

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
            <h1 className="text-base font-semibold"> Create Invoices</h1>
          </div>
        </header>
        <main className="p-4 flex flex-col items-center overflow-y-auto">
          {/* Conditional Rendering based on Branch */}
          {project_id === 'p27' && <IndiaInvoice />}
          {project_id === 'p29' && <UaeInvoice />}
          {project_id === 'p25' && <IndiaInvoice />}

          {/* Editable Calculation Table */}
          <div className="mt-8 w-full flex justify-center border-t border-slate-200 pt-8 relative">
            <MonthlyInvoiceCalculation isEditable={true} />
          </div>
        </main>


      </SidebarInset>
    </SidebarProvider>
  );
};

export default CreateInvoice;
