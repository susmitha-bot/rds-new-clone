"use client"

import { useState, useMemo } from "react"
import { Search, Filter } from "lucide-react"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ProjectListItem } from "@/components/projects/project-list-item"

import type { Project } from "@/types/project";

// Data sourced from your construction project list
const baseDummyProjects = [
  {
    id: "p1",
    title: "High Street Preston",
    category: "Construction",
    price: 2999000,
    credits: 100, // Matching completedSheets
    deliveryDate: "Oct 15, 2025",
    status: "Completed",
    assignee: {
      type: "user",
      name: "Bjorn Jönsson",
      title: "Project Manager",
      avatarUrl: "https://i.pravatar.cc/150?u=p1"
    }
  },
  {
    id: "p2",
    title: "Next DC M3S2",
    category: "Data Center",
    price: 1350000,
    credits: 45,
    deliveryDate: "Dec 20, 2024",
    status: "In Progress",
    assignee: {
      type: "user",
      name: "Sarah Jenkins",
      title: "Project Manager",
      avatarUrl: "https://i.pravatar.cc/150?u=p2"
    }
  },
  {
    id: "p3",
    title: "Next DC M3S4",
    category: "Data Center",
    price: 1299000,
    credits: 65,
    deliveryDate: "Jan 05, 2025",
    status: "In Progress",
    assignee: {
      type: "user",
      name: "Marcus Dev",
      title: "Project Manager",
      avatarUrl: "https://i.pravatar.cc/150?u=p3"
    }
  },
  {
    id: "p4",
    title: "511 SRC",
    category: "Fitout",
    price: 999000,
    credits: 35,
    deliveryDate: "Jan 10, 2025",
    status: "Needs Review",
    assignee: {
      type: "user",
      name: "David Kim",
      title: "Project Manager"
    }
  },
  {
    id: "p5",
    title: "LINDRUM",
    category: "Residential",
    price: 980000,
    credits: 72,
    deliveryDate: "Feb 28, 2025",
    status: "In Progress",
    assignee: {
      type: "user",
      name: "Tom H.",
      title: "Project Manager",
      avatarUrl: "https://i.pravatar.cc/150?u=p5"
    }
  },
  {
    id: "p6",
    title: "MLCSPR",
    category: "Commercial",
    price: 900000,
    credits: 90,
    deliveryDate: "Mar 15, 2025",
    status: "In Progress",
    assignee: {
      type: "user",
      name: "Alex Rivera",
      title: "Project Manager",
      avatarUrl: "https://i.pravatar.cc/150?u=p6"
    }
  },
  {
    id: "p7",
    title: "Hanwha",
    category: "Industrial",
    price: 750000,
    credits: 65,
    deliveryDate: "Apr 20, 2025",
    status: "In Progress",
    assignee: {
      type: "user",
      name: "Chen Wei",
      title: "Project Manager"
    }
  },
  {
    id: "p8",
    title: "Next DC D1S2",
    category: "Data Center",
    price: 1100000,
    credits: 40,
    deliveryDate: "May 12, 2025",
    status: "In Progress",
    assignee: {
      type: "user",
      name: "Anna S.",
      title: "Project Manager",
      avatarUrl: "https://i.pravatar.cc/150?u=p8"
    }
  },
  {
    id: "p9",
    title: "Spark NEL MCC",
    category: "Infrastructure",
    price: 540000,
    credits: 100,
    deliveryDate: "Completed",
    status: "Completed",
    assignee: {
      type: "user",
      name: "Sarah J.",
      title: "Project Manager",
      avatarUrl: "https://i.pravatar.cc/150?u=p9"
    }
  },
  {
    id: "p10",
    title: "Chappel Street",
    category: "Residential",
    price: 430000,
    credits: 50,
    deliveryDate: "Jun 30, 2025",
    status: "In Progress",
    assignee: {
      type: "user",
      name: "Mike Ross",
      title: "Project Manager"
    }
  },
  {
    id: "p11",
    title: "GreyStar",
    category: "Development",
    price: 890000,
    credits: 30,
    deliveryDate: "Jul 15, 2025",
    status: "Needs Review",
    assignee: {
      type: "user",
      name: "Lara B.",
      title: "Project Manager",
      avatarUrl: "https://i.pravatar.cc/150?u=p11"
    }
  },
  {
    id: "p12",
    title: "District Living",
    category: "Residential",
    price: 670000,
    credits: 15,
    deliveryDate: "Aug 01, 2025",
    status: "On Hold",
    assignee: {
      type: "user",
      name: "Ben Dover",
      title: "Project Manager"
    }
  },
  {
    id: "p13",
    title: "Wynn Rak",
    category: "Hospitality",
    price: 2100000,
    credits: 12,
    deliveryDate: "Sep 22, 2025",
    status: "In Progress",
    assignee: {
      type: "user",
      name: "Oscar Wilde",
      title: "Lead"
    }
  },
  {
    id: "p14",
    title: "RUH062",
    category: "Infrastructure",
    price: 320000,
    credits: 40,
    deliveryDate: "Oct 10, 2025",
    status: "In Progress",
    assignee: {
      type: "user",
      name: "Ray P.",
      title: "Engineer"
    }
  },
  {
    id: "p15",
    title: "SIAEP | Phase 3 | Phase 2",
    category: "Industrial",
    price: 4500000,
    credits: 55,
    deliveryDate: "Nov 30, 2025",
    status: "In Progress",
    assignee: {
      type: "user",
      name: "J. Doe",
      title: "Project Manager",
      avatarUrl: "https://i.pravatar.cc/150?u=p15"
    }
  },
  {
    id: "p16",
    title: "DIFC Square | ID As-built",
    category: "Commercial",
    price: 120000,
    credits: 60,
    deliveryDate: "Dec 15, 2024",
    status: "Completed",
    assignee: {
      type: "user",
      name: "Harvey S.",
      title: "Project Manager",
      avatarUrl: "https://i.pravatar.cc/150?u=p16"
    }
  }
];

const dummyProjects: Project[] = baseDummyProjects.map(p => ({
  ...p,
  shortCode: p.id.toUpperCase()
} as Project));

const ProjectList = () => {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  // Filter logic for Search and Status
  const filteredProjects = useMemo(() => {
    return dummyProjects.filter((project) => {
      const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [searchQuery, statusFilter]);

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
            <h1 className="text-base font-semibold"> Projects</h1>
          </div>
        </header>

        <div className="flex flex-1 flex-col ">
          {/* Search and Filter Bar */}
          <div className=" bg-white px-6 py-3">
            <div className="mx-auto flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search projects or categories..."
                  className="pl-9 h-9 text-sm border-gray-200"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-400" />
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40 h-9 text-sm border-gray-200">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                    <SelectItem value="Needs Review">Needs Review</SelectItem>
                    <SelectItem value="On Hold">On Hold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Project List Content */}
          <div className="p-4 lg:p-6 overflow-auto max-h-[80vh]">
            <div className="mx-auto flex flex-col gap-2">
              {filteredProjects.length > 0 ? (
                filteredProjects.map((project) => (
                  <ProjectListItem key={project.id} project={project} />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
                  <p className="text-sm text-gray-500 font-medium">No projects found matching your criteria.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default ProjectList
