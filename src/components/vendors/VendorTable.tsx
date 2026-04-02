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
import { useNavigate } from "react-router-dom"
import { IconTrash, IconLayoutColumns, IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconPhone, IconMail, IconUser, IconExternalLink, IconSearch } from "@tabler/icons-react"
import { DataTableFilterHub } from "../common/data-table-filter-hub"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import type { Vendor } from "./vendor-types"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { deleteVendor, getVendors } from "@/store/slices/vendorslice"
import { EllipsisVertical } from "lucide-react"
import { toast } from "sonner"
import { Input } from "../ui/input"

// interface VendorTableProps {
//     data: Vendor[]
//     onEdit: (vendor: Vendor) => void
//     onDelete: (id: string) => void
// }

export function VendorTable() {
    const [sorting, setSorting] = React.useState<SortingState>([])
    const dispatch = useAppDispatch();
    const [globalSearch, setGlobalSearch] = React.useState("")
    const total = useAppSelector((state) => state.vendor.total)
    const totalPages = useAppSelector((state) => state.vendor.totalPages)
    const [deleteLoader, setDeleteLoader] = React.useState(false)
    const data = useAppSelector((state) => state.vendor.vendor)
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
    const [popoverId, setPopOverId] = React.useState("")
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
                search: globalSearch, // if you add search
            })).unwrap()
        } catch (error) {
            console.log(error)
        }
    }
    const handleDelete = async (id: string) => {
        try {
            setDeleteLoader(true)
            await dispatch(deleteVendor({ vendor_id: id })).unwrap()
            getvendors()
            setPopOverId("")
            toast.success("Vendor deleted successfully")
        } catch (error) {
            toast.success(error as string)
        } finally {
            setDeleteLoader(false)
        }

    }
    React.useEffect(() => {
        getvendors();
    }, [pagination, columnFilters, sorting])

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
                const navigate = useNavigate()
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
                        {phone && <div className="flex items-center gap-1.5"><IconPhone className="h-3 w-3 opacity-60" /> {phone}</div>}
                        {email && <div className="flex items-center gap-1.5"><IconMail className="h-3 w-3 opacity-60" /> {email}</div>}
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

                return (
                    <div className="flex -space-x-2 overflow-hidden items-center group/avatars">
                        {contacts.slice(0, 4).map((contact, idx) => (
                            <Popover key={idx}>
                                <PopoverTrigger asChild>
                                    <div className="cursor-pointer transition-transform hover:-translate-y-1 hover:z-20">
                                        <Avatar className="h-7 w-7 border-2 border-white shadow-sm ring-1 ring-black/5">
                                            <AvatarImage src={contact.avatar} />
                                            <AvatarFallback className="bg-muted text-muted-foreground text-[10px] font-bold">
                                                {contact.name?.charAt(0).toUpperCase() || <IconUser className="h-3 w-3" />}
                                            </AvatarFallback>
                                        </Avatar>
                                    </div>
                                </PopoverTrigger>
                                <PopoverContent className="w-56 p-4 shadow-xl border-muted-foreground/10" side="top" align="center">
                                    <div className="flex items-start gap-4">
                                        <Avatar className="h-10 w-10 border shadow-sm">
                                            <AvatarImage src={contact.avatar} />
                                            <AvatarFallback className="bg-primary/5 text-primary text-xs font-bold">
                                                {contact.name?.charAt(0).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 space-y-1">
                                            <p className="text-xs font-bold text-foreground leading-none">{contact.name}</p>
                                            <div className="space-y-1 pt-1">
                                                {contact.phone && (
                                                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                                        <IconPhone className="h-2.5 w-2.5" />
                                                        {contact.phone}
                                                    </div>
                                                )}
                                                {contact.email && (
                                                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                                        <IconMail className="h-2.5 w-2.5" />
                                                        {contact.email}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        ))}
                        {contacts.length > 4 && (
                            <div className="h-7 w-7 rounded-full bg-muted border-2 border-white flex items-center justify-center text-[10px] font-bold text-muted-foreground z-10 shadow-sm">
                                +{contacts.length - 4}
                            </div>
                        )}
                    </div>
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
                    color = "bg-emerald-500/40"
                    textColor = "text-emerald-600/70"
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
                        <span className={`text-[11px] ${textColor} font-medium`}>{status}</span>
                    </div>
                )
            }
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => (
                <div className="flex items-center gap-1">
                    {/* <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors"
                     onClick={() => onEdit(row.original)}
                     >
                        <IconPencil className="h-3.5 w-3.5" />
                    </Button> */}
                    {/* <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive transition-colors"
                     onClick={() => onDelete(row.original.id)}
                     >
                        <IconTrash className="h-3.5 w-3.5" />
                    </Button> */}
                    <Popover
                        open={popoverId === row.id}
                        onOpenChange={(open) => setPopOverId(open ? row.id : "")}
                    >
                        <PopoverTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-white"
                            >
                                <EllipsisVertical size={14} />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-30 p-4 flex items-center justify-center shadow-xl border-muted-foreground/10" align="end">

                            <Button
                                variant="ghost"
                                size="lg"
                                onClick={() => {
                                    handleDelete(row.original.id)

                                }}
                                disabled={deleteLoader}
                            >
                                <IconTrash className="h-3.5 w-3.5" />
                                Delete
                            </Button>

                            {/* <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-7 text-[10px] text-gray-600 font-bold px-3 border-muted-foreground/10"
                                        onClick={() => setDeleteOpenId(0)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        disabled={deleteLoading}
                                        size="sm"
                                        className="h-7 text-[10px] bg-[#EA9697]! font-bold px-3 shadow-sm"
                                        onClick={() => {
                                            handleRemoveContact(String(contact.id))

                                        }}
                                    >
                                        Delete
                                    </Button> */}


                        </PopoverContent>
                    </Popover>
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

                    <div className="flex items-center gap-1">
                        <div className="relative">
                            <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                            <Input
                                placeholder="Search vendorname..."
                                value={globalSearch}
                                onChange={(event) => {
                                    setGlobalSearch(event.target.value)
                                    setPagination((prev) => ({ ...prev, pageIndex: 0 })) // reset page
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

                <div className="  overflow-hidden bg-white mt-4">
                    <Table>
                        <TableHeader className="bg-slate-300/30">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id} className="hover:bg-transparent  border-b-2 border-slate-400/20">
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
                                        No partner organizations identified in the current records.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex items-center justify-between px-4 mt-6">
                    <div className="flex-1 text-[11px] font-medium text-muted-foreground/60 tracking-tight">
                        Displaying {table.getFilteredRowModel().rows.length} of {data.length} records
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
