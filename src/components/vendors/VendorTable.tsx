import * as React from "react"
import {
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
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
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useNavigate } from "react-router-dom"
import { Mail, Phone, User } from "lucide-react"
import { IconTrash, IconPencil, IconDotsVertical, IconLayoutColumns, IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconExternalLink, IconSearch } from "@tabler/icons-react"
import { DataTableFilterHub } from "../common/data-table-filter-hub"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import type { Vendor } from "./vendor-types"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { deleteVendor, getVendors } from "@/store/slices/vendorslice"
import { toast } from "sonner"
import { Input } from "../ui/input"
import { useDebounce } from "@/hooks/use-debounce"

// interface VendorTableProps {
//     data: Vendor[]
//     onEdit: (vendor: Vendor) => void
//     onDelete: (id: string) => void
// }

export function VendorTable() {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const navigate = useNavigate()
    const dispatch = useAppDispatch();
    const [globalSearch, setGlobalSearch] = React.useState("")
    const debouncedSearch = useDebounce(globalSearch, 500)
    const total = useAppSelector((state) => state.vendor.total)
    const totalPages = useAppSelector((state) => state.vendor.totalPages)
    const [deleteLoader, setDeleteLoader] = React.useState(false)
    const data = useAppSelector((state) => state.vendor.vendor)
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [openMenuId, setOpenMenuId] = React.useState<string>("")
    const [confirmDeleteId, setConfirmDeleteId] = React.useState<string>("")
    const [pagination, setPagination] = React.useState({
        pageIndex: 0,
        pageSize: 10,
    })

    const getvendors = async () => {
        try {
            await dispatch(getVendors({
                page: pagination.pageIndex + 1,
                limit: pagination.pageSize,
                filters: columnFilters,
                sorting: sorting,
                search: debouncedSearch, // use debounced search
            })).unwrap()
        } catch (error) {
            console.log(error)
        }
    }
    const handleDelete = async (id: string) => {
        try {
            setDeleteLoader(true)
            await dispatch(deleteVendor({ vendor_id: id })).unwrap()
            toast.success("Vendor deleted successfully")
            getvendors()
        } catch (error) {
            toast.error(error as string || "Failed to delete vendor")
        } finally {
            setDeleteLoader(false)
            setOpenMenuId("")
            setConfirmDeleteId("")
        }

    }
    React.useEffect(() => {
        setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }, [debouncedSearch]);

    React.useEffect(() => {
        getvendors();
    }, [pagination.pageIndex, pagination.pageSize, columnFilters, sorting, debouncedSearch])

    const columns: ColumnDef<Vendor>[] = [
        {
            accessorKey: "id",
            header: "ID",
            cell: ({ row }) => <div className="font-medium text-[10px] text-muted-foreground whitespace-nowrap">{row.getValue("id")}</div>,
            enableHiding: false,
        },
        {
            accessorKey: "name",
            header: "Vendor Name",
            cell: ({ row }) => {
                return (
                    <div
                        className="flex flex-col gap-0.5 cursor-pointer group/name hover:text-primary transition-colors"
                        onClick={() => navigate(`/vendors/${row.original.id}`)}
                    >
                        <div className="flex items-center gap-1.5 font-bold text-[12px] text-foreground/90">
                            {row.getValue("name")}
                            <IconExternalLink className="h-2.5 w-2.5 opacity-0 group-hover/name:opacity-100 transition-opacity" />
                        </div>
                        {row.original.gstNo && (
                            <div className="text-[9px] text-muted-foreground font-mono bg-muted/50 w-fit px-1 rounded uppercase tracking-tighter">
                                GST: {row.original.gstNo}
                            </div>
                        )}
                    </div>
                )
            },
        },
        {
            id: "contactInfo",
            header: "Direct Contact",
            cell: ({ row }) => {
                const phone = row.original.phone
                const email = row.original.email
                if (!phone && !email) return <span className="text-[10px] text-muted-foreground italic">No direct info</span>
                return (
                    <div className="flex flex-col gap-1 text-[11px] text-muted-foreground font-medium">
                        {phone && <div className="flex items-center gap-1.5"><Phone className="h-3 w-3 opacity-60" /> {phone}</div>}
                        {email && <div className="flex items-center gap-1.5"><Mail className="h-3 w-3 opacity-60" /> {email}</div>}
                    </div>
                )
            }
        },
        {
            accessorKey: "contactPersons",
            header: "Team/Stakeholders",
            cell: ({ row }) => {
                const contacts = row.getValue("contactPersons") as any[]
                if (!contacts || contacts.length === 0) return <span className="text-[10px] text-muted-foreground italic">No contact persons</span>

                const displayLimit = 3
                const overflowCount = contacts.length - displayLimit

                return (
                    <Popover>
                        <PopoverTrigger asChild>
                            <button className="flex items-center -space-x-2 hover:opacity-80 transition-opacity group p-1 rounded-full outline-none">
                                {contacts.slice(0, displayLimit).map((contact, i) => (
                                    <Avatar key={i} className="h-7 w-7 border-2 border-white ring-1 ring-slate-100 cursor-pointer shadow-sm">
                                        <AvatarImage src={contact.avatar || undefined} />
                                        <AvatarFallback className="bg-slate-50 text-slate-500 text-[9px] font-bold uppercase">
                                            {contact.name?.charAt(0) || <User className="h-3 w-3" />}
                                        </AvatarFallback>
                                    </Avatar>
                                ))}
                                {overflowCount > 0 && (
                                    <div className="h-7 w-7 rounded-full border-2 border-white bg-slate-50 flex items-center justify-center text-[9px] font-bold text-slate-400 ring-1 ring-slate-100 shadow-sm z-10">
                                        +{overflowCount}
                                    </div>
                                )}
                            </button>
                        </PopoverTrigger>
                        <PopoverContent align="center" className="w-80 p-0 shadow-xl border-slate-200 rounded-xl overflow-hidden">
                            <div className="bg-slate-50/50 px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-900">Contact Persons</span>
                                <Badge variant="outline" className="bg-white text-[10px] font-normal text-slate-500 h-5 px-2 border-slate-100">
                                    {contacts.length} Members
                                </Badge>
                            </div>
                            <div className="flex flex-col max-h-75 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
                                {contacts.map((contact, i) => (
                                    <div key={i} className="flex items-start gap-3 p-4 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 group">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-0.5">
                                                <span className="text-sm font-semibold text-slate-900 truncate">{contact.name}</span>
                                                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                                                    {contact.role}
                                                </span>
                                            </div>
                                            <div className="flex flex-col gap-1 mt-1.5">
                                                {contact.email && (
                                                    <div className="flex items-center gap-2 text-[11px] text-slate-500 group-hover:text-slate-700 transition-colors">
                                                        <Mail className="h-3 w-3 shrink-0" />
                                                        <span className="truncate">{contact.email}</span>
                                                    </div>
                                                )}
                                                {contact.phone && (
                                                    <div className="flex items-center gap-2 text-[11px] text-slate-500 group-hover:text-slate-700 transition-colors">
                                                        <Phone className="h-3 w-3 shrink-0" />
                                                        <span className="truncate">{contact.phone}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </PopoverContent>
                    </Popover>
                )
            }
        },
        {
            accessorKey: "status",
            header: "Status",
            filterFn: (row, id, value) => value.includes(row.getValue(id)),
            cell: ({ row }) => {
                const status = row.getValue("status") as string
                let color = "bg-zinc-400/60"
                let textColor = "text-zinc-500/70"

                if (status === "active") {
                    color = "bg-emerald-500/90"
                    textColor = "text-emerald-600/90"
                } else if (status === "inactive") {
                    color = "bg-zinc-500/30"
                    textColor = "text-zinc-500/60"
                } else if (status === "blacklist") {
                    color = "bg-red-500/40"
                    textColor = "text-red-600/60"
                }

                return (
                    <div className="flex items-center gap-1.5 px-1 truncate max-w-25">
                        <div className={`w-1.5 h-1.5 rounded-full ${color} ring-1 ring-inset ring-current/5 shrink-0`} />
                        <span className={`text-[11px] ${textColor} font-medium capitalize`}>{status}</span>
                    </div>
                )
            }
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                const id = row.original.id
                return (
                    <div className="flex items-center gap-1 justify-end">
                        <DropdownMenu
                            open={openMenuId === id}
                            onOpenChange={(open) => {
                                if (!open && confirmDeleteId === id) return
                                setOpenMenuId(open ? id : "")
                                if (!open) setConfirmDeleteId("")
                            }}
                        >
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors">
                                    <IconDotsVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44">
                                <DropdownMenuItem
                                    className="gap-2.5 text-xs font-medium text-foreground/80 cursor-pointer"
                                    onClick={() => { setOpenMenuId(""); navigate(`/vendors/${id}`) }}
                                >
                                    <IconPencil className="h-3.5 w-3.5 text-slate-500" />
                                    Edit Vendor
                                </DropdownMenuItem>

                                <Popover
                                    open={confirmDeleteId === id}
                                    onOpenChange={(open) => {
                                        setConfirmDeleteId(open ? id : "")
                                        if (!open) setOpenMenuId("")
                                    }}
                                >
                                    <PopoverTrigger asChild>
                                        <DropdownMenuItem
                                            className="text-[#dd8083] focus:text-[#dd8083] focus:bg-[#dd8083]/10 gap-2.5 text-xs font-medium cursor-pointer"
                                            onSelect={(e) => {
                                                e.preventDefault()
                                                setConfirmDeleteId(id)
                                            }}
                                        >
                                            <IconTrash className="h-3.5 w-3.5 text-[#dd8083]" />
                                            Delete Vendor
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
                                                <h4 className="text-[12px] font-bold leading-none tracking-tight text-foreground/90">Delete Vendor</h4>
                                                <p className="text-[11px] text-muted-foreground leading-normal font-medium">Are you sure you want to delete this vendor? This action cannot be undone.</p>
                                            </div>
                                            <div className="flex items-center gap-2 pt-1 justify-end">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                                    onClick={() => { setConfirmDeleteId(""); setOpenMenuId("") }}
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    className="h-7 text-[10px] bg-[#EA9697]! font-bold px-3 shadow-sm"
                                                    disabled={deleteLoader}
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        handleDelete(id)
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
        // getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        // getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onPaginationChange: setPagination,
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        manualPagination: true,
        manualFiltering: true,
        manualSorting: true,
        pageCount: totalPages,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            pagination,
        },
    })

    const filterCategories = [
        {
            id: "status",
            title: "Status",
            options: ["active", "inactive", "blacklist"].map(s => ({ label: s.toUpperCase(), value: s }))
        }
    ]

    return (
        <div className="space-y-4 w-full">
            <div className="w-full">
                <div className="flex items-center justify-between w-full px-2  border-muted-foreground/5 shrink-0">
                    <div className="flex items-center gap-3">
                        <h2 className="text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                            Vendors
                        </h2>
                        <div className="h-4 w-px bg-muted-foreground/10" />
                        <span className="text-[11px] text-muted-foreground/60 font-medium">
                            {total} Organizations Total
                        </span>
                    </div>

                    <div className="flex items-center justify-end gap-1">
                        <div className="relative">
                            <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                            <Input
                                placeholder="Search vendorname..."
                                value={globalSearch}
                                onChange={(event) => {
                                    setGlobalSearch(event.target.value)
                                }}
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

                <div className="bg-white mt-4 overflow-hidden">
                    <Table className="relative border-spacing-0" containerClassName="max-h-[50vh] 2xl:max-h-[63vh] overflow-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                        <TableHeader className="bg-slate-100 sticky top-0 z-20 shadow-sm">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id} className="hover:bg-transparent  border-b-2 border-slate-400/20">
                                    {headerGroup.headers.map((header) => (
                                        <TableHead 
                                            key={header.id} 
                                            className={cn(
                                                "py-3 text-[10px] font-bold text-muted-foreground/80 uppercase tracking-widest leading-tight border-none",
                                                header.id === "name" && "min-w-[400px] w-[400px]",
                                                header.id === "actions" && "sticky right-0 bg-slate-100 z-30 text-right pr-4"
                                            )}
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
                                            <TableCell 
                                                key={cell.id} 
                                                className={cn(
                                                    "py-2.5 border-none",
                                                    cell.column.id === "name" && "min-w-[400px] w-[400px]",
                                                    cell.column.id === "actions" && "sticky right-0 bg-white z-10 text-right pr-4 transition-colors"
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
                                        No partner organizations identified in the current records.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex items-center justify-between px-4 mt-6">
                    <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                        Displaying {table.getFilteredRowModel().rows.length} of {total} records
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
