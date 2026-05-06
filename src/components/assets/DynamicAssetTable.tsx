"use client"

import * as React from "react"
import {
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    useReactTable,
    type ColumnDef,
    type SortingState,
    type ColumnFiltersState,
    type VisibilityState,
    type OnChangeFn,
    type PaginationState,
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

const toSentenceCase = (str: string) => {
    const result = str.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_]+/g, ' ').toLowerCase().trim()
    return result.charAt(0).toUpperCase() + result.slice(1)
}
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { DataTableFilterHub } from "../common/data-table-filter-hub"
import {
    IconLayoutColumns,
    IconChevronLeft,
    IconChevronRight,
    IconChevronsLeft,
    IconChevronsRight,
    IconSearch,
    IconDotsVertical,
    IconPencil,
    IconTrash,
    IconBox,
} from "@tabler/icons-react"
import { X, Loader2 } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { useNavigate } from "react-router-dom"

const customVal = (row: any, fieldTitle: string, categories: FilterCategory[] = []): string => {
    if (!row) return "";
    const target = fieldTitle.toLowerCase();
    
    // 1. Check common top-level mappings first
    const mappings: Record<string, string> = {
        "brand": "brand",
        "model": "model",
        "serial number": "serial_number",
        "processor": "processor",
        "ram": "ram",
        "graphics": "gfx",
        "gfx": "gfx",
        "storage": "storage",
        "warranty": "warranty",
        "warranty info": "warranty",
        "status": "status",
        "software name": "swName",
        "item": "name"
    };

    const key = mappings[target] || target.replace(/ /g, '_');
    
    // Try underscored/mapped key
    if (row[key] !== undefined && row[key] !== null) return String(row[key]);
    
    // Additional common software field 'name'
    if (target === "software name" && (row.name !== undefined && row.name !== null)) return String(row.name);
    
    // Try camelCase (e.g. serialNumber)
    const camelKey = target.replace(/[_\s]+(.)/g, (_, c) => c.toUpperCase());
    if (row[camelKey] !== undefined && row[camelKey] !== null) return String(row[camelKey]);
    
    // Try exact title (sometimes backend returns exact match)
    if (row[fieldTitle] !== undefined && row[fieldTitle] !== null) return String(row[fieldTitle]);

    // 2. Finally check specification_values array
    const values = row.specification_values || row.SpecificationValues || [];
    
    // A. Try finding by title directly
    let found = values.find((sv: any) => (sv.field_title || sv.FieldTitle || "").toLowerCase() === target);
    if (found) return found.field_value ?? found.FieldValue ?? "";

    // B. If title not in sv, find ID from categories and match by ID
    const cat = categories.find(c => c.field_title.toLowerCase() === target);
    if (cat) {
        found = values.find((sv: any) => (sv.custom_specification_id || sv.CustomSpecificationId) === cat.id);
        if (found) return found.field_value ?? found.FieldValue ?? "";
    }

    return "";
};

const renderStatusBadge = (status: string) => {
    if (!status) return <span className="text-slate-400 italic text-[11px]">—</span>;
    const s = status.toUpperCase();
    const configs: Record<string, { bg: string; text: string; dot: string }> = {
        "AVAILABLE":   { bg: "bg-emerald-50", text: "text-emerald-600", dot: "bg-emerald-400" },
        "ACTIVE":      { bg: "bg-emerald-50", text: "text-emerald-600", dot: "bg-emerald-400" },
        "IN USE":      { bg: "bg-blue-50",    text: "text-blue-600",    dot: "bg-blue-400" },
        "RETIRED":     { bg: "bg-rose-50",    text: "text-rose-500",    dot: "bg-rose-400" },
        "MAINTENANCE": { bg: "bg-amber-50",   text: "text-amber-600",   dot: "bg-amber-400" },
        "EXPIRED":     { bg: "bg-red-50",     text: "text-red-500",     dot: "bg-red-400" },
    };
    const cfg = configs[s] || { bg: "bg-slate-50", text: "text-slate-500", dot: "bg-slate-300" };
    return (
        <Badge className={`shadow-none border-none py-0.5 px-2 text-[10px] font-bold ${cfg.bg} ${cfg.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 inline-block ${cfg.dot}`} />
            {s}
        </Badge>
    );
};

interface FilterCategory {
    id: number;
    field_title: string;
    field_type: string;
}

interface DynamicAssetTableProps {
    data: any[];
    loading: boolean;
    customType: string;
    filterCategories: FilterCategory[];
    filterOptions: Record<string, string[]>;
    filterOptionsLoading?: boolean;
    rowCount: number;
    pageCount: number;
    pagination: { pageIndex: number; pageSize: number };
    onPaginationChange: OnChangeFn<PaginationState>;
    search: string;
    onSearchChange: (search: string) => void;
    columnFilters: ColumnFiltersState;
    onColumnFiltersChange: OnChangeFn<ColumnFiltersState>;
    onFetchFilterOptions: (category: string) => void;
    onEdit?: (id: string) => void;
    onDelete?: (id: string) => void;
}

function AssetActionsCell({ rowId, onEdit, onDelete }: { rowId: string; onEdit?: (id: string) => void; onDelete?: (id: string) => void }) {
    const [openMenu, setOpenMenu] = React.useState(false)
    const [confirming, setConfirming] = React.useState(false)

    return (
        <div className="flex items-center gap-1 justify-end">
            <DropdownMenu
                open={openMenu}
                onOpenChange={(open) => {
                    if (!open && confirming) return
                    setOpenMenu(open)
                    if (!open) setConfirming(false)
                }}
            >
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors">
                        <IconDotsVertical className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                    {onEdit && (
                        <DropdownMenuItem
                            className="gap-2.5 text-xs font-medium text-foreground/80 cursor-pointer"
                            onClick={() => { setOpenMenu(false); onEdit(rowId) }}
                        >
                            <IconPencil className="h-3.5 w-3.5 text-slate-500" />
                            Edit Asset
                        </DropdownMenuItem>
                    )}
                    {onDelete && (
                        <Popover
                            open={confirming}
                            onOpenChange={(open) => {
                                setConfirming(open)
                                if (!open) setOpenMenu(false)
                            }}
                        >
                            <PopoverTrigger asChild>
                                <DropdownMenuItem
                                    className="text-[#dd8083] focus:text-[#dd8083] focus:bg-[#dd8083]/10 gap-2.5 text-xs font-medium cursor-pointer"
                                    onSelect={(e) => { e.preventDefault(); setConfirming(true) }}
                                >
                                    <IconTrash className="h-3.5 w-3.5 text-[#dd8083]" />
                                    Delete Asset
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
                                        <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Delete Asset</h4>
                                        <p className="text-[11px] text-muted-foreground leading-normal font-medium">Are you sure you want to delete this asset? This action cannot be undone.</p>
                                    </div>
                                    <div className="flex items-center gap-2 pt-1 justify-end">
                                        <Button variant="outline" size="sm"
                                            className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                            onClick={() => { setConfirming(false); setOpenMenu(false) }}
                                        >
                                            Cancel
                                        </Button>
                                        <Button variant="destructive" size="sm"
                                            className="h-7 text-[10px] bg-[#EA9697]! font-bold px-3 shadow-sm"
                                            onClick={() => { onDelete(rowId); setConfirming(false); setOpenMenu(false) }}
                                        >
                                            Delete
                                        </Button>
                                    </div>
                                </div>
                            </PopoverContent>
                        </Popover>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}

export function DynamicAssetTable({
    data,
    loading,
    customType,
    filterCategories,
    filterOptions,
    rowCount,
    pageCount,
    pagination,
    onPaginationChange,
    search,
    onSearchChange,
    columnFilters,
    onColumnFiltersChange,
    onFetchFilterOptions,
    filterOptionsLoading,
    onEdit,
    onDelete,
}: DynamicAssetTableProps) {
    const navigate = useNavigate()

    const [sorting, setSorting] = React.useState<SortingState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})

    const columns = React.useMemo<ColumnDef<any>[]>(() => {
        const ct = customType.toLowerCase();

        const actionsCol: ColumnDef<any> = {
            id: "actions",
            header: "",
            enableHiding: false,
            size: 48,
            cell: ({ row }) => (
                <AssetActionsCell rowId={row.original.id} onEdit={onEdit} onDelete={onDelete} />
            ),
        };

        const idCol: ColumnDef<any> = {
            accessorKey: "id",
            header: "Asset ID",
            enableHiding: false,
            size: 130,
            cell: ({ row }) => (
                <span className="font-mono font-bold text-[11px] text-slate-900 tracking-tight whitespace-nowrap">
                    {row.getValue("id")}
                </span>
            ),
        };

        const vendorCol: ColumnDef<any> = {
            id: "vendor",
            header: "Vendor",
            size: 90,
            cell: ({ row }) => {
                const r = row.original;
                const name = r.client_details?.name || r.ClientDetails?.name || r.ClientDetails?.Name || r.vendor?.name;
                return (
                    <span className="text-[11px] text-slate-600 wrap-break-word leading-snug">
                        {name || <span className="text-slate-400 italic">N/A</span>}
                    </span>
                );
            },
        };

        const cf = (fieldTitle: string, header?: string): ColumnDef<any> => ({
            id: fieldTitle,
            header: header || fieldTitle,
            accessorFn: (row) => customVal(row, fieldTitle, filterCategories),
            filterFn: (row, id, value) => value.includes(row.getValue(id)),
            cell: ({ row }) => {
                const val = customVal(row.original, fieldTitle, filterCategories);
                return <span className="text-[11px] text-slate-600 whitespace-nowrap">{val || <span className="text-slate-400 italic">N/A</span>}</span>;
            },
        });

        const statusCol = (fieldTitle: string): ColumnDef<any> => ({
            id: fieldTitle,
            header: "Status",
            accessorFn: (row) => customVal(row, fieldTitle, filterCategories),
            filterFn: (row, id, value) => value.includes(row.getValue(id)),
            cell: ({ row }) => renderStatusBadge(customVal(row.original, fieldTitle, filterCategories)),
        });

        if (ct === "system") {
            return [
                idCol,
                {
                    id: "type",
                    header: "Type",
                    cell: ({ row }) => {
                        const r = row.original;
                        const name = r.AssetType?.name || r.AssetType?.Name || r.asset_type?.name;
                        return (
                            <span className="text-[11px] text-slate-600 whitespace-nowrap">
                                {name || <span className="text-slate-400 italic">N/A</span>}
                            </span>
                        );
                    },
                },
                cf("Brand"),
                vendorCol,
                cf("Model"),
                {
                    id: "Serial Number",
                    header: "Serial No",
                    size: 100,
                    accessorFn: (row) => customVal(row, "Serial Number", filterCategories),
                    filterFn: (row, id, value) => value.includes(row.getValue(id)),
                    cell: ({ row }) => {
                        const val = customVal(row.original, "Serial Number", filterCategories);
                        return (
                            <span className="text-[11px] text-slate-600 font-mono break-all leading-snug">
                                {val || <span className="text-slate-400 font-sans">N/A</span>}
                            </span>
                        );
                    },
                },
                cf("Processor"),
                cf("RAM"),
                cf("Graphics"),
                cf("Storage"),
                cf("Warranty info", "Warranty"),
                statusCol("Status"),
                {
                    id: "assignee",
                    header: "Assigned To",
                    cell: ({ row }) => (
                        <div className="w-20">
                        <span className="text-[11px] font-medium text-slate-700 whitespace-nowrap">
                            {row.original.assignee_name || row.original.AssigneeName || <span className="text-slate-400 italic">Unassigned</span>}
                        </span>
                        </div>
                    ),
                },
                actionsCol,
            ];
        }

        if (ct === "software") {
            return [
                idCol,
                cf("SOFTWARE NAME", "Software Name"),
                vendorCol,
                cf("VERSION", "Version"),
                cf("MANUFACTUER", "Manufacturer"),
                cf("LICENSE KEY", "License Key"),
                {
                    id: "STATUS",
                    header: "Status",
                    accessorFn: (row) => customVal(row, "STATUS", filterCategories),
                    filterFn: (row, id, value) => value.includes(row.getValue(id)),
                    cell: ({ row }) => {
                        const val = customVal(row.original, "STATUS", filterCategories);
                        return val
                            ? <span className="text-[11px] text-slate-600">{val}</span>
                            : <span className="text-slate-400 italic text-[11px]">—</span>;
                    },
                },
                actionsCol,
            ];
        }

        if (ct === "hr assets" || ct === "hr") {
            return [
                idCol,
                cf("brand", "Brand"),
                vendorCol,
                {
                    id: "Item",
                    header: "Item",
                    accessorFn: (row) => customVal(row, "Item", filterCategories),
                    filterFn: (row, id, value) => value.includes(row.getValue(id)),
                    cell: ({ row }) => {
                        const val = customVal(row.original, "Item", filterCategories);
                        return val ? (
                            <button
                                onClick={() => navigate(`/assets/hr/${row.original.id}`)}
                                className="text-[11px] font-medium text-primary underline-offset-2 hover:underline cursor-pointer text-left"
                            >
                                {val}
                            </button>
                        ) : <span className="text-slate-400 italic text-[11px]">—</span>;
                    },
                },
                {
                    id: "no_of_items",
                    accessorKey: "no_of_items",
                    header: "Total Qty",
                    cell: ({ row }) => (
                        <span className="text-[11px] font-medium text-slate-700">{row.original.no_of_items ?? "—"}</span>
                    ),
                },
                {
                    id: "available_stock",
                    header: "Remaining",
                    accessorFn: (row) => row.available_stock ?? row.remaining_quantity ?? 0,
                    cell: ({ row }) => {
                        const total = row.original.no_of_items || 0;
                        const remaining = row.original.available_stock ?? row.original.remaining_quantity ?? 0;
                        const colorClass = remaining === 0 ? "text-red-500" : remaining < total ? "text-amber-500" : "text-emerald-600";
                        return <span className={`text-[11px] font-bold ${colorClass}`}>{remaining}</span>;
                    },
                },
                cf("WARRANTY INFO", "Warranty Info"),
                actionsCol,
            ];
        }

        // Default fallback
        return [
            idCol,
            {
                id: "assignee",
                accessorKey: "assignee_name",
                header: "Assignee",
                size: 150,
                filterFn: (row, _, value) => value.includes(row.original.assignee_name),
                cell: ({ row }) => (
                    <span className="text-[11px] font-medium text-slate-700">
                        {row.original.assignee_name || <span className="text-slate-400 italic">Unassigned</span>}
                    </span>
                ),
            },
            vendorCol,
            {
                id: "no_of_items",
                accessorKey: "no_of_items",
                header: "Qty",
                size: 70,
                cell: ({ row }) => (
                    <span className="text-[11px] font-medium text-slate-700">{row.getValue("no_of_items")}</span>
                ),
            },
            ...filterCategories.map((cat): ColumnDef<any> => ({
                id: cat.field_title,
                header: cat.field_title,
                size: 150,
                accessorFn: (row) => customVal(row, cat.field_title, filterCategories),
                filterFn: (row, id, value) => value.includes(row.getValue(id)),
                cell: ({ row }) => {
                    const val = customVal(row.original, cat.field_title, filterCategories);
                    return <span className="text-[11px] text-slate-600">{val || <span className="text-slate-400 italic">—</span>}</span>;
                },
            })),
            actionsCol,
        ];
    }, [filterCategories, customType, navigate, onEdit, onDelete]);

    // Maps API field_title (any casing) → the column id used in column definitions
    const columnIdByFieldTitle = React.useMemo(() => {
        const map: Record<string, string> = {}
        if (columns) {
            columns.forEach(col => {
                if (col.id) map[col.id.toLowerCase()] = col.id
            })
        }
        return map
    }, [columns])

    const hasAssigneeColumn = React.useMemo(
        () => columns.some(col => col.id === "assignee"),
        [columns]
    )

    const filterCategoryItems = React.useMemo(() => [
        ...(hasAssigneeColumn ? [{
            id: "assignee",
            title: "Assignee",
            options: (filterOptions["assignee"] || []).map(v => ({ label: v, value: v })),
        }] : []),
        ...filterCategories.map(cat => {
            const resolvedId = columnIdByFieldTitle[cat.field_title.toLowerCase()] ?? cat.field_title
            return {
                id: resolvedId,
                title: toSentenceCase(cat.field_title),
                options: (filterOptions[cat.field_title] || []).map(v => ({ label: v, value: v })),
            }
        }),
    ], [filterCategories, filterOptions, columnIdByFieldTitle, hasAssigneeColumn]);

    const table = useReactTable({
        data,
        columns,
        pageCount,
        rowCount,
        manualPagination: true,
        manualFiltering: true,
        onSortingChange: setSorting,
        onColumnFiltersChange,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onPaginationChange,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            pagination,
        },
    })

    const isFiltered = columnFilters.length > 0;

    return (
        <div className="space-y-4 w-full">
            {/* Toolbar */}
            <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between w-full px-1">
                <div className="flex items-center gap-3">
                    <h2 className="text-[11px] font-black tracking-[0.2em] text-muted-foreground uppercase">
                        {customType} Inventory
                    </h2>
                    <Separator orientation="vertical" className="h-4" />
                    <span className="text-[11px] text-muted-foreground/60 font-medium">{rowCount} assets</span>
                </div>

                <div className="flex items-center gap-2">
                    <div className="relative">
                        <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                        <Input
                            placeholder="Search assets..."
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            className="h-9 w-56 pl-9 text-xs border-muted-foreground/10 bg-muted/5 focus-visible:ring-1 focus-visible:ring-primary/20 rounded-lg"
                        />
                    </div>
                    <DataTableFilterHub
                        table={table}
                        categories={filterCategoryItems}
                        hideLabel={true}
                        onCategoryOpen={onFetchFilterOptions}
                        optionsLoading={filterOptionsLoading}
                    />
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon" className="h-9 w-9 text-primary hover:text-primary rounded-lg border-muted-foreground/10">
                                <IconLayoutColumns className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44 shadow-xl border-muted-foreground/10">
                            {table.getAllColumns().filter(c => c.getCanHide()).map(column => (
                                <DropdownMenuCheckboxItem
                                    key={column.id}
                                    className="text-xs py-2 font-medium"
                                    checked={column.getIsVisible()}
                                    onCheckedChange={(value) => column.toggleVisibility(!!value)}
                                >
                                    {toSentenceCase(column.id)}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Active Filter Badges — below toolbar, near filter button */}
            {isFiltered && (
                <div className="flex flex-wrap items-center gap-2 px-1">
                    <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wide mr-1">Filters:</span>
                    {columnFilters.map((filter) => {
                        const category = filterCategoryItems.find(c => c.id === filter.id);
                        const values = filter.value as string[];
                        return values.map(val => (
                            <Badge
                                key={`${filter.id}-${val}`}
                                variant="secondary"
                                className="pl-2 pr-1 py-1 gap-1 border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors shadow-none"
                            >
                                <span className="text-muted-foreground font-normal text-[10px]">{category?.title}:</span>
                                <span className="text-[10px]">{val}</span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-4 w-4 rounded-full hover:bg-destructive hover:text-destructive-foreground p-0 ml-1"
                                    onClick={() => {
                                        const col = table.getColumn(filter.id);
                                        const current = new Set(col?.getFilterValue() as string[]);
                                        current.delete(val);
                                        col?.setFilterValue(current.size ? Array.from(current) : undefined);
                                    }}
                                >
                                    <X className="h-3 w-3" />
                                </Button>
                            </Badge>
                        ));
                    })}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => table.resetColumnFilters()}
                        className="h-7 px-2 text-[11px] font-bold text-primary hover:text-primary/80"
                    >
                        Reset All
                    </Button>
                </div>
            )}
            </div>

            {/* Table */}
            <div className="bg-white overflow-hidden border border-slate-100 rounded-xl shadow-sm relative">
                {loading && (
                    <div className="absolute inset-0 z-10 bg-white/70 flex items-center justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-slate-500" />
                    </div>
                )}
                <Table
                    className="relative border-spacing-0 w-full"
                    containerClassName="max-h-[50vh] 2xl:max-h-[63vh] overflow-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent"
                >
                    <TableHeader className="bg-slate-50 sticky top-0 z-20 shadow-sm">
                        {table.getHeaderGroups().map(headerGroup => (
                            <TableRow key={headerGroup.id} className="hover:bg-transparent border-b border-slate-200">
                                {headerGroup.headers.map(header => {
                                    const sz = header.column.columnDef.size;
                                    return (
                                        <TableHead
                                            key={header.id}
                                            className="py-3 px-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-tight border-none whitespace-nowrap"
                                            style={sz !== undefined ? { width: sz, maxWidth: sz } : undefined}
                                        >
                                            {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map(row => (
                                <TableRow key={row.id} className="group transition-colors hover:bg-slate-50 border-b border-slate-100 last:border-0">
                                    {row.getVisibleCells().map(cell => {
                                        const sz = cell.column.columnDef.size;
                                        return (
                                            <TableCell key={cell.id} className="py-2 px-1 border-none" style={sz !== undefined ? { width: sz, maxWidth: sz } : undefined}>
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </TableCell>
                                        );
                                    })}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow className="hover:bg-transparent">
                                <TableCell colSpan={columns.length} className="border-none p-0">
                                    <div className="flex flex-col items-center justify-center py-16 bg-muted/5 text-center">
                                        <div className="h-12 w-12 rounded-full bg-muted/10 flex items-center justify-center mb-4">
                                            <IconBox className="h-6 w-6 text-muted-foreground/30" />
                                        </div>
                                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">No assets found</h3>
                                        <p className="text-xs text-slate-500 mt-1">Add a new asset to get started</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-2 mt-4">
                <div className="flex-1 text-[11px] font-medium text-muted-foreground/60">
                    {rowCount} total assets
                </div>
                <div className="flex items-center gap-6">
                    <div className="hidden lg:flex items-center gap-3">
                        <Label className="text-[11px] font-bold text-muted-foreground/70 uppercase">Per page</Label>
                        <Select
                            value={`${table.getState().pagination.pageSize}`}
                            onValueChange={(value) => table.setPageSize(Number(value))}
                        >
                            <SelectTrigger size="sm" className="h-8 w-16 text-[11px] font-semibold border-muted-foreground/10 shadow-none">
                                <SelectValue placeholder={table.getState().pagination.pageSize} />
                            </SelectTrigger>
                            <SelectContent side="top">
                                {[10, 20, 30, 50].map(size => (
                                    <SelectItem key={size} value={`${size}`} className="text-xs">{size}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>
                            <IconChevronsLeft className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
                            <IconChevronLeft className="h-3.5 w-3.5" />
                        </Button>
                        <div className="px-3 text-[11px] font-bold text-muted-foreground">
                            {table.getState().pagination.pageIndex + 1} / {pageCount || 1}
                        </div>
                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                            <IconChevronRight className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="outline" className="h-8 w-8 p-0 border-muted-foreground/10" onClick={() => table.setPageIndex(pageCount - 1)} disabled={!table.getCanNextPage()}>
                            <IconChevronsRight className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
