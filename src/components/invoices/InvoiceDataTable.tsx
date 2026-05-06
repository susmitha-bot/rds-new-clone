"use client"

import * as React from "react"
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
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { IconLayoutColumns, IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconSearch } from "@tabler/icons-react"
import { Input } from "@/components/ui/input"
import type { FilterCategory } from "../common/data-table-filter-hub"
import { DataTableFilterHub } from "../common/data-table-filter-hub"

interface InvoiceDataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[]
    data: TData[]
    filterCategories?: FilterCategory[]
    placeholder?: string
    enableRowSelection?: boolean
    onPrint?: (selectedRows: TData[]) => void
    customActionLabel?: string
    tableFixed?: boolean
    // Server-side pagination
    serverSide?: boolean
    serverPageCount?: number
    serverTotalCount?: number
    serverPage?: number
    serverPageSize?: number
    onServerPageChange?: (page: number, limit: number) => void
    // Server-side search
    search?: string
    onSearchChange?: (val: string) => void
}

export function InvoiceDataTable<TData, TValue>({
    columns,
    data,
    filterCategories = [],
    placeholder = "No records found.",
    enableRowSelection = false,
    onPrint,
    customActionLabel = "Print Selected",
    tableFixed = false,
    serverSide = false,
    serverPageCount = 1,
    serverTotalCount,
    serverPage = 1,
    serverPageSize = 10,
    onServerPageChange,
    search: externalSearch,
    onSearchChange,
}: InvoiceDataTableProps<TData, TValue>) {
    const [rowSelection, setRowSelection] = React.useState({})
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [globalFilter, setGlobalFilter] = React.useState("")
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [pagination, setPagination] = React.useState({
        pageIndex: 0,
        pageSize: 10,
    })

    const table = useReactTable({
        data,
        columns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        onPaginationChange: setPagination,
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        ...(serverSide && { manualPagination: true, pageCount: serverPageCount }),
        state: {
            sorting,
            columnFilters,
            globalFilter,
            columnVisibility,
            rowSelection,
            pagination,
        },
        enableRowSelection: enableRowSelection,
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: (row, _columnId, filterValue) => {
            const searchStr = filterValue.toLowerCase()
            const o = row.original as any
            return [o.id, o.client, o.project, o.status].some(
                (v) => v && String(v).toLowerCase().includes(searchStr)
            )
        },
    })

    return (
        <div className="flex flex-col flex-1 min-h-0 w-full">
                <div className="flex items-center justify-between w-full px-2 mb-4 shrink-0">
                    <div className="grid h-10 items-center overflow-hidden">
                        <div
                            className={`col-start-1 row-start-1 flex items-center gap-3 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${(enableRowSelection && Object.keys(rowSelection).length > 0)
                                ? "-translate-y-8 opacity-0 pointer-events-none"
                                : "translate-y-0 opacity-100"
                                }`}
                        >
                            <h2 className="text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                                Invoices
                            </h2>
                            <div className="h-4 w-px bg-muted-foreground/10" />
                            <span className="text-[11px] text-muted-foreground/60 font-medium">
                                {data.length} Total
                            </span>
                        </div>

                        <div
                            className={`col-start-1 row-start-1 flex items-center gap-2 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${(enableRowSelection && Object.keys(rowSelection).length > 0)
                                ? "translate-y-0 opacity-100"
                                : "translate-y-8 opacity-0 pointer-events-none"
                                }`}
                        >
                            <span className="text-[11px] font-bold text-primary bg-primary/10 px-3 py-1 rounded-full border border-primary/20 shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex items-center justify-center min-w-[80px]">
                                {table.getFilteredSelectedRowModel().rows.length} Selected
                            </span>
                            {onPrint && (
                                <>
                                    <div className="h-4 w-px bg-muted-foreground/10 mx-1" />
                                    <Button
                                        size="sm"
                                        onClick={() => onPrint(table.getFilteredSelectedRowModel().rows.map(r => r.original))}
                                        className="h-7 text-xs font-bold bg-transparent text-primary hover:bg-slate-700/80 hover:text-white rounded-md transition-colors px-3"
                                    >
                                        {customActionLabel}
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                            <Input
                                placeholder="Search client or project..."
                                value={onSearchChange ? (externalSearch ?? "") : (globalFilter ?? "")}
                                onChange={(event) => onSearchChange ? onSearchChange(event.target.value) : setGlobalFilter(event.target.value)}
                                className="h-9 w-64 pl-9 text-xs border-muted-foreground/10 bg-muted/5 focus-visible:ring-1 focus-visible:ring-primary/20 rounded-lg"
                            />
                        </div>
                        {filterCategories.length > 0 && (
                            <DataTableFilterHub
                                table={table}
                                categories={filterCategories}
                                hideLabel={true}
                            />
                        )}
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

                <div className="overflow-auto flex-1">
                    <Table className={tableFixed ? "table-fixed w-full" : ""}>
                        <TableHeader className="bg-slate-300/30">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id} className="hover:bg-transparent border-b-2 border-slate-400/20">
                                    {headerGroup.headers.map((header) => (
                                        <TableHead
                                            key={header.id}
                                            className="py-3 text-[10px] font-bold text-muted-foreground/80 uppercase tracking-widest leading-tight border-none"
                                            style={tableFixed
                                                ? { width: `${(header.column.columnDef.size ?? 150) / table.getAllLeafColumns().reduce((sum, col) => sum + (col.columnDef.size ?? 150), 0) * 100}%` }
                                                : header.column.columnDef.size !== 150 ? { width: header.column.columnDef.size, minWidth: header.column.columnDef.size } : undefined}
                                        >
                                            {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {table.getRowModel().rows?.length ? (
                                table.getRowModel().rows.map((row) => (
                                    <TableRow key={row.id} className="group transition-colors hover:bg-muted/5 border-b-muted-foreground/10 last:border-0">
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell key={cell.id} className="py-2.5 border-none">
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={columns.length} className="h-32 text-center text-muted-foreground/60 italic text-xs">
                                        {placeholder}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex items-center justify-between px-4 py-4 border-t border-muted-foreground/10 shrink-0">
                    <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                        {serverSide
                            ? `Displaying ${data.length} of ${serverTotalCount ?? 0} records`
                            : `Displaying ${table.getFilteredRowModel().rows.length} of ${data.length} records`}
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="items-center gap-3 lg:flex hidden">
                            <Label htmlFor="rows-per-page" className="text-[11px] font-bold text-muted-foreground/70 uppercase">Per page</Label>
                            <Select
                                value={serverSide ? `${serverPageSize}` : `${table.getState().pagination.pageSize}`}
                                onValueChange={(value) => {
                                    if (serverSide) onServerPageChange?.(1, Number(value))
                                    else table.setPageSize(Number(value))
                                }}
                            >
                                <SelectTrigger size="sm" className="h-8 w-16 text-[11px] font-semibold border-muted-foreground/10 shadow-none" id="rows-per-page">
                                    <SelectValue placeholder={serverSide ? serverPageSize : table.getState().pagination.pageSize} />
                                </SelectTrigger>
                                <SelectContent side="top">
                                    {[10, 20, 30, 40, 50].map((ps) => (
                                        <SelectItem key={ps} value={`${ps}`} className="text-xs">{ps}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all"
                                onClick={() => serverSide ? onServerPageChange?.(1, serverPageSize) : table.setPageIndex(0)}
                                disabled={serverSide ? serverPage <= 1 : !table.getCanPreviousPage()}>
                                <IconChevronsLeft className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all"
                                onClick={() => serverSide ? onServerPageChange?.(serverPage - 1, serverPageSize) : table.previousPage()}
                                disabled={serverSide ? serverPage <= 1 : !table.getCanPreviousPage()}>
                                <IconChevronLeft className="h-3.5 w-3.5" />
                            </Button>
                            <div className="px-3 text-[11px] font-bold text-muted-foreground">
                                {serverSide ? `${serverPage} / ${serverPageCount}` : `${table.getState().pagination.pageIndex + 1} / ${table.getPageCount()}`}
                            </div>
                            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all"
                                onClick={() => serverSide ? onServerPageChange?.(serverPage + 1, serverPageSize) : table.nextPage()}
                                disabled={serverSide ? serverPage >= serverPageCount : !table.getCanNextPage()}>
                                <IconChevronRight className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10 hover:border-primary/20 hover:text-primary transition-all"
                                onClick={() => serverSide ? onServerPageChange?.(serverPageCount, serverPageSize) : table.setPageIndex(table.getPageCount() - 1)}
                                disabled={serverSide ? serverPage >= serverPageCount : !table.getCanNextPage()}>
                                <IconChevronsRight className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    </div>
                </div>
        </div>
    )
}
