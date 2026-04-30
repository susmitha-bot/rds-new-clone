"use client"

import * as React from "react"

const toSentenceCase = (str: string) => {
    const result = str.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_]+/g, ' ').toLowerCase().trim()
    return result.charAt(0).toUpperCase() + result.slice(1)
}
import type {
    ColumnDef,
    ColumnFiltersState,
    SortingState,
    VisibilityState,
} from "@tanstack/react-table"
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    useReactTable,
} from "@tanstack/react-table"
import { IconPencil, IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconLayoutColumns } from "@tabler/icons-react"
import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DataTableFilterHub } from "../common/data-table-filter-hub"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import type { SoftwareAsset } from "./asset-types"
import { format, differenceInDays, parseISO } from "date-fns"
import { initialVendors } from "@/pages/vendors/data"
import { StatusBadge } from "@/components/ui/status-badge"

interface SoftwareTableProps {
    data: SoftwareAsset[]
    onEdit?: (asset: SoftwareAsset) => void
    onDelete: (assetId: string) => void
}

export function SoftwareTable({ data, onEdit, onDelete }: SoftwareTableProps) {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [rowSelection, setRowSelection] = React.useState({})
    const [pagination, setPagination] = React.useState({
        pageIndex: 0,
        pageSize: 10,
    })

    const columns: ColumnDef<SoftwareAsset>[] = [
        {
            accessorKey: "id",
            header: "ID",
            cell: ({ row }) => <div className="font-medium whitespace-nowrap text-[11px]">{row.getValue("id")}</div>,
            enableHiding: false,
        },
        {
            accessorKey: "name",
            header: "Name",
            cell: ({ row }) => <div className="font-semibold text-[11px]">{row.getValue("name")}</div>,
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id))
            },
        },
        {
            accessorKey: "vendorId",
            header: "Vendor",
            cell: ({ row }) => {
                const vendorId = row.original.vendorId;
                const vendorName = initialVendors.find(v => v.id === vendorId)?.name || "N/A";

                if (!vendorId) return <span className="text-gray-400 italic">N/A</span>;

                return (
                    <a
                        href={`/vendors/${vendorId}`}
                        onClick={(e) => {
                            e.stopPropagation();
                        }}
                        className="flex items-center gap-1.5  hover:text-blue-800 hover:underline  transition-colors"
                    >
                        {vendorName}
                    </a>
                )
            }
        },
        {
            accessorKey: "version",
            header: "Version",
            cell: ({ row }) => <div className="text-[11px]">{row.getValue("version")}</div>,
        },
        {
            accessorKey: "manufacturer",
            header: "Manufacturer",
            cell: ({ row }) => <div className="text-[11px]">{row.getValue("manufacturer")}</div>,
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id))
            },
        },
        {
            accessorKey: "expiryDate",
            header: "Expiry Date",
            cell: ({ row }) => {
                const dateStr = row.getValue("expiryDate") as string
                const date = parseISO(dateStr)
                const daysLeft = differenceInDays(date, new Date())
                const isExpiringSoon = daysLeft >= 0 && daysLeft < 5

                return (
                    <div className="flex flex-col gap-1">
                        <span className="text-[11px]">{format(date, "MMM dd, yyyy")}</span>
                        {isExpiringSoon && (
                            <div className="flex items-center gap-1 mt-0.5">
                                <div className="w-1 h-1 rounded-full bg-red-500/60" />
                                <span className="text-[9px] text-red-700/60 font-medium">Expiring in {daysLeft} days</span>
                            </div>
                        )}
                    </div>
                )
            },
        },
        {
            accessorKey: "status",
            header: "Status",
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id))
            },
            cell: ({ row }) => {
                let status = row.getValue("status") as string
                // Match the exact capitalization required by StatusBadge
                if (status === "expired") status = "Expired"
                return (
                    <StatusBadge status={status} />
                )
            },
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                const asset = row.original
                return (
                    <div className="flex items-center justify-end gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => onEdit?.(asset)}
                        >
                            <IconPencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                            onClick={() => onDelete(asset.id)}
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                )
            },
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
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        onPaginationChange: setPagination,
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
            pagination,
        },
    })



    const filterCategories = [
        {
            id: "status",
            title: "Status",
            options: ["Active", "Expired"].map(s => ({ label: s, value: s }))
        },
        {
            id: "name",
            title: "Software",
            options: Array.from(new Set(data.map(item => item.name))).map(t => ({ label: t, value: t }))
        },
        {
            id: "manufacturer",
            title: "Manufacturer",
            options: Array.from(new Set(data.map(item => item.manufacturer))).filter(Boolean).map(b => ({ label: b, value: b }))
        }
    ]

    return (
        <div className="space-y-4 w-full">
            <div className="w-full">

                <div className="flex items-center justify-between w-full px-2 py-3 border-b border-muted-foreground/5 shrink-0">
                    <div className="flex items-center gap-2">
                        <h2 className="text-[10px] font-black tracking-[0.3em] text-muted-foreground uppercase">
                            Software Inventory
                        </h2>
                        <span className="text-[10px] text-muted-foreground/40 font-mono tracking-tighter">
                            ({data.length})
                        </span>
                    </div>

                    <div className="flex items-center gap-1">
                        <DataTableFilterHub
                            table={table}
                            categories={filterCategories}
                            hideLabel={true}
                        />
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="icon" className="h-9     w-9 text-primary  transition-all">
                                    <IconLayoutColumns className="h-4 w-4" />
                                    <span className="sr-only">Columns</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {table
                                    .getAllColumns()
                                    .filter((column) => column.getCanHide())
                                    .map((column) => {
                                        return (
                                            <DropdownMenuCheckboxItem
                                                key={column.id}
                                                className="text-xs"
                                                checked={column.getIsVisible()}
                                                onCheckedChange={(value) =>
                                                    column.toggleVisibility(!!value)
                                                }
                                            >
                                                {toSentenceCase(column.id)}
                                            </DropdownMenuCheckboxItem>
                                        )
                                    })}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                <div className=" overflow-hidden">
                    <Table>
                        <TableHeader className="bg-slate-100 sticky top-0 z-10 border-b">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => (
                                        <TableHead key={header.id} className="py-2 text-[11px] leading-tight whitespace-normal overflow-wrap-anywhere">
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {table.getRowModel().rows?.length ? (
                                table.getRowModel().rows.map((row) => (
                                    <TableRow key={row.id}>
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell key={cell.id} className="text-[11px] py-1.5 whitespace-normal overflow-wrap-anywhere">
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={columns.length}
                                        className="h-24 text-center text-muted-foreground italic"
                                    >
                                        No software found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex items-center justify-between px-4 mt-4">
                    <div className="flex-1 text-sm text-muted-foreground">
                        Total {table.getFilteredRowModel().rows.length} software asset(s)
                    </div>
                    <div className="flex w-full items-center gap-8 lg:w-fit">
                        <div className="hidden items-center gap-2 lg:flex">
                            <Label htmlFor="sw-rows-per-page" className="text-sm font-medium">
                                Rows per page
                            </Label>
                            <Select
                                value={`${table.getState().pagination.pageSize}`}
                                onValueChange={(value) => {
                                    table.setPageSize(Number(value))
                                }}
                            >
                                <SelectTrigger size="sm" className="w-20" id="sw-rows-per-page">
                                    <SelectValue
                                        placeholder={table.getState().pagination.pageSize}
                                    />
                                </SelectTrigger>
                                <SelectContent side="top">
                                    {[10, 20, 30, 40, 50].map((pageSize) => (
                                        <SelectItem key={pageSize} value={`${pageSize}`}>
                                            {pageSize}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex w-fit items-center justify-center text-sm font-medium">
                            Page {table.getState().pagination.pageIndex + 1} of{" "}
                            {table.getPageCount()}
                        </div>
                        <div className="ml-auto flex items-center gap-2 lg:ml-0">
                            <Button
                                variant="outline"
                                className="hidden h-8 w-8 p-0 lg:flex"
                                onClick={() => table.setPageIndex(0)}
                                disabled={!table.getCanPreviousPage()}
                            >
                                <span className="sr-only">First page</span>
                                <IconChevronsLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="outline"
                                className="h-8 w-8 p-0"
                                onClick={() => table.previousPage()}
                                disabled={!table.getCanPreviousPage()}
                            >
                                <span className="sr-only">Previous page</span>
                                <IconChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="outline"
                                className="h-8 w-8 p-0"
                                onClick={() => table.nextPage()}
                                disabled={!table.getCanNextPage()}
                            >
                                <span className="sr-only">Next page</span>
                                <IconChevronRight className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="outline"
                                className="hidden h-8 w-8 p-0 lg:flex"
                                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                                disabled={!table.getCanNextPage()}
                            >
                                <span className="sr-only">Last page</span>
                                <IconChevronsRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
