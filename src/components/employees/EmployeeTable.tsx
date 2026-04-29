import * as React from "react"
import { cn } from "@/lib/utils"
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
import { Button } from "@/components/ui/button"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useNavigate } from "react-router-dom"
import { IconPencil, IconLayoutColumns, IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconExternalLink, IconPhone, IconMail, IconSearch, IconDotsVertical, IconTrash } from "@tabler/icons-react"
import { DataTableFilterHub } from "../common/data-table-filter-hub"
import type { Employee } from "@/pages/employees/employee-types"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface EmployeeTableProps {
    data: Employee[]
    onEdit: (employee: Employee) => void
    onDelete: (id: string) => void
    pageCount?: number
    rowCount?: number
    pagination?: { pageIndex: number; pageSize: number }
    onPaginationChange?: import("@tanstack/react-table").OnChangeFn<import("@tanstack/react-table").PaginationState>
    search: string
    onSearchChange: (value: string) => void
    columnFilters: ColumnFiltersState
    onColumnFiltersChange: import("@tanstack/react-table").OnChangeFn<ColumnFiltersState>
}

export function EmployeeTable({ data, onEdit, onDelete, pageCount, rowCount, pagination: controlledPagination, onPaginationChange, search, onSearchChange, columnFilters, onColumnFiltersChange }: EmployeeTableProps) {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [localPagination, setLocalPagination] = React.useState({
        pageIndex: 0,
        pageSize: 10,
    })

    const isControlled = controlledPagination !== undefined && onPaginationChange !== undefined
    const pagination = isControlled ? controlledPagination : localPagination
    const setPagination = isControlled ? onPaginationChange : setLocalPagination

    const columns: ColumnDef<Employee>[] = [
        {
            accessorKey: "employeeNo",
            header: "ID",
            cell: ({ row }) => <div className="font-medium text-[10px] text-muted-foreground whitespace-nowrap uppercase tracking-widest">{row.getValue("employeeNo") || `EMP-${row.original.id}`}</div>,
            enableHiding: false,
        },
        {
            accessorKey: "name",
            header: () => (
                <div className={cn("min-w-[300px] w-[400px]")}>Employee</div>
            ),
            enableHiding: false,
            cell: ({ row }) => {
                const navigate = useNavigate()
                return (
                    <div
                        className="flex items-center gap-3 cursor-pointer group/name hover:text-primary transition-colors"
                        onClick={() => navigate(`/employees/${row.original.id}`)}
                    >
                        <Avatar className="h-8 w-8 border shadow-sm">
                            <AvatarImage src={row.original.profilePic} />
                            <AvatarFallback className="bg-primary/5 text-primary text-[10px]">
                                {row.getValue<string>("name")?.substring(0, 2).toUpperCase() || "UN"}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col gap-0.5">
                            <div className="flex items-center capitalize gap-1.5 font-bold text-[12px] text-foreground/90">
                                {row.getValue("name")}
                                <IconExternalLink className="h-2.5 w-2.5 opacity-0 group-hover/name:opacity-100 transition-opacity" />
                            </div>
                            <div className="text-[9px] text-muted-foreground font-mono bg-muted/50 w-fit px-1 rounded tracking-tighter">
                                {row.original.role || "Team Member"}
                            </div>
                        </div>
                    </div>
                )
            },
        },
        {
            accessorKey: "type",
            header: "Type",
            filterFn: (row, id, value) => value.includes(row.getValue(id)),
            cell: ({ row }) => {
                const type = row.getValue("type") as string || "N/A"
                return (
                    <div className="text-[11px] font-bold text-foreground/80 uppercase tracking-widest">{type}</div>
                )
            },
        },
        {
            id: "contactInfo",
            header: "Contact",
            cell: ({ row }) => {
                const phone = row.original.mobile || row.original.personalMobile
                const email = row.original.email || row.original.personalEmail
                if (!phone && !email) return <span className="text-[10px] text-muted-foreground italic">No contact info</span>
                return (
                    <div className="flex flex-col gap-1 text-[11px] text-muted-foreground font-medium">
                        {phone && <div className="flex items-center gap-1.5"><IconPhone className="h-3 w-3 opacity-60" /> {phone}</div>}
                        {email && <div className="flex items-center gap-1.5"><IconMail className="h-3 w-3 opacity-60" /> {email}</div>}
                    </div>
                )
            }
        },
        {
            accessorKey: "gender",
            header: "Gender",
            filterFn: (row, id, value) => value.includes(row.getValue(id)),
            cell: ({ row }) => (
                <span className="text-[11px] font-bold text-foreground/70 capitalize">{row.getValue("gender") || "-"}</span>
            ),
        },
        {
            accessorKey: "status",
            header: "Status",
            filterFn: (row, id, value) => value.includes(row.getValue(id)),
            cell: ({ row }) => {
                const status = row.getValue("status") as string || "Active"
                let color = "bg-zinc-400/60"
                let textColor = "text-zinc-500/70"

                if (status.toLowerCase() === "confirmed") {
                    color = "bg-[#8FD2CC]"
                    textColor = "text-[#8FD2CC]"
                } else if (status.toLowerCase() === "probation") {
                    color = "bg-orange-400/60"
                    textColor = "text-orange-500/80"
                } else if (status.toLowerCase() === "consultant") {
                    color = "bg-blue-400/60"
                    textColor = "text-blue-500/80"
                }

                return (
                    <div className="flex items-center gap-1.5 px-1 truncate max-w-[100px]">
                        <div className={`w-1.5 h-1.5 rounded-full ${color} ring-1 ring-inset ring-current/5 shrink-0`} />
                        <span className={`text-[11px] ${textColor} font-medium uppercase tracking-widest`}>{status}</span>
                    </div>
                )
            }
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                return (
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors">
                                <IconDotsVertical className="h-4 w-4" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-44 p-1.5 shadow-xl border-muted-foreground/10">
                            <button
                                className="flex items-center gap-2.5 w-full px-3 py-2 text-[12px] font-medium text-foreground/80 rounded-md hover:bg-muted/60 transition-colors"
                                onClick={() => onEdit(row.original)}
                            >
                                <IconPencil className="h-3.5 w-3.5 text-muted-foreground" />
                                Edit
                            </button>
                            <button
                                className="flex items-center gap-2.5 w-full px-3 py-2 text-[12px] font-medium text-red-500 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"
                                onClick={() => onDelete(row.original.id.toString())}
                            >
                                <IconTrash className="h-3.5 w-3.5" />
                                Delete
                            </button>
                        </PopoverContent>
                    </Popover>
                )
            },
        },
    ]

    const table = useReactTable({
        data,
        columns,
        pageCount: isControlled ? pageCount : undefined,
        rowCount: isControlled ? rowCount : undefined,
        manualPagination: isControlled,
        manualFiltering: true,
        onSortingChange: setSorting,
        onColumnFiltersChange: onColumnFiltersChange,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onPaginationChange: setPagination,
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        onGlobalFilterChange: (value) => onSearchChange(String(value)),
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            pagination,
            globalFilter: search,
        },
    })

    const filterCategories = [
        {
            id: "status",
            title: "Status",
            options: [
                { label: "Confirmed", value: "confirmed" },
                { label: "Probation", value: "probation" },
                { label: "Consultant", value: "consultant" },
            ]
        },
        {
            id: "type",
            title: "Employee Type",
            options: [
                { label: "Permanent", value: "permanent" },
                { label: "Temporary", value: "temporary" },
            ]
        },
        {
            id: "gender",
            title: "Gender",
            options: [
                { label: "Male", value: "male" },
                { label: "Female", value: "female" },
                { label: "Others", value: "others" },
            ]
        }
    ]

    return (
        <div className="space-y-4 w-full">
            <div className="w-full">
                <div className="flex items-center justify-between w-full px-2 border-muted-foreground/5 shrink-0">
                    <div className="flex items-center flex-wrap gap-3">
                        <h2 className="text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                            Employees
                        </h2>
                        <div className="h-4 w-px bg-muted-foreground/10 hidden sm:block" />
                        <span className="text-[11px] text-muted-foreground/60 font-medium hidden sm:block">
                            {rowCount || data.length} Employees Total
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="relative hidden sm:block">
                            <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                            <Input
                                placeholder="Search ..."
                                value={search ?? ""}
                                onChange={(event) => { onSearchChange(event.target.value); table.setPageIndex(0) }}
                                className="h-9 w-40 md:w-64 pl-9 text-xs border-muted-foreground/10 bg-muted/5 focus-visible:ring-1 focus-visible:ring-primary/20 rounded-lg"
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
                                            {column.id.replace(/([A-Z])/g, ' $1')}
                                        </DropdownMenuCheckboxItem>
                                    ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {/* Mobile Search - Visible only on small screens */}
                <div className="px-2 mt-3 sm:hidden block relative">
                    <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                    <Input
                        placeholder="Search ..."
                        value={search ?? ""}
                        onChange={(event) => { onSearchChange(event.target.value); table.setPageIndex(0) }}
                        className="h-10 w-full pl-9 text-xs border-muted-foreground/10 bg-muted/5 focus-visible:ring-1 focus-visible:ring-primary/20 rounded-lg"
                    />
                </div>

                <div className="bg-white mt-4 overflow-hidden shadow-sm border border-slate-100 sm:rounded-xl">
                    <Table className="relative border-spacing-0 table-fixed w-full min-w-[1000px]" containerClassName="max-h-[50vh] xl:max-h-[63vh] overflow-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                        <TableHeader className="bg-slate-50 sticky top-0 z-20 shadow-sm border-b border-slate-200">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id} className="hover:bg-transparent border-none">
                                    {headerGroup.headers.map((header) => (
                                        <TableHead 
                                            key={header.id} 
                                            className={cn(
                                                "py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight border-none",
                                                header.id === "employeeNo" && "w-[100px] min-w-[100px]",
                                                header.id === "name" && "w-[300px] min-w-[300px]",
                                                header.id === "type" && "w-[120px] min-w-[120px]",
                                                header.id === "contactInfo" && "w-[220px] min-w-[220px]",
                                                header.id === "gender" && "w-[100px] min-w-[100px]",
                                                header.id === "status" && "w-[120px] min-w-[120px]",
                                                header.id === "actions" && "sticky right-0 bg-slate-50 z-30 w-[60px] min-w-[60px] text-right"
                                            )}
                                        >
                                            <div className={cn(header.id === "actions" && "pr-2")}>
                                                {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                            </div>
                                        </TableHead>
                                    ))}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {table.getRowModel().rows?.length ? (
                                table.getRowModel().rows.map((row) => (
                                    <TableRow key={row.id} className="group transition-colors hover:bg-slate-50 border-b border-slate-100 last:border-0 cursor-pointer">
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell 
                                                key={cell.id} 
                                                className={cn(
                                                    "py-2 px-4 border-none truncate",
                                                    cell.column.id === "employeeNo" && "w-[100px] min-w-[100px]",
                                                    cell.column.id === "name" && "w-[300px] min-w-[300px]",
                                                    cell.column.id === "type" && "w-[120px] min-w-[120px]",
                                                    cell.column.id === "contactInfo" && "w-[220px] min-w-[220px]",
                                                    cell.column.id === "gender" && "w-[100px] min-w-[100px]",
                                                    cell.column.id === "status" && "w-[120px] min-w-[120px]",
                                                    cell.column.id === "actions" && "sticky right-0 bg-white group-hover:bg-slate-50 z-10 w-[60px] min-w-[60px] text-right transition-colors"
                                                )}
                                            >
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={columns.length} className="h-32 text-center text-muted-foreground/60 italic text-xs">
                                        No employees found matching the filters.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between px-4 mt-6 gap-4">
                    <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight text-center sm:text-left">
                        Displaying {table.getFilteredRowModel().rows.length} of {rowCount || data.length} records
                    </div>
                    <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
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
                        <div className="flex items-center gap-1.5 mx-auto sm:mx-0">
                            <Button variant="outline" className="h-8 w-8 p-0 border-slate-200 hover:border-primary/20 hover:text-primary hover:bg-slate-50 transition-all rounded-md" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>
                                <IconChevronsLeft className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="outline" className="h-8 w-8 p-0 border-slate-200 hover:border-primary/20 hover:text-primary hover:bg-slate-50 transition-all rounded-md" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
                                <IconChevronLeft className="h-3.5 w-3.5" />
                            </Button>
                            <div className="px-3 text-[11px] font-bold text-slate-600 min-w-[60px] text-center">
                                {table.getState().pagination.pageIndex + 1} / {table.getPageCount() || 1}
                            </div>
                            <Button variant="outline" className="h-8 w-8 p-0 border-slate-200 hover:border-primary/20 hover:text-primary hover:bg-slate-50 transition-all rounded-md" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                                <IconChevronRight className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="outline" className="h-8 w-8 p-0 border-slate-200 hover:border-primary/20 hover:text-primary hover:bg-slate-50 transition-all rounded-md" onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>
                                <IconChevronsRight className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
