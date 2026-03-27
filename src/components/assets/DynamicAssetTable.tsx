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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Pencil, Columns, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X, Trash2 } from "lucide-react"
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
import { Badge } from "@/components/ui/badge"
import { DataTableFilterHub } from "../common/data-table-filter-hub"
import type { Asset } from "./asset-types"
import { initialVendors } from "@/pages/vendors/data"

interface DynamicAssetTableProps {
    assets: Asset[];
    onEdit: (asset: Asset) => void;
    onDelete: (assetId: string) => void;
    onDeleteSpec: (specType: string) => void;
    customType: string;
}

export function DynamicAssetTable({ assets, onEdit, onDelete, onDeleteSpec, customType }: DynamicAssetTableProps) {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [rowSelection, setRowSelection] = React.useState({})
    const [pagination, setPagination] = React.useState({
        pageIndex: 0,
        pageSize: 10,
    })

    // 1. Identify all unique custom field keys
    // Load schema from localStorage to ensure columns are shown even if no assets exist yet
    const schemaFields = React.useMemo(() => {
        if (typeof window === 'undefined') return [];
        try {
            const stored = localStorage.getItem('custom_specs_schema');
            if (stored) {
                const schemas = JSON.parse(stored);
                // Schema is stored as { [type]: { name: string, fieldType: string }[] }
                // or { [type]: { name: string, type: string }[] } - let's check AssetForm usage.
                // AssetForm saves: schemas[type] = fields.map(f => ({ name: f.name, fieldType: f.fieldType }));
                const typeSchema = schemas[customType] || [];
                return typeSchema.map((f: any) => f.name);
            }
        } catch (e) {
            console.error("Failed to load schema", e);
        }
        return [];
    }, [customType]);

    const allCustomFieldNames = React.useMemo(() => Array.from(new Set([
        ...schemaFields,
        ...assets.flatMap(asset => asset.customFields?.map(f => f.name) || [])
    ])).sort(), [assets, schemaFields]);

    // 2. Define Columns
    const columns = React.useMemo<ColumnDef<Asset>[]>(() => {
        const baseCols: ColumnDef<Asset>[] = [
            {
                accessorKey: "id",
                header: "Asset ID",
                cell: ({ row }) => <div className="font-medium">{row.getValue("id")}</div>,
                enableHiding: false,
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
                            className="flex items-center gap-1.5 hover:text-blue-800 hover:underline  transition-colors"
                        >
                            {vendorName}
                        </a>
                    )
                }
            },
        ];

        const customCols: ColumnDef<Asset>[] = allCustomFieldNames.map(fieldName => ({
            id: fieldName,
            accessorFn: (row) => {
                const field = row.customFields?.find(f => f.name === fieldName);
                if (!field) return "";
                if (field.fieldType === 'boolean') return field.value ? "Yes" : "No";
                return String(field.value);
            },
            header: fieldName,
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id));
            },
        }));

        const actionCol: ColumnDef<Asset>[] = [
            {
                id: "actions",
                enableHiding: false,
                cell: ({ row }) => (
                    <div className="text-right flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => onEdit(row.original)}>
                            <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => onDelete(row.original.id)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ),
                header: () => <div className="text-right"></div>,
            }
        ];

        return [...baseCols, ...customCols, ...actionCol];
    }, [allCustomFieldNames, onEdit]);

    const table = useReactTable({
        data: assets,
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
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
            pagination,
        },
    })

    // 3. Dynamic Filters
    const filterCategories = React.useMemo(() => {
        return allCustomFieldNames.map(fieldName => ({
            id: fieldName,
            title: fieldName,
            options: Array.from(new Set(assets.map(a => {
                const field = a.customFields?.find(f => f.name === fieldName);
                if (!field) return null;
                return field.fieldType === 'boolean' ? (field.value ? "Yes" : "No") : String(field.value);
            }))).filter(Boolean).map(val => ({ label: val!, value: val! }))
        }));
    }, [allCustomFieldNames, assets]);

    const isFiltered = table.getState().columnFilters.length > 0
    const totalColumnsCount = table.getVisibleLeafColumns().length;
    const columnWidth = `${100 / totalColumnsCount}%`;

    return (
        <div className="space-y-4 w-full mt-4">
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
                                    <X className="h-3 w-3" />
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
                        {customType} Inventory
                    </h2>
                    <span className="text-[10px] text-muted-foreground/40 font-mono tracking-tighter">
                        ({assets.length})
                    </span>
                </div>

                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-9 text-xs font-medium text-destructive hover:text-destructive hover:bg-destructive/10 mr-2"
                        onClick={() => onDeleteSpec(customType)}
                    >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Spec
                    </Button>

                    <DataTableFilterHub
                        table={table}
                        categories={filterCategories}
                        hideLabel={true}
                    />
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon" className="h-9 w-9 text-primary transition-all">
                                <Columns className="h-4 w-4" />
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
                                            className="capitalize"
                                            checked={column.getIsVisible()}
                                            onCheckedChange={(value) =>
                                                column.toggleVisibility(!!value)
                                            }
                                        >
                                            {column.id}
                                        </DropdownMenuCheckboxItem>
                                    )
                                })}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            <div className="rounded-none sm:rounded-lg border-x-0 sm:border-x border overflow-hidden">
                <Table className="table-fixed">
                    <TableHeader className="bg-muted/50 sticky top-0 z-10 border-b">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead
                                            key={header.id}
                                            style={{ width: columnWidth }}
                                            className="py-2 text-[11px] leading-tight whitespace-normal overflow-wrap-anywhere"
                                        >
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
                                    className="hover:bg-muted/50 data-[state=selected]:bg-muted transition-colors"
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
                                    className="h-24 text-center text-muted-foreground text-sm"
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
                            <ChevronsLeft className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            className="size-8"
                            size="icon"
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                        >
                            <span className="sr-only">Go to previous page</span>
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            className="size-8"
                            size="icon"
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                        >
                            <span className="sr-only">Go to next page</span>
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            className="hidden size-8 lg:flex"
                            size="icon"
                            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                            disabled={!table.getCanNextPage()}
                        >
                            <span className="sr-only">Go to last page</span>
                            <ChevronsRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
