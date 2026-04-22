"use client"

import React from "react"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import ProjectCreationForm from "@/components/projects/ProjectCreationForm"

/* -------------------------------------------------------------------------- */
/* THEME TOKENS (Shared with ProjectDetails)                                  */
/* -------------------------------------------------------------------------- */
const ThemeStyle = () => (
  <style>{`
    :root{
      --page-bg: #f6f8fb;
      --card: #ffffff;
      --card-border: #e6ebf2;
      --card-shadow: 0 1px 2px rgba(16,24,40,.04);
      --text: #0f172a;
      --muted: #667085;
      --teal: #74bdb6;
      --indigo-primary: #4f46e5;
    }
  `}</style>
)

const ProjectCreationPage = () => {
  return (
    <SidebarProvider style={{ "--header-height": "48px" } as React.CSSProperties}>
      <ThemeStyle />
      {/* SIDEBAR */}
      <AppSidebar variant="inset" />

      <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
        {/* HEADER */}
        <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
          <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mx-2 data-[orientation=vertical]:h-4"
            />
            <h1 className="text-base font-medium">Initiate New Project</h1>
            <div className="ml-auto flex items-center gap-2">


            </div>
          </div>
        </header>

        {/* MAIN FORM CONTAINER */}
        <div className="overflow-y-auto flex justify-center bg-white">
          <main className="flex flex-1 flex-col gap-8 p-4 lg:p-8 max-w-[1400px] w-full">

            {/* INSTRUCTIONAL HEADER */}

            {/* THE FORM COMPONENT */}
            <ProjectCreationForm />

          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default ProjectCreationPage
