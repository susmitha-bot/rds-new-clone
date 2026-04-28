"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Search, MessageSquare } from "lucide-react"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { StaffSidebar } from "@/components/staff/staff-sidebar"
import { DataTableFilterHub } from "@/components/common/data-table-filter-hub"
import { IconSearch, IconLayoutColumns, IconChevronsLeft, IconChevronLeft, IconChevronRight, IconChevronsRight } from "@tabler/icons-react"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
  type VisibilityState,
} from "@tanstack/react-table"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"


// Data remains the same as your source
const dummyProjects: any = [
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
      type: "team",
      name: "Core Team",
      members: [
        { name: "Sarah Jenkins", avatarUrl: "https://i.pravatar.cc/150?u=p2" },
        { name: "Mike Chen" }
      ]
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
      title: "Lead Engineer",
      avatarUrl: "https://i.pravatar.cc/150?u=p3"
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
      title: "Planning"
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
  }
];

const StaffProjectList = () => {
  const navigate = useNavigate()
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState("")
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  })

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: "title",
      header: "Project Name",
      cell: ({ row }) => {
        const project = row.original
        return (
          <div className="flex flex-col">
            <span className="font-bold text-slate-800 transition-colors">{project.title}</span>
            <span className="text-[11px] font-mono text-slate-400 mt-0.5">{project.id} • {project.category}</span>
          </div>
        )
      },
    },
    {
      accessorKey: "clientName",
      header: "Client / Location",
      cell: ({ row }) => {
        const project = row.original
        return (
          <div className="flex flex-col max-w-45">
            <span className="font-medium text-slate-700 truncate">{project.clientName || "Preston City Devs"}</span>
            <span className="text-[11px] text-slate-400 truncate">{project.location || "High Street, Preston, UK"}</span>
          </div>
        )
      },
    },
    {
      accessorKey: "assignee",
      header: "Project Lead",
      cell: ({ row }) => {
        const pm = row.original.assignee.type === 'user' ? row.original.assignee : row.original.assignee.members[0];
        return (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-slate-100 border border-white shadow-sm overflow-hidden shrink-0">
              {pm?.avatarUrl ? (
                <img src={pm.avatarUrl} alt={pm.name} className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs font-bold text-slate-500">
                  {pm?.name?.charAt(0) || "U"}
                </div>
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-700 truncate">{pm?.name || "Unassigned"}</span>
              <span className="text-[10px] text-slate-400 truncate">{pm?.title || "Project Lead"}</span>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "status",
      header: () => <div className="text-center">Status</div>,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
      cell: ({ row }) => {
        const status = row.original.status
        let statusStyles = "";
        switch (status) {
          case 'In Progress': statusStyles = "bg-emerald-50 text-emerald-700"; break;
          case 'Completed': statusStyles = "bg-sky-50 text-sky-700"; break;
          case 'Needs Review': statusStyles = "bg-rose-50 text-rose-700"; break;
          case 'On Hold': statusStyles = "bg-slate-100 text-slate-600"; break;
          default: statusStyles = "bg-gray-50 text-gray-600";
        }
        return (
          <div className="flex justify-center">
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide gap-1.5 ${statusStyles}`}>
              <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
              {status}
            </span>
          </div>
        )
      },
    },
    {
      accessorKey: "deliveryDate",
      header: () => <div className="text-center">Due Date</div>,
      cell: ({ row }) => (
        <div className="flex justify-center">
          <span className="text-xs font-mono font-medium text-slate-500 bg-slate-50 px-2 py-1 rounded inline-block">
            {row.original.deliveryDate}
          </span>
        </div>
      ),
    },
    {
      id: "actions",
      enableHiding: false,
      header: () => <div className="text-right"></div>,
      cell: () => (
        <div className="flex justify-end">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-slate-300 hover:bg-slate-100 rounded-full shrink-0">
            <MessageSquare className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  const table = useReactTable({
    data: dummyProjects,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    state: {
      sorting,
      columnFilters,
      globalFilter,
      columnVisibility,
      pagination,
    },
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, _columnId, filterValue) => {
      const title = (row.original.title as string) || ""
      const category = (row.original.category as string) || ""
      const searchStr = filterValue.toLowerCase()
      return title.toLowerCase().includes(searchStr) || category.toLowerCase().includes(searchStr)
    },
  })

  const filterCategories = [
    {
      id: "status",
      title: "Status",
      options: ["In Progress", "Completed", "Needs Review", "On Hold"].map(s => ({ label: s, value: s }))
    }
  ]

  return (
    <SidebarProvider style={{ "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
      <StaffSidebar variant="inset" />
      <SidebarInset className="bg-white max-h-[95vh] overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <div className="flex w-full items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
            <h1 className="text-base font-semibold">Projects</h1>
          </div>
        </header>

        <div className="h-[calc(100vh-3rem)] overflow-y-auto">
          <div className="px-6 py-6 max-w-400 mx-auto w-full">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">

              <div className="flex items-center gap-3">
                <h2 className="text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                  Projects
                </h2>
                <div className="h-4 w-px bg-muted-foreground/10" />
                <span className="text-[11px] text-muted-foreground/60 font-medium">
                  {dummyProjects.length} Total
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                  <Input
                    placeholder="Search projects..."
                    value={globalFilter ?? ""}
                    onChange={(event) => setGlobalFilter(String(event.target.value))}
                    className="h-9 w-64 pl-9 text-xs border-muted-foreground/10 bg-muted/5 focus-visible:ring-1 focus-visible:ring-primary/20 rounded-lg"
                  />
                </div>
                <DataTableFilterHub
                  table={table}
                  categories={filterCategories}
                  hideLabel={true}
                />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" className="h-9 w-9 text-primary hover:text-primary transition-all rounded-lg border-muted-foreground/10">
                      <IconLayoutColumns className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 shadow-xl border-muted-foreground/10">
                    {table
                      .getAllColumns()
                      .filter((column) => column.getCanHide())
                      .map((column) => (
                        <DropdownMenuCheckboxItem
                          key={column.id}
                          className="capitalize text-xs py-2 font-medium"
                          checked={column.getIsVisible()}
                          onCheckedChange={(value) => column.toggleVisibility(!!value)}
                        >
                          {typeof column.columnDef.header === 'string'
                            ? column.columnDef.header
                            : column.id.replace(/([A-Z])/g, ' $1').trim()}
                        </DropdownMenuCheckboxItem>
                      ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Project Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden mt-4">
              <Table>
                <TableHeader className="bg-slate-50 sticky top-0 z-20 shadow-sm">
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id} className="hover:bg-transparent border-b border-slate-100">
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id} className="py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight border-none">
                          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow
                        key={row.id}
                        className="group transition-colors hover:bg-slate-50 border-b border-slate-100 last:border-0 cursor-pointer"
                        onClick={() => navigate(`/staff/project/${row.original.id}`)}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id} className="py-3 px-4 border-none">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="h-32 text-center text-muted-foreground/60 italic text-xs">
                        <div className="flex flex-col items-center justify-center py-10">
                          <div className="p-4 bg-slate-50 rounded-full mb-4">
                            <Search className="h-6 w-6 text-slate-300" />
                          </div>
                          <h3 className="text-slate-900 font-semibold">No results found</h3>
                          <p className="text-sm text-slate-500 mt-1">Try adjusting your filters or search terms.</p>
                          <Button
                            variant="link"
                            className="mt-2 text-blue-600"
                            onClick={() => { setGlobalFilter(""); table.resetColumnFilters() }}
                          >
                            Clear all filters
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination mimicking VendorTable */}
            <div className="flex items-center justify-between px-4 mt-6">
              <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                Displaying {table.getFilteredRowModel().rows.length} of {dummyProjects.length} records
              </div>
              <div className="flex items-center gap-6">
                <div className="items-center gap-3 lg:flex hidden">
                  <Label htmlFor="rows-per-page" className="text-[11px] font-bold text-muted-foreground/70 uppercase">Per page</Label>
                  <Select
                    value={`${table.getState().pagination.pageSize}`}
                    onValueChange={(value) => table.setPageSize(Number(value))}
                  >
                    <SelectTrigger size="sm" className="h-8 w-16 text-[11px] font-semibold border-muted-foreground/10 shadow-none" id="rows-per-page">
                      <SelectValue placeholder={table.getState().pagination.pageSize} />
                    </SelectTrigger>
                    <SelectContent side="top">
                      {[10, 20, 30, 40, 50].map((pageSize) => (
                        <SelectItem key={pageSize} value={`${pageSize}`} className="text-xs">{pageSize}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>
                    <IconChevronsLeft className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
                    <IconChevronLeft className="h-3.5 w-3.5" />
                  </Button>
                  <div className="px-3 text-[11px] font-bold text-muted-foreground">
                    {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
                  </div>
                  <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                    <IconChevronRight className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all" onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>
                    <IconChevronsRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default StaffProjectList
