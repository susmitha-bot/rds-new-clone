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
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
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
    IconPaperclip,
    IconClipboardList,
    IconTrash,
} from "@tabler/icons-react"
import { Loader2 } from "lucide-react"
import { type PurchaseOrder } from "./purchase-order-types"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchPOFilterOptions } from "@/store/slices/purchaseOrderSlice"
import { DataTableFilterHub } from "../common/data-table-filter-hub"
import { useNavigate } from "react-router-dom"
import { StatusBadge } from "@/components/ui/status-badge"
import { Input } from "@/components/ui/input"
import { IconSearch } from "@tabler/icons-react"
import { type OnChangeFn, type PaginationState } from "@tanstack/react-table"
import { ApproveRejectDialog } from "./ApproveRejectDialog"

interface PurchaseOrderTableProps {
    data: PurchaseOrder[]
    onDelete: (id: string) => void
    onDeletePO: (id: string) => Promise<void>
    onView: (po: PurchaseOrder) => void
    onStatusChange: (id: string, status: PurchaseOrder['status']) => void
    onApproveReject: (id: string, action: 'approved' | 'rejected', description: string) => Promise<void>
    onExport: (po: PurchaseOrder) => void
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
    onDeletePO,
    onView,
    onStatusChange,
    onApproveReject,
    onExport,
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
    const [cancelPopoverOpenId, setCancelPopoverOpenId] = React.useState<string | null>(null)
    const [deletePopoverOpenId, setDeletePopoverOpenId] = React.useState<string | null>(null)
    const [openDropdownId, setOpenDropdownId] = React.useState<string | null>(null)
    const [isCancelling, setIsCancelling] = React.useState(false)
    const [isDeleting, setIsDeleting] = React.useState(false)
    const [approveRejectTarget, setApproveRejectTarget] = React.useState<{ poId: string; action: 'approved' | 'rejected' } | null>(null)
    const [isApproving, setIsApproving] = React.useState(false)

    const loggedInUserId = Number(localStorage.getItem('userId'))

    const navigate = useNavigate()
    const dispatch = useAppDispatch()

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
                const canApproveReject =
                    row.original.next_approver != null &&
                    Number(row.original.next_approver) === loggedInUserId &&
                    (status === 'waiting_for_approval' || status === 'Waiting for Approval')

                if (canApproveReject) {
                    return (
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setApproveRejectTarget({ poId: row.original.id, action: 'approved' });
                                }}
                                className="h-6 w-6 rounded-full hover:bg-teal-100 text-teal-400 hover:text-teal-600"
                                title="Approve"
                            >
                                <IconCheck className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setApproveRejectTarget({ poId: row.original.id, action: 'rejected' });
                                }}
                                className="h-6 w-6 rounded-full hover:bg-rose-100 text-rose-300 hover:text-rose-500"
                                title="Reject"
                            >
                                <IconX className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    );
                }

                return <StatusBadge status={status} />
            }
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                const isCreator = row.original.created_by === loggedInUserId
                const poId = row.original.id

                return (
                    <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu
                            open={openDropdownId === poId}
                            onOpenChange={(open) => {
                                if (!open && (cancelPopoverOpenId === poId || deletePopoverOpenId === poId)) return
                                setOpenDropdownId(open ? poId : null)
                                if (!open) { setCancelPopoverOpenId(null); setDeletePopoverOpenId(null) }
                            }}
                        >
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors">
                                    <IconDots className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44 shadow-xl border-muted-foreground/10">
                                {(row.original.status === 'Approved' || row.original.status === 'approved') && (
                                    <DropdownMenuItem onClick={() => onStatusChange(row.original.id, 'Purchased')} className="gap-2 text-xs font-semibold cursor-pointer">
                                        <IconTruckDelivery className="h-3.5 w-3.5" /> Mark as Purchased
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuItem onClick={() => { navigate(`/purchase-orders/edit/${encodeURIComponent(poId)}`); setOpenDropdownId(null) }} className="gap-2 text-xs font-medium cursor-pointer">
                                    <IconPencil className="h-3.5 w-3.5" /> Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => { onView(row.original); setOpenDropdownId(null) }} className="gap-2 text-xs font-medium cursor-pointer">
                                    <IconEye className="h-3.5 w-3.5" /> View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => { onExport(row.original); setOpenDropdownId(null) }} className="gap-2 text-xs font-medium cursor-pointer">
                                    <IconDownload className="h-3.5 w-3.5" /> Export PDF
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => { navigate(`/purchase-orders/${encodeURIComponent(poId)}/log`); setOpenDropdownId(null) }} className="gap-2 text-xs font-medium cursor-pointer">
                                    <IconClipboardList className="h-3.5 w-3.5" /> View Log
                                </DropdownMenuItem>
                                {isCreator && (
                                    <Popover
                                        open={cancelPopoverOpenId === poId}
                                        onOpenChange={(open) => {
                                            setCancelPopoverOpenId(open ? poId : null)
                                            if (!open) setOpenDropdownId(null)
                                        }}
                                    >
                                        <PopoverTrigger asChild>
                                            <DropdownMenuItem
                                                className="gap-2 text-xs font-medium cursor-pointer text-red-400/70 focus:text-red-400"
                                                onSelect={(e) => {
                                                    e.preventDefault()
                                                    setCancelPopoverOpenId(poId)
                                                }}
                                            >
                                                <IconBan className="h-3.5 w-3.5 text-red-400/70" /> Cancel PO
                                            </DropdownMenuItem>
                                        </PopoverTrigger>
                                        <PopoverContent
                                            side="left"
                                            align="start"
                                            className="w-56 p-4 shadow-xl border-muted-foreground/10"
                                            onInteractOutside={(e) => e.preventDefault()}
                                        >
                                            <div className="space-y-3">
                                                <div className="space-y-1">
                                                    <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Cancel Purchase Order</h4>
                                                    <p className="text-[11px] text-muted-foreground leading-normal font-medium">
                                                        Are you sure you want to cancel <strong>{poId}</strong>? This action cannot be undone.
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-2 pt-1 justify-end">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                                        onClick={() => { setCancelPopoverOpenId(null); setOpenDropdownId(null) }}
                                                        disabled={isCancelling}
                                                    >
                                                        Cancel
                                                    </Button>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        className="h-7 text-[10px] bg-[#EA9697]! font-bold px-3 shadow-sm"
                                                        onClick={async () => {
                                                            setIsCancelling(true)
                                                            await onDelete(poId)
                                                            setIsCancelling(false)
                                                            setCancelPopoverOpenId(null)
                                                            setOpenDropdownId(null)
                                                        }}
                                                        disabled={isCancelling}
                                                    >
                                                        {isCancelling && <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />}
                                                        Confirm
                                                    </Button>
                                                </div>
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                )}
                                {isCreator && (
                                    <Popover
                                        open={deletePopoverOpenId === poId}
                                        onOpenChange={(open) => {
                                            setDeletePopoverOpenId(open ? poId : null)
                                            if (!open) setOpenDropdownId(null)
                                        }}
                                    >
                                        <PopoverTrigger asChild>
                                            <DropdownMenuItem
                                                className="gap-2 text-xs font-medium cursor-pointer text-red-400/70 focus:text-red-400"
                                                onSelect={(e) => {
                                                    e.preventDefault()
                                                    setDeletePopoverOpenId(poId)
                                                }}
                                            >
                                                <IconTrash className="h-3.5 w-3.5 text-red-400/70" /> Delete PO
                                            </DropdownMenuItem>
                                        </PopoverTrigger>
                                        <PopoverContent
                                            side="left"
                                            align="start"
                                            className="w-56 p-4 shadow-xl border-muted-foreground/10"
                                            onInteractOutside={(e) => e.preventDefault()}
                                        >
                                            <div className="space-y-3">
                                                <div className="space-y-1">
                                                    <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Delete Purchase Order</h4>
                                                    <p className="text-[11px] text-muted-foreground leading-normal font-medium">
                                                        Permanently delete <strong>{poId}</strong>? This cannot be undone.
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-2 pt-1 justify-end">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                                        onClick={() => { setDeletePopoverOpenId(null); setOpenDropdownId(null) }}
                                                        disabled={isDeleting}
                                                    >
                                                        Cancel
                                                    </Button>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        className="h-7 text-[10px] bg-[#EA9697]! font-bold px-3 shadow-sm"
                                                        onClick={async () => {
                                                            setIsDeleting(true)
                                                            await onDeletePO(poId)
                                                            setIsDeleting(false)
                                                            setDeletePopoverOpenId(null)
                                                            setOpenDropdownId(null)
                                                        }}
                                                        disabled={isDeleting}
                                                    >
                                                        {isDeleting && <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />}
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
            },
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
            options: filterOptions.status.map(s => ({
                label: s.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase()),
                value: s
            }))
        }
    ]

    const handleApproveRejectConfirm = async (description: string) => {
        if (!approveRejectTarget) return
        setIsApproving(true)
        await onApproveReject(approveRejectTarget.poId, approveRejectTarget.action, description)
        setIsApproving(false)
        setApproveRejectTarget(null)
    }

    return (
        <>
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

        <ApproveRejectDialog
            open={approveRejectTarget !== null}
            onOpenChange={(open) => { if (!open) setApproveRejectTarget(null) }}
            action={approveRejectTarget?.action ?? 'approved'}
            onConfirm={handleApproveRejectConfirm}
            isSubmitting={isApproving}
        />
        </>
    )
}
