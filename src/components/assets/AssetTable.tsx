import * as React from "react"

const toSentenceCase = (str: string) => {
    const result = str.replace(/([a-z])([A-Z])/g, 'import * as React from "react" $2').replace(/[_]+/g, ' ').toLowerCase().trim()
    return result.charAt(0).toUpperCase() + result.slice(1)
}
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
import { Link } from "react-router-dom"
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { IconPencil, IconLayoutColumns, IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconX } from "@tabler/icons-react"
import { Trash2 } from "lucide-react"
import { type Asset } from "./asset-types"
import { employees } from "@/pages/employees/employees"
import { initialVendors } from "@/pages/vendors/data"
import { DataTableFilterHub } from "../common/data-table-filter-hub"
import { Badge } from "@/components/ui/badge"
import { StatusBadge } from "@/components/ui/status-badge"

interface AssetTableProps {
    data: Asset[]
    onEdit: (asset: Asset) => void
    onDelete: (assetId: string) => void
    isHr?: boolean
    specifications?: any[]
}

export function AssetTable({ data, onEdit, onDelete, isHr, specifications }: AssetTableProps) {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [rowSelection, setRowSelection] = React.useState({})
    const [pagination, setPagination] = React.useState({
        pageIndex: 0,
        pageSize: 10,
    })

    const columns: ColumnDef<Asset>[] = [
        {
            accessorKey: "id",
            header: "Asset ID",
            cell: ({ row }) => <div className="font-medium whitespace-nowrap">{row.getValue("id")}</div>,
            enableHiding: false,
        },
        {
            accessorKey: "type",
            header: "Type",
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id))
            },
        },
        {
            accessorKey: "brand",
            header: "Brand",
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
            accessorKey: "model",
            header: "Model",
            cell: ({ row }) => {
                const model = row.getValue("model") as string
                if (isHr) {
                    return (
                        <Link
                            to={`/assets/hr/${row.original.id}`}
                            className="font-medium hover:text-blue-800 hover:underline transition-colors"
                        >
                            {model}
                        </Link>
                    )
                }
                return model
            }
        },
        {
            accessorKey: "serialNumber",
            header: "Serial No",
            cell: ({ row }) => <div className="text-muted-foreground">{row.getValue("serialNumber") || "N/A"}</div>,
        },
        {
            accessorKey: "quantity",
            header: "Total Qty",
            cell: ({ row }) => <div className="font-bold text-slate-600">{row.getValue("quantity") || "1"}</div>,
        },
        {
            accessorKey: "remainingQuantity",
            header: "Remaining",
            cell: ({ row }) => {
                const remains = row.getValue("remainingQuantity") as number
                const total = row.original.quantity || 1
                const percentage = (remains / total) * 100

                let textColor = "text-emerald-600"
                if (percentage < 20) textColor = "text-red-600"
                else if (percentage < 50) textColor = "text-amber-600"

                return <div className={`font-black ${textColor}`}>{remains || "---"}</div>
            },
        },
        {
            accessorKey: "processor",
            header: "Processor",
        },
        {
            accessorKey: "ram",
            header: "RAM",
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id))
            },
        },
        {
            accessorKey: "gfx",
            header: "GFX",
        },
        {
            accessorKey: "storage",
            header: "HDD/SSD",
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id))
            },
        },
        {
            accessorKey: "warranty",
            header: "Warranty",
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id))
            },
        },
        {
            accessorKey: "status",
            header: "Status",
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id))
            },
            cell: ({ row }) => {
                const status = row.getValue("status") as string;
                return (
                    <StatusBadge status={status} />
                )
            }
        },
        {
            accessorKey: "assignedTo",
            header: "Assigned To",
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id))
            },
            cell: ({ row }) => {
                const assignee = row.getValue("assignedTo") as string;
                return assignee ? <div className="font-medium">{assignee}</div> : <div className="text-muted-foreground italic">Unassigned</div>
            }
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                return (
                    <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => onEdit(row.original)}>
                            <IconPencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => onDelete(row.original.id)}>
                            <Trash2 className="h-4 w-4" />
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
            columnVisibility: {
                ...columnVisibility,
                type: !isHr,
                serialNumber: !isHr,
                status: !isHr,
                assignedTo: !isHr,
                processor: !isHr,
                ram: !isHr,
                gfx: !isHr,
                storage: !isHr,
                quantity: !!isHr,
                remainingQuantity: !!isHr,
            },
            rowSelection,
            pagination,
        },
    })

    const isFiltered = table.getState().columnFilters.length > 0

    const filterCategories = [
        {
            id: "assignedTo",
            title: "Assignee",
            options: employees.map(e => ({ label: e.name, value: e.name }))
        },
        {
            id: "status",
            title: "Status",
            options: ["Available", "In Use", "Maintenance", "Retired"].map(s => ({ label: s, value: s }))
        },
        {
            id: "type",
            title: "Type",
            options: specifications && specifications.length > 0 
                ? specifications.map(s => ({ label: s.specification, value: s.specification }))
                : Array.from(new Set(data.map(item => item.type))).map(t => ({ label: t, value: t }))
        },
        {
            id: "brand",
            title: "Brand",
            options: Array.from(new Set(data.map(item => item.brand)))
                .filter((b): b is string => !!b)
                .map(b => ({ label: b, value: b }))
        },
        {
            id: "warranty",
            title: "Warranty",
            options: Array.from(new Set(data.map(item => item.warranty)))
                .filter((w): w is string => !!w)
                .map(w => ({ label: w, value: w }))
        },
        {
            id: "ram",
            title: "RAM",
            options: Array.from(new Set(data.map(item => item.ram)))
                .filter((r): r is string => !!r)
                .map(r => ({ label: r, value: r }))
        },
        {
            id: "storage",
            title: "Storage",
            options: Array.from(new Set(data.map(item => item.storage)))
                .filter((s): s is string => !!s)
                .map(s => ({ label: s, value: s }))
        }
    ]

    return (
        <div className="space-y-4 w-full">
            <div className="w-full">
                {/* <CardHeader className="flex flex-col gap-4 space-y-0 pb-6 sm:flex-row items-start sm:items-center border-b mb-6 px-6">
                    <div className="grid flex-1 gap-1">
                        <CardTitle className="text-xl font-bold">
                            Assets Overview
                        </CardTitle>
                        <p className="text-sm text-muted-foreground lg:hidden">Manage all company equipment and workstations.</p>
                    </div>

                </CardHeader> */}

                {/* Active Filters Badge Bar */}
                {isFiltered && (
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                        <span className="text-sm text-muted-foreground mr-2 font-medium">Active Filters:</span>
                        {table.getState().columnFilters.map((filter) => {
                            const category = filterCategories.find(c => c.id === filter.id)
                            const values = filter.value as string[]
                            return values.map(val => (
                                <Badge
                                    key={`${filter.id}-${val}`}
                                    variant="secondary"
                                    className="pl-2 pr-1 py-1 gap-1 border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors"
                                >
                                    <span className="text-muted-foreground font-normal">{category?.title}:</span>
                                    <span>{val}</span>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-4 w-4 rounded-full hover:bg-destructive hover:text-destructive-foreground p-0 ml-1"
                                        onClick={() => {
                                            const column = table.getColumn(filter.id)
                                            const currentValues = new Set(column?.getFilterValue() as string[])
                                            currentValues.delete(val)
                                            const newValues = Array.from(currentValues)
                                            column?.setFilterValue(newValues.length ? newValues : undefined)
                                        }}
                                    >
                                        <IconX className="h-3 w-3" />
                                    </Button>
                                </Badge>
                            ))
                        })}
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => table.resetColumnFilters()}
                            className="h-8 px-2 text-primary hover:text-primary/80 font-semibold"
                        >
                            Reset All
                        </Button>
                    </div>
                )}

                <div className="flex items-center justify-between w-full px-2 py-3 border-b border-muted-foreground/5 shrink-0">
                    <div className="flex items-center gap-2">
                        <h2 className="text-[10px] font-black tracking-[0.3em] text-muted-foreground uppercase">
                            Systems Inventory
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

                <div className="rounded-none border-x-0  overflow-hidden">
                    <Table>
                        <TableHeader className="bg-slate-100 sticky top-0 z-10 border-b">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => {
                                        return (
                                            <TableHead key={header.id} colSpan={header.colSpan} className="py-2 text-[11px] leading-tight whitespace-normal overflow-wrap-anywhere">
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                        header.column.columnDef.header,
                                                        header.getContext()
                                                    )}
                                            </TableHead>
                                        )
                                    })}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {table.getRowModel().rows?.length ? (
                                table.getRowModel().rows.map((row) => (
                                    <TableRow
                                        key={row.id}
                                        data-state={row.getIsSelected() && "selected"}
                                    >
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
                                        className="h-24 text-center"
                                    >
                                        No results.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
                <div className="flex items-center justify-between px-4 mt-4">
                    <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
                        {table.getFilteredSelectedRowModel().rows.length} of{" "}
                        {table.getFilteredRowModel().rows.length} row(s) selected.
                    </div>
                    <div className="flex w-full items-center gap-8 lg:w-fit">
                        <div className="hidden items-center gap-2 lg:flex">
                            <Label htmlFor="rows-per-page" className="text-sm font-medium">
                                Rows per page
                            </Label>
                            <Select
                                value={`${table.getState().pagination.pageSize}`}
                                onValueChange={(value) => {
                                    table.setPageSize(Number(value))
                                }}
                            >
                                <SelectTrigger size="sm" className="w-20" id="rows-per-page">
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
                                <span className="sr-only">Go to first page</span>
                                <IconChevronsLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="outline"
                                className="size-8"
                                size="icon"
                                onClick={() => table.previousPage()}
                                disabled={!table.getCanPreviousPage()}
                            >
                                <span className="sr-only">Go to previous page</span>
                                <IconChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="outline"
                                className="size-8"
                                size="icon"
                                onClick={() => table.nextPage()}
                                disabled={!table.getCanNextPage()}
                            >
                                <span className="sr-only">Go to next page</span>
                                <IconChevronRight className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="outline"
                                className="hidden size-8 lg:flex"
                                size="icon"
                                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                                disabled={!table.getCanNextPage()}
                            >
                                <span className="sr-only">Go to last page</span>
                                <IconChevronsRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
