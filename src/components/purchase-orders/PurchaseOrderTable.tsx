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
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    IconLayoutColumns,
    IconChevronLeft,
    IconChevronRight,
    IconChevronsLeft,
    IconChevronsRight,
    IconEye,
    IconDownload,
    IconBan,
    IconDots,
    IconPencil,
    IconTruckDelivery,
    IconCheck,
    IconX,
    IconPaperclip
} from "@tabler/icons-react"
import { type PurchaseOrder } from "./purchase-order-types"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchPOFilterOptions } from "@/store/slices/purchaseOrderSlice"
import { DataTableFilterHub } from "../common/data-table-filter-hub"
import { useNavigate, useSearchParams } from "react-router-dom"
import { StatusBadge } from "@/components/ui/status-badge"
import { Input } from "@/components/ui/input"
import { IconSearch } from "@tabler/icons-react"
import { type OnChangeFn, type PaginationState } from "@tanstack/react-table"

interface PurchaseOrderTableProps {
    data: PurchaseOrder[]
    onDelete: (id: string) => void
    onView: (po: PurchaseOrder) => void
    onStatusChange: (id: string, status: PurchaseOrder['status']) => void
    pageCount?: number
    rowCount?: number
    pagination: { pageIndex: number; pageSize: number }
    onPaginationChange: OnChangeFn<PaginationState>
    search: string
    onSearchChange: (value: string) => void
    columnFilters: ColumnFiltersState
    onColumnFiltersChange: OnChangeFn<ColumnFiltersState>
}

export function PurchaseOrderTable({ 
    data, 
    onDelete, 
    onView, 
    onStatusChange, 
    pageCount, 
    rowCount, 
    pagination, 
    onPaginationChange,
    search,
    onSearchChange,
    columnFilters,
    onColumnFiltersChange
}: PurchaseOrderTableProps) {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const navigate = useNavigate()
    const dispatch = useAppDispatch()
    const [searchParams] = useSearchParams()

    React.useEffect(() => {
        dispatch(fetchPOFilterOptions("vendor"))
        dispatch(fetchPOFilterOptions("status"))
    }, [dispatch])

    const columns: ColumnDef<PurchaseOrder>[] = [
        {
            accessorKey: "id",
            header: "PO Number",
            cell: ({ row }) => (
                <div className="flex items-center gap-2">
                    <div className="text-[11px] font-bold text-foreground tracking-tight">
                        {row.getValue("id")}
                    </div>
                    {row.original.quoteFile && (
                        <IconPaperclip className="h-3 w-3 text-primary opacity-70" title="Quote Attached" />
                    )}
                </div>
            ),
            enableHiding: false,
        },
        {
            id: "vendor",
            accessorKey: "client_details.name",
            header: "Vendor / Client",
            cell: ({ row }) => {
                const ventureId = row.original.vendor_id
                return (
                    <div className="flex flex-col gap-1">
                        <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-[12px] text-foreground/90 leading-tight block truncate max-w-[200px]">
                                {row.original.client_details.name}
                            </span>
                            {row.original.client_details.attn && (
                                <span className="text-[10px] text-slate-500 font-medium truncate max-w-[180px]">
                                    Attn: {row.original.client_details.attn}
                                </span>
                            )}
                        </div>
                        <div className="text-[9px] text-muted-foreground font-mono bg-muted/50 w-fit px-1 rounded uppercase tracking-tighter">
                            {ventureId}
                        </div>
                    </div>
                )
            },
        },
        {
            accessorKey: "issue_date",
            header: "Issue Date",
            cell: ({ row }) => <div className="font-medium text-[11px] text-muted-foreground">{row.getValue("issue_date")}</div>,
        },
        {
            accessorKey: "total_amount",
            header: "Total Amount",
            cell: ({ row }) => {
                const amount = parseFloat(row.getValue("total_amount"))
                const formatted = new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 0,
                }).format(amount)
                return <div className="font-bold text-[11px] text-foreground font-mono tracking-tight">{formatted}</div>
            },
        },
        {
            accessorKey: "status",
            header: "Status",
            filterFn: (row, id, value) => value.includes(row.getValue(id)),
            cell: ({ row }) => {
                const status = row.getValue("status") as string
                const isAdmin = searchParams.get('admin') === 'true';

                if (isAdmin && (status === 'Waiting for Approval' || status === 'waiting_for_approval')) {
                    return (
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onStatusChange(row.original.id, 'Approved');
                                }}
                                className="h-6 w-6 rounded-full   hover:bg-[#79BDB8]/20 text-[#79BDB8] hover:text-[#79BDB8]"
                                title="Approve"
                            >
                                <IconCheck className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onStatusChange(row.original.id, 'Rejected');
                                }}
                                className="h-6 w-6 rounded-full  hover:bg-red-100/60 text-red-300 hover:text-red-400 "
                                title="Reject"
                            >
                                <IconX className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    );
                }

                return (
                    <StatusBadge status={status} />
                )
            }
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => (
                <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors">
                                <IconDots className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40 shadow-xl border-muted-foreground/10">
                            {(row.original.status === 'Approved' || row.original.status === 'approved') && (
                                <DropdownMenuItem onClick={() => onStatusChange(row.original.id, 'Purchased')} className="gap-2 text-xs font-semibold cursor-pointer ">
                                    <IconTruckDelivery className="h-3.5 w-3.5" /> Mark as Purchased
                                </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onClick={() => navigate(`/purchase-orders/edit/${encodeURIComponent(row.original.id)}`)} className="gap-2 text-xs font-medium cursor-pointer">
                                <IconPencil className="h-3.5 w-3.5" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onView(row.original)} className="gap-2 text-xs font-medium cursor-pointer">
                                <IconEye className="h-3.5 w-3.5" /> View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => console.log('Export PDF')} className="gap-2 text-xs font-medium cursor-pointer">
                                <IconDownload className="h-3.5 w-3.5" /> Export PDF
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onDelete(row.original.id)} className="gap-2 text-xs font-medium cursor-pointer text-red-400/70 focus:text-red-400">
                                <IconBan className="h-3.5 w-3.5 text-red-400/70" /> Cancel PO
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            ),
        },
    ]

    const table = useReactTable({
        data,
        columns,
        pageCount,
        rowCount,
        manualPagination: true,
        manualFiltering: true,
        onSortingChange: setSorting,
        onColumnFiltersChange: onColumnFiltersChange,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onPaginationChange: onPaginationChange,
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

    const { filterOptions } = useAppSelector((state) => state.purchaseOrder)

    const filterCategories = [
        {
            id: "vendor",
            title: "Vendor",
            options: filterOptions.vendor.map(v => ({ label: v, value: v }))
        },
        {
            id: "status",
            title: "Status",
            options: filterOptions.status.map(s => ({ label: s, value: s }))
        }
    ]

    return (
        <div className="space-y-4 w-full">
            <div className="w-full">
                <div className="flex items-center justify-between w-full px-2 border-muted-foreground/5 shrink-0">
                    <div className="flex items-center gap-3">
                        <h2 className="text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                            Orders
                        </h2>
                        <div className="h-4 w-px bg-muted-foreground/10" />
                        <span className="text-[11px] text-muted-foreground/60 font-medium">
                            {rowCount || 0} Orders Total
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                            <Input
                                placeholder="Search POs..."
                                value={search ?? ""}
                                onChange={(event) => onSearchChange(event.target.value)}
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
                                            {column.id === 'client_details_name' ? 'Venture / Client' : column.id.replace(/([A-Z])/g, ' $1')}
                                        </DropdownMenuCheckboxItem>
                                    ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                <div className="overflow-hidden bg-white mt-4">
                    <Table className="relative border-spacing-0 table-fixed w-full" containerClassName="max-h-[50vh] 2xl:max-h-[63vh] overflow-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                        <TableHeader className="bg-slate-50 sticky top-0 z-20 shadow-sm">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id} className="hover:bg-transparent border-b-2 border-slate-400/20">
                                    {headerGroup.headers.map((header) => (
                                        <TableHead key={header.id} className="py-3 text-[10px] font-bold text-muted-foreground/80 uppercase tracking-widest leading-tight border-none">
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
                                        className="group transition-colors hover:bg-muted/5 border-b-muted-foreground/10 last:border-0 cursor-pointer"
                                        onClick={() => onView(row.original)}
                                    >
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
                                        No purchase orders found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex items-center justify-between px-4 mt-6">
                    <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                        Displaying {table.getFilteredRowModel().rows.length} of {rowCount || 0} records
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
