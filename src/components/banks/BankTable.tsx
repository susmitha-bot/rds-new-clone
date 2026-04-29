import * as React from "react"
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
    type ColumnDef,
    type SortingState,
    type ColumnFiltersState,
    type VisibilityState,
} from "@tanstack/react-table"
import { cn } from "@/lib/utils"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { useNavigate } from "react-router-dom"
import { IconPencil, IconTrash, IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconLayoutColumns, IconExternalLink, IconSearch, IconDotsVertical } from "@tabler/icons-react"
import type { Bank } from "./bank-types"
import { DataTableFilterHub } from "../common/data-table-filter-hub"
import { Input } from "@/components/ui/input"
import type { Company } from "@/pages/companies/company-types"

interface BankTableProps {
    data: Bank[]
    companies: Company[]
    onEdit: (bank: Bank) => void
    onDelete: (id: string | number) => void
    pageCount?: number
    rowCount?: number
    pagination?: { pageIndex: number; pageSize: number }
    onPaginationChange?: import("@tanstack/react-table").OnChangeFn<import("@tanstack/react-table").PaginationState>
    search: string
    onSearchChange: (value: string) => void
    columnFilters: ColumnFiltersState
    onColumnFiltersChange: import("@tanstack/react-table").OnChangeFn<ColumnFiltersState>
}

export function BankTable({ data, companies, onEdit, onDelete, pageCount, rowCount, pagination: controlledPagination, onPaginationChange, search, onSearchChange, columnFilters, onColumnFiltersChange }: BankTableProps) {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [deleteOpenId, setDeleteOpenId] = React.useState<string | number | null>(null)
    const [openDropdownId, setOpenDropdownId] = React.useState<string | number | null>(null)
    const [localPagination, setLocalPagination] = React.useState({
        pageIndex: 0,
        pageSize: 10,
    })

    const isControlled = controlledPagination !== undefined && onPaginationChange !== undefined
    const pagination = isControlled ? controlledPagination : localPagination
    const setPagination = isControlled ? onPaginationChange : setLocalPagination

    const columns: ColumnDef<Bank>[] = [
        {
            accessorKey: "name",
            header: "Bank Name",
            enableHiding: false,
            cell: ({ row }) => {
                const navigate = useNavigate();
                return (
                    <div
                        className="flex flex-col gap-0.5 cursor-pointer group/name hover:text-primary transition-colors"
                        onClick={() => navigate(`/banks/${row.original.id}`)}
                    >
                        <div className="flex items-center capitalize gap-1.5 font-bold text-[12px] text-foreground/90">
                            {row.getValue("name")}
                            <IconExternalLink className="h-2.5 w-2.5 opacity-0 group-hover/name:opacity-100 transition-opacity" />
                        </div>
                    </div>
                )
            },
        },
        {
            accessorKey: "accountName",
            header: "Account Name",
            cell: ({ row }) => <div className="text-[11px] text-muted-foreground font-medium">{row.getValue("accountName")}</div>,
        },
        {
            accessorKey: "accountNumber",
            header: "Account Number",
            cell: ({ row }) => <div className="text-[11px] text-muted-foreground font-mono">{row.getValue("accountNumber")}</div>,
        },
        {
            accessorKey: "branch",
            header: "Branch",
            cell: ({ row }) => <div className="text-[11px] text-muted-foreground font-medium">{row.getValue("branch")}</div>,
        },
        {
            accessorKey: "ifscCode",
            header: "IFSC Code",
            cell: ({ row }) => <div className="text-[11px] text-muted-foreground font-mono">{row.getValue("ifscCode") || "-"}</div>,
        },




        {
            accessorKey: "swiftCode",
            header: "SWIFT / Routing",
            cell: ({ row }) => {
                const { swiftCode, ibsRoutingCode } = row.original
                if (!swiftCode && !ibsRoutingCode) {
                    return <div className="text-[11px] text-muted-foreground font-mono">-</div>
                }
                return (
                    <div className="flex flex-col gap-0.5 text-[10px] text-muted-foreground font-mono">
                        {swiftCode && <div>SWIFT: {swiftCode}</div>}
                        {ibsRoutingCode && <div>Routing: {ibsRoutingCode}</div>}
                    </div>
                )
            },
        },
        {
            accessorKey: "companyId",
            header: "Company",
            cell: ({ row }) => {
                console.log("row.original", row.original);

                // const companyId = row.original.companyId as string;
                const company = row.original.company;
                return (
                    <div className="flex items-center gap-1.5">
                        {/* {company?.logo ? (
                            <img src={company.logo} alt={company.name} className="h-4 w-4 object-contain opacity-70 grayscale" />
                        ) : (
                            <IconBuildingBank className="h-3.5 w-3.5 text-muted-foreground/50" />
                        )} */}
                        <span className="text-[11px] font-semibold text-foreground/80">
                            {company ? company.name : "Unassigned"}
                        </span>
                    </div>
                );
            },
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                const bankId = row.original.id;
                return (
                    <div className="flex items-center gap-1 justify-end">
                        <DropdownMenu
                            open={openDropdownId === bankId}
                            onOpenChange={(open) => {
                                if (!open && deleteOpenId === bankId) return;
                                setOpenDropdownId(open ? bankId! : null);
                                if (!open) setDeleteOpenId(null);
                            }}
                        >
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700"
                                    onClick={() => setOpenDropdownId(bankId!)}
                                >
                                    <IconDotsVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-42">
                                <DropdownMenuItem onClick={() => { onEdit(row.original); setOpenDropdownId(null); }} className="gap-2.5 text-xs font-medium text-foreground/80 cursor-pointer">
                                    <IconPencil className="h-4 w-4 text-slate-500" />
                                    Edit Bank Details
                                </DropdownMenuItem>
                                
                                <Popover
                                    open={deleteOpenId === bankId}
                                    onOpenChange={(open) => {
                                        setDeleteOpenId(open ? bankId! : null);
                                        if (!open) setOpenDropdownId(null);
                                    }}
                                >
                                    <PopoverTrigger asChild>
                                        <DropdownMenuItem
                                            className="text-[#dd8083] focus:text-[#dd8083] focus:bg-[#dd8083]/10 gap-2.5 text-xs font-medium cursor-pointer"
                                            onSelect={(e) => {
                                                e.preventDefault();
                                                setDeleteOpenId(bankId!);
                                            }}
                                        >
                                            <IconTrash className="h-4 w-4 text-[#dd8083]" />
                                            Delete Bank
                                        </DropdownMenuItem>
                                    </PopoverTrigger>
                                    <PopoverContent
                                        side="left"
                                        align="start"
                                        className="w-56 p-4 shadow-xl border-muted-foreground/10 relative z-50"
                                        onInteractOutside={(e) => e.preventDefault()}
                                    >
                                        <div className="space-y-3">
                                            <div className="space-y-1">
                                                <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Delete Bank</h4>
                                                <p className="text-[11px] text-muted-foreground leading-normal font-medium">Are you sure you want to delete this bank? This action cannot be undone.</p>
                                            </div>
                                            <div className="flex items-center gap-2 pt-1 justify-end">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                                    onClick={() => {
                                                        setDeleteOpenId(null);
                                                        setOpenDropdownId(null);
                                                    }}
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    className="h-7 text-[10px] bg-[#ea9697]! font-bold px-3 shadow-sm"
                                                    onClick={() => {
                                                        onDelete(row.original.id!);
                                                        setDeleteOpenId(null);
                                                        setOpenDropdownId(null);
                                                    }}
                                                >
                                                    Delete
                                                </Button>
                                            </div>
                                        </div>
                                    </PopoverContent>
                                </Popover>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                );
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
            id: "companyId",
            title: "Company",
            options: companies.map(c => ({ label: c.name, value: c.id }))
        }
    ]

    return (
        <div className="space-y-4 w-full">
            <div className="w-full">
                <div className="flex items-center justify-between w-full px-2 border-muted-foreground/5 shrink-0">
                    <div className="flex items-center gap-3">
                        <h2 className="text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                            Bank Directory
                        </h2>
                        <div className="h-4 w-px bg-muted-foreground/10" />
                        <span className="text-[11px] text-muted-foreground/60 font-medium">
                            {data.length} Banks Total
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                            <Input
                                placeholder="Search ..."
                                value={search ?? ""}
                                onChange={(event) => { onSearchChange(event.target.value); table.setPageIndex(0) }}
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
                                            {column.id.replace(/([A-Z])/g, ' $1')}
                                        </DropdownMenuCheckboxItem>
                                    ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                <div className="bg-white mt-4 overflow-hidden border border-slate-100 rounded-xl shadow-sm">
                    <Table className="relative border-spacing-0 table-fixed w-full" containerClassName="max-h-[50vh] 2xl:max-h-[63vh] overflow-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                        <TableHeader className="bg-slate-50 sticky top-0 z-20 shadow-sm">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id} className="hover:bg-transparent border-b border-slate-200">
                                    {headerGroup.headers.map((header) => (
                                        <TableHead 
                                            key={header.id} 
                                            className={cn(
                                                "py-3 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight border-none",
                                                header.id === "name" && "w-[220px]",
                                                header.id === "accountName" && "w-[200px]",
                                                header.id === "accountNumber" && "w-[180px]",
                                                header.id === "branch" && "w-[150px]",
                                                header.id === "ifscCode" && "w-[120px]",
                                                header.id === "swiftCode" && "w-[150px]",
                                                header.id === "companyId" && "w-[180px]",
                                                header.id === "actions" && "w-[60px]"
                                            )}
                                        >
                                            <div className={cn(header.id === "actions" && "text-right pr-2")}>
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
                                    <TableRow key={row.id} className="group transition-colors hover:bg-slate-50 border-b border-slate-100 last:border-0">
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell 
                                                key={cell.id} 
                                                className={cn(
                                                    "py-2 px-4 border-none",
                                                    cell.column.id === "actions" && "text-right"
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
                                        No banks identified in the current records.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex items-center justify-between px-4 mt-6">
                    <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                        Displaying {table.getFilteredRowModel().rows.length} of {rowCount || data.length} records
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
    )
}
