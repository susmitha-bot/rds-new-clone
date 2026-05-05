"use client"

import { useState, useEffect } from "react"
import { Search, Filter, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { IconSearch } from "@tabler/icons-react"
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ProjectListItem } from "@/components/projects/project-list-item"

import { useDispatch, useSelector } from "react-redux"
import { fetchProjects } from "@/store/slices/projectSlice"
import type { AppDispatch, RootState } from "@/store/store"

const ProjectList = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { projects, loading: loadingState, pagination } = useSelector((state: RootState) => state.project);
  const loading = loadingState.list;
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    const params: any = {
      limit: pageSize,
      page: currentPage
    };
    if (searchQuery.trim()) params.search = searchQuery;
    if (statusFilter !== 'all') params.status = statusFilter;

    dispatch(fetchProjects(params));
  }, [dispatch, searchQuery, statusFilter, pageSize, currentPage]);

  return (
    <>
      <SidebarInset className="bg-white max-h-[95vh] overflow-hidden flex flex-col" style={{ "--header-height": "48px" } as React.CSSProperties}>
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

        <div className="flex flex-1 flex-col overflow-hidden px-12">
          {/* Header */}
          <div className="bg-white px-6 pt-6 shrink-0">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4">
              <div className="flex items-center gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-primary">Projects</h1>
                  <p className="text-muted-foreground text-sm hidden sm:block">Manage project details, tracking, and allocations.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filter Bar */}
          <div className="flex items-center justify-between w-full px-6 pt-6 pb-1 border-muted-foreground/5 shrink-0 mt-4">
            <div className="flex items-center gap-3">
              <h2 className="text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                Projects
              </h2>
              <div className="h-4 w-px bg-muted-foreground/10" />
              <span className="text-[11px] text-muted-foreground/60 font-medium">
                {pagination.total_projects} Total
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                <Input
                  placeholder="Search projects or categories..."
                  className="pl-9 h-9 text-sm border-gray-200"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <Select value={statusFilter} onValueChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}>
                  <SelectTrigger className="w-40 h-9 text-sm border-gray-200 flex items-center gap-2">
                    <Filter className="h-4 w-4 text-gray-400" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="in progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="on hold">On Hold</SelectItem>
                    <SelectItem value="need review">Need Review</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* <div className=" bg-white-200 px-6 pt-6 pb-1">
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
                <Filter className="h-6 w-6 text-gray-400" />
                <Select value={statusFilter} onValueChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}>
                  <SelectTrigger className="w-40 h-9 text-sm border-gray-200">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="in progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="on hold">On Hold</SelectItem>
                    <SelectItem value="need review">Need Review</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div> */}

          {/* Project List Content - Scrollable area */}
          <div className="px-4 lg:px-6 flex-1 overflow-y-auto min-h-0">
            <div className="mx-auto flex flex-col gap-2 py-4">
              {loading ? (
                <div className="flex justify-center py-20">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
                </div>
              ) : projects.length > 0 ? (
                projects.map((project) => (
                  <ProjectListItem key={project.id} project={project} />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
                  <p className="text-sm text-gray-500 font-medium">No projects found matching your criteria.</p>
                </div>
              )}
            </div>
          </div>

          {/* Pagination Controls - Fixed at bottom */}
          {projects.length > 0 && (
            <div className=" px-6 py-4">
              <div className="mx-auto flex items-center justify-between">
                <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                  Displaying {projects.length} of {pagination.total_projects} projects
                </div>
                <div className="flex items-center gap-6">
                  {/* ... pagination details ... */}
                  <div className="items-center gap-3 lg:flex hidden">
                    <Label htmlFor="rows-per-page" className="text-[11px] font-bold text-muted-foreground/70 uppercase">Per page</Label>
                    <Select
                      value={pageSize.toString()}
                      onValueChange={(val) => {
                        setPageSize(Number(val));
                        setCurrentPage(1);
                      }}
                    >
                      <SelectTrigger size="sm" className="h-8 w-16 text-[11px] font-semibold border-muted-foreground/10 shadow-none" id="rows-per-page">
                        <SelectValue placeholder={pageSize} />
                      </SelectTrigger>
                      <SelectContent side="top">
                        {[10, 20, 30, 40, 50].map((size) => (
                          <SelectItem key={size} value={size.toString()} className="text-xs">{size}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-gray-300 hover:text-slate-900 transition-all border-gray-200"
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                    >
                      <ChevronsLeft className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-gray-300 hover:text-slate-900 transition-all border-gray-200"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </Button>
                    <div className="px-3 text-[11px] font-bold text-slate-500">
                      {currentPage} / {pagination.total_pages}
                    </div>
                    <Button
                      variant="outline"
                      className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-gray-300 hover:text-slate-900 transition-all border-gray-200"
                      onClick={() => setCurrentPage(prev => Math.min(pagination.total_pages, prev + 1))}
                      disabled={currentPage === pagination.total_pages}
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-gray-300 hover:text-slate-900 transition-all border-gray-200"
                      onClick={() => setCurrentPage(pagination.total_pages)}
                      disabled={currentPage === pagination.total_pages}
                    >
                      <ChevronsRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </SidebarInset>
    </>
  )
}

export default ProjectList
