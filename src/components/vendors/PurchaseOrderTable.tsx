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
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconEye, IconDownload } from "@tabler/icons-react"
import type { PurchaseOrder } from "./vendor-types"

interface PurchaseOrderTableProps {
    data: PurchaseOrder[]
    onView?: (po: PurchaseOrder) => void
}

export function PurchaseOrderTable({ data, onView }: PurchaseOrderTableProps) {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [pagination, setPagination] = React.useState({
        pageIndex: 0,
        pageSize: 5,
    })

    const columns: ColumnDef<PurchaseOrder>[] = [
        {
            accessorKey: "id",
            header: "PO Number",
            cell: ({ row }) => (
                <div className="font-bold text-sm text-slate-900">
                    {row.getValue("id")}
                </div>
            ),
        },
        {
            accessorKey: "date",
            header: "Issue Date",
            cell: ({ row }) => <span className="text-sm font-medium text-slate-600">{row.getValue("date")}</span>,
        },
        {
            accessorKey: "amount",
            header: "Amount",
            cell: ({ row }) => <span className="font-bold text-sm text-slate-900 tabular-nums">{row.getValue("amount")}</span>,
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => {
                const status = row.getValue("status") as string
                return (
                    <div className="flex items-center gap-1.5">
                        <div className={`w-1.5 h-1.5 rounded-full ${status === "Paid" ? "bg-emerald-500" :
                            status === "Pending" ? "bg-amber-500" : "bg-slate-400"
                            }`} />
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${status === "Paid" ? "text-emerald-600" :
                            status === "Pending" ? "text-amber-600" : "text-slate-500"
                            }`}>
                            {status}
                        </span>
                    </div>
                )
            },
        },
        {
            id: "actions",
            header: () => <div className="text-right">Actions</div>,
            cell: ({ row }) => (
                <div className="flex items-center justify-end gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-400 hover:text-primary rounded-lg"
                        onClick={() => onView?.(row.original)}
                    >
                        <IconEye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-500 rounded-lg">
                        <IconDownload className="h-4 w-4" />
                    </Button>
                </div>
            ),
        },
    ]

    const table = useReactTable({
        data,
        columns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onPaginationChange: setPagination,
        state: {
            sorting,
            columnFilters,
            pagination,
        },
    })

    return (
        <div className="space-y-4 w-full">
            <div className="overflow-hidden bg-white shadow-sm border-slate-100">
                <Table>
                    <TableHeader className="bg-slate-300/30">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="hover:bg-transparent border-b">
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id} className="py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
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
                                    className="group hover:bg-slate-50/50 transition-colors border-b last:border-0 cursor-pointer"
                                    onClick={() => onView?.(row.original)}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} className="py-4">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="py-12 text-center text-slate-400 italic text-sm">
                                    <p className="text-xs text-slate-400 font-medium italic flex justify-center items-center"> No purchase orders found.</p>

                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex items-center justify-between px-2">
                <div className="flex-1 text-[11px] font-medium text-slate-400 tracking-tight">
                    Displaying {table.getFilteredRowModel().rows.length} of {data.length} records
                </div>
                <div className="flex items-center gap-6">
                    <div className="items-center gap-3 lg:flex hidden">
                        <Label htmlFor="rows-per-page" className="text-[11px] font-bold text-slate-400 uppercase">Per page</Label>
                        <Select
                            value={`${table.getState().pagination.pageSize}`}
                            onValueChange={(value) => table.setPageSize(Number(value))}
                        >
                            <SelectTrigger size="sm" className="h-8 w-16 text-[11px] font-semibold border-slate-200 shadow-none" id="rows-per-page">
                                <SelectValue placeholder={table.getState().pagination.pageSize} />
                            </SelectTrigger>
                            <SelectContent side="top">
                                {[5, 10, 20, 30].map((pageSize) => (
                                    <SelectItem key={pageSize} value={`${pageSize}`} className="text-xs">{pageSize}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Button variant="outline" className="h-8 w-8 p-0 border-slate-200 hover:border-primary/20 hover:text-primary transition-all" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>
                            <IconChevronsLeft className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="outline" className="h-8 w-8 p-0 border-slate-200 hover:border-primary/20 hover:text-primary transition-all" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
                            <IconChevronLeft className="h-3.5 w-3.5" />
                        </Button>
                        <div className="px-3 text-[11px] font-bold text-slate-600">
                            {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
                        </div>
                        <Button variant="outline" className="h-8 w-8 p-0 border-slate-200 hover:border-primary/20 hover:text-primary transition-all" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                            <IconChevronRight className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="outline" className="h-8 w-8 p-0 border-slate-200 hover:border-primary/20 hover:text-primary transition-all" onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>
                            <IconChevronsRight className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
